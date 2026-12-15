import { cookies } from 'next/headers';
import { buyerEmail, BUYER_COOKIE } from '@/lib/lp/buyer';
import { findSubscriber, kitConfigured } from '@/lib/kit';
import { parseAmount, nyToday } from '@/lib/member/credits';
import { medresPlans } from '@/lib/lp/medres';
import { getSite } from '@/lib/content';
import { after } from 'next/server';
import { sessionForThanks, fulfil } from '@/lib/purchases/stripecourse';

// The Meditation Resolution thank-you page asks here what this buyer gave, so it can take it off the Meditation Pass or
// Wisdom School (lib/lp/medres.js). Who they are comes from the signed note the email step left (lib/lp/buyer.js); what they gave
// from their Kit record (medres_credit, written by the Kit purchase webhook, which can land a few seconds after the redirect,
// so the page asks again for a short while). Answers only the plans and amounts: never the email or anything else from Kit.
// After our own Stripe checkout (lib/purchases/stripecourse.js) the page sends ?s=<session>: the gift is read from the payment itself,
// and if the Stripe webhook hasn't registered the purchase yet it is done here (once).
export const dynamic = 'force-dynamic';

export async function GET(req) {
  const site = await getSite();
  const sid = new URL(req.url).searchParams.get('s');
  if (sid) {
    const paid = await sessionForThanks('meditation-resolution', sid).catch(() => null);
    if (paid) {
      after(async () => { try { const r = await fulfil(paid.session); if (!r.skipped) console.log('MedRes Stripe (thank-you page)', JSON.stringify(r)); } catch (e) { console.error('MedRes Stripe fulfil failed', e.message); } });
      return Response.json({ known: true, found: paid.gift > 0, ...medresPlans({ site, gift: paid.gift, today: nyToday() }) }, { headers: { 'Cache-Control': 'no-store' } });
    }
  }
  const email = buyerEmail((await cookies()).get(BUYER_COOKIE)?.value);
  const none = { known: false, ...medresPlans({ site, gift: 0, today: nyToday() }) };
  if (!email || !kitConfigured()) return Response.json(none, { headers: { 'Cache-Control': 'no-store' } });
  try {
    const sub = await findSubscriber(email);
    const gift = parseAmount(sub?.fields?.medres_credit);
    return Response.json({ known: true, found: gift > 0, ...medresPlans({ site, gift, today: nyToday() }) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('Meditation Resolution gift lookup failed', String(e.message || e).slice(0, 160));
    return Response.json(none, { headers: { 'Cache-Control': 'no-store' } });
  }
}
