import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const facts = [
  { big: '10', label: 'multiple-choice questions, picked at random' },
  { big: '10:00', label: 'on the clock, then it submits itself' },
  { big: 'Resume', label: 'refresh any time. Your timer keeps running' },
];

export default function Home() {
  const { user } = useAuth();
  
  return (
    <>
    <div className="space-y-6">
      <div className="panel overflow-hidden !p-0">
        <div className="bg-gradient-to-br from-accent to-[#8b5cf6] px-6 py-10 text-white sm:px-10 sm:py-14">
          <p className="text-sm font-semibold text-white/70">Welcome back, {user.name.split(' ')[0]}</p>
          <h1 className="mt-2 max-w-md text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Ready to test yourself?</h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/test" className="btn bg-white text-accent-dark shadow-lg hover:bg-white/90">Start test</Link>
            <Link to="/history" className="btn border border-white/30 text-white hover:bg-white/10">Past attempts</Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {facts.map((f) => (
          <div key={f.big} className="panel !p-5">
            <p className="text-3xl font-extrabold tracking-tight text-accent">{f.big}</p>
            <p className="mt-1 text-sm text-ink/60">{f.label}</p>
          </div>
        ))}
      </div>
    </div>
    </>
  );
}
