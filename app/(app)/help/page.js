'use client';
import { useState } from 'react';
import { faqs, answer } from '@/lib/faq';
import Icon from '@/lib/icons';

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

  return <>
    <div className="card help-hero">
      <span className="ai-orb"><Icon name="sparkles" size={25} /></span>
      <div><span className="eyebrow light">AI assistant</span><h1>Kaise madad kar sakte hain?</h1><p>Karobar Ledger use karne ke baare mein kuch bhi poochein — Urdu, Roman Urdu ya English mein.</p></div>
    </div>
    <div className="chips">{faqs.map(([t]) => <button key={t} type="button" className="chip" onClick={() => ask(t, true)}>{t}</button>)}</div>
    <div className="chat" aria-live="polite">
      {chat.length === 0
        ? <div className="chat-empty"><span className="ai-orb small"><Icon name="sparkles" size={20} /></span><h3>Ask me anything</h3><p>Neeche sawal likhein ya upar se koi suggested question chunein.</p></div>
        : chat.map((m, i) => <p key={i} className={(m.me ? 'me ' : '') + (m.pending ? 'pending' : '')}>{m.t}</p>)}
    </div>
    <form className="card ask-form" onSubmit={e => { e.preventDefault(); const q = e.currentTarget.q.value; e.currentTarget.reset(); ask(q); }}>
      <label>Your question<input name="q" required maxLength={1000} placeholder="e.g. Udhaar wali bill kaise banau?" /></label>
      <button disabled={busy}>{busy ? <><span className="spinner spinner-light" />Thinking...</> : <><Icon name="send" size={17} />Send</>}</button>
    </form>
  </>;
}
