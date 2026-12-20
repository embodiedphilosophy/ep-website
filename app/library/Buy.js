'use client';
import { useRef, useState } from 'react';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackCheckout } from '@/components/Tracking';

// A buy button in the library: one Saturday ($79) or all eight (the price the page worked out for this person). A small popup asks
// for the email (filled in when we know it), then our own Stripe checkout (/api/course/checkout sets the price, never this page).
const cookie = n => { try { return document.cookie.split('; ').find(c => c.startsWith(`${n}=`))?.slice(n.length + 1) || ''; } catch { return ''; } };
function mayTrack() {
  try { const c = localStorage.getItem('ep-consent'); if (c === 'granted') return true; if (c === 'denied') return false; } catch {}
  return typeof window !== 'undefined' && !!window.fbq;
}

// `addOn` (optional): one tickable extra, { key, name, text, price, usual }, sent as a bump; `landing`: the page it was bought from.
export default function Buy({ course, amount, label, title, line, price, email: known = '', className = 'lib-btn', children, addOn = null, landing = '/library', eyebrow = 'Add to your library' }) {
  const dlg = useRef(null);
  const [email, setEmail] = useState(known), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [extra, setExtra] = useState(false);
  const base = Number(String(price).replace(/[^0-9.]/g, '')) || 0;
  const total = extra && addOn ? `$${(base + addOn.price).toLocaleString('en-US')}` : price;
  const open = () => { setErr(''); dlg.current?.showModal?.(); };
  async function go(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErr('');
    const u = getUtm(), track = mayTrack();
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || getFirstTouch()[k] || '']).filter(([, v]) => v));
    try {
      const r = await fetch('/api/course/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course, amount, bumps: extra && addOn ? [addOn.key] : [], email, utm, track, landing, ...(track ? { fbc: cookie('_fbc') || (u.fbclid ? `fb.1.${Date.now()}.${u.fbclid}` : ''), fbp: cookie('_fbp') } : {}) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.url) { setErr(j.error || 'That couldn’t go through just now. Please try again in a minute.'); setBusy(false); return; }
      trackCheckout('checkout_event', course);
      window.location.href = j.url;
    } catch { setErr('That couldn’t go through just now. Check your connection and try again.'); setBusy(false); }
  }
  return (
    <>
      <button type="button" className={className} onClick={open}>{children || label}</button>
      <dialog ref={dlg} className="lib-dlg" aria-label={title} onClick={e => { if (e.target === dlg.current && !busy) dlg.current.close(); }}>
        <form onSubmit={go} noValidate>
          <button type="button" className="lib-x" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
          <span className="lib-eb">{eyebrow}</span>
          <h2>{title}</h2>
          <p className="lib-dlg-line">{line}</p>
          <div className="lib-dlg-sum"><b>{title}</b><span>{price}</span></div>
          {addOn && <label className="lib-dlg-add"><input type="checkbox" checked={extra} onChange={e => setExtra(e.target.checked)} />
            <span><b>Add the {addOn.name} · ${addOn.price}</b> <s>${addOn.usual}</s><br />{addOn.text}</span></label>}
          <label className="lib-dlg-email"><span>Your email</span>
            <input type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} /></label>
          {err && <p className="lib-err" role="alert">{err}</p>}
          <button type="submit" className="lib-btn lib-btn-p" disabled={busy}>{busy ? 'Opening the secure checkout…' : `Continue to payment · ${total}`}</button>
          <p className="lib-small">Secure payment by Stripe. Refund requests within 30 days are fully honored.</p>
        </form>
      </dialog>
    </>
  );
}
