'use client';
import { useEffect, useRef, useState } from 'react';

// The live "Choose your room" section: places left per room type (from the Retreat Places and Retreat Bookings
// tabs, through /api/retreat/availability) and the Reserve form, which holds a place and sends the guest on to
// the Kit deposit checkout. See lib/retreat/bookings.js.
const RETREAT = 'way-of-the-waves';
const COPY = {
  triple: { tag: 'Bring friends', text: 'Three guests sharing a room with its own bathroom. Sign up together with two friends.', cta: 'Reserve a triple' },
  double: { tag: 'Most popular', text: 'Two guests sharing a room with king or queen beds and its own bathroom. Bring a friend or partner, or we’ll match you with a fellow retreatant.', cta: 'Reserve a shared room', feature: true },
  private: { tag: 'Limited', text: 'A room and bathroom to yourself. Only a few are available.', cta: 'Reserve a private room' },
};
const usd = n => `$${Number(n || 0).toLocaleString('en-US')}`;
const longDate = d => { const t = Date.parse(`${d}T12:00:00`); return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''; };

function placesLine(r) {
  if (!r.places) return '';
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
          <div><b>Balance</b>{due ? `The balance is paid in full by ${due}. We’ll email you a link to pay it.` : 'We’ll email you a link to pay the balance before the retreat.'}</div>
          <div><b>Cancellation</b>Deposits are non-refundable. We strongly recommend travel insurance.</div>
        </div>
      </div>
    </section>
  );
}

function ReserveForm({ room, onClose, onFull }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const first = useRef(null);
  useEffect(() => { first.current?.focus(); }, []);
  const id = `ww-${room.room_type}`;

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/retreat/hold', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ retreat: RETREAT, room_type: room.room_type, name, email, website: e.target.website.value }),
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
      <label htmlFor={`${id}-name`}>Your name</label>
      <input ref={first} id={`${id}-name`} value={name} onChange={e => setName(e.target.value)} autoComplete="name" required />
      <label htmlFor={`${id}-email`}>Email</label>
      <input id={`${id}-email`} type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
      <input className="ww-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="ww-small">We’ll hold your place for 20 minutes while you pay the {usd(room.deposit)} deposit on the next page. Please use the same email there.</p>
      {error && <p className="ww-error" role="alert">{error}</p>}
      <div className="ww-form-actions">
        <button className="ww-btn" type="submit" disabled={busy}>{busy ? 'Holding your place…' : `Continue to pay ${usd(room.deposit)}`}</button>
        <button className="ww-link" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
