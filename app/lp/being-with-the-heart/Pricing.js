'use client';
import { useEffect, useRef, useState } from 'react';
import { planChoices, stripePlans, todayInNewYork } from '@/lib/retreat/rules';

// The live "Join the retreat" section (in-person room types plus the online card): places left per room type (from the Retreat Places and Retreat Bookings
// tabs, through /api/retreat/availability) and the Reserve form, which holds a place and sends the guest on to
// the Kit deposit checkout. See lib/retreat/bookings.js.
const RETREAT = 'being-with-the-heart';
// Room types (Akera): dorm = a glamping tent, one guest each; dorm and the private rooms are one guest per place; the shared room can be booked whole by two
// (lib/retreat/rules.js GROUP_SIZES).
const COPY = {
  dorm: { tag: 'Closest to the land', text: 'A furnished glamping tent of your own out on the land, near the meadow and the fire pits, with shared bathrooms.', cta: 'Reserve a tent' },
  shared: { tag: 'Most popular', text: 'A room with two separate beds in one of Akera’s houses. Book the whole room for you and a friend or partner (each of you pays per person), or come on your own and we’ll match you with a fellow retreatant.', cta: 'Reserve a shared room', feature: true },
  private: { tag: '', text: 'A bedroom to yourself in one of Akera’s houses, with a bathroom shared with the house.', cta: 'Reserve a private room' },
  ensuite: { tag: 'Limited', text: 'A private room with its own bathroom, in the Grand Chalet or the secluded Carriage House. Only a few are available.', cta: 'Reserve a private room with bath' },
};
const usd = n => `$${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: Number(n) % 1 ? 2 : 0 })}`;
const shortDate = d => { const t = Date.parse(`${d}T12:00:00`); return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''; };
const longDate = d => { const t = Date.parse(`${d}T12:00:00`); return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''; };

function placesLine(r) {
  if (!r.places) return '';
  if (r.left <= 0) return 'Full';
  if (r.room_type === 'dorm') return `${r.left} of ${r.places} ${r.places === 1 ? 'tent' : 'tents'} left`; // glamping tents, one guest each
  const rooms = n => `${n} ${n === 1 ? 'room' : 'rooms'}`;
  if (!r.groupSize) return r.places === r.rooms ? `${r.left} of ${rooms(r.places)} left` : `${r.left} of ${r.places} places left`;
  return `${r.left} of ${r.places} places left · ${rooms(r.rooms)}`;
}

export default function Pricing({ initial, online }) {
  const [rooms, setRooms] = useState(initial || []);
  const [open, setOpen] = useState(null); // room_type whose form is showing
  useEffect(() => {
    let live = true;
    const load = () => fetch(`/api/retreat/availability?retreat=${RETREAT}`, { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null).then(j => { if (live && j?.rooms?.length) setRooms(j.rooms); }).catch(() => {});
    load();
    const t = setInterval(load, 60000);
    return () => { live = false; clearInterval(t); };
  }, []);

  const any = rooms[0];
  const early = any && any.tier === 'early' && any.earlyUntil ? longDate(any.earlyUntil) : '';
  const due = any?.balanceDue ? longDate(any.balanceDue) : '';

  return (
    <section className="bh-pricing" id="pricing">
      <div className="bh-wrap">
        <p className="bh-eyebrow">Reserve</p>
        <h2>Join the <em>retreat</em></h2>
        <p className="bh-lede" style={{ marginTop: 16 }}>
          Join us in person at Akera, or from home. In-person prices include six nights’ lodging, all meals and the retreat itself.
          {early ? ` Early rates apply until ${early}.` : ''}
        </p>
        <div className="bh-rooms">
          {rooms.map(r => {
            const c = COPY[r.room_type] || { tag: '', text: '', cta: `Reserve ${r.label}` };
            const full = r.places > 0 && r.left <= 0;
            const line = placesLine(r);
            return (
              <article key={r.room_type} className={`bh-room${c.feature ? ' bh-feature' : ''}`}>
                {c.tag && <span className="bh-tag">{c.tag}</span>}
                <h3>{r.label}</h3>
                <p className="bh-price">{usd(r.price)}<span>per person</span></p>
                {r.tier === 'early' && r.priceStandard > r.price && (
                  <p className="bh-early">Early rate{early ? ` · ${usd(r.priceStandard)} after ${early}` : ` · ${usd(r.priceStandard)} later`}</p>
                )}
                {line && <p className={`bh-left${full ? ' bh-full' : r.left <= 2 && r.left < r.places ? ' bh-few' : ''}`}><span aria-hidden="true" />{line}</p>}
                <p>{c.text}</p>
                {full ? (
                  <p className="bh-wait">This room type is full. Write to <a href="mailto:hello@embodiedphilosophy.com?subject=Summer%20retreat%20waitlist">hello@embodiedphilosophy.com</a> to join the waitlist.</p>
                ) : !r.open ? (
                  <button className="bh-btn bh-ghost" type="button" disabled>Reservations open soon</button>
                ) : open === r.room_type ? (
                  <ReserveForm room={r} onClose={() => setOpen(null)} onFull={() => setRooms(rs => rs.map(x => x.room_type === r.room_type ? { ...x, left: 0 } : x))} />
                ) : (
                  <button className={`bh-btn${c.feature ? '' : ' bh-ghost'}`} type="button" onClick={() => setOpen(r.room_type)}>{c.cta}</button>
                )}
              </article>
            );
          })}
          {online && (
            <article className="bh-room bh-online">
              <span className="bh-tag">From anywhere</span>
              <h3>Online</h3>
              <p className="bh-price">{usd(online.price)}<span>per person</span></p>
              <p>Every teaching session live on Zoom (on Eastern time), recordings to keep, and the Circle community. Included for full-year Sādhana School students.</p>
              <a className="bh-btn" href={online.url}>Join online</a>
            </article>
          )}
        </div>
        <div className="bh-terms">
          <div><b>Deposit</b>A {usd(any?.deposit || 500)} non-refundable deposit holds your place in person.</div>
          <div><b>Balance</b>{due ? `Pay the rest in up to 3 monthly payments finishing by ${due}, or in 6 finishing by July 15, set up in the same checkout as your deposit and taken automatically from your card. Or pay in full when you book.` : 'Pay the rest in monthly payments set up in the same checkout as your deposit, or in full when you book.'}</div>
          <div><b>Travel</b>Travel to Akera isn’t included. We recommend travel insurance.</div>
        </div>
      </div>
    </section>
  );
}

function ReserveForm({ room, onClose, onFull }) {
  const size = room.groupSize || 0; // people per room when it can be booked whole (the shared room: 2)
  const shared = size > 1;
  const canGroup = shared && room.groupRooms > 0;
  const canSolo = !shared || room.soloLeft > 0;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mode, setMode] = useState(canSolo ? 'solo' : 'group'); // shared rooms: 'solo' (placed with others) or 'group'
  const [friends, setFriends] = useState(() => Array(Math.max(0, size - 1)).fill(''));
  const balance = Math.max(0, (room.price || 0) - (room.deposit || 0));
  // Stripe (room.stripe): one checkout, the deposit now + monthly payments (n ≥ 1) or the whole price now (n = 0).
  // Kit (Stripe off): the deposit now, then the rest in full (n = 1) or in monthly payments started straight after.
  const plans = room.stripe ? stripePlans(room.price || 0, room.deposit || 0, todayInNewYork(), room.balanceDue, RETREAT) : planChoices(balance, todayInNewYork(), room.balanceDue, RETREAT);
  const [payments, setPayments] = useState(plans[plans.length - 1].n); // the longest plan that still finishes in time
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const first = useRef(null);
  useEffect(() => { first.current?.focus(); }, []);
  const id = `bh-${room.room_type}`;
  const group = canGroup && mode === 'group';
  const pair = size === 2;
  const others = pair ? 'a friend or partner' : 'two friends';

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/retreat/hold', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ retreat: RETREAT, room_type: room.room_type, name, email, hp_trap: !!e.target.hp_trap?.checked, payments, ...(group ? { friends } : {}) }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.url) {
        // The page after the deposit checkout (/lp/being-with-the-heart/booked) finds the booking from here
        try { localStorage.setItem('bh-booking', JSON.stringify({ booking: j.booking, at: Date.now() })); } catch {}
        window.location.href = j.url; return;
      }
      if (res.status === 409 && /filled/i.test(j.error || '')) onFull();
      setError(j.error || 'Something went wrong. Please try again.');
    } catch { setError('Something went wrong. Please try again.'); }
    setBusy(false);
  }

  return (
    <form className="bh-reserve" onSubmit={submit}>
      {shared && (
        <fieldset className="bh-choice">
          <legend>Who is coming?</legend>
          <label className={canSolo ? '' : 'bh-off'}><input type="radio" name={`${id}-mode`} checked={!group} disabled={!canSolo} onChange={() => setMode('solo')} /><span>{pair ? 'Just me. Match me with a fellow retreatant (two separate beds).' : 'Just me. Place me with fellow retreatants.'}{!canSolo && <small>The places for guests on their own are taken.</small>}</span></label>
          <label className={canGroup ? '' : 'bh-off'}><input type="radio" name={`${id}-mode`} checked={group} disabled={!canGroup} onChange={() => setMode('group')} /><span>{pair ? 'Me and a friend or partner. Hold a whole room for us.' : 'Me and two friends. Hold a whole room for us.'}{!canGroup && <small>No whole room is left.</small>}</span></label>
        </fieldset>
      )}
      <label htmlFor={`${id}-name`}>Your name</label>
      <input ref={first} id={`${id}-name`} value={name} onChange={e => setName(e.target.value)} autoComplete="name" required />
      <label htmlFor={`${id}-email`}>Your email</label>
      <input id={`${id}-email`} type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
      {group && friends.map((v, i) => (
        <div key={i} className="bh-friend">
          <label htmlFor={`${id}-friend${i}`}>{pair ? 'Your friend or partner’s email' : `Friend ${i + 1}’s email`}</label>
          <input id={`${id}-friend${i}`} type="email" value={v} onChange={e => setFriends(f => f.map((x, j) => j === i ? e.target.value : x))} autoComplete="off" required />
        </div>
      ))}
      {balance > 0 && (
        <fieldset className="bh-choice">
          <legend>{room.stripe ? 'How would you like to pay?' : 'How would you like to pay the rest?'}</legend>
          {plans.map(o => (
            <label key={o.n}><input type="radio" name={`${id}-pay`} checked={payments === o.n} onChange={() => setPayments(o.n)} /><span>{room.stripe
              ? (o.n === 0
                ? <>Pay in full now: {usd(room.price)}</>
                : <>{usd(room.deposit)} today, then {o.n === 1 ? `${usd(o.each)} on ${shortDate(o.dates[0])}` : `${o.n} monthly payments of ${usd(o.each)}`}{o.n > 1 && <small>{o.dates.map(shortDate).join(', ')}</small>}</>)
              : (o.n === 1
                ? <>In full: {usd(balance)}{room.balanceDue ? `, any time before ${shortDate(room.balanceDue)}` : ''}</>
                : <>{o.n} monthly payments of {usd(o.each)}<small>{o.dates.map(shortDate).join(', ')}</small></>)}</span></label>
          ))}
        </fieldset>
      )}
      <input className="bh-hp" type="checkbox" name="hp_trap" tabIndex={-1} aria-hidden="true" /> {/* spam trap: a checkbox, because browser autofill fills hidden text fields */}
      <p className="bh-small">We’ll hold {group ? (pair ? 'both places' : 'all three places') : 'your place'} for 30 minutes while you pay on the next page{room.stripe
        ? (payments === 0 ? '.' : `: your ${usd(room.deposit)} non-refundable deposit today, and the later payments are set up in the same checkout and taken automatically from your card.`)
        : `: your ${usd(room.deposit)} non-refundable deposit. Please use the same email there.${balance > 0 ? (payments > 1 ? ` Straight after, you’ll start your ${payments} monthly payments of ${usd(plans.find(o => o.n === payments)?.each)}.` : ' Straight after, you can pay the rest, or use the link we email you.') : ''}`}</p>
      {group && <p className="bh-small">Each person pays for their own place. Once your deposit is in, we’ll email {pair ? 'them' : 'your friends'} a link to pay {pair ? 'their own' : 'their own'} {usd(room.deposit)} deposit{pair ? '' : 's'}. {pair ? 'Their place is' : 'Their places are'} held for 7 days; after that, an unclaimed place goes back on sale.</p>}
      {error && <p className="bh-error" role="alert">{error}</p>}
      <div className="bh-form-actions">
        <button className="bh-btn" type="submit" disabled={busy || (!group && !canSolo)}>{busy ? (group ? 'Holding your room…' : 'Holding your place…') : `Continue to pay ${usd(room.stripe && payments === 0 ? room.price : room.deposit)}`}</button>
        <button className="bh-link" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
