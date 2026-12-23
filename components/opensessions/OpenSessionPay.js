'use client';
import { useEffect, useRef, useState } from 'react';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackCheckout } from '../Tracking';
import './osp.css';

// An SLBT Workshop sold through our own Stripe checkout (lib/purchases/stripecourse.js openSessionItem). Every "Save your seat" button
// on the page (SeatButton) opens one popup (SeatDialog): this session or all eight, the earlier sessions' recordings and the Yoga
// Philosophy Certificate as add-ons, and an email. Then Stripe's checkout for the whole order. The server sets every price
// (/api/course/checkout); this only says what was chosen.
const OPEN = 'ospay:open';
const cookie = n => { try { return document.cookie.split('; ').find(c => c.startsWith(`${n}=`))?.slice(n.length + 1) || ''; } catch { return ''; } };
function mayTrack() {
  try { const c = localStorage.getItem('ep-consent'); if (c === 'granted') return true; if (c === 'denied') return false; } catch {}
  return typeof window !== 'undefined' && !!window.fbq;
}
const money = n => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

export function SeatButton({ className = 'btn btn-primary', all = false, children }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new CustomEvent(OPEN, { detail: { all } }))}>{children}</button>;
}

// offer: { slug, title, when, seat, all, allUsual, count, earlier: [{ key, name, text, price }], yp: { key, name, text, price, usual } }
export function SeatDialog({ offer }) {
  const dlg = useRef(null), first = useRef(null);
  const [plan, setPlan] = useState('one'), [added, setAdded] = useState([]);
  const [email, setEmail] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  useEffect(() => {
    const show = e => {
      if (e.detail?.all) setPlan('all');
      setErr('');
      if (dlg.current?.showModal && !dlg.current.open) dlg.current.showModal();
      setTimeout(() => { first.current?.focus({ preventScroll: true }); dlg.current?.scrollTo?.(0, 0); }, 30);
    };
    window.addEventListener(OPEN, show);
    return () => window.removeEventListener(OPEN, show);
  }, []);
  const toggle = k => { setErr(''); setAdded(a => a.includes(k) ? a.filter(x => x !== k) : [...a, k]); };
  const all = plan === 'all';
  const earlier = all ? [] : offer.earlier.filter(x => added.includes(x.key));
  const yp = added.includes(offer.yp.key);
  const base = all ? offer.all : offer.seat;
  const total = base + earlier.reduce((t, x) => t + x.price, 0) + (yp ? offer.yp.price : 0);
  const saveAll = offer.allUsual - offer.all;
  async function go(e) {
    e.preventDefault();
    if (busy) return;
    setErr('');
    setBusy(true);
    const u = getUtm(), track = mayTrack();
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || getFirstTouch()[k] || '']).filter(([, v]) => v));
    const bumps = [...(all ? ['all'] : earlier.map(x => x.key)), ...(yp ? [offer.yp.key] : [])];
    try {
      const r = await fetch('/api/course/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course: offer.slug, amount: offer.seat, bumps, email, utm, track, landing: window.location.pathname, ...(track ? { fbc: cookie('_fbc') || (u.fbclid ? `fb.1.${Date.now()}.${u.fbclid}` : ''), fbp: cookie('_fbp') } : {}) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.url) { setErr(j.error || 'That couldn’t go through just now. Please try again in a minute.'); setBusy(false); return; }
      trackCheckout('checkout_event', offer.slug);
      await new Promise(res => setTimeout(res, 350));
      window.location.href = j.url;
    } catch { setErr('That couldn’t go through just now. Check your connection and try again.'); setBusy(false); }
  }
  return (
    <dialog ref={dlg} className="osp-dlg" aria-labelledby="osp-title" onClick={e => { if (e.target === dlg.current && !busy) dlg.current.close(); }}>
      <form className="osp-box" onSubmit={go} noValidate>
        <button type="button" className="osp-x" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
        <span className="osp-eyebrow">Save your seat</span>
        <h2 id="osp-title">{offer.title}</h2>
        <p className="osp-when">{offer.when}</p>

        <fieldset className="osp-plans">
          <legend>Your ticket</legend>
          <label className={`osp-plan${!all ? ' on' : ''}`}>
            <input ref={first} type="radio" name="osp-plan" checked={!all} onChange={() => setPlan('one')} />
            <span className="osp-plan-body"><b>This session</b><small>Live on Zoom, then the recording in your library for {offer.replayDays} days.</small></span>
            <span className="osp-price"><b>{money(offer.seat)}</b></span>
          </label>
          <label className={`osp-plan${all ? ' on' : ''}`}>
            <input type="radio" name="osp-plan" checked={all} onChange={() => setPlan('all')} />
            <span className="osp-plan-body"><b>All {offer.count} SLBT Workshops</b><small>Every Saturday of the year, live or on demand: this one, the recordings so far, and every session still to come.</small></span>
            <span className="osp-price"><b>{money(offer.all)}</b><s>{money(offer.allUsual)}</s>{saveAll > 0 && <em>Save {money(saveAll)}</em>}</span>
          </label>
        </fieldset>

        {(!all && offer.earlier.length > 0) || offer.yp ? (
          <fieldset className="osp-adds">
            <legend>Add to your order</legend>
            {!all && offer.earlier.map(x => { const on = added.includes(x.key); return (
              <label key={x.key} className={`osp-add${on ? ' on' : ''}`}>
                <input type="checkbox" checked={on} onChange={() => toggle(x.key)} />
                <span className="osp-box-tick" aria-hidden="true">{on ? '✓' : '+'}</span>
                <span className="osp-add-body"><b>{x.name}</b><small>{x.text}</small></span>
                <span className="osp-price"><b>{money(x.price)}</b></span>
              </label>); })}
            <label className={`osp-add${yp ? ' on' : ''}`}>
              <input type="checkbox" checked={yp} onChange={() => toggle(offer.yp.key)} />
              <span className="osp-box-tick" aria-hidden="true">{yp ? '✓' : '+'}</span>
              <span className="osp-add-body"><b>{offer.yp.name}</b><small>{offer.yp.text}</small></span>
              <span className="osp-price"><b>{money(offer.yp.price)}</b><s>{money(offer.yp.usual)}</s></span>
            </label>
          </fieldset>
        ) : null}

        <label className="osp-email"><span>Your email</span>
          <input type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          <small>Your Circle invitation and the Zoom link go to this address.</small>
        </label>
        {err && <p className="osp-err" role="alert">{err}</p>}
        <button type="submit" className="btn btn-primary osp-go" disabled={busy}>{busy ? 'One moment…' : `Continue to payment · ${money(total)}`}</button>
        <p className="osp-fine">Secure payment by Stripe: card, Apple Pay, Google Pay. Refund requests within 30 days are fully honored.</p>
      </form>
    </dialog>
  );
}
