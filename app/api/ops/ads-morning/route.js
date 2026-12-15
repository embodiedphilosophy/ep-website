import { NextResponse } from 'next/server';
import { runMorning } from '@/lib/ops/adsmorning';
import { adsLive } from '@/lib/ops/meta';
import { jobsHere, SKIPPED } from '@/lib/crongate';
import { todayET } from '@/lib/events';

// The ads morning check (vercel.json cron). 8:30 am New York is 12:30 or 13:30 UTC depending on the season, so the cron fires at both
// and the run only goes ahead in the 8 o'clock hour New York time. Needs CRON_SECRET (header or ?key=).
// By hand: ?key=…&force=1 runs now. ?today=YYYY-MM-DD pretends it is that day (only honoured when ADS_AUTOSTART isn’t live, or Meta is a stand-in: META_GRAPH_BASE).
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const etHour = () => Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', hour12: false }).format(new Date())) % 24;

export async function GET(req) {
  const url = new URL(req.url), secret = process.env.CRON_SECRET;
  if (!secret || (req.headers.get('authorization') !== `Bearer ${secret}` && url.searchParams.get('key') !== secret)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const force = url.searchParams.get('force') === '1';
  if (!force && !jobsHere()) return NextResponse.json(SKIPPED);
  if (!force && etHour() !== 8) return NextResponse.json({ skipped: true, reason: 'Not the 8 o’clock hour in New York.' });
  const asked = url.searchParams.get('today');
  const today = (!adsLive() || process.env.META_GRAPH_BASE) && /^\d{4}-\d{2}-\d{2}$/.test(asked || '') ? asked : todayET();
  const now = today !== todayET() ? Date.parse(`${today}T13:30:00Z`) : Date.now(); // a pretend day is judged as 8:30 that morning
  try { return NextResponse.json(await runMorning({ today, now, base: process.env.OPS_URL || url.origin })); }
  catch (e) { console.error('Ads morning failed', e.message); return NextResponse.json({ error: e.message }, { status: 500 }); }
}
