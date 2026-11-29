'use client';
import { useEffect, useRef, useState } from 'react';

// The live "Join the retreat" section (in-person room types plus the online card): places left per room type (from the Retreat Places and Retreat Bookings
// tabs, through /api/retreat/availability) and the Reserve form, which holds a place and sends the guest on to
// the Kit deposit checkout. See lib/retreat/bookings.js.
const RETREAT = 'being-with-the-heart';
const COPY = {
  dorm: { tag: 'Simplest', text: 'A bunk in a shared dormitory of 4–6 twin beds with its own bathroom (women’s, men’s or all-gender).', cta: 'Reserve a dorm bed' },
  shared: { tag: 'Most popular', text: 'A two-bed room shared with one other retreatant. Bring a friend, or we’ll pair you with a roommate.', cta: 'Reserve a shared room', feature: true },
  private: { tag: '', text: 'A room to yourself, with a bathroom shared with one neighbouring room or a short walk away.', cta: 'Reserve a private room' },
  ensuite: { tag: 'Limited', text: 'A private room with its own bathroom. Only a few are available.', cta: 'Reserve a private ensuite' },
};
const usd = n => `$${Number(n || 0).toLocaleString('en-US')}`;
const longDate = d => { const t = Date.parse(`${d}T12:00:00`); return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''; };

function placesLine(r) {
  if (!r.places) return '';
  if (r.left <= 0) return 'Full';
  if (r.left === 1) return 'Last place';
  return `${r.left} of ${r.places} places left`;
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
          Join us in person at Hollyhock, or from home. In-person prices include six nights’ lodging, all meals, Hollyhock’s campus fee and taxes, and the retreat itself.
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
              <p>Every teaching session live on Zoom (Pacific and Eastern times on the schedule), recordings to keep, and the Circle community. Included for full-year Sādhana School students.</p>
              <a className="bh-btn" href={online.url}>Join online</a>
            </article>
          )}
        </div>
        <div className="bh-terms">
          <div><b>Deposit</b>A {usd(any?.deposit || 500)} non-refundable deposit holds your place in person.</div>
          <div><b>Balance</b>{due ? `The balance is paid in full by ${due}. We’ll email you a link to pay it.` : 'We’ll email you a link to pay the balance before the retreat.'}</div>
          <div><b>Travel</b>Travel to Cortes Island isn’t included. We recommend travel insurance.</div>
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
  const id = `bh-${room.room_type}`;

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/retreat/hold', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ retreat: RETREAT, room_type: room.room_type, name, email, hp_trap: !!e.target.hp_trap?.checked }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.url) { window.location.href = j.url; return; }
      if (res.status === 409 && /filled/i.test(j.error || '')) onFull();
      setError(j.error || 'Something went wrong. Please try again.');
    } catch { setError('Something went wrong. Please try again.'); }
    setBusy(false);
  }

  return (
    <form className="bh-reserve" onSubmit={submit}>
      <label htmlFor={`${id}-name`}>Your name</label>
      <input ref={first} id={`${id}-name`} value={name} onChange={e => setName(e.target.value)} autoComplete="name" required />
      <label htmlFor={`${id}-email`}>Email</label>
      <input id={`${id}-email`} type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
      <input className="bh-hp" type="checkbox" name="hp_trap" tabIndex={-1} aria-hidden="true" /> {/* spam trap: a checkbox, because browser autofill fills hidden text fields */}
      <p className="bh-small">We’ll hold your place for 20 minutes while you pay the {usd(room.deposit)} deposit on the next page. Please use the same email there.</p>
      {error && <p className="bh-error" role="alert">{error}</p>}
      <div className="bh-form-actions">
        <button className="bh-btn" type="submit" disabled={busy}>{busy ? 'Holding your place…' : `Continue to pay ${usd(room.deposit)}`}</button>
        <button className="bh-link" type="button" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
