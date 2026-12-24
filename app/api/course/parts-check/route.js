import { NextResponse } from 'next/server';
import { checkParts, alertStaff } from '@/lib/purchases/opsparts';

// Before anyone buys: every program part with a checkout made in Ops, and what its buyer would get (lib/purchases/opsparts.js). Daily
// (vercel.json) it emails staff about any part a buyer couldn't be let into. Reads only; the one thing it sends is that email.
// By hand (?key=CRON_SECRET): &quiet=1 sends no email.
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(req) {
  const url = new URL(req.url);
  const secret = process.env.CRON_SECRET;
  if (!secret || (req.headers.get('authorization') !== `Bearer ${secret}` && url.searchParams.get('key') !== secret)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const quiet = url.searchParams.get('quiet') === '1';
  try {
    const parts = await checkParts();
    const bad = parts.filter(p => p.problems.length);
    if (bad.length && !quiet) await alertStaff('Don’t publish these checkouts yet: buyers would be missing access', bad.flatMap(p => p.problems));
    return NextResponse.json({ ok: !bad.length, parts });
  } catch (e) {
    console.error('parts check', e.message);
    if (!quiet) await alertStaff('The website couldn’t check the program checkouts made in Ops', [String(e.message).slice(0, 300)]);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
