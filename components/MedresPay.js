'use client';
import { useState } from 'react';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackCheckout } from './Tracking';

// The pay-what-you-can form on the Meditation Resolution page when it is sold through our own Stripe checkout
// (lib/purchases/stripecourse.js EVENTS). The amount is chosen here: the page's tiers (from Ops), or any other, including nothing.
// Up to three things can be added (order bumps) in the same payment. The server sets every price (/api/course/checkout);
// a free place with nothing added is registered at once, with no checkout.
const cookie = n => { try { return document.cookie.split('; ').find(c => c.startsWith(`${n}=`))?.slice(n.length + 1) || ''; } catch { return ''; } };
function mayTrack() {
  try { const c = localStorage.getItem('ep-consent'); if (c === 'granted') return true; if (c === 'denied') return false; } catch {}
  return typeof window !== 'undefined' && !!window.fbq;
}
const money = n => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
const num = p => { const n = Number(String(p || '').replace(/[^0-9.]/g, '')); return String(p || '').match(/\d/) && Number.isFinite(n) ? n : null; };

export default function MedresPay({ slug, tiers, bumps, note }) {
  const fixed = tiers.filter(t => num(t.price) != null), open = tiers.find(t => num(t.price) == null);
  const start = fixed.find(t => t.suggested) || fixed[0];
  const [pick, setPick] = useState(start ? String(num(start.price)) : 'other'), [other, setOther] = useState(''), [on, setOn] = useState([]);
  const [email, setEmail] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const amount = pick === 'other' ? (other === '' ? NaN : Number(other)) : Number(pick);
  const added = bumps.filter(b => on.includes(b.key)).reduce((t, b) => t + b.cents / 100, 0);
  const total = (Number.isFinite(amount) && amount > 0 ? amount : 0) + added;
  const toggle = k => setOn(x => x.includes(k) ? x.filter(y => y !== k) : [...x, k]);
  async function go(e) {
    e.preventDefault();
    if (busy) return;
    setErr('');
    if (!Number.isFinite(amount) || amount < 0) { setErr('Please choose an amount, or enter 0 to come as our guest.'); return; }
    if (amount > 0 && amount < 1) { setErr('The lowest payment is $1. Enter 0 to come as our guest.'); return; }
    if (amount === 0 && on.length) { setErr('To add something, please choose an amount for your place too (from $1).'); return; }
    setBusy(true);
    const u = getUtm(), track = mayTrack();
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || getFirstTouch()[k] || '']).filter(([, v]) => v));
    try {
      const r = await fetch('/api/course/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course: slug, amount, bumps: on, email, utm, track, landing: window.location.pathname, ...(track ? { fbc: cookie('_fbc') || (u.fbclid ? `fb.1.${Date.now()}.${u.fbclid}` : ''), fbp: cookie('_fbp') } : {}) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.url) { setErr(j.error || 'That couldn’t go through just now. Please try again in a minute.'); setBusy(false); return; }
      trackCheckout(j.free ? 'register_free' : on.length ? 'checkout_bump' : 'checkout_event', slug);
      await new Promise(res => setTimeout(res, 350));
      window.location.href = j.url;
    } catch { setErr('That couldn’t go through just now. Check your connection and try again.'); setBusy(false); }
  }
  return (
    <form className="mrp" onSubmit={go} noValidate>
      <div className="mr-tiers">
        {fixed.map(t => { const v = String(num(t.price)); return (
          <button type="button" key={t.name} className={`mr-tier mrp-pick${pick === v ? ' on' : ''}`} aria-pressed={pick === v} onClick={() => setPick(v)}>
            {t.suggested && <span className="mr-label mr-badge">Suggested</span>}
            <h3>{t.name}</h3><div className="amt">{t.price}</div><p>{t.text}</p>
          </button>); })}
        {open && (
          <div className={`mr-tier mrp-pick mrp-other${pick === 'other' ? ' on' : ''}`} onClick={() => setPick('other')}>
            <h3>{open.name}</h3>
            <label className="amt mrp-amt"><span aria-hidden="true">$</span><input type="number" inputMode="decimal" min="0" step="1" placeholder="0" aria-label="Your amount, in US dollars" value={other} onFocus={() => setPick('other')} onChange={e => { setPick('other'); setOther(e.target.value); }} /></label>
            <p>{open.text}</p>
          </div>)}
      </div>

      {bumps.length > 0 && <div className="mrp-bumps">
        <span className="mr-label mr-label-ink">Add to your place</span>
        <p className="mrp-bumps-intro">One payment. Each opens in Circle with its own invitation, at this price only when added now.</p>
        {bumps.map(b => (
          <label key={b.key} className={`mrp-bump${on.includes(b.key) ? ' on' : ''}`}>
            <input type="checkbox" checked={on.includes(b.key)} onChange={() => toggle(b.key)} />
            <span><b>{b.name} for {money(b.cents / 100)}</b> <s>{b.usual}</s><em>{b.text}</em></span>
          </label>))}
      </div>}

      <label className="mrp-email"><span>Your email</span>
        <input type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <small>Your Zoom links and the schedule go to this address.</small>
      </label>
      {err && <p className="mrp-err" role="alert">{err}</p>}
      <div className="mr-center">
        <button type="submit" className="mr-btn mr-btn-indigo mrp-go" disabled={busy}>{busy ? 'One moment…' : amount === 0 && !on.length ? 'Save my place as a guest' : `Save my place · ${money(total)}`}</button>
        <p>{note || 'Secure payment by Stripe: card, Apple Pay, Google Pay.'} Refund requests within 30 days are fully honored.</p>
      </div>
    </form>
  );
}
