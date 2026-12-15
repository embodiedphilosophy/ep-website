import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/ops/auth';
import { canEditAds } from '@/lib/ops/nav';
import { stopCampaign } from '@/lib/ops/adsmorning';

export const dynamic = 'force-dynamic';

// POST { row } → pauses that campaign (directors and the Ads role)
export async function POST(req) {
  const user = await currentUser();
  if (!canEditAds(user)) return NextResponse.json({ error: 'Only directors and the Ads role can stop a campaign' }, { status: 403 });
  const { row } = await req.json().catch(() => ({}));
  try { return NextResponse.json({ ok: true, ...(await stopCampaign(row, { who: user.name || user.email })) }); }
  catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }); }
}
