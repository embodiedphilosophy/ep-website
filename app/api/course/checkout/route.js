import { funnel } from '@/lib/learn/funnels';
import { usesStripeCheckout, checkAmount, createCourseCheckout } from '@/lib/purchases/stripecourse';
import { recordIntent } from '@/lib/attribution/store';
import { buyerCookie } from '@/lib/lp/buyer';

// The pay-what-you-can form on a course's landing page (components/StripePay.js), for courses sold through our own Stripe checkout
// (lib/purchases/stripecourse.js; only those in STRIPE_COURSE_CHECKOUT). Checks the amount, keeps the checkout intent when the visitor
// may be tracked (as /api/checkout/start does for Kit), and answers with the Stripe checkout address. The price is set here, never
// taken from the page: the amount chosen (within its limits) and the offer's new-student price.
export const dynamic = 'force-dynamic';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req) {
  let b = {};
  try { b = await req.json(); } catch {}
  const f = funnel(String(b.course || ''));
  if (!f || !usesStripeCheckout(f.slug)) return Response.json({ error: 'This course isn’t sold here.' }, { status: 404 });
  const email = String(b.email || '').trim();
  if (!EMAIL.test(email) || email.length > 200) return Response.json({ error: 'Please enter a full email address.' }, { status: 400 });
  const a = checkAmount(f, b.amount);
  if (a.error) return Response.json({ error: a.error }, { status: 400 });
  const utm = Object.fromEntries(Object.entries(b.utm || {}).filter(([k, v]) => /^utm_(source|medium|campaign|content)$/.test(k) && typeof v === 'string').map(([k, v]) => [k, v.slice(0, 120)]));
  if (b.track === true) {
    const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null;
    try { await recordIntent({ email, product: f.slug, utm, landing: typeof b.landing === 'string' ? b.landing : null, fbc: typeof b.fbc === 'string' ? b.fbc : null, fbp: typeof b.fbp === 'string' ? b.fbp : null, ua: req.headers.get('user-agent'), ip }); }
    catch (e) { console.error('checkout intent not kept', String(e.message || e).slice(0, 160)); }
  }
  try {
    const s = await createCourseCheckout({ f, cents: a.cents, bump: b.bump === true, email, utm, origin: new URL(req.url).origin });
    const cookie = buyerCookie(email);
    return Response.json({ url: s.url }, cookie ? { headers: { 'Set-Cookie': cookie } } : undefined);
  } catch (e) {
    console.error('Course checkout not made', String(e.message || e).slice(0, 200));
    return Response.json({ error: 'The checkout couldn’t be opened just now. Please try again in a minute.' }, { status: 502 });
  }
}
