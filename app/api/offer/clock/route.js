import { cookies } from 'next/headers';
import { funnel } from '@/lib/learn/funnels';
import { after } from 'next/server';
import { startClock, signClock } from '@/lib/lp/offerclock';
import { sessionForThanks, fulfil } from '@/lib/purchases/stripecourse';

// The thank-you page (app/welcome/<slug>) asks here once it loads: starts this buyer's 72 hours at the new-student price if they haven't started
// (lib/lp/offerclock.js), and says when they end. Answers only the times and a signed token for /offer/<slug>?t=; nothing about the buyer.
// After our own Stripe checkout (lib/purchases/stripecourse.js) the page also sends the session id from the success address: the clock
// then starts from the payment, the answer says whether the offer was already bought in it (`bump`), and if the Stripe webhook hasn't
// fulfilled the purchase yet it is done here (once: fulfil() keeps track).
export const dynamic = 'force-dynamic';

export async function POST(req) {
  let b = {};
  try { b = await req.json(); } catch {}
  const f = funnel(String(b.course || ''));
  if (!f) return Response.json({ error: 'unknown course' }, { status: 404 });
  const paid = b.session ? await sessionForThanks(f.slug, String(b.session)).catch(() => null) : null;
  if (paid) after(async () => { try { const r = await fulfil(paid.session); if (!r.skipped) console.log('Course Stripe (thank-you page)', JSON.stringify(r)); } catch (e) { console.error('Course Stripe fulfil failed', e.message); } });
  const st = startClock(f.slug, await cookies(), Date.now(), paid?.startedAt || 0);
  const body = { deadline: st.deadline, open: st.open && !paid?.bump, bump: !!paid?.bump, whole: !!paid?.whole, paid: !!paid, token: st.open ? signClock(f.slug, st.started) : '' };
  return Response.json(body, { headers: { 'Cache-Control': 'no-store', ...(st.setCookie ? { 'Set-Cookie': st.setCookie } : {}) } });
}
