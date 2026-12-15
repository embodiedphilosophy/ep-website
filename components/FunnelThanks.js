'use client';
import { useEffect, useState } from 'react';
import { trackStep } from './Tracking';

// A course funnel's thank-you page (app/welcome/<slug>; data: lib/learn/funnels.js). Confirmation first and plain, then one offer at its
// new-student price, with this buyer's own 72 hours counting down (the clock is kept by /api/offer/clock: lib/lp/offerclock.js). The button
// goes through /offer/<slug>, which decides on the server, so the price can't outlast the 72 hours. When they are over the page says so plainly
// and points to the usual price. Design: "Course funnel thank-you" on Jake's Claude Design canvas.
const two = n => String(n).padStart(2, '0');
const left = ms => { const m = Math.max(0, Math.floor(ms / 60000)); return { d: Math.floor(m / 1440), h: two(Math.floor(m / 60) % 24), m: two(m % 60) }; };
const longTime = t => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(new Date(t));

export default function FunnelThanks({ f, circle, plusLink }) {
  const o = f.o;
  const [clock, setClock] = useState(null), [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    trackStep('course_paid');
    // After our own Stripe checkout the success address carries ?s=<session>: the clock starts from the payment, and it says if the offer was bought in it
    const session = new URLSearchParams(window.location.search).get('s') || undefined;
    fetch('/api/offer/clock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ course: f.slug, session }), cache: 'no-store' })
      .then(r => r.json()).then(j => setClock(j.deadline ? j : { deadline: Date.now() + 72 * 3600e3, open: true, token: '' })).catch(() => setClock({ deadline: Date.now() + 72 * 3600e3, open: true, token: '' }));
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, [f.slug]);
  const bought = !!clock?.bump;
  const open = !bought && (!clock || (clock.open && now < clock.deadline)), cd = clock ? left(clock.deadline - now) : { d: 3, h: '00', m: '00' };
  const go = `/offer/${f.slug}${clock?.token ? `?t=${encodeURIComponent(clock.token)}` : ''}`;
  return (
    <div className="fn">
      <section className="fn-wrap fn-confirm">
        <div className="fn-text">
          <span className="fn-eb">You’re enrolled</span>
          <h1 className="fn-h1">Welcome to {f.pre ? `${f.pre} ` : ''}<em>{f.course}</em></h1>
          <p>Your course is waiting in Circle, our course home. Your invitation is on its way to your inbox now; it usually arrives within a few minutes. Not there? Check Promotions or Spam, or write to <a href="mailto:hello@embodiedphilosophy.com">hello@embodiedphilosophy.com</a>.</p>
          <div className="fn-row"><a className="fn-btn fn-btn-p" href={circle}>Go to your course</a><span>Circle works best in a web browser for now.</span></div>
        </div>
        <div className={`fn-art ${f.ground}`} aria-hidden="true"><img src={f.img} alt="" /></div>
      </section>

      <div className="fn-wrap fn-break" aria-hidden="true"><span /><i /><span /></div>

      {bought ? (
        <section className="fn-wrap fn-offer-sec" data-offer="bought">
          <div className="fn-ended">
            <div>
              <span className="fn-eb">Also yours</span>
              <h2 className="fn-h2">{o.title} <em>{o.turn}</em></h2>
              <p>You added {o.short} at checkout. It’s in Circle beside {f.title}, under the same invitation.</p>
            </div>
            <a className="fn-btn fn-btn-g" href={circle}>Open Circle</a>
          </div>
        </section>
      ) : open ? (
        <section className="fn-wrap fn-offer-sec" data-offer="open">
          <div className="fn-offer">
            <div className={`fn-art ${o.ground}`} aria-hidden="true"><img src={o.img} alt="" /></div>
            <div className="fn-offer-body">
              <span className="fn-eb">For new students · Open for 72 hours</span>
              <h2 className="fn-h2">{o.title} <em>{o.turn}</em></h2>
              <p>{f.why}</p>
              <ul className="fn-list">{o.included.map(x => <li key={x}>{x}</li>)}</ul>
              <div className="fn-price"><s>{o.usual}</s><b>{o.price}</b></div>
              <div className="fn-clock">
                <div>This price is yours until <strong>{clock ? longTime(clock.deadline) : '72 hours from now'}</strong></div>
                <div className="fn-cd" aria-label="Time left at this price">
                  <div><b>{cd.d}</b><small>days</small></div><div><b>{cd.h}</b><small>hours</small></div><div><b>{cd.m}</b><small>min</small></div>
                </div>
              </div>
              <div className="fn-actions">
                <a className="fn-btn fn-btn-p" href={go} data-offer-go>Add {o.short} for {o.price}</a>
                <a className="fn-skip" href={circle}>No thanks, take me to my course</a>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="fn-wrap fn-offer-sec" data-offer="ended">
          <div className="fn-ended">
            <div>
              <span className="fn-eb">For new students</span>
              <h2 className="fn-h2">{o.title.replace(/:$/, '')}</h2>
              <p>This new-student price has ended. {o.shortCap} is still open at its usual price of {o.usual}.</p>
            </div>
            <a className="fn-btn fn-btn-g" href={o.standard}>Learn about {o.short}</a>
          </div>
        </section>
      )}

      <p className="fn-plus">Every certificate and learning pathway is also included in <strong>Wisdom School Plus</strong>. <a href={plusLink}>Learn more</a></p>
    </div>
  );
}
