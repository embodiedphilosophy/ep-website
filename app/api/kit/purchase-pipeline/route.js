import { NextResponse } from 'next/server';
import { catchUp, isLive } from '@/lib/purchases/pipeline';
import { summary } from '@/lib/purchases/runs';

// Every 10 minutes (vercel.json cron): Kit purchases → PWYC follow-up, Circle course, Meta Purchase event.
// Catches anything the webhook missed and works through the backlog. See lib/purchases/pipeline.js.
// By hand: /api/kit/purchase-pipeline?key=CRON_SECRET
//   &dry=1 lists what it would do and changes nothing (always a dry run until PURCHASE_PIPELINE=live)
//   &since=2026-12-06T12:00:00Z  &limit=20   &status=1 shows how many purchases are done / failed
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req) {
  const url = new URL(req.url);
  const secret = process.env.CRON_SECRET;
  if (!secret || (req.headers.get('authorization') !== `Bearer ${secret}` && url.searchParams.get('key') !== secret)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  try {
    if (url.searchParams.get('status') === '1') return NextResponse.json({ live: isLive(), runs: await summary() });
    const dry = url.searchParams.get('dry') === '1' || !isLive();
    const limit = Math.min(500, Math.max(1, Number(url.searchParams.get('limit')) || 500));
    return NextResponse.json(await catchUp({ dry, limit, since: url.searchParams.get('since') || undefined }));
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
