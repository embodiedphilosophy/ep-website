'use client';
import { useEffect, useState } from 'react';
import { stripePlans, todayInNewYork } from '@/lib/retreat/rules';

const usd = n => `$${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: Number(n) % 1 ? 2 : 0 })}`;
const shortDate = d => { const t = Date.parse(`${d}T12:00:00`); return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''; };

export default function Pay() {
  const [b, setB] = useState(null);
  const [state, setState] = useState('loading');
  const [payments, setPayments] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const id = typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('b') || '';

  useEffect(() => {
    if (!id) { setState('missing'); return; }
    fetch(`/api/retreat/booking?b=${encodeURIComponent(id)}`, { cache: 'no-store' })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(j => { setB(j); setState('ready'); })
      .catch(st => setState(st === 404 || st === 400 ? 'missing' : 'error'));
  }, [id]);

  const plans = b ? stripePlans(b.price, b.deposit, todayInNewYork(), b.due, 'being-with-the-heart') : [];
  const chosen = payments ?? plans[plans.length - 1]?.n ?? 0;

  async function go() {
    setBusy(true); setError('');
    try {
      const r = await fetch('/api/retreat/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ booking: id, payments: chosen }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.url) { try { localStorage.setItem('bh-booking', JSON.stringify({ booking: id, at: Date.now() })); } catch {} window.location.href = j.url; return; }
      setError(j.error || 'Something went wrong. Please try again.');
    } catch { setError('Something went wrong. Please try again.'); }
    setBusy(false);
  }

  return (
    <section className="bh-booked">
      <div className="bh-wrap">
        <p className="bh-eyebrow">Being With the Heart · August 20–26, 2027</p>
        {state === 'loading' && <h2>One moment…</h2>}
        {(state === 'missing' || state === 'error') && <><h2>We couldn’t find this place</h2><p className="bh-lede">Please check the link in your email, or write to <a href="mailto:hello@embodiedphilosophy.com">hello@embodiedphilosophy.com</a>.</p></>}
        {state === 'ready' && b && (b.status !== 'held' ? (
          <><h2>This place is {b.status === 'cancelled' ? 'no longer held' : <em>already booked</em>}</h2><p className="bh-lede">{b.status === 'cancelled' ? 'You can still reserve a place on the retreat page.' : 'Nothing more to do here. Check your email for the details.'}</p><p><a className="bh-btn" href="/lp/being-with-the-heart#pricing">Go to the retreat page</a></p></>
        ) : !b.held ? (
          <><h2>The hold on this place has <em>lapsed</em></h2><p className="bh-lede">You can still reserve a place on the retreat page while there are rooms left.</p><p><a className="bh-btn" href="/lp/being-with-the-heart#pricing">Reserve a place</a></p></>
        ) : (
          <>
            <h2>Your place is <em>waiting</em></h2>
            <p className="bh-lede">A place in a {b.room.toLowerCase()} is held for you. Choose how you’d like to pay; it’s all set up in one checkout.</p>
            <div className="bh-step bh-reserve">
              <fieldset className="bh-choice">
                <legend>How would you like to pay?</legend>
                {plans.map(o => (
                  <label key={o.n}><input type="radio" name="pay" checked={chosen === o.n} onChange={() => setPayments(o.n)} /><span>{o.n === 0
                    ? <>Pay in full now: {usd(b.price)}</>
                    : <>{usd(b.deposit)} today, then {o.n === 1 ? `${usd(o.each)} on ${shortDate(o.dates[0])}` : `${o.n} monthly payments of ${usd(o.each)}`}{o.n > 1 && <small>{o.dates.map(shortDate).join(', ')}</small>}</>}</span></label>
                ))}
              </fieldset>
              <p className="bh-small">The {usd(b.deposit)} deposit is non-refundable. Monthly payments are taken automatically from the card you use.</p>
              {error && <p className="bh-error" role="alert">{error}</p>}
              <button className="bh-btn" type="button" disabled={busy} onClick={go}>{busy ? 'Opening the checkout…' : `Continue to pay ${usd(chosen === 0 ? b.price : b.deposit)}`}</button>
            </div>
          </>
        ))}
      </div>
    </section>
  );
}
