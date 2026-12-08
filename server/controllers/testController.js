const Question = require('../models/Question');
const Attempt = require('../models/Attempt');
const asyncHandler = require('../middleware/asyncHandler');

const TEST_SIZE = 10;
const DURATION_MS = 10 * 60 * 1000;
const GRACE_MS = 15 * 1000; //----------->> allow  network to delay on the auto-submit <<----------

// Grades an attempt in place. Answers arriving after the deadline (+ grace) are ignored.

function finalize(attempt, answers, autoSubmitted) {
  const late = Date.now() > attempt.expiresAt.getTime() + GRACE_MS;
  let score = 0;
  attempt.items.forEach((item) => {
    const raw = late ? undefined : answers?.[String(item.question)];
    const valid = Number.isInteger(raw) && raw >= 0 && raw < item.options.length;
    item.selected = valid ? raw : null;
    if (item.selected === item.correctAnswer) score += 1;
  });
  attempt.score = score;
  attempt.status = 'submitted';
  attempt.submittedAt = new Date();
  attempt.autoSubmitted = Boolean(autoSubmitted) || late;
}

const formatResult = (a) => ({
  _id: a._id,
  score: a.score,
  total: a.total,
  percentage: Math.round((a.score / a.total) * 100),
  startedAt: a.startedAt,
  submittedAt: a.submittedAt,
  autoSubmitted: a.autoSubmitted,
  review: a.items.map((i) => ({
    question: i.question,
    text: i.text,
    options: i.options,
    selected: i.selected,
    correctAnswer: i.correctAnswer,
    isCorrect: i.selected === i.correctAnswer,
  })),
});

// POST /api/tests/start  — starts a test, or resumes the unfinished one
exports.startTest = asyncHandler(async (req, res) => {
  let attempt = await Attempt.findOne({ user: req.user._id, status: 'in-progress' });

  if (attempt && Date.now() > attempt.expiresAt.getTime() + GRACE_MS) {
    finalize(attempt, {}, true); // abandoned and expired: close it out
    await attempt.save();
    attempt = null;
  }

  if (!attempt) {
    const sample = await Question.aggregate([{ $sample: { size: TEST_SIZE } }]);
    if (sample.length < TEST_SIZE) {
      res.status(400);
      throw new Error(`The question bank has ${sample.length} questions; at least ${TEST_SIZE} are needed. Ask an admin to add more.`);
    }
    const now = Date.now();
    try {
      attempt = await Attempt.create({
        user: req.user._id,
        total: sample.length,
        startedAt: new Date(now),
        expiresAt: new Date(now + DURATION_MS),
        items: sample.map((q) => ({ question: q._id, text: q.text, options: q.options, correctAnswer: q.correctAnswer })),
      });
    } catch (err) {
      if (err.code !== 11000) throw err;
      attempt = await Attempt.findOne({ user: req.user._id, status: 'in-progress' }); // double-click race
    }
  }

  res.json({
    attemptId: attempt._id,
    serverTime: Date.now(),
    expiresAt: attempt.expiresAt,
    // correct answers are never sent to the browser during the test
    questions: attempt.items.map((i) => ({ _id: i.question, text: i.text, options: i.options })),
  });
});

// POST /api/tests/:id/submit  body: { answers: { [questionId]: optionIndex }, autoSubmitted }
exports.submitTest = asyncHandler(async (req, res) => {
  const attempt = await Attempt.findOne({ _id: req.params.id, user: req.user._id });
  if (!attempt) {
    res.status(404);
    throw new Error('Attempt not found');
  }
  if (attempt.status === 'in-progress') {
    finalize(attempt, req.body.answers, req.body.autoSubmitted);
    await attempt.save();
  } // already submitted (e.g. double click): return the stored result
  res.json({ result: formatResult(attempt) });
});

// GET /api/tests/history
exports.getHistory = asyncHandler(async (req, res) => {
  const attempts = await Attempt.find({ user: req.user._id, status: 'submitted' })
    .sort({ submittedAt: -1 })
    .select('score total startedAt submittedAt autoSubmitted');
  res.json({
    attempts: attempts.map((a) => ({
      _id: a._id,
      score: a.score,
      total: a.total,
      percentage: Math.round((a.score / a.total) * 100),
      submittedAt: a.submittedAt,
      autoSubmitted: a.autoSubmitted,
    })),
  });
});

// GET /api/tests/:id  — result of a finished attempt
exports.getResult = asyncHandler(async (req, res) => {
  const attempt = await Attempt.findOne({ _id: req.params.id, user: req.user._id });
  if (!attempt) {
    res.status(404);
    throw new Error('Attempt not found');
  }
  if (attempt.status !== 'submitted') {
    res.status(400);
    throw new Error('This test has not been submitted yet');
  }
  res.json({ result: formatResult(attempt) });
});
