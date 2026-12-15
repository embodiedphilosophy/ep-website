import { NextResponse } from 'next/server';
import { verifySignature } from '@/lib/retreat/stripe';
import { recordStripeCheckout, recordStripeInvoice } from '@/lib/retreat/bookings';
import { refreshSite } from '@/lib/ops/refresh';
import { fulfil as fulfilCourse } from '@/lib/purchases/stripecourse';

// Stripe webhook for retreat bookings (lib/retreat/stripe.js says how to set it up). Events:
// checkout.session.completed → deposit paid / plan running / paid in full; invoice.paid → a monthly payment;
// invoice.payment_failed → flagged on the booking. Stripe retries anything that fails; each is recorded once.
// The same endpoint takes the pay-what-you-can course checkouts (metadata.kind = 'course': lib/purchases/stripecourse.js), so no
// second webhook is needed in Stripe.
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get('stripe-signature'))) return NextResponse.json({ error: 'bad signature' }, { status: 400 });
  let ev;
  try { ev = JSON.parse(raw); } catch { return NextResponse.json({ error: 'bad body' }, { status: 400 }); }
  try {
    const o = ev?.data?.object;
    let r = { skipped: 'not handled' };
    if (o?.object === 'checkout.session' && o?.metadata?.kind === 'course') {
      if (ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') {
        const c = await fulfilCourse(o);
        console.log('Course Stripe', ev.type, JSON.stringify(c));
        return NextResponse.json(c, { status: c.failed?.length ? 500 : 200 });
      }
      return NextResponse.json({ skipped: 'course: not handled' });
    }
    if (ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') r = await recordStripeCheckout(o);
    else if (ev.type === 'invoice.paid') r = await recordStripeInvoice(o, true);
    else if (ev.type === 'invoice.payment_failed') r = await recordStripeInvoice(o, false);
    if (!r.skipped) { refreshSite(); console.log('Retreat Stripe', ev.type, JSON.stringify(r)); }
    return NextResponse.json(r);
  } catch (e) {
    console.error('Retreat Stripe failed', ev?.type, e.message);
    return NextResponse.json({ error: 'not recorded' }, { status: 500 });
  }
}
