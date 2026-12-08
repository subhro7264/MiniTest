import { useEffect, useState } from 'react';
import { api } from '../api.js';

const blank = { text: '', subject: '', options: ['', '', '', ''], correctAnswer: 0 };

export default function Admin() {
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const load = () => api('/questions').then((d) => setQuestions(d.questions)).catch((e) => setMsg({ type: 'error', text: e.message }));
  useEffect(() => { load(); }, []);

  const setOption = (i, v) => setForm({ ...form, options: form.options.map((o, j) => (j === i ? v : o)) });

  const add = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ type: '', text: '' });
    try {
      await api('/questions', { method: 'POST', body: { ...form, correctAnswer: Number(form.correctAnswer) } });
      setForm(blank);
      setMsg({ type: 'ok', text: 'Question added' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
    setBusy(false);
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this question? Past results are not affected.')) return;
    try {
      await api(`/questions/${id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={add} className="panel space-y-4">
        <h1 className="text-3xl font-extrabold tracking-tight">Add a question</h1>
        <label className="block text-sm font-medium">
          Question
          <textarea className="input mt-1" rows={2} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} required />
        </label>
        <label className="block text-sm font-medium">
          Subject (optional)
          <input className="input mt-1" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        </label>
        <fieldset>
          <legend className="text-sm font-medium">Options. Select the correct one.</legend>
          <div className="mt-2 space-y-2">
            {form.options.map((o, i) => (
              <div key={i} className="flex items-center gap-3">
                <input
                  type="radio"
                  name="correct"
                  aria-label={`Option ${i + 1} is correct`}
                  checked={Number(form.correctAnswer) === i}
                  onChange={() => setForm({ ...form, correctAnswer: i })}
                  className="h-4 w-4 accent-accent"
                />
                <input className="input" placeholder={`Option ${i + 1}`} value={o} onChange={(e) => setOption(i, e.target.value)} required />
              </div>
            ))}
          </div>
        </fieldset>
        {msg.text && (
          <p role="alert" className={`rounded-md px-3 py-2 text-sm ${msg.type === 'ok' ? 'bg-good-soft text-good' : 'bg-wrong-soft text-wrong'}`}>{msg.text}</p>
        )}
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Add question'}</button>
      </form>

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight">Question bank ({questions.length})</h2>
        <ul className="mt-4 space-y-3">
          {questions.map((q) => (
            <li key={q._id} className="panel flex items-start justify-between gap-4 !p-4">
              <div>
                <p className="font-medium">{q.text}</p>
                <p className="mt-1 text-sm text-ink/60">
                  {q.subject} · Answer: <span className="font-medium text-good">{q.options[q.correctAnswer]}</span>
                </p>
              </div>
              <button className="btn-ghost !py-1.5 text-wrong" onClick={() => remove(q._id)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
