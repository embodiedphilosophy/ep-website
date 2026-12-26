import { cookies } from 'next/headers';
import { funnel } from '@/lib/learn/funnels';
import { clockState, readClock, WINDOW_MS } from '@/lib/lp/offerclock';
import { itemFor, createCourseCheckout, PART_2 } from '@/lib/purchases/stripecourse';
import { buyerEmail, BUYER_COOKIE } from '@/lib/lp/buyer';

// The only way to a course funnel's NEW STUDENT checkout (lib/learn/funnels.js): inside the buyer's 72 hours (their signed clock, from
// the cookie or a `?t=` token), to the new-student price; after that, or with no clock at all, to the upgrade's usual checkout. Never to anything
// else, so it can't be used to send someone elsewhere.
// An offer with `stripe` (the Open Sessions, Dec 2026) has no Circle new-student paywall: inside the 72 hours a Stripe checkout is made here,
// at the price the server sets, with the buyer's email when this browser knows it.
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const { course } = await params, f = funnel(course);
  if (!f) return Response.redirect(new URL('/', req.url), 302);
  const now = Date.now(), t = new URL(req.url).searchParams.get('t');
  const jar = await cookies();
  // ?part=2: the rest of a course sold in two parts, at its one price, any time (it has no clock)
  if (f.part2 && new URL(req.url).searchParams.get('part') === '2') {
    const item = itemFor(`${f.slug}${PART_2}`), email = buyerEmail(jar.get(BUYER_COOKIE)?.value) || undefined;
    let to = new URL(`${f.lp}#join`, req.url).href;
    try { to = (await createCourseCheckout({ item, cents: item.min * 100, bumps: [], email, origin: new URL(req.url).origin, fixed: true })).url; }
    catch (e) { console.error('Part 2 checkout not made', String(e.message || e).slice(0, 200)); }
    return new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'no-store' } });
  }
  let open = clockState(f.slug, jar, now).open;
  if (!open && t) { const started = readClock(f.slug, t); open = !!started && started <= now && now < started + WINDOW_MS; }
  const go = to => new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'no-store' } });
  if (open && f.o.stripe) {
    const item = itemFor(f.o.stripe);
    try {
      const email = buyerEmail(jar.get(BUYER_COOKIE)?.value) || undefined;
      const s = await createCourseCheckout({ item: { ...item, cancel: `/welcome/${f.slug}` }, cents: item.min * 100, bumps: [], email, origin: new URL(req.url).origin, fixed: true });
      return go(s.url);
    } catch (e) {
      console.error('Offer checkout not made', String(e.message || e).slice(0, 200));
      return go(f.o.standard);
    }
  }
  return go(open ? f.o.newStudent : f.o.standard);
}
