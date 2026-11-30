import { NextResponse } from 'next/server';
import { stripeCheckoutForBooking, BookingError } from '@/lib/retreat/bookings';

// The pay page: a Stripe checkout (deposit + plan, or the whole price) for a place that is still held, e.g. a
// friend claiming the place a guest held for them. POST { booking: 'B-XXXXX', payments: 0–3 }
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  if (!/^B-[A-Z0-9]{5}$/.test(String(b.booking || ''))) return NextResponse.json({ error: 'Unknown booking' }, { status: 400 });
  try {
    return NextResponse.json(await stripeCheckoutForBooking(b.booking, Number(b.payments) || 0, typeof b.flight === 'boolean' ? b.flight : undefined));
  } catch (e) {
    if (e instanceof BookingError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error('retreat checkout', e.message);
    return NextResponse.json({ error: 'We couldn’t open the checkout just now. Please try again in a minute.' }, { status: 502 });
  }
}
