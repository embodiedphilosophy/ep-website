'use client';
import { useEffect, useRef, useState } from 'react';
import StripePay from '@/components/StripePay';
import '@/components/funnel.css';
import '@/components/stripe-pop.css';

// A button that opens our own Stripe checkout (components/StripePay.js) in a popup, for a course sold through Stripe instead of Kit
// (lib/purchases/stripecourse.js, on only for the slugs in STRIPE_COURSE_CHECKOUT). Same form as Subtle Alignment's popup, with the
// course's own heading. Without JavaScript the button is a link to `fallback` (the page's own enroll section).
export default function StripePayPopup({ f, tiers, eyebrow = 'Pay what you can', heading, text, img, label, className = 'btn btn-primary', fallback = '#join' }) {
  const dlg = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const open = e => { if (!dlg.current?.showModal) return; e.preventDefault(); dlg.current.showModal(); };
  return (
    <>
      <a className={className} href={fallback} onClick={open}>{label}</a>
      {ready && (
        <dialog ref={dlg} className="sp-pop" aria-label={`Enroll in ${heading}`} onClick={e => { if (e.target === dlg.current) dlg.current.close(); }}>
          <div className="sp-pop-in">
            <button type="button" className="sp-pop-x" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
            <div className="sp-pop-head">
              {img && <img src={img} alt="" />}
              <div>
                <span className="sp-eyebrow">{eyebrow}</span>
                <h2>{heading}</h2>
                {text && <p>{text}</p>}
              </div>
            </div>
            <div className="fn sp-pop-form"><StripePay f={f} tiers={tiers} /></div>
          </div>
        </dialog>
      )}
    </>
  );
}
