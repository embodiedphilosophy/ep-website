'use client';
import { useEffect, useRef, useState } from 'react';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackCheckout } from './Tracking';

// A single ticket to a Wisdom School lecture, on our own Stripe checkout (lib/lectures/tickets.js). Every "Reserve" button on the
// Wisdom School page (TicketButton) opens one popup (TicketDialog): the ticket, up to three add-ons, an email, then Stripe's
// checkout for the whole order. The server sets every price (/api/course/checkout); this only says what was chosen.
const OPEN = 'lecture-ticket:open';
const cookie = n => { try { return document.cookie.split('; ').find(c => c.startsWith(`${n}=`))?.slice(n.length + 1) || ''; } catch { return ''; } };
function mayTrack() {
  try { const c = localStorage.getItem('ep-consent'); if (c === 'granted') return true; if (c === 'denied') return false; } catch {}
  return typeof window !== 'undefined' && !!window.fbq;
}
const money = n => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

export function TicketButton({ className = 'a-b a-ghost', children }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new CustomEvent(OPEN))}>{children}</button>;
}

// offer: lib/lectures/tickets.js ticketOffer()
export function TicketDialog({ offer, memberUrl, memberPrice }) {
  const dlg = useRef(null), first = useRef(null);
  const [added, setAdded] = useState([]), [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  useEffect(() => {
    const show = () => {
      setErr('');
      if (dlg.current?.showModal && !dlg.current.open) dlg.current.showModal();
      setTimeout(() => { first.current?.focus({ preventScroll: true }); dlg.current?.scrollTo?.(0, 0); }, 30);
    };
    window.addEventListener(OPEN, show);
    // An ad or email can open it straight away: /wisdom-school?event=E053#ticket
    if (typeof window !== 'undefined' && window.location.hash === '#ticket') setTimeout(show, 400);
    return () => window.removeEventListener(OPEN, show);
  }, []);
  if (!offer) return null;
  const toggle = k => { setErr(''); setAdded(a => a.includes(k) ? a.filter(x => x !== k) : [...a, k]); };
  const total = offer.price + offer.bumps.filter(b => added.includes(b.key)).reduce((t, b) => t + b.price, 0);
  async function go(e) {
    e.preventDefault();
    if (busy) return;
    setErr('');
    setBusy(true);
    const u = getUtm(), track = mayTrack();
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || getFirstTouch()[k] || '']).filter(([, v]) => v));
    try {
      const r = await fetch('/api/course/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course: offer.slug, amount: offer.price, bumps: added, email, utm, track, landing: window.location.pathname, ...(track ? { fbc: cookie('_fbc') || (u.fbclid ? `fb.1.${Date.now()}.${u.fbclid}` : ''), fbp: cookie('_fbp') } : {}) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.url) { setErr(j.error || 'That couldn’t go through just now. Please try again in a minute.'); setBusy(false); return; }
      trackCheckout('checkout_event', offer.slug);
      await new Promise(res => setTimeout(res, 350));
      window.location.href = j.url;
    } catch { setErr('That couldn’t go through just now. Check your connection and try again.'); setBusy(false); }
  }
  return (
    <dialog ref={dlg} className="lt-dlg" aria-labelledby="lt-title" onClick={e => { if (e.target === dlg.current && !busy) dlg.current.close(); }}>
      <style>{CSS}</style>
      <form className="lt-box" onSubmit={go} noValidate>
        <button type="button" className="lt-x" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
        <p className="lt-lbl"><span className="lt-red">●</span>&nbsp; Reserve your seat</p>
        <h2 id="lt-title">{offer.title}</h2>
        <p className="lt-when">{offer.when}{offer.teachers ? ` · with ${offer.teachers}` : ''}</p>

        <div className="lt-ticket">
          <div><b>Your ticket</b><small>The live lecture on Zoom, your link by email an hour before, and the recording for {offer.days} days afterwards.</small></div>
          <span className="lt-price"><b>{money(offer.price)}</b></span>
        </div>

        {offer.bumps.length > 0 && (
          <fieldset className="lt-adds">
            <legend>Add to your order</legend>
            {offer.bumps.map((b, i) => { const on = added.includes(b.key); return (
              <label key={b.key} className={`lt-add${on ? ' on' : ''}`}>
                <input ref={i === 0 ? first : undefined} type="checkbox" checked={on} onChange={() => toggle(b.key)} />
                <span className="lt-tick" aria-hidden="true">{on ? '✓' : '+'}</span>
                <span className="lt-add-body"><b>{b.name}</b><small>{b.text}</small></span>
                <span className="lt-price"><b>{money(b.price)}</b>{b.usual > b.price && <s>{money(b.usual)}</s>}</span>
              </label>); })}
          </fieldset>
        )}

        <label className="lt-email"><span>Your email</span>
          <input type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          <small>Your Zoom link and the recording come to this address.</small>
        </label>
        {err && <p className="lt-err" role="alert">{err}</p>}
        <button type="submit" className="lt-go" disabled={busy}>{busy ? 'One moment…' : `Continue to payment · ${money(total)}`}</button>
        <p className="lt-fine">Secure payment by Stripe: card, Apple Pay, Google Pay. Refund requests within 30 days are fully honored.</p>
        {memberUrl && <p className="lt-member">Coming back next month too? <a href={memberUrl}>Wisdom School is {memberPrice || 'a monthly membership'}</a>: this lecture, every lecture of the year, Meditation Mondays and the recordings to keep.</p>}
      </form>
    </dialog>
  );
}

const CSS = `
.lt-dlg{position:fixed;inset:0;margin:auto;height:fit-content;overflow:auto;border:0;padding:0;max-width:560px;width:calc(100% - 24px);max-height:calc(100dvh - 24px);background:#EEE9DE;color:#16140F;box-shadow:0 30px 80px rgba(0,0,0,.35)}
.lt-dlg::backdrop{background:rgba(15,14,12,.62)}
.lt-box{position:relative;padding:30px 28px 24px;display:flex;flex-direction:column;gap:14px;font-family:'Newsreader','Cormorant Garamond',Georgia,serif}
.lt-x{position:absolute;top:10px;right:12px;border:0;background:none;font-size:28px;line-height:1;cursor:pointer;color:#5E584D}
.lt-lbl{margin:0;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#5E584D}
.lt-red{color:#D7341F}
.lt-box h2{margin:0;font-family:'Instrument Serif','Cormorant Garamond',serif;font-weight:400;font-size:clamp(28px,6vw,36px);line-height:1.05}
.lt-when{margin:0;color:#5E584D;font-size:16px}
.lt-ticket,.lt-add{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;padding:14px 16px;border:1px solid rgba(22,20,15,.18);background:#F7F3EA}
.lt-ticket{border-color:#16140F;background:#16140F;color:#EEE9DE}
.lt-ticket small{color:#C9C2B4}
.lt-ticket b,.lt-add b{display:block;font-size:17px}
.lt-ticket small,.lt-add small{display:block;font-size:14px;line-height:1.4;margin-top:3px}
.lt-add small{color:#5E584D}
.lt-adds{border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.lt-adds legend{font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#5E584D;margin-bottom:8px}
.lt-add{grid-template-columns:auto 1fr auto;cursor:pointer}
.lt-add input{position:absolute;opacity:0;width:1px;height:1px}
.lt-add.on{border-color:#D7341F;background:#FBF6EC}
.lt-add:focus-within{outline:2px solid #D7341F;outline-offset:2px}
.lt-tick{width:26px;height:26px;border:1px solid #16140F;display:grid;place-items:center;font-family:'IBM Plex Mono',monospace;font-size:14px}
.lt-add.on .lt-tick{background:#D7341F;border-color:#D7341F;color:#fff}
.lt-price{text-align:right;white-space:nowrap}
.lt-price b{font-size:18px}
.lt-price s{display:block;font-size:13px;color:#8A8274}
.lt-email{display:flex;flex-direction:column;gap:6px}
.lt-email span{font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#5E584D}
.lt-email input{font:inherit;font-size:17px;padding:12px 14px;border:1px solid #16140F;background:#fff}
.lt-email small{color:#5E584D;font-size:13px}
.lt-err{margin:0;color:#B3261E;font-size:15px}
.lt-go{font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:13px;letter-spacing:.1em;text-transform:uppercase;padding:16px 18px;border:0;background:#D7341F;color:#fff;cursor:pointer}
.lt-go[disabled]{opacity:.6;cursor:default}
.lt-fine,.lt-member{margin:0;font-size:14px;color:#5E584D;line-height:1.45}
.lt-member{border-top:1px solid rgba(22,20,15,.18);padding-top:12px}
.lt-member a{color:#16140F}
@media (max-width:480px){.lt-box{padding:26px 18px 20px}.lt-add{grid-template-columns:auto 1fr}.lt-add .lt-price{grid-column:2;text-align:left}}
`;
