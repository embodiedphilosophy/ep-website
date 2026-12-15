'use client';
import { useId, useRef, useState } from 'react';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackCheckout } from './Tracking';

// An "Enroll" button for a Kit checkout that asks for an email first (Dec 2026). Kit's checkout can't carry the ad that brought someone through
// to their purchase, so the email lets the site match the purchase to the ad afterwards (lib/attribution/store.js), and gives Meta its
// browser ids with the Purchase. Only kept when the visitor may be tracked: consent given, or a region that doesn't ask for it (the Meta Pixel
// is then running). Without JavaScript, or if anything fails, the button is a plain link to the checkout.
const cookie = n => { try { return document.cookie.split('; ').find(c => c.startsWith(`${n}=`))?.slice(n.length + 1) || ''; } catch { return ''; } };
function mayTrack() {
  try { const c = localStorage.getItem('ep-consent'); if (c === 'granted') return true; if (c === 'denied') return false; } catch {}
  return typeof window !== 'undefined' && !!window.fbq;   // the Pixel loads by itself only where consent isn't asked for
}
function fbcOf(u) {
  const have = cookie('_fbc');
  if (have) return have;
  return u.fbclid ? `fb.1.${Date.now()}.${u.fbclid}` : '';
}

export default function EmailFirstCheckout({ href, className, children, title = 'Where should we send your course?', text = 'Your course invitation goes to this address. Next you’ll choose your amount on our secure checkout.' }) {
  const dlg = useRef(null), uid = useId(), titleId = `efc-title-${uid}`, emailId = `efc-email-${uid}`;
  const [email, setEmail] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const open = e => { if (!dlg.current?.showModal) return; e.preventDefault(); setErr(''); dlg.current.showModal(); };
  async function go(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErr('');
    const u = getUtm(), track = mayTrack();
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || getFirstTouch()[k] || '']).filter(([, v]) => v));
    try {
      const r = await fetch('/api/checkout/start', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, checkout: href, utm, track, landing: window.location.pathname, ...(track ? { fbc: fbcOf(u), fbp: cookie('_fbp') } : {}) }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 400 && j.error && /email/i.test(j.error)) { setErr(j.error); setBusy(false); return; }
      trackCheckout('checkout_email', href);   // went on past the email step (Vercel Analytics, no person)
      // Leaving the page at once cancelled this event's request: none was ever recorded (Dec 2026). A short wait lets it go out.
      await new Promise(res => setTimeout(res, 350));
      window.location.href = r.ok && j.url ? j.url : href;
    } catch { window.location.href = href; }
  }
  return (
    <>
      <a className={className} href={href} onClick={open}>{children}</a>
      <dialog ref={dlg} className="efc" aria-labelledby={titleId} onClick={e => { if (e.target === dlg.current) dlg.current.close(); }}>
        <form onSubmit={go} className="efc-box">
          <button type="button" className="efc-x" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
          <h3 id={titleId}>{title}</h3>
          <p>{text}</p>
          <label className="efc-label" htmlFor={emailId}>Your email</label>
          <input id={emailId} type="email" required autoComplete="email" inputMode="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
          {err && <p className="efc-err" role="alert">{err}</p>}
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'One moment…' : 'Continue to checkout'}</button>
          <p className="efc-small">Please use the same email at checkout.</p>
        </form>
      </dialog>
    </>
  );
}
