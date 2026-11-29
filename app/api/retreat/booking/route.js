import { NextResponse } from 'next/server';
import { bookingForGuest } from '@/lib/retreat/bookings';

// The "you're booked" page after a deposit checkout: one booking's state and the links to pay the rest.
// GET /api/retreat/booking?b=B-XXXXX   (the booking ID the guest's browser kept when they reserved)
export const dynamic = 'force-dynamic';

export async function GET(req) {
  const q = new URL(req.url).searchParams, id = q.get('b') || '', session = q.get('session_id') || '';
  if (!/^B-[A-Z0-9]{5}$/.test(id)) return NextResponse.json({ error: 'Unknown booking' }, { status: 400 });
  try {
    const b = await bookingForGuest(id, session);
    if (!b) return NextResponse.json({ error: 'Unknown booking' }, { status: 404 });
    return NextResponse.json(b, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('retreat booking', e.message);
    return NextResponse.json({ error: 'Couldn’t look up your booking just now' }, { status: 502 });
  }
}
