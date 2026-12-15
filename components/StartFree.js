'use client';
import { useState } from 'react';
import { track as pixel } from '@/lib/track';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackStep } from './Tracking';
import './start-free.css';

// "Start Module 1 free": one email field. Sends it to /api/free-lesson (Kit tag + the follow-up emails), remembers on this
// device that the free module is open (the same key the old free-lesson player used, ep-lesson-<lesson>), and takes the person to
// the course dashboard. Counted as Vercel's lesson_signup and Meta's Lead, as before.
// Keys kept on this device (lib/learn/courses.js pages read them): ep-lesson-<lesson> = '1', ep-learn-<lesson>-email.
export const KEYS = lesson => ({ open: `ep-lesson-${lesson}`, email: `ep-learn-${lesson}-email`, done: `ep-learn-${lesson}-done`, paid: `ep-learn-${lesson}-paid` });
export const store = {
  get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};

export default function StartFree({ lesson, dashboard, button = 'Start Module 1 free', note, compact, onDone }) {
  const [email, setEmail] = useState(''), [state, setState] = useState('idle'), [err, setErr] = useState('');
  async function go(e) {
    e.preventDefault();
    if (state === 'sending') return;
    setState('sending'); setErr('');
    const u = getUtm(), f = getFirstTouch();
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || f[k] || '']).filter(([, v]) => v));
    try {
      const r = await fetch('/api/free-lesson', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lesson, email, utm }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(j.error || 'That didn’t go through. Please try again.'); setState('idle'); return; }
      trackStep('lesson_signup');
      pixel('Lead', { content_name: lesson });
      const k = KEYS(lesson);
      store.set(k.open, '1'); store.set(k.email, email.trim());
      setState('ok');
      if (onDone) onDone(email.trim());
      else if (dashboard) window.location.href = `${dashboard}?welcome=1`;
    } catch { setErr('That didn’t go through. Please try again.'); setState('idle'); }
  }
  if (state === 'ok' && !onDone) return <p className="sf-status" role="status">Opening your course…</p>;
  return (
    <form className={`sf-form${compact ? ' compact' : ''}`} onSubmit={go}>
      <div className="sf-row">
        <input type="email" required autoComplete="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" />
        <button className="btn btn-primary" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'One moment…' : button}</button>
      </div>
      {note && <p className="sf-note">{note}</p>}
      {err && <p className="efc-err" role="alert">{err}</p>}
    </form>
  );
}
