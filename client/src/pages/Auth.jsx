import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Auth({ mode }) {
  const isSignup = mode === 'signup';
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await (isSignup ? signup(form) : login(form));
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <>
    <div className="mx-auto mt-6 max-w-md sm:mt-12">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-xl font-extrabold text-white shadow-lg shadow-accent/30">M</span>
      <h1 className="mt-5 text-4xl font-extrabold tracking-tight">{isSignup ? 'Create your account' : 'Log in to Mini Test'}</h1>
      <p className="mt-2 text-ink/60">{isSignup ? 'Sign up to take timed tests and track your scores.' : 'Pick up where you left off.'}</p>

      <form onSubmit={onSubmit} className="panel mt-7 space-y-5">
        {isSignup && (
          <label className="block text-sm font-medium">
            Full name
            <input className="input mt-1" value={form.name} onChange={set('name')} autoComplete="name" required />
          </label>
        )}
        <label className="block text-sm font-medium">
          Email
          <input type="email" className="input mt-1" value={form.email} onChange={set('email')} autoComplete="email" required />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            type="password"
            className="input mt-1"
            value={form.password}
            onChange={set('password')}
            minLength={6}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            required
          />
          {isSignup && <span className="mt-1 block text-xs font-normal text-ink/50">At least 6 characters</span>}
        </label>
        {error && <p role="alert" className="rounded-md bg-wrong-soft px-3 py-2 text-sm text-wrong">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-ink/60">
        {isSignup ? 'Already registered?' : 'New here?'}{' '}
        <Link className="font-semibold text-accent hover:underline" to={isSignup ? '/login' : '/signup'}>
          {isSignup ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </div>
    </>
  );
}
