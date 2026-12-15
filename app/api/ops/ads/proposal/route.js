import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/ops/auth';
import { canEditAds } from '@/lib/ops/nav';
import { decide } from '@/lib/ops/adsproposals';
import { todayET } from '@/lib/events';

export const dynamic = 'force-dynamic';

// POST { id, decision: 'approve' | 'dismiss' } → directors and the Ads role
export async function POST(req) {
  const user = await currentUser();
  if (!canEditAds(user)) return NextResponse.json({ error: 'Only directors and the Ads role can decide this' }, { status: 403 });
  const { id, decision, today: asked } = await req.json().catch(() => ({}));
  // A pretend day is only honoured when Meta is a test stand-in (never on the real site)
  const today = process.env.META_GRAPH_BASE && /^\d{4}-\d{2}-\d{2}$/.test(asked || '') ? asked : todayET();
  try { return NextResponse.json({ ok: true, ...(await decide(id, decision, { who: user.name || user.email, today })) }); }
  catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }); }
}
