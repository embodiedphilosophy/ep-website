'use client';
import { useEffect, useRef, useState } from 'react';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackCheckout } from './Tracking';

// Meditation Resolution sold through our own Stripe checkout (lib/purchases/stripecourse.js EVENTS). Every "save your place" button
// on the page (PayButton) opens one popup (PayDialog): the amount (the page's tiers from Ops, or any other, including nothing) and an
// email. Then Stripe's checkout, where Stripe itself offers the add-ons (its "optional items"), and back to the thank-you page.
// A free place is registered at once, with no checkout. The server sets every price (/api/course/checkout).
const OPEN = 'mrpay:open';
const cookie = n => { try { return document.cookie.split('; ').find(c => c.startsWith(`${n}=`))?.slice(n.length + 1) || ''; } catch { return ''; } };
function mayTrack() {
  try { const c = localStorage.getItem('ep-consent'); if (c === 'granted') return true; if (c === 'denied') return false; } catch {}
  return typeof window !== 'undefined' && !!window.fbq;
}
const money = n => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
const tierAmount = p => { const n = Number(String(p || '').replace(/[^0-9.]/g, '')); return /\d/.test(String(p || '')) && Number.isFinite(n) ? n : null; };
const list = names => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`;

// A button that opens the popup, with an amount already chosen if it stands for a tier
export function PayButton({ amount = null, className, children }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new CustomEvent(OPEN, { detail: { amount } }))}>{children}</button>;
}

export function PayDialog({ slug, tiers, addons = [] }) {
  const dlg = useRef(null), first = useRef(null);
  const fixed = tiers.filter(t => tierAmount(t.price) != null), open = tiers.find(t => tierAmount(t.price) == null);
  const start = String(tierAmount((fixed.find(t => t.suggested) || fixed[0])?.price) ?? 'other');
  const [pick, setPick] = useState(start), [other, setOther] = useState('');
  const [email, setEmail] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  useEffect(() => {
    const show = e => {
      const a = e.detail?.amount;
      if (a != null && fixed.some(t => tierAmount(t.price) === a)) setPick(String(a));
      else if (a === 'other') setPick('other');
      setErr('');
      if (dlg.current?.showModal && !dlg.current.open) dlg.current.showModal();
      setTimeout(() => first.current?.focus(), 30);
    };
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const amount = pick === 'other' ? (other === '' ? NaN : Number(other)) : Number(pick);
  const free = amount === 0;
  async function go(e) {
    e.preventDefault();
    if (busy) return;
    setErr('');
    if (!Number.isFinite(amount) || amount < 0) { setErr('Please choose an amount, or enter 0 to come as our guest.'); return; }
    if (amount > 0 && amount < 1) { setErr('The lowest payment is $1. Enter 0 to come as our guest.'); return; }
    setBusy(true);
    const u = getUtm(), track = mayTrack();
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || getFirstTouch()[k] || '']).filter(([, v]) => v));
    try {
      const r = await fetch('/api/course/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course: slug, amount, email, utm, track, landing: window.location.pathname, ...(track ? { fbc: cookie('_fbc') || (u.fbclid ? `fb.1.${Date.now()}.${u.fbclid}` : ''), fbp: cookie('_fbp') } : {}) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.url) { setErr(j.error || 'That couldn’t go through just now. Please try again in a minute.'); setBusy(false); return; }
      trackCheckout(j.free ? 'register_free' : 'checkout_event', slug);
      await new Promise(res => setTimeout(res, 350));
      window.location.href = j.url;
    } catch { setErr('That couldn’t go through just now. Check your connection and try again.'); setBusy(false); }
  }
  return (
    <dialog ref={dlg} className="mrp-dlg" aria-labelledby="mrp-title" onClick={e => { if (e.target === dlg.current && !busy) dlg.current.close(); }}>
      <form className="mrp-box" onSubmit={go} noValidate>
        <button type="button" className="mrp-x" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
        <span className="mr-label">Pay what you can</span>
        <h2 id="mrp-title">Save your place</h2>
        <fieldset className="mrp-amts">
          <legend>Your contribution</legend>
          {fixed.map(t => { const v = String(tierAmount(t.price)); return (
            <label key={t.name} className={`mrp-chip${pick === v ? ' on' : ''}`}>
              <input type="radio" name="mrp-amt" value={v} checked={pick === v} onChange={() => setPick(v)} />
              <b>{t.price}</b><span>{t.name}{t.suggested ? ' · suggested' : ''}</span>
            </label>); })}
          <label className={`mrp-chip mrp-chip-other${pick === 'other' ? ' on' : ''}`}>
            <input type="radio" name="mrp-amt" value="other" checked={pick === 'other'} onChange={() => setPick('other')} />
            <b className="mrp-amt"><span aria-hidden="true">$</span><input type="number" inputMode="decimal" min="0" step="1" placeholder="0" aria-label="Another amount, in US dollars" value={other}
              onFocus={() => setPick('other')} onChange={e => { setPick('other'); setOther(e.target.value); }} /></b>
            <span>{open?.name || 'Another amount'}{open?.text ? `: ${open.text.split('.')[0].replace(/^./, c => c.toLowerCase())}.` : ''}</span>
          </label>
        </fieldset>
        <label className="mrp-email"><span>Your email</span>
          <input ref={first} type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          <small>Your Zoom links and the schedule go to this address.</small>
        </label>
        {!free && addons.length > 0 && <p className="mrp-next">On the next page you can add {list(addons)}, each at a special price.</p>}
        {err && <p className="mrp-err" role="alert">{err}</p>}
        <button type="submit" className="mr-btn mr-btn-indigo mrp-go" disabled={busy}>
          {busy ? 'One moment…' : free ? 'Save my place as a guest' : Number.isFinite(amount) && amount > 0 ? `Continue to payment · ${money(amount)}` : 'Continue to payment'}
        </button>
        <p className="mrp-fine">{free ? 'No payment needed. Please come anyway.' : 'Secure payment by Stripe: card, Apple Pay, Google Pay. Refund requests within 30 days are fully honored.'}</p>
      </form>
    </dialog>
  );
}
