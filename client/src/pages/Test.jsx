import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import Ring from '../components/Ring.jsx';

const fmt = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export default function Test() {
  const navigate = useNavigate();
  const [test, setTest] = useState(null); // { attemptId, questions, deadline (client clock), duration }
  const [answers, setAnswers] = useState({}); // { [questionId]: optionIndex }
  const [current, setCurrent] = useState(0);
  const [remaining, setRemaining] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const answersRef = useRef({});
  const submittedRef = useRef(false);

  // Load (or resume) the attempt
useEffect(() => {
  let cancelled = false;

  const startTest = async () => {
    try {
      const d = await api('/tests/start', { method: 'POST' });
      if (cancelled) return;

      const skew = d.serverTime - Date.now(); 
      const deadline = new Date(d.expiresAt).getTime() - skew;
      const saved = JSON.parse(localStorage.getItem(`answers:${d.attemptId}`) || '{}');
      
      answersRef.current = saved;
      setAnswers(saved);
      setTest({ attemptId: d.attemptId, questions: d.questions, deadline });
    } catch (e) {
      if (!cancelled) setError(e.message);
    }
  };

  startTest();

  return () => {
    cancelled = true;
  };
}, []);



  const submit = useCallback(
    async (auto = false) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      setError('');
      try {
        const { result } = await api(`/tests/${test.attemptId}/submit`, {
          method: 'POST',
          body: { answers: answersRef.current, autoSubmitted: auto },
        });
        localStorage.removeItem(`answers:${test.attemptId}`);
        navigate(`/results/${result._id}`, { replace: true });
      } catch (e) {
        submittedRef.current = false; // allow "Try again"
        setSubmitting(false);
        setError(e.message);
      }
    },
    [test, navigate]
  );


{/*---------------- Countdown: auto-submit at zero-------------------*/}

  useEffect(() => {
    if (!test) return;
    const tick = () => {
      const left = Math.max(0, test.deadline - Date.now());
      setRemaining(left);
      if (left === 0) {
        clearInterval(id);
        submit(true);
      }
    };
    const id = setInterval(tick, 250);
    tick();
    return () => clearInterval(id);
  }, [test, submit]);

  const choose = (qid, idx) => {
    const next = { ...answersRef.current, [qid]: idx };
    answersRef.current = next;
    setAnswers(next);
    localStorage.setItem(`answers:${test.attemptId}`, JSON.stringify(next));
  };

  if (error && !test) {
    return (
      <div className="panel">
        <p role="alert" className="text-wrong">{error}</p>
        <Link to="/" className="btn-ghost mt-4">Back</Link>
      </div>
    );
  }
  if (!test || remaining === null) return <p className="text-center text-ink/60">Preparing your test…</p>;

  const { questions } = test;
  const q = questions[current];
  const answered = Object.keys(answers).length;
  const urgent = remaining <= 60_000;
  const letters = 'ABCDEF';

  return (
    <div>

{/*------------------------------------------ Header: progress + timer ring -----------------------------------------*/}

      <div className="panel sticky top-[4.5rem] z-10 mb-6 flex items-center justify-between gap-4 !p-4 sm:!p-5">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Question {current + 1} <span className="text-ink/40">of {questions.length}</span></p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10">
            <div className="h-full rounded-full bg-accent transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(answered / questions.length) * 100}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-ink/50">{answered} of {questions.length} answered</p>
        </div>
        <Ring value={remaining} max={10 * 60 * 1000} size={76} stroke={7} color={urgent ? 'stroke-wrong' : 'stroke-accent'}>
          <span role="timer" aria-label={`${fmt(remaining)} remaining`} className={`text-base font-extrabold tabular-nums ${urgent ? 'text-wrong' : ''}`}>
            {fmt(remaining)}
          </span>
        </Ring>
      </div>

      <div className="panel">
        <h2 className="text-2xl font-bold leading-snug tracking-tight">{q.text}</h2>

        <div role="radiogroup" aria-label="Answer options" className="mt-6 grid gap-3">
          {q.options.map((opt, i) => {
            const selected = answers[q._id] === i;
            return (
              <button
                key={i}
                role="radio"
                aria-checked={selected}
                onClick={() => choose(q._id, i)}
                className={`group flex w-full items-center gap-4 rounded-2xl border-2 px-4 py-3.5 text-left transition motion-reduce:transition-none ${
                  selected ? 'border-accent bg-accent-soft shadow-md shadow-accent/10' : 'border-ink/10 bg-white hover:border-accent/40 hover:bg-accent-soft/40'
                }`}
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition ${selected ? 'bg-accent text-white' : 'bg-ink/5 text-ink/60 group-hover:bg-accent/10'}`}>
                  {letters[i]}
                </span>
                <span className={`text-[15px] ${selected ? 'font-semibold' : 'font-medium'}`}>{opt}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <button className="btn-ghost" disabled={current === 0} onClick={() => setCurrent(current - 1)}>Previous</button>
          {current < questions.length - 1 ? (
            <button className="btn-primary" onClick={() => setCurrent(current + 1)}>Next</button>
          ) : (
            <button className="btn-primary" onClick={() => setConfirming(true)}>Review and submit</button>
          )}
        </div>
      </div>

{/*------------------------------------------  Question navigator -----------------------------------------*/}
  
      <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Jump to question">
        {questions.map((qq, i) => (
          <button
            key={qq._id}
            onClick={() => setCurrent(i)}
            aria-label={`Question ${i + 1}${answers[qq._id] !== undefined ? ', answered' : ', not answered'}`}
            className={`h-10 w-10 rounded-xl text-sm font-bold transition ${
              i === current ? 'ring-2 ring-accent ring-offset-2 ring-offset-canvas' : ''
            } ${answers[qq._id] !== undefined ? 'bg-ink text-white' : 'bg-white text-ink/70 shadow-sm ring-1 ring-ink/10'}`}
          >
            {i + 1}
          </button>
        ))}
        <button className="btn-ghost ml-auto" onClick={() => setConfirming(true)}>Submit test</button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-wrong-soft px-4 py-3 text-sm text-wrong">
          {error}{' '}
          <button className="font-semibold underline" onClick={() => submit(remaining === 0)}>Try again</button>
        </p>
      )}

      {confirming && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="panel max-w-sm">
            <h3 className="text-xl font-extrabold tracking-tight">Submit your test?</h3>
            <p className="mt-2 text-sm text-ink/70">
              {answered < questions.length
                ? `You have ${questions.length - answered} unanswered question${questions.length - answered > 1 ? 's' : ''}. They will count as wrong.`
                : 'You have answered every question.'}{' '}
              You cannot change answers after submitting.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button className="btn-ghost" onClick={() => setConfirming(false)}>Keep working</button>
              <button className="btn-primary" disabled={submitting} onClick={() => submit(false)}>
                {submitting ? 'Submitting…' : 'Submit test'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
