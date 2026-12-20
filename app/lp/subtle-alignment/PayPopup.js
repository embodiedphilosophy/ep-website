'use client';
import { useEffect, useRef, useState } from 'react';
import StripePay from '@/components/StripePay';
import '@/components/funnel.css';

// The popup checkout for Subtle Alignment (Dec 2026), when the course is sold through
// our own Stripe checkout (pay what you can in its window, the regular price outside it) (lib/purchases/stripecourse.js, STRIPE_COURSE_CHECKOUT). Every Enroll button on the page opens the same popup:
// choose an amount, optionally tick the Yoga Teacher's Toolkit at its new-student price, give an email, then one Stripe payment.
// After paying, Stripe sends the buyer to /welcome/subtle-alignment (the 72-hour offer page, components/FunnelThanks.js).
// Every price is set on the server; the popup only says what was chosen. Without JavaScript the button is a link to the page's #join.
export default function PayPopup({ f, tiers, fixedPrice = null, label = 'Enroll — pay what you can', className = 'btn btn-primary' }) {
  const dlg = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const open = e => { if (!dlg.current?.showModal) return; e.preventDefault(); dlg.current.showModal(); };
  return (
    <>
      <a className={className} href="#join" onClick={open}>{label}</a>
      {ready && (
        <dialog ref={dlg} className="sa-pop" aria-label="Enroll in Subtle Alignment" onClick={e => { if (e.target === dlg.current) dlg.current.close(); }}>
          <div className="sa-pop-in">
            <button type="button" className="sa-pop-x" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
            <div className="sa-pop-head">
              <img src="/subtle-alignment/degas-pastel.webp" alt="" />
              <div>
                <span className="os-eyebrow">For yoga teachers · {fixedPrice ? 'On demand' : 'Pay what you can'}</span>
                <h2>Subtle <em>Alignment</em></h2>
                <p>The 4-hour workshop with Jacob Kyle: eight themes for teaching with depth. Yours for good, in Circle.</p>
              </div>
            </div>
            <div className="fn sa-pop-form"><StripePay f={f} tiers={tiers} fixedPrice={fixedPrice} /></div>
          </div>
        </dialog>
      )}
    </>
  );
}
