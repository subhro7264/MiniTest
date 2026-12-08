import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import Ring from '../components/Ring.jsx';

export default function Result() {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [shown, setShown] = useState(0); 
  const [error, setError] = useState('');

  useEffect(() => {
  const fetchTest = async () => {
    try {
      const d = await api(`/tests/${id}`);
      setResult(d.result);
    } catch (e) {
      setError(e.message);
    }
  };

  fetchTest();
}, [id]);

  useEffect(() => {
    if (result) requestAnimationFrame(() => setShown(result.score));
  }, [result]);

  if (error) return <div className="panel"><p role="alert" className="text-wrong">{error}</p><Link to="/history" className="btn-ghost mt-4">Back to history</Link></div>;
  if (!result) return <p className="text-center text-ink/60">Loading result…</p>;

  const wrongCount = result.total - result.score;
  const tone = result.percentage >= 70 ? 'stroke-good' : result.percentage >= 40 ? 'stroke-accent' : 'stroke-wrong';

  return (
    <div className="space-y-6">
      <div className="panel flex flex-col items-center gap-8 sm:flex-row">
        <Ring value={shown} max={result.total} size={168} stroke={14} color={tone}>
          <div className="text-center">
            <p className="text-5xl font-extrabold tabular-nums tracking-tight">{result.score}<span className="text-2xl text-ink/30">/{result.total}</span></p>
            <p className="text-sm font-semibold text-ink/50">{result.percentage}%</p>
          </div>
        </Ring>
        <div className="text-center sm:text-left">
          <h1 className="text-3xl font-extrabold tracking-tight">
            {result.percentage >= 70 ? 'Great work!' : result.percentage >= 40 ? 'Good effort' : 'Keep practising'}
          </h1>
          <p className="mt-2 text-ink/70">
            <span className="font-semibold text-good">{result.score} right</span> ·{' '}
            <span className="font-semibold text-wrong">{wrongCount} wrong or unanswered</span>
          </p>
          <p className="mt-1 text-sm text-ink/50">
            Submitted {new Date(result.submittedAt).toLocaleString()}
            {result.autoSubmitted && '. Time ran out, so it was submitted automatically.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
            <Link to="/test" className="btn-primary">Take another test</Link>
            <Link to="/history" className="btn-ghost">View history</Link>
          </div>
        </div>
      </div>

      <ol className="space-y-4">
        {result.review.map((r, n) => (
          <li key={r.question} className="panel !p-5 sm:!p-6">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-bold leading-snug">{n + 1}. {r.text}</h2>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${r.isCorrect ? 'bg-good-soft text-good' : 'bg-wrong-soft text-wrong'}`}>
                {r.isCorrect ? 'Correct' : r.selected === null ? 'Unanswered' : 'Wrong'}
              </span>
            </div>
            <ul className="mt-4 space-y-2">
              {r.options.map((opt, i) => {
                const isRight = i === r.correctAnswer;
                const isMine = i === r.selected;
                const tone = isRight ? 'border-good bg-good-soft' : isMine ? 'border-wrong bg-wrong-soft' : 'border-ink/10 bg-white';
                return (
                  <li key={i} className={`flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-2.5 text-sm ${tone}`}>
                    <span className={isRight || isMine ? 'font-semibold' : ''}>{opt}</span>
                    <span className="shrink-0 text-xs font-bold">
                      {isRight && <span className="text-good">Correct answer{isMine && ' · your answer'}</span>}
                      {isMine && !isRight && <span className="text-wrong">Your answer</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
