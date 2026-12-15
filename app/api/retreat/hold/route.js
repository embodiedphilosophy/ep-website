import { NextResponse } from 'next/server';
import { placeHold, BookingError } from '@/lib/retreat/bookings';
import { refreshSite } from '@/lib/ops/refresh';
import { recordIntent } from '@/lib/attribution/store';

// The Reserve button on a retreat page: hold one place for a few minutes and return the Kit deposit checkout.
// POST { retreat, room_type, name, email, friends?, code?, website }   (code: a private deposit code, Settings → Retreat checkout)   (friends: emails to hold a whole room; payments: 1, 2 or 3)   (hp_trap is a hidden checkbox people never see)
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  // Spam trap: a hidden checkbox only bots tick. (It used to be a hidden text field, which browser autofill filled in.)
  if (b.hp_trap === true) return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 400 });
  if (!/^[a-z0-9-]{2,60}$/.test(String(b.retreat || ''))) return NextResponse.json({ error: 'Unknown retreat' }, { status: 400 });
  try {
    const r = await placeHold({ retreat: b.retreat, room_type: String(b.room_type || ''), name: b.name, email: b.email, friends: Array.isArray(b.friends) ? b.friends.slice(0, 5) : undefined, payments: b.payments, flight: b.flight === true, code: typeof b.code === 'string' ? b.code.slice(0, 40) : '' });
    refreshSite();
    // When the visitor may be tracked, keep a checkout intent (email hash, campaign tags, Meta's browser ids), as /api/checkout/start does,
    // so the Purchase sent after payment can be matched to the ad. A problem here never stops the booking.
    if (b.track === true && b.email) {
      const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null;
      const str = v => (typeof v === 'string' ? v.slice(0, 300) : null);
      try { await recordIntent({ email: String(b.email), product: `retreat:${b.retreat}`, utm: b.utm && typeof b.utm === 'object' ? b.utm : {}, landing: str(b.landing), fbc: str(b.fbc), fbp: str(b.fbp), ua: req.headers.get('user-agent'), ip }); }
      catch (e) { console.error('retreat intent not kept', String(e.message || e).slice(0, 160)); }
    }
    return NextResponse.json(r);
  } catch (e) {
    if (e instanceof BookingError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error('retreat hold', e.message);
    return NextResponse.json({ error: 'We couldn’t reserve that just now. Please try again in a minute.' }, { status: 502 });
  }
}
