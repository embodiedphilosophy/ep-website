// For Ops' real sales (ep-ops lib/ops/adsrealsales.js): Kit purchases matched to the ad that brought them, as anonymous totals per
// New York day, product and campaign tag. No email, buyer or purchase id leaves here. Needs the x-ep-key header = ADS_TAGS_KEY
// (the same value in ep-ops); without the setting it answers 404 so the address says nothing about itself.
import { purchaseTagTotals } from '@/lib/attribution/store';

export const dynamic = 'force-dynamic';
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req) {
  const key = (process.env.ADS_TAGS_KEY || '').trim();
  if (!key || req.headers.get('x-ep-key') !== key) return new Response('Not found', { status: 404 });
  const u = new URL(req.url), from = u.searchParams.get('from') || '', to = u.searchParams.get('to') || '';
  if (!DAY.test(from) || !DAY.test(to)) return Response.json({ error: 'from and to are days (YYYY-MM-DD)' }, { status: 400 });
  try { return Response.json({ ok: true, rows: await purchaseTagTotals({ from, to }) }); }
  catch (e) { console.error('purchase tags read', String(e.message || e).slice(0, 160)); return Response.json({ ok: false, error: 'The purchase tags couldn’t be read just now.' }, { status: 503 }); }
}
