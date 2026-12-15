// For Ops' Course funnels (ep-ops lib/ops/adsfunnels.js): the pay-what-you-can course checkouts paid through our own Stripe checkout
// (lib/purchases/stripecourse.js), one anonymous row each: day, course, amount, whether the offer was ticked, and the campaign tag. No
// email, buyer or session id leaves here. Same key as /api/ads/purchase-tags (x-ep-key = ADS_TAGS_KEY); without it, 404.
import { courseCheckoutRows } from '@/lib/purchases/stripecourse';

export const dynamic = 'force-dynamic';
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req) {
  const key = (process.env.ADS_TAGS_KEY || '').trim();
  if (!key || req.headers.get('x-ep-key') !== key) return new Response('Not found', { status: 404 });
  const u = new URL(req.url), from = u.searchParams.get('from') || '', to = u.searchParams.get('to') || '';
  if (!DAY.test(from) || !DAY.test(to)) return Response.json({ error: 'from and to are days (YYYY-MM-DD)' }, { status: 400 });
  try { return Response.json({ ok: true, rows: await courseCheckoutRows({ from, to }) }); }
  catch (e) { console.error('course checkouts read', String(e.message || e).slice(0, 160)); return Response.json({ ok: false, error: 'The course checkouts couldn’t be read just now.' }, { status: 503 }); }
}
