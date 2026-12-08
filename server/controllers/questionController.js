const Question = require('../models/Question');
const asyncHandler = require('../middleware/asyncHandler');

                      // GET /api/questions  (admin only)

exports.listQuestions = asyncHandler(async (req, res) => {
  const questions = await Question.find().sort({ createdAt: -1 });
  res.json({ questions });
});

                  // POST /api/questions  (admin only)
                  
exports.createQuestion = asyncHandler(async (req, res) => {
  const { text, options, correctAnswer, subject } = req.body;
  const cleaned = Array.isArray(options) ? options.map((o) => String(o).trim()) : [];
  if (!text?.trim() || cleaned.length < 2 || cleaned.some((o) => !o)) {
    res.status(400);
    throw new Error('Enter the question and fill in every option');
  }
  if (!Number.isInteger(correctAnswer) || correctAnswer < 0 || correctAnswer >= cleaned.length) {
    res.status(400);
    throw new Error('Choose which option is correct');
  }
  const question = await Question.create({ text, options: cleaned, correctAnswer, subject: subject || 'General', createdBy: req.user._id });
  res.status(201).json({ question });
});

                  // DELETE /api/questions/:id  (admin only)


exports.deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndDelete(req.params.id);
  if (!question) {
    res.status(404);
    throw new Error('Question not found');
  }
  res.json({ message: 'Question deleted' });
});
