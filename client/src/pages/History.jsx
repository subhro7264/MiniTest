import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import Ring from '../components/Ring.jsx';

export default function History() {
  const [attempts, setAttempts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/tests/history').then((d) => setAttempts(d.attempts)).catch((e) => setError(e.message));
  }, []);

  if (error) return <p role="alert" className="panel text-wrong">{error}</p>;
  if (!attempts) return <p className="text-center text-ink/60">Loading history…</p>;

  const best = attempts.length ? Math.max(...attempts.map((a) => a.percentage)) : 0;
  const avg = attempts.length ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length) : 0;

  return (
    <>
      <h1 className="text-4xl font-extrabold tracking-tight">Your attempts</h1>
      {attempts.length === 0 ? (
        <div className="panel mt-6">
          <p className="text-ink/70">You haven't taken a test yet. Your scores will show up here.</p>
          <Link to="/test" className="btn-primary mt-5">Start your first test</Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-3 gap-4">
            {[['Attempts', attempts.length], ['Best', `${best}%`], ['Average', `${avg}%`]].map(([label, value]) => (
              <div key={label} className="panel !p-4 sm:!p-5">
                <p className="text-2xl font-extrabold tabular-nums tracking-tight sm:text-3xl">{value}</p>
                <p className="text-sm text-ink/50">{label}</p>
              </div>
            ))}
          </div>
          <ul className="mt-6 space-y-3">
            {attempts.map((a) => (
              <li key={a._id}>
                <Link to={`/results/${a._id}`} className="panel flex items-center gap-5 !p-4 transition hover:-translate-y-0.5 hover:shadow-xl motion-reduce:transition-none sm:!p-5">
                  <Ring value={a.score} max={a.total} size={56} stroke={6} color={a.percentage >= 70 ? 'stroke-good' : a.percentage >= 40 ? 'stroke-accent' : 'stroke-wrong'}>
                    <span className="text-xs font-extrabold tabular-nums">{a.percentage}%</span>
                  </Ring>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold tabular-nums">{a.score} / {a.total} correct</p>
                    <p className="truncate text-sm text-ink/50">
                      {new Date(a.submittedAt).toLocaleString()}{a.autoSubmitted && ' · timed out'}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-accent">Review answers</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
