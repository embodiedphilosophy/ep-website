'use client';
import { useState } from 'react';
import ReplayPlayer from './ReplayPlayer';
import { track as pixel } from '@/lib/track';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackStep } from './Tracking';

// A course's first lesson, free: the video plays for `previewMinutes`, then asks for an email to keep watching. The email goes to
// /api/free-lesson (Kit tag + follow-up emails with the lesson link) and unlocks the lesson on this device. Counted for the ads
// pages as Vercel events: lesson_play (pressed play) and lesson_signup (gave an email), and as Meta's Lead.
export default function FreeLesson({ lesson, videoId, title, previewMinutes = 8, startAt = 0, crop, heading, text }) {
  const key = `ep-lesson-${lesson}`;
  function Gate({ unlock }) {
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
        setState('ok'); unlock();
      } catch { setErr('That didn’t go through. Please try again.'); setState('idle'); }
    }
    if (state === 'ok') return <p role="status">Unlocked. The link is on its way to your inbox too.</p>;
    return (
      <>
        <h3>{heading || 'Keep watching, free'}</h3>
        <p>{text || 'Enter your email to watch the rest of this lesson. We’ll send you the link so you can come back to it, and a few notes on the course. Unsubscribe any time.'}</p>
        <form onSubmit={go}>
          <input type="email" required autoComplete="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" />
          <button className="btn btn-primary" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'One moment…' : 'Keep watching'}</button>
        </form>
        {err && <p className="efc-err" role="alert">{err}</p>}
      </>
    );
  }
  return <ReplayPlayer videoId={videoId} title={title} previewMinutes={previewMinutes} startAt={startAt} crop={crop} storageKey={key}
    renderGate={unlock => <Gate unlock={unlock} />} onPlay={() => trackStep('lesson_play')} />;
}
