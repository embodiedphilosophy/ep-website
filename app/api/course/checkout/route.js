import { itemFor, usesStripeCheckout, checkAmount, createCourseCheckout, registerFree } from '@/lib/purchases/stripecourse';
import { recordIntent } from '@/lib/attribution/store';
import { buyerCookie } from '@/lib/lp/buyer';
import { pwycState } from '@/lib/learn/pwycwindows';
import { lectureIdOf, lectureItem, onSale } from '@/lib/lectures/tickets';
import { lectureRow } from '@/lib/lectures/load';
import { upgradePrice, libraryState } from '@/lib/opensessions/library';
import { tagsOf } from '@/lib/opensessions/libraryload';
import { isHeld } from '@/lib/holds';

// The pay-what-you-can form on a course's or an event's landing page (components/StripePay.js, the Meditation Resolution page), for what
// is sold through our own Stripe checkout (lib/purchases/stripecourse.js; only what STRIPE_COURSE_CHECKOUT names). A free place (an event
// that allows it, nothing ticked) is registered at once with no payment. Checks the amount, keeps the checkout intent when the visitor
// may be tracked (as /api/checkout/start does for Kit), and answers with the Stripe checkout address. The price is set here, never
// taken from the page: the amount chosen (within its limits) and the offer's new-student price.
export const dynamic = 'force-dynamic';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req) {
  let b = {};
  try { b = await req.json(); } catch {}
  let item = itemFor(String(b.course || ''));
  if (!item || !usesStripeCheckout(item.slug)) return Response.json({ error: 'This isn’t sold here.' }, { status: 404 });
  // A single workshop ticket whose page is on hold (data/page-holds.json) isn't sold. All eight is a different item and is untouched.
  if (item.openSession && isHeld(item.slug)) return Response.json({ error: 'This workshop isn’t open for booking just now. You can see the whole series on the SLBT Workshops page.' }, { status: 404 });
  // A lecture ticket: priced and named from its calendar row, and only before the lecture starts
  if (item.lecture) {
    const row = await lectureRow(lectureIdOf(item.slug)).catch(() => null);
    if (!row || !onSale(row)) return Response.json({ error: 'Tickets for this lecture aren’t on sale any more.' }, { status: 404 });
    item = lectureItem(item.lecture, row);
  }
  const email = String(b.email || '').trim();
  if (!EMAIL.test(email) || email.length > 200) return Response.json({ error: 'Please enter a full email address.' }, { status: 400 });
  // A course outside its pay-what-you-can window sells at its regular price (lib/learn/pwycwindows.js), whatever amount was sent
  const st = item.kind === 'course' ? await pwycState(item.slug).catch(() => ({ fixed: null })) : { fixed: null };
  const regular = st.fixed ? Number(String(st.fixed.price || '').replace(/[^0-9.]/g, '')) : 0;
  if (st.fixed && !(regular > 0)) return Response.json({ error: 'This course isn’t on sale here just now.' }, { status: 404 });
  // The Open Sessions: someone who already has all eight isn't charged again; all eight costs $497 less their single tickets
  let osCents = null;
  if (item.openSession || item.openSessionsAll) {
    const t = await tagsOf(email).catch(() => null);
    const names = t?.names || [];
    if (libraryState(names).series) return Response.json({ error: 'You already have all eight Open Sessions: they’re in your library at embodiedphilosophy.com/library.' }, { status: 400 });
    if (item.openSessionsAll) osCents = upgradePrice(names) * 100;
  }
  const a = osCents != null ? { cents: osCents } : st.fixed ? { cents: Math.round(regular * 100) } : checkAmount(item, b.amount);
  const bumps = Array.isArray(b.bumps) ? b.bumps.filter(k => item.bumps.some(x => x.key === k)) : b.bump === true ? item.bumps.map(x => x.key) : [];
  if (a.error) return Response.json({ error: a.error }, { status: 400 });
  const utm = Object.fromEntries(Object.entries(b.utm || {}).filter(([k, v]) => /^utm_(source|medium|campaign|content)$/.test(k) && typeof v === 'string').map(([k, v]) => [k, v.slice(0, 120)]));
  if (b.track === true) {
    const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null;
    try { await recordIntent({ email, product: item.slug, utm, landing: typeof b.landing === 'string' ? b.landing : null, fbc: typeof b.fbc === 'string' ? b.fbc : null, fbp: typeof b.fbp === 'string' ? b.fbp : null, ua: req.headers.get('user-agent'), ip }); }
    catch (e) { console.error('checkout intent not kept', String(e.message || e).slice(0, 160)); }
  }
  try {
    if (a.cents === 0 && !bumps.length) {
      const r = await registerFree(item, email, new URL(req.url).origin);
      const cookie = buyerCookie(email);
      return Response.json({ url: r.url, free: true }, cookie ? { headers: { 'Set-Cookie': cookie } } : undefined);
    }
    if (a.cents === 0) return Response.json({ error: 'Please choose an amount for your place to add something to it.' }, { status: 400 });
    const s = await createCourseCheckout({ item, cents: a.cents, bumps, email, utm, origin: new URL(req.url).origin, fixed: !!st.fixed });
    const cookie = buyerCookie(email);
    return Response.json({ url: s.url }, cookie ? { headers: { 'Set-Cookie': cookie } } : undefined);
  } catch (e) {
    console.error('Course checkout not made', String(e.message || e).slice(0, 200));
    return Response.json({ error: 'The checkout couldn’t be opened just now. Please try again in a minute.' }, { status: 502 });
  }
}
