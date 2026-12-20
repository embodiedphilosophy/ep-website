'use client';
import { useState } from 'react';

// "Show your interest" in next year's Sahṛdaya Upāya cohort: name optional, email required.
// Posts to /api/interest/sahrdaya-upaya, which adds the email to Kit with the interest tag.
export default function InterestForm({ source, cta = 'Show your interest' }) {
  const [state, setState] = useState('idle');
  const [msg, setMsg] = useState('');
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState('sending');
    try {
      const res = await fetch('/api/interest/sahrdaya-upaya', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: f.get('email'), first_name: f.get('first_name'), source, hp_trap: f.get('hp_trap') === 'on' }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'We couldn’t save that just now. Please try again, or write to hello@embodiedphilosophy.com.');
      setState('done'); setMsg('Thank you. We’ll write to you before applications open.');
    } catch (err) { setState('idle'); setMsg(err.message); }
  }
  if (state === 'done') return <p className="os-form"><span className="msg">{msg}</span></p>;
  return (
    <form className="os-form" onSubmit={submit}>
      <label htmlFor={`email-${source}`}>Email</label>
      <input type="text" name="first_name" placeholder="First name (optional)" aria-label="First name (optional)" autoComplete="given-name" />
      <input type="email" id={`email-${source}`} name="email" required placeholder="you@example.com" autoComplete="email" />
      <input type="checkbox" name="hp_trap" className="hp" tabIndex={-1} aria-hidden="true" />
      <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : cta}</button>
      {msg && <p className="msg" role="status">{msg}</p>}
    </form>
  );
}
