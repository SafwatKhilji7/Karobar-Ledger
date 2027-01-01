'use client';
import { useState } from 'react';
import { faqs, answer } from '@/lib/faq';

export default function Help() {
  const [chat, setChat] = useState([]);
  const [busy, setBusy] = useState(false);

  async function ask(q, local = false) {
    q = q.trim();
    if (!q || busy) return;
    if (local) {
      setChat(c => [...c, { me: true, t: q }, { t: answer(q) }]);
      return;
    }
    const history = chat.map(m => ({ role: m.me ? 'user' : 'assistant', content: m.t }));
    setChat(c => [...c, { me: true, t: q }, { t: 'Thinking...', pending: true }]);
    setBusy(true);
    let text = answer(q);
    try {
      const r = await fetch('/api/help', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q, history }) });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.answer) text = data.answer;
    } catch {}
    setChat(c => [...c.slice(0, -1), { t: text }]);
    setBusy(false);
  }

  return <><h1>Help</h1>
    <p style={{ color: 'var(--mu)' }}>Ask the AI assistant anything about using Karobar Ledger, or tap a suggested question.</p>
    <p>{faqs.map(([t]) => <button key={t} onClick={() => ask(t, true)}>{t}</button>)}</p>
    <div className="chat" aria-live="polite">{chat.map((m, i) => <p key={i} className={(m.me ? 'me' : '') + (m.pending ? ' pending' : '')}>{m.t}</p>)}</div>
    <form className="card row" onSubmit={e => { e.preventDefault(); const q = e.currentTarget.q.value; e.currentTarget.reset(); ask(q); }}><label>Your question<input name="q" required maxLength={1000} /></label><button disabled={busy}>{busy ? 'Thinking...' : 'Send'}</button></form></>;
}
