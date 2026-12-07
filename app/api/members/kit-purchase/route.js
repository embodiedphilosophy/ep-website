import { NextResponse, after } from 'next/server';
import { authorized } from '@/lib/membersync';
import { kitCredits } from '@/lib/member/credits';
import { setFields, kitConfigured } from '@/lib/kit';
import { recordPurchases } from '@/lib/retreat/bookings';
import { refreshSite } from '@/lib/ops/refresh';
import { handlePurchase, purchasesFromWebhook } from '@/lib/purchases/pipeline';

// Kit purchase → seasonal sādhana credit. For pay-what-you-can sādhanas sold through Kit (Navarātri and the rest):
// what someone paid goes into the offer's Kit custom field (lib/member/credits.js), which the Circle Today strip
// turns into a Fall-season / full-year credit for 14 days afterwards.
// Kit webhook (event purchase.purchase_create) → https://<site>/api/members/kit-purchase?key=MEMBERS_WEBHOOK_SECRET (or KIT_WEBHOOK_SECRET)
// Retreat deposits and balances (lib/retreat/bookings.js) are recorded on the Retreat Bookings tab first.
// The purchase pipeline (lib/purchases/pipeline.js) runs for every purchase. Other purchases are ignored here. Refunds in Kit: clear the field by hand on that subscriber.
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req) {
  // Either key: MEMBERS_WEBHOOK_SECRET, or KIT_WEBHOOK_SECRET (the key Kit's other webhook to this site already carries)
  const key = new URL(req.url).searchParams.get('key');
  const kitKey = process.env.KIT_WEBHOOK_SECRET;
  if (!authorized(req) && !(kitKey && key === kitKey)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  // PWYC follow-up, Circle course, Meta Purchase event (lib/purchases/pipeline.js), after the reply so Kit isn't
  // kept waiting. If this misses, the 10-minute catch-up cron picks the purchase up.
  after(async () => {
    for (const p of purchasesFromWebhook(b)) {
      try { console.log('Purchase pipeline', JSON.stringify(await handlePurchase(p))); }
      catch (e) { console.error('Purchase pipeline failed', p?.id, e.message); }
    }
  });
  let retreat = [];
  try {
    retreat = await recordPurchases(b);
    if (retreat.some(r => !r.skipped)) refreshSite();
    if (retreat.length) console.log('Retreat purchase', JSON.stringify(retreat));
  } catch (e) {
    // Kit retries a failed webhook, and a purchase already recorded is skipped, so a retry is safe
    console.error('Retreat purchase failed', e.message);
    return NextResponse.json({ error: 'retreat booking not recorded' }, { status: 500 });
  }
  const found = kitCredits(b).filter(p => Object.keys(p.fields).length);
  if (!found.length) return NextResponse.json({ retreat, skipped: 'no seasonal sādhana in this purchase' });
  if (!kitConfigured()) return NextResponse.json({ skipped: 'KIT_API_KEY not set' });
  const results = [];
  for (const p of found) {
    try {
      const fields = Object.fromEntries(Object.entries(p.fields).map(([k, v]) => [k, String(v)]));
      await setFields(p.email, fields, p.name || undefined);
      console.log('Kit credit', p.email, JSON.stringify(fields));
      results.push({ email: p.email, fields });
    } catch (e) {
      console.error('Kit credit failed', p.email, e.message);
      results.push({ email: p.email, error: e.message });
    }
  }
  const failed = results.filter(r => r.error).length;
  return NextResponse.json({ retreat, results }, { status: failed ? 500 : 200 });
}
