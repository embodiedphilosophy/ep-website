'use client';
import { useState } from 'react';
import { track as pixel } from '@/lib/track';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackStep } from '@/components/Tracking';

// "Not ready to book?" between the rooms and the FAQ: an email for the retreat guide (/lp/way-of-the-waves/guide).
// The email goes to /api/retreat/interest (Kit tag + the follow-up emails). Counted as Vercel's guide_signup and Meta's Lead,
// so the ads can optimise for guide requests as well as bookings.
// Under the guide pitch: a link to book a 15-minute Discovery Call with Patricia (EP's Calendly).
const DISCOVERY_CALL_URL = 'https://calendly.com/embodied-philosophy/meet-with-patricia-pinto';
export default function GuideSignup() {
  const [first, setFirst] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle'); // idle | sending | ok
  const [err, setErr] = useState('');

  async function go(e) {
    e.preventDefault();
    if (state === 'sending') return;
    setState('sending'); setErr('');
    const u = getUtm(), f = getFirstTouch();
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || f[k] || '']).filter(([, v]) => v));
    try {
      const r = await fetch('/api/retreat/interest', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ retreat: 'way-of-the-waves', email, first_name: first, utm, hp_trap: !!e.target.hp_trap?.checked }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(j.error || 'That didn’t go through. Please try again.'); setState('idle'); return; }
      trackStep('guide_signup');
      pixel('Lead', { content_name: 'way-of-the-waves-guide' });
      setState('ok');
    } catch { setErr('That didn’t go through. Please try again.'); setState('idle'); }
  }

  return (
    <section className="ww-guide" id="guide">
      <div className="ww-wrap ww-guide-grid">
        <div>
          <p className="ww-eyebrow">Not ready to book yet?</p>
          <h2>Get the <em>retreat guide</em></h2>
          <p className="ww-lede">Flights and the little plane to Puerto Jiménez, what to pack, a day at the lodge, the rooms, and how the payment plan works, all in one place. We’ll email it to you, along with a few notes from Patricia and Jacob over the next two weeks.</p>
          <div className="ww-call">
            <p><strong>On the fence? Want to know more?</strong> Book a 15-minute Discovery Call with Patricia.</p>
            <a className="ww-btn ww-ghost" href={DISCOVERY_CALL_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackStep('discovery_call_click')}>Book a Discovery Call</a>
          </div>
        </div>
        {state === 'ok' ? (
          <div className="ww-guide-form" role="status">
            <h3>It’s on its way</h3>
            <p>Check your inbox for an email from hello@embodiedphilosophy.com. Or read it now:</p>
            <a className="ww-btn" href="/lp/way-of-the-waves/guide">Open the guide</a>
          </div>
        ) : (
          <form className="ww-guide-form" onSubmit={go}>
            <label htmlFor="wg-first">First name</label>
            <input id="wg-first" type="text" autoComplete="given-name" value={first} onChange={e => setFirst(e.target.value)} />
            <label htmlFor="wg-email">Email</label>
            <input id="wg-email" type="email" required autoComplete="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} />
            <label className="ww-hp" aria-hidden="true"><input type="checkbox" name="hp_trap" tabIndex={-1} /> Leave this empty</label>
            <button className="ww-btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'One moment…' : 'Send me the guide'}</button>
            {err && <p className="ww-error" role="alert">{err}</p>}
            <small>No spam. Unsubscribe any time.</small>
          </form>
        )}
      </div>
    </section>
  );
}
