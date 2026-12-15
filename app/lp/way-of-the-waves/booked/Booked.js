'use client';
import { useEffect, useState } from 'react';

const usd = n => `$${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: Number(n) % 1 ? 2 : 0 })}`;
const longDate = d => { const t = Date.parse(`${d}T12:00:00`); return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : ''; };

export default function Booked() {
  const [b, setB] = useState(null);
  const [state, setState] = useState('loading'); // loading | waiting | ready | missing | error

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let id = q.get('b') || '';
    const session = q.get('session_id') || ''; // back from a Stripe checkout
    if (!id) try { id = JSON.parse(localStorage.getItem('ww-booking') || 'null')?.booking || ''; } catch {}
    if (!id) { setState('missing'); return; }
    let live = true, tries = 0;
    const load = async () => {
      tries++;
      const r = await fetch(`/api/retreat/booking?b=${encodeURIComponent(id)}${session ? `&session_id=${encodeURIComponent(session)}` : ''}`, { cache: 'no-store' }).catch(() => null);
      if (!live) return;
      if (!r || !r.ok) { setState(r && r.status === 404 ? 'missing' : 'error'); return; }
      const j = await r.json();
      setB(j);
      // Back from a Stripe checkout and the payment is recorded: Meta's Purchase from the browser, with the same event id as the one the
      // server sends (lib/retreat/bookings.js metaPurchase), so Meta counts it once. Once per checkout in this browser.
      if (session && j.status && j.status !== 'held') {
        try {
          const k = `ww-purchase-${session}`;
          if (window.fbq && !sessionStorage.getItem(k)) {
            sessionStorage.setItem(k, '1');
            const value = j.status === 'paid in full' ? Number(j.total) || undefined : Number(j.deposit) || undefined;
            window.fbq('track', 'Purchase', { currency: 'USD', content_name: 'Way of the Waves', ...(value ? { value } : {}) }, { eventID: `retreat-${session}` });
          }
        } catch {}
      }
      // The deposit is recorded when Kit tells the site, usually within a few seconds of paying
      if (j.status === 'held' && tries < 20) { setState('waiting'); setTimeout(load, 3000); return; }
      setState('ready');
    };
    load();
    return () => { live = false; };
  }, []);

  const opts = b?.options || [];
  const chosen = opts.find(o => o.n === b?.payments) || opts[0];
  const others = opts.filter(o => o !== chosen);
  const label = o => o.n === 1 ? `Pay the rest in full: ${usd(o.amount)}` : `Start my ${o.n} monthly payments of ${usd(o.each)}`;

  return (
    <section className="ww-booked">
      <div className="ww-wrap">
        <p className="ww-eyebrow">Way of the Waves · March 27 – April 2, 2027</p>
        {state === 'loading' && <h2>One moment…</h2>}
        {state === 'waiting' && <><h2>Confirming your <em>deposit</em></h2><p className="ww-lede">This usually takes a few seconds.</p></>}
        {state === 'missing' && <><h2>Thank you</h2><p className="ww-lede">We couldn’t find your booking in this browser. We’ve emailed you a link to pay the rest; it comes from team@embodiedphilosophy.com. Questions? Write to <a href="mailto:Patricia@lovesurfyoga.com">Patricia@lovesurfyoga.com</a>.</p></>}
        {state === 'error' && <><h2>Thank you</h2><p className="ww-lede">We couldn’t load your booking just now. We’ve emailed you a link to pay the rest.</p></>}
        {state === 'ready' && b && (b.status === 'held' ? (
          <><h2>Thank you{b.firstName ? `, ${b.firstName}` : ''}</h2><p className="ww-lede">We haven’t received your deposit yet. If you’ve just paid, it can take a minute: we’ll email you the moment it’s in, with the link to pay the rest.</p></>
        ) : b.status === 'deposit paid' && chosen ? (
          <>
            <h2>Your place is <em>booked</em>{b.firstName ? `, ${b.firstName}` : ''}</h2>
            <p className="ww-lede">Thank you for your deposit. Your place in a {b.room.toLowerCase()} is held.</p>
            <div className="ww-step">
              <p className="ww-step-n">Last step</p>
              <h3>{chosen.n === 1 ? 'Pay the rest' : 'Start your payment plan'}</h3>
              <p>{chosen.n === 1
                ? `Your balance of ${usd(chosen.amount)} is due by ${longDate(b.due)}. You can pay it now or with the link in your email.`
                : `${chosen.n} payments of ${usd(chosen.each)}: the first today, the last on ${longDate(chosen.last)}. Each one is taken automatically from your card.`}</p>
              <a className="ww-btn" href={chosen.url}>{label(chosen)}</a>
              <p className="ww-small">Please use the same email address you paid your deposit with.</p>
            </div>
            {others.length > 0 && (
              <div className="ww-other">
                <p className="ww-small">Or pay another way:</p>
                {others.map(o => <a key={o.n} className="ww-link" href={o.url}>{label(o)}</a>)}
              </div>
            )}
          </>
        ) : (
          <><h2>You’re all <em>set</em>{b.firstName ? `, ${b.firstName}` : ''}</h2>
            <p className="ww-lede">Your place in a {b.room.toLowerCase()} is booked{b.status === 'paid in full' ? ' and paid in full' : b.status === 'on payment plan' && !b.plan ? ' and your payment plan is running' : ''}.</p>
            {b.plan && b.status === 'on payment plan' && <div className="ww-step"><p className="ww-step-n">Your payments</p><p>Your {usd(b.deposit)} deposit is paid. The rest is taken automatically from the same card: {b.plan.n === 1 ? `${usd(b.plan.each)} on ${longDate(b.plan.dates[0])}` : `${b.plan.n} payments of ${usd(b.plan.each)}, on ${b.plan.dates.map(longDate).join(', ')}`}.</p><p className="ww-small">Stripe emails you a receipt for each payment.</p></div>}
            <p className="ww-lede" style={{ marginTop: 18 }}>We’ve emailed you a confirmation, and we’ll be in touch before the retreat with everything you need.</p></>
        ))}
        <p style={{ marginTop: 32 }}><a className="ww-link" href="/lp/way-of-the-waves">Back to the retreat</a></p>
      </div>
    </section>
  );
}
