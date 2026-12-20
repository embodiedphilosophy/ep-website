'use client';
import { useEffect, useState } from 'react';
import { KEYS, store } from '@/components/StartFree';
import { trackStep } from '@/components/Tracking';

// After paying (lib/learn/courses.js): marks this device as paid, so the course dashboard shows every module open, says where the
// course is (Circle, invitation by email), and makes one offer: the course's `offer`, shown once, with a plain way past it.
export default function Welcome({ c, offerCheckout, dashboard }) {
  const o = c.offer;
  useEffect(() => { store.set(KEYS(c.lesson).paid, '1'); store.set(KEYS(c.lesson).open, '1'); trackStep('course_paid'); }, [c.lesson]);
  // After our own Stripe checkout (lib/purchases/stripecourse.js) the address carries ?s=<session>: /api/offer/clock then finishes the purchase
  // if Stripe's webhook hasn't yet (Circle, Kit, Meta: done once), and says whether the offer was ticked into the payment, so it isn't sold twice.
  const [bought, setBought] = useState(false);
  useEffect(() => {
    const session = new URLSearchParams(window.location.search).get('s');
    if (!session) return;
    fetch('/api/offer/clock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ course: c.lesson, session }), cache: 'no-store' })
      .then(r => r.json()).then(j => { if (j.bump) setBought(true); }).catch(() => {});
  }, [c.lesson]);
  return (
    <>
      <section className="lw-done"><div className="wrap">
        <span className="eyebrow">Thank you</span>
        <h1>The full {c.title} course is yours</h1>
        <p>All four modules and the three bonus lectures are in your Embodied Philosophy dashboard on Circle. Your invitation is on its way to your inbox now; it usually arrives within a few minutes.</p>
        <p>Not there? Check your Promotions or Spam folder, or write to hello@embodiedphilosophy.com and we’ll sort it out.</p>
        <div className="btns">
          <a className="btn btn-ghost" href={dashboard}>Back to your course page</a>
        </div>
      </div></section>

      {bought ? (
      <section className="sec"><div className="wrap"><div className="sec-head"><span className="eyebrow">Also yours</span><h2>{o.title}</h2><p>You added it to your payment: it’s in your Embodied Philosophy dashboard on Circle with the Śiva Sūtras.</p></div></div></section>
      ) : (
      <section className="sec"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">{o.eyebrow}</span><h2>{o.title}</h2><p>{o.subtitle}</p></div>
        <div className="lw-offer">
          <div className="prose">
            <p className="hs-ask">{o.lede}</p>
            {o.body.map((p, i) => <p key={i}>{p}</p>)}
            <ul className="cl-list">{o.includes.map(x => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <ol className="lw-parts">{o.parts.map(([d, t]) => <li key={d}><b>{d}</b><span>{t}</span></li>)}</ol>
            <div className="lw-buy">
              <span className="eyebrow">Thirty days, one practice</span>
              <div className="amt">{o.price}</div>
              <a className="btn btn-primary" href={offerCheckout}>{o.button}</a>
              <p className="ld-small">Lifetime access, at your own pace. Refund requests within 30 days are fully honored.</p>
              <a className="lw-skip" href={dashboard}>No thanks, take me to my course</a>
            </div>
          </div>
        </div>
      </div></section>
      )}
    </>
  );
}
