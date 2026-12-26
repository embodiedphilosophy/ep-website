'use client';
import { useId, useState } from 'react';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackCheckout } from './Tracking';

// The pay-what-you-can form for a course sold through our own Stripe checkout (lib/purchases/stripecourse.js). The amount is chosen
// here (the three suggestions or any other), the course's offer can be ticked in at its new-student price (an order bump), then one
// Stripe payment. The server sets every price (/api/course/checkout); this only says what was chosen.
const cookie = n => { try { return document.cookie.split('; ').find(c => c.startsWith(`${n}=`))?.slice(n.length + 1) || ''; } catch { return ''; } };
function mayTrack() {
  try { const c = localStorage.getItem('ep-consent'); if (c === 'granted') return true; if (c === 'denied') return false; } catch {}
  return typeof window !== 'undefined' && !!window.fbq;
}

// fixedPrice: outside the course's pay-what-you-can window, its regular price (a number): no amount to choose, the server charges it.
export default function StripePay({ f, tiers, fixedPrice = null }) {
  const o = f.o, uid = useId(), [community, suggested, supporter] = tiers, min = f.min || 1;
  const [pick, setPick] = useState(String(suggested)), [other, setOther] = useState(''), [bump, setBump] = useState(false), [two, setTwo] = useState(false);
  const [email, setEmail] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const amount = fixedPrice ?? (pick === 'other' ? Number(other) : Number(pick));
  const offerPrice = Number(o.price.replace(/[^0-9.]/g, ''));
  // A course in two parts (f.part2): the amount chosen is for Part 1; Part 2 has its own tick-box, and is already inside an offer that holds it
  const p2 = f.part2, inOffer = !!p2 && bump && !!o.partTwoInside?.includes(f.slug), withTwo = !!p2 && two && !inOffer;
  const total = (Number.isFinite(amount) && amount > 0 ? amount : 0) + (withTwo ? p2.price : 0) + (bump ? offerPrice : 0);
  const money = n => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
  async function pay(e) {
    e.preventDefault();
    if (busy) return;
    setErr('');
    if (!(amount >= min)) { setErr(`Please choose an amount of at least $${min}.`); return; }
    setBusy(true);
    const u = getUtm(), track = mayTrack();
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || getFirstTouch()[k] || '']).filter(([, v]) => v));
    try {
      const r = await fetch('/api/course/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course: f.slug, amount, bump, ...(p2 ? { bumps: [withTwo && 'part2', bump && 'offer'].filter(Boolean) } : {}), email, utm, track, landing: window.location.pathname, ...(track ? { fbc: cookie('_fbc') || (u.fbclid ? `fb.1.${Date.now()}.${u.fbclid}` : ''), fbp: cookie('_fbp') } : {}) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.url) { setErr(j.error || 'The checkout couldn’t be opened just now. Please try again in a minute.'); setBusy(false); return; }
      trackCheckout(bump ? 'checkout_bump' : 'checkout_course', f.slug);
      await new Promise(res => setTimeout(res, 350));
      window.location.href = j.url;
    } catch { setErr('The checkout couldn’t be opened just now. Check your connection and try again.'); setBusy(false); }
  }
  const tier = (v, title, note, tag) => (
    <button type="button" key={v} className={`fn-tier fn-pick${pick === String(v) ? ' on' : ''}`} aria-pressed={pick === String(v)} onClick={() => setPick(String(v))}>
      {tag && <span className="tag">{tag}</span>}<h3>{title}</h3><div className="amt">{money(v)}</div><p>{note}</p>
    </button>);
  return (
    <form className="fn-pay" onSubmit={pay} noValidate>
      {fixedPrice ? <div className="fn-fixed"><b>{f.title}</b><span>{money(fixedPrice)}</span></div> : <>
      <div className="fn-tiers">
        {tier(community, 'Community', 'A meaningful offering when money is tight.')}
        {tier(suggested, 'Your place', p2 ? 'Our suggested offering for Part 1.' : 'What the course costs us to offer.', 'Suggested')}
        {tier(supporter, 'Supporter', 'Covers your place and helps fund a scholarship.')}
      </div>
      <div className="fn-other">
        <label className={`fn-other-pick${pick === 'other' ? ' on' : ''}`}>
          <input type="radio" name={`amt-${uid}`} checked={pick === 'other'} onChange={() => setPick('other')} /> Another amount
        </label>
        <span className="fn-other-box"><span aria-hidden="true">$</span><input type="number" inputMode="decimal" min={min} step="1" placeholder={String(min)} aria-label="Another amount, in US dollars" value={other}
          onFocus={() => setPick('other')} onChange={e => { setPick('other'); setOther(e.target.value); }} /></span>
        <span className="fn-small">From ${min}. {p2 ? 'Everyone receives the same Part 1.' : 'Everyone receives the same course.'}</span>
      </div></>}
      {p2 && <>
        <label className={`fn-part2${withTwo || inOffer ? ' on' : ''}`}>
          <input type="checkbox" checked={withTwo || inOffer} disabled={inOffer} onChange={e => setTwo(e.target.checked)} />
          <span className="fn-bump-text">
            <span className="fn-part2-tag">Complete the course</span>
            <span className="fn-bump-head"><b>{inOffer ? 'Part 2 is included in the Toolkit' : `Continue with Part 2 for ${money(p2.price)}`}</b></span>
            <span>{inOffer ? 'You’ll have both parts, so there’s nothing more to add.' : `The amount above is for Part 1 (${p2.partOneLength}). Part 2 picks up where it ends: ${p2.length} more with ${f.teacher}, and the course is whole.`}</span>
          </span>
        </label>
        <p className="fn-extra-h">Go further <span>Optional: a larger collection of workshops</span></p>
      </>}
      <label className={`fn-bump${bump ? ' on' : ''}`}>
        <input type="checkbox" checked={bump} onChange={e => setBump(e.target.checked)} />
        <span className="fn-bump-text">
          <span className="fn-bump-head"><b>Add {o.short} for {o.price}</b>{o.usual && <> <s>{o.usual}</s></>}</span>
          <span>{o.turn.charAt(0).toUpperCase() + o.turn.slice(1)}.{f.offerNote ? f.offerNote : o.key === 'toolkit' ? ' It includes this course, plus seven more workshops from our teacher training.' : o.key === 'opensessions' ? ' Live on Zoom or on demand, the sessions already held included.' : ''}{o.usual ? ' The new-student price, for 72 hours after you enroll.' : ' Lifetime access in Circle.'}</span>
        </span>
      </label>
      <label className="fn-email"><span>Your email</span>
        <input type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <small>Your invitation to the course in Circle goes here.</small>
      </label>
      {err && <p className="fn-err" role="alert">{err}</p>}
      <button type="submit" className="fn-btn fn-btn-p fn-paybtn" disabled={busy}>{busy ? 'Opening the secure checkout…' : total ? `Continue to payment · ${money(total)}` : 'Continue to payment'}</button>
      <p className="fn-small">Secure payment by Stripe: card, Apple Pay, Google Pay. Refund requests within 30 days are fully honored.</p>
    </form>
  );
}
