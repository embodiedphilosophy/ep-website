'use client';
import { useEffect, useRef, useState } from 'react';

// The live "Choose your room" section: places left per room type (from the Retreat Places and Retreat Bookings
// tabs, through /api/retreat/availability) and the Reserve form, which holds a place and sends the guest on to
// the Kit deposit checkout. See lib/retreat/bookings.js.
const RETREAT = 'way-of-the-waves';
const COPY = {
  triple: { tag: 'Best value', text: 'Three guests sharing a room with its own bathroom. Book the whole room for you and two friends (three beds, or a king or queen plus a single; each of you pays per person), or come on your own and share our three-bed room with two fellow retreatants.', cta: 'Reserve a triple' },
  double: { tag: 'Most popular', text: 'Two guests sharing a room with two separate beds and its own bathroom. Book the whole room for you and a friend or partner (each of you pays per person), or come on your own and we’ll match you with a fellow retreatant.', cta: 'Reserve a shared room', feature: true },
  private: { tag: 'Limited', text: 'A room and bathroom to yourself. There’s only one.', cta: 'Reserve a private room' },
};
const usd = n => `$${Number(n || 0).toLocaleString('en-US')}`;
const longDate = d => { const t = Date.parse(`${d}T12:00:00`); return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''; };

function placesLine(r) {
  if (!r.places) return '';
  if (r.rooms != null) {
    if (!r.groupRooms && !r.soloLeft) return 'Full';
    const parts = [];
    if (r.groupRooms) parts.push(`${r.groupRooms} whole ${r.groupRooms === 1 ? 'room' : 'rooms'} left`);
    if (r.soloLeft) parts.push(`${r.soloLeft} ${r.soloLeft === 1 ? 'place' : 'places'} for solo guests`);
    return parts.join(' · ');
  }
  if (r.left <= 0) return 'Full';
  if (r.left === 1) return 'Last place';
  return `${r.left} of ${r.places} places left`;
}

export default function Pricing({ initial }) {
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
    <section className="ww-pricing" id="pricing">
      <div className="ww-wrap">
        <p className="ww-eyebrow">Reserve</p>
        <h2>Choose your <em>room</em></h2>
        <p className="ww-lede" style={{ marginTop: 16 }}>
          Every room has its own bathroom (see <a href="#rooms">the rooms</a>). Come with a friend or partner, or let us pair you with a roommate.
          {early ? ` Early rates apply until ${early}.` : ''}
        </p>
        <div className="ww-rooms">
          {rooms.map(r => {
            const c = COPY[r.room_type] || { tag: '', text: '', cta: `Reserve ${r.label}` };
            const full = r.places > 0 && r.left <= 0;
            const line = placesLine(r);
            return (
              <article key={r.room_type} className={`ww-room${c.feature ? ' ww-feature' : ''}`}>
                {c.tag && <span className="ww-tag">{c.tag}</span>}
                <h3>{r.label}</h3>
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
                  <ReserveForm room={r} onClose={() => setOpen(null)} onFull={() => setRooms(rs => rs.map(x => x.room_type === r.room_type ? { ...x, left: 0 } : x))} />
                ) : (
                  <button className={`ww-btn${c.feature ? '' : ' ww-ghost'}`} type="button" onClick={() => setOpen(r.room_type)}>{c.cta}</button>
                )}
              </article>
            );
          })}
        </div>
        <div className="ww-terms">
          <div><b>Deposit</b>A $750 non-refundable deposit books your place.</div>
          <div><b>Balance</b>{due ? `Pay the balance in full, or in up to 3 monthly payments, by ${due}. We’ll email you the options after your deposit.` : 'We’ll email you the options for paying the balance after your deposit.'}</div>
          <div><b>Cancellation</b>Deposits are non-refundable. We strongly recommend travel insurance.</div>
        </div>
      </div>
    </section>
  );
}

function ReserveForm({ room, onClose, onFull }) {
  const size = room.groupSize || 0; // people per room when it can be booked whole (triple 3, double 2)
  const shared = size > 1;
  const canGroup = shared && room.groupRooms > 0;
  const canSolo = !shared || room.soloLeft > 0;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mode, setMode] = useState(canSolo ? 'solo' : 'group'); // shared rooms: 'solo' (placed with others) or 'group'
  const [friends, setFriends] = useState(() => Array(Math.max(0, size - 1)).fill(''));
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
        body: JSON.stringify({ retreat: RETREAT, room_type: room.room_type, name, email, hp_trap: !!e.target.hp_trap?.checked, ...(group ? { friends } : {}) }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.url) { window.location.href = j.url; return; }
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
          <label className={canGroup ? '' : 'ww-off'}><input type="radio" name={`${id}-mode`} checked={group} disabled={!canGroup} onChange={() => setMode('group')} /><span>{pair ? 'Me and a friend or partner. Hold a whole room for us.' : 'Me and two friends. Hold a whole room for us (three beds, or a king or queen plus a single).'}{!canGroup && <small>No whole room is left.</small>}</span></label>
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
      <input className="ww-hp" type="checkbox" name="hp_trap" tabIndex={-1} aria-hidden="true" /> {/* spam trap: a checkbox, because browser autofill fills hidden text fields */}
      <p className="ww-small">We’ll hold {group ? (pair ? 'both places' : 'all three places') : 'your place'} for 20 minutes while you pay your {usd(room.deposit)} deposit on the next page. Please use the same email there.</p>
      {group && <p className="ww-small">Each person pays for their own place. Once your deposit is in, we’ll email {pair ? 'them' : 'your friends'} a link to pay {pair ? 'their own' : 'their own'} {usd(room.deposit)} deposit{pair ? '' : 's'}. {pair ? 'Their place is' : 'Their places are'} held for 7 days; after that, an unclaimed place goes back on sale.</p>}
      {error && <p className="ww-error" role="alert">{error}</p>}
      <div className="ww-form-actions">
        <button className="ww-btn" type="submit" disabled={busy || (!group && !canSolo)}>{busy ? (group ? 'Holding your room…' : 'Holding your place…') : `Continue to pay ${usd(room.deposit)}`}</button>
        <button className="ww-link" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
