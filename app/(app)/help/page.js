'use client';
import { useState } from 'react';
import { faqs, answer } from '@/lib/faq';
export default function Help() {
  const [chat, setChat] = useState([]);
  const send = q => q.trim() && setChat(c => [...c, { me: true, t: q }, { t: answer(q.trim()) }]);
  return <><h1>Help</h1><p>{faqs.map(([t]) => <button key={t} onClick={() => send(t)}>{t}</button>)}</p>
    <div className="chat" aria-live="polite">{chat.map((m, i) => <p key={i} className={m.me ? 'me' : ''}>{m.t}</p>)}</div>
    <form className="card row" onSubmit={e => { e.preventDefault(); send(e.currentTarget.q.value); e.currentTarget.reset(); }}><label>Your question<input name="q" required /></label><button>Send</button></form></>;
}
