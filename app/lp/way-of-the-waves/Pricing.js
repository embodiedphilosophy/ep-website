'use client';
import { useEffect, useRef, useState } from 'react';
import { planChoices, stripePlans, todayInNewYork, flightFor } from '@/lib/retreat/rules';
import { track as pixel } from '@/lib/track';
import { trackCheckout } from '@/components/Tracking';
import { getUtm, getFirstTouch } from '@/lib/utm';

// Meta's browser ids go with the hold when the visitor may be tracked (consent given, or a region that doesn't ask for it), so the
// Purchase sent after the Stripe payment (lib/retreat/bookings.js) can be matched to the ad. Same rules as components/EmailFirstCheckout.js.
const cookie = n => { try { return document.cookie.split('; ').find(c => c.startsWith(`${n}=`))?.slice(n.length + 1) || ''; } catch { return ''; } };
function mayTrack() {
  try { const c = localStorage.getItem('ep-consent'); if (c === 'granted') return true; if (c === 'denied') return false; } catch {}
  return typeof window !== 'undefined' && !!window.fbq;
}
function adIds() {
  const u = { ...getFirstTouch(), ...getUtm() };
  const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || '']).filter(([, v]) => v));
  if (!mayTrack()) return { utm };
  const fbc = cookie('_fbc') || (u.fbclid ? `fb.1.${Date.now()}.${u.fbclid}` : '');
  return { utm, track: true, fbc, fbp: cookie('_fbp'), landing: window.location.pathname };
}

// The live "Choose your room" section: places left per room type (from the Retreat Places and Retreat Bookings
// tabs, through /api/retreat/availability) and the Reserve form, which holds a place and sends the guest on to
// the Kit deposit checkout. See lib/retreat/bookings.js.
const RETREAT = 'way-of-the-waves';
const COPY = {
  triple: { tag: 'Best value', text: 'Three guests sharing a room with three separate beds and its own bathroom. Book the whole room for you and two friends (three separate beds; each of you pays per person), or come on your own and we’ll place you with two fellow retreatants.', cta: 'Reserve a triple' },
  double: { tag: 'Most popular', text: 'Two guests sharing a room with two separate beds and its own bathroom. Book the whole room for you and a friend or partner (each of you pays per person), or come on your own and we’ll match you with a fellow retreatant.', cta: 'Reserve a shared room', feature: true },
  private: { tag: 'Limited', text: 'A room and bathroom to yourself, with one queen bed: Treehouse Canopy or Las Brisas.', cta: 'Reserve a private room' },
  suite: { tag: 'Limited', text: 'Olas One to yourself: two queen beds, a covered patio with a couch and hammock, and the closest room to the beach.', cta: 'Reserve the suite' },
};
// Room types shown together on one card, with a toggle between them (the types stay separate for places,
// prices and checkout). Other room types get a card each.
const GROUPS = [{ key: 'private', title: 'Private accommodation', types: ['private', 'suite'] }];
const TOGGLE = { private: 'Room', suite: 'Suite' };
function cardsOf(rooms) {
  const out = [], used = new Set();
  for (const r of rooms) {
    if (used.has(r.room_type)) continue;
    const g = GROUPS.find(x => x.types.includes(r.room_type));
    const members = g ? g.types.map(t => rooms.find(x => x.room_type === t)).filter(Boolean) : [r];
    members.forEach(m => used.add(m.room_type));
    out.push({ key: g ? g.key : r.room_type, title: g && members.length > 1 ? g.title : '', members });
  }
  return out;
}
const usd = n => `$${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: Number(n) % 1 ? 2 : 0 })}`;
const shortDate = d => { const t = Date.parse(`${d}T12:00:00`); return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''; };
const longDate = d => { const t = Date.parse(`${d}T12:00:00`); return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''; };

function placesLine(r) {
  if (!r.places) return '';
  if (r.left <= 0) return 'Full';
  const rooms = n => `${n} ${n === 1 ? 'room' : 'rooms'}`;
  if (!r.groupSize) return r.places === r.rooms ? `${r.left} of ${rooms(r.places)} left` : `${r.left} of ${r.places} places left`;
  return `${r.left} of ${r.places} places left · ${rooms(r.rooms)}`;
}

export default function Pricing({ initial }) {
  const [rooms, setRooms] = useState(initial || []);
  const [open, setOpen] = useState(null); // room_type whose form is showing
  const [pick, setPick] = useState({}); // group key → the member room_type shown (e.g. private: 'suite')
  const [code, setCode] = useState(''); // a private deposit code from the link (?code=WAVES500), if any
  useEffect(() => {
    let live = true, c = '';
    // Kept in this browser for a day, so a guest who cancels the checkout and comes back still has it
    try {
      c = (new URLSearchParams(window.location.search).get('code') || '').trim().slice(0, 40);
      if (c) localStorage.setItem('ww-code', JSON.stringify({ c, at: Date.now() }));
      else { const k = JSON.parse(localStorage.getItem('ww-code') || 'null'); if (k?.c && Date.now() - k.at < 864e5) c = k.c; }
    } catch {}
    setCode(c);
    const load = () => fetch(`/api/retreat/availability?retreat=${RETREAT}${c ? `&code=${encodeURIComponent(c)}` : ''}`, { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null).then(j => { if (live && j?.rooms?.length) setRooms(j.rooms); }).catch(() => {});
    load();
    const t = setInterval(load, 60000);
    return () => { live = false; clearInterval(t); };
  }, []);

  const any = rooms[0];
  const early = any && any.tier === 'early' && any.earlyUntil ? longDate(any.earlyUntil) : '';
  const due = any?.balanceDue ? longDate(any.balanceDue) : '';
  const special = rooms.find(r => r.code); // the code worked: a smaller deposit for this guest

  return (
    <section className="ww-pricing" id="pricing">
      <div className="ww-wrap">
        <p className="ww-eyebrow">Reserve</p>
        <h2>Choose your <em>room</em></h2>
        <p className="ww-lede" style={{ marginTop: 16 }}>
          Every room has its own bathroom (see <a href="#rooms">the rooms</a>). Come with a friend or partner, or let us pair you with a roommate.
          {early ? ` Early rates apply until ${early}.` : ''}
        </p>
        {special && <p className="ww-left" style={{ marginTop: 16 }}><span aria-hidden="true" />Your private early-bird offer is applied: a {usd(special.deposit)} deposit instead of {usd(special.depositStandard)}. The room price stays the same.</p>}
        <div className="ww-rooms">
          {cardsOf(rooms).map(card => {
            const r = card.members.find(m => m.room_type === pick[card.key]) || card.members.find(m => !(m.places > 0 && m.left <= 0)) || card.members[0];
            const c = COPY[r.room_type] || { tag: '', text: '', cta: `Reserve ${r.label}` };
            const full = r.places > 0 && r.left <= 0;
            const line = placesLine(r);
            return (
              <article key={card.key} className={`ww-room${c.feature ? ' ww-feature' : ''}`}>
                {c.tag && <span className="ww-tag">{c.tag}</span>}
                <h3>{card.title || r.label}</h3>
                {card.members.length > 1 && (
                  <div className="ww-toggle" role="radiogroup" aria-label={card.title}>
                    {card.members.map(m => (
                      <button key={m.room_type} type="button" role="radio" aria-checked={m === r} className={m === r ? 'ww-on' : ''}
                        onClick={() => { setPick(p => ({ ...p, [card.key]: m.room_type })); if (open && open !== m.room_type && card.members.some(x => x.room_type === open)) setOpen(null); }}>
                        {TOGGLE[m.room_type] || m.label}
                      </button>
                    ))}
                  </div>
                )}
                <p className="ww-price">{usd(r.price)}<span>per person</span></p>
                {r.tier === 'early' && r.priceStandard > r.price && (
                  <p className="ww-early">Early rate{early ? ` · ${usd(r.priceStandard)} after ${early}` : ` · ${usd(r.priceStandard)} later`}</p>
                )}
                {line && <p className={`ww-left${full ? ' ww-full' : r.left <= 2 && r.left < r.places ? ' ww-few' : ''}`}><span aria-hidden="true" />{line}</p>}
                <p>{c.text}</p>
                {full ? (
                  <p className="ww-wait">This room type is full. Write to <a href="mailto:Patricia@lovesurfyoga.com?subject=Way%20of%20the%20Waves%20waitlist">Patricia@lovesurfyoga.com</a> to join the waitlist.</p>
                ) : !r.open ? (
                  <button className="ww-btn ww-ghost" type="button" disabled>Reservations open soon</button>
                ) : open === r.room_type ? (
                  <ReserveForm room={r} code={r.code ? code : ''} onClose={() => setOpen(null)} onFull={() => setRooms(rs => rs.map(x => x.room_type === r.room_type ? { ...x, left: 0 } : x))} />
                ) : (
                  <button className={`ww-btn${c.feature ? '' : ' ww-ghost'}`} type="button" onClick={() => setOpen(r.room_type)}>{c.cta}</button>
                )}
              </article>
            );
          })}
        </div>
        <div className="ww-terms">
          <div><b>Deposit</b>A {usd(special ? special.deposit : any?.deposit || 750)} non-refundable deposit books your place.</div>
          <div><b>Balance</b>{due ? `Pay the balance in full, or in up to 3 monthly payments, by ${due}. We’ll email you the options after your deposit.` : 'We’ll email you the options for paying the balance after your deposit.'}</div>
          <div><b>Cancellation</b>Deposits are non-refundable. We strongly recommend travel insurance.</div>
        </div>
      </div>
    </section>
  );
}

function ReserveForm({ room, code, onClose, onFull }) {
  const size = room.groupSize || 0; // people per room when it can be booked whole (triple 3, double 2)
  const shared = size > 1;
  const canGroup = shared && room.groupRooms > 0;
  const canSolo = !shared || room.soloLeft > 0;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mode, setMode] = useState(canSolo ? 'solo' : 'group'); // shared rooms: 'solo' (placed with others) or 'group'
  const [friends, setFriends] = useState(() => Array(Math.max(0, size - 1)).fill(''));
  const flightAddon = room.stripe ? flightFor(RETREAT) : null; // optional domestic flight, added to the balance
  const [flight, setFlight] = useState(false);
  const total = (room.price || 0) + (flight && flightAddon ? flightAddon.price : 0);
  const balance = Math.max(0, (room.price || 0) - (room.deposit || 0));
  // Stripe (room.stripe): one checkout, deposit now + monthly payments (n ≥ 1) or the whole price now (n = 0).
  // Kit: the deposit now, then the rest in full (n = 1) or 2–3 monthly payments set up straight after.
  const plans = room.stripe ? stripePlans(total, room.deposit || 0, todayInNewYork(), room.balanceDue) : planChoices(balance, todayInNewYork(), room.balanceDue);
  const [payments, setPayments] = useState(plans[plans.length - 1].n); // the longest plan that still finishes in time
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const first = useRef(null);
  useEffect(() => { first.current?.focus(); }, []);
  const id = `ww-${room.room_type}`;
  const group = canGroup && mode === 'group';
  const pair = size === 2;
  const others = pair ? 'a friend or partner' : 'two friends';

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/retreat/hold', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ retreat: RETREAT, room_type: room.room_type, name, email, hp_trap: !!e.target.hp_trap?.checked, payments, flight: !!(flight && flightAddon), ...(code ? { code } : {}), ...(group ? { friends } : {}), ...adIds() }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.url) {
        // The page after the deposit checkout (/lp/way-of-the-waves/booked) finds the booking from here
        try { localStorage.setItem('ww-booking', JSON.stringify({ booking: j.booking, at: Date.now() })); } catch {}
        // The Reserve form sends people to checkout by script, not a link, so Tracking.js doesn't see it: count it here
        trackCheckout('checkout_click', j.url);
        pixel('InitiateCheckout', { content_name: `${RETREAT} ${room.room_type}`, value: Number(room.deposit) || 0, currency: 'USD' });
        window.location.href = j.url; return;
      }
      if (res.status === 409 && /filled/i.test(j.error || '')) onFull();
      setError(j.error || 'Something went wrong. Please try again.');
    } catch { setError('Something went wrong. Please try again.'); }
    setBusy(false);
  }

  return (
    <form className="ww-reserve" onSubmit={submit}>
      {shared && (
        <fieldset className="ww-choice">
          <legend>Who is coming?</legend>
          <label className={canSolo ? '' : 'ww-off'}><input type="radio" name={`${id}-mode`} checked={!group} disabled={!canSolo} onChange={() => setMode('solo')} /><span>{pair ? 'Just me. Match me with a fellow retreatant (separate beds).' : 'Just me. Place me in the three-bed room with two fellow retreatants.'}{!canSolo && <small>The places for guests on their own are taken.</small>}</span></label>
          <label className={canGroup ? '' : 'ww-off'}><input type="radio" name={`${id}-mode`} checked={group} disabled={!canGroup} onChange={() => setMode('group')} /><span>{pair ? 'Me and a friend or partner. Hold a whole room for us.' : 'Me and two friends. Hold a whole room for us (three separate beds).'}{!canGroup && <small>No whole room is left.</small>}</span></label>
        </fieldset>
      )}
      <label htmlFor={`${id}-name`}>Your name</label>
      <input ref={first} id={`${id}-name`} value={name} onChange={e => setName(e.target.value)} autoComplete="name" required />
      <label htmlFor={`${id}-email`}>Your email</label>
      <input id={`${id}-email`} type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
      {group && friends.map((v, i) => (
        <div key={i} className="ww-friend">
          <label htmlFor={`${id}-friend${i}`}>{pair ? 'Your friend or partner’s email' : `Friend ${i + 1}’s email`}</label>
          <input id={`${id}-friend${i}`} type="email" value={v} onChange={e => setFriends(f => f.map((x, j) => j === i ? e.target.value : x))} autoComplete="off" required />
        </div>
      ))}
      {flightAddon && (
        <fieldset className="ww-choice ww-addon">
          <legend>Getting there</legend>
          <label><input type="checkbox" checked={flight} onChange={e => setFlight(e.target.checked)} /><span>Book my domestic flight for me (+{usd(flightAddon.price)})<small>Return Sansa flight, San José ⇄ Puerto Jiménez, where the lodge picks you up. Added to your balance, not today’s payment. Non-refundable once booked.</small></span></label>
        </fieldset>
      )}
      {balance > 0 && (
        <fieldset className="ww-choice">
          <legend>{room.stripe ? "How would you like to pay?" : "How would you like to pay the rest?"}</legend>
          {plans.map(o => (
            <label key={o.n}><input type="radio" name={`${id}-pay`} checked={payments === o.n} onChange={() => setPayments(o.n)} /><span>{room.stripe
              ? (o.n === 0
                ? <>Pay in full now: {usd(total)}</>
                : <>{usd(room.deposit)} today, then {o.n === 1 ? `${usd(o.each)} on ${shortDate(o.dates[0])}` : `${o.n} monthly payments of ${usd(o.each)}`}{o.n > 1 && <small>{o.dates.map(shortDate).join(', ')}</small>}</>)
              : (o.n === 1
                ? <>In full: {usd(balance)}{room.balanceDue ? `, any time before ${shortDate(room.balanceDue)}` : ''}</>
                : <>{o.n} monthly payments of {usd(o.each)}<small>{o.dates.map(shortDate).join(', ')}</small></>)}</span></label>
          ))}
        </fieldset>
      )}
      <input className="ww-hp" type="checkbox" name="hp_trap" tabIndex={-1} aria-hidden="true" /> {/* spam trap: a checkbox, because browser autofill fills hidden text fields */}
      <p className="ww-small">We’ll hold {group ? (pair ? 'both places' : 'all three places') : 'your place'} for 30 minutes while you pay on the next page{room.stripe
        ? (payments === 0 ? '.' : `: your ${usd(room.deposit)} non-refundable deposit today, and the later payments are set up in the same checkout and taken automatically from your card.`)
        : `: your ${usd(room.deposit)} non-refundable deposit. Please use the same email there.${balance > 0 ? (payments > 1 ? ` Straight after, you’ll start your ${payments} monthly payments of ${usd(plans.find(o => o.n === payments)?.each)}.` : ' We’ll email you a link to pay the rest.') : ''}`}</p>
      {group && <p className="ww-small">Each person pays for their own place. Once your deposit is in, we’ll email {pair ? 'them' : 'your friends'} a link to pay {pair ? 'their own' : 'their own'} {usd(room.deposit)} deposit{pair ? '' : 's'}. {pair ? 'Their place is' : 'Their places are'} held for 7 days; after that, an unclaimed place goes back on sale.</p>}
      {error && <p className="ww-error" role="alert">{error}</p>}
      <div className="ww-form-actions">
        <button className="ww-btn" type="submit" disabled={busy || (!group && !canSolo)}>{busy ? (group ? 'Holding your room…' : 'Holding your place…') : `Continue to pay ${usd(room.stripe && payments === 0 ? total : room.deposit)}`}</button>
        <button className="ww-link" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
