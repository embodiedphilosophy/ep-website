import { NextResponse } from 'next/server';
import { runShadow } from '@/lib/products/shadow';

// Audit step 5: compares the Products tab with the code's own values and LOGS any difference (Vercel runtime logs: "[products-shadow]").
// Read only, and nothing else reads this: purchases, prices and pages still use the code. Off unless PRODUCTS_SHADOW=on (Vercel);
// with no Products tab it says so and does nothing. By hand: /api/products-shadow?key=CRON_SECRET
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || (req.headers.get('authorization') !== `Bearer ${secret}` && new URL(req.url).searchParams.get('key') !== secret)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try { return NextResponse.json(await runShadow()); }
  catch (e) { console.error('[products-shadow] the look failed', e.message); return NextResponse.json({ error: 'the look failed' }, { status: 500 }); }
}
