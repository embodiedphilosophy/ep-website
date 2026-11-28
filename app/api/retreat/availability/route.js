import { NextResponse } from 'next/server';
import { publicAvailability } from '@/lib/retreat/bookings';

// Places left per room type for a retreat page (lib/retreat/bookings.js). No names or emails, only counts.
// GET /api/retreat/availability?retreat=way-of-the-waves
export const dynamic = 'force-dynamic';

export async function GET(req) {
  const retreat = new URL(req.url).searchParams.get('retreat') || '';
  if (!/^[a-z0-9-]{2,60}$/.test(retreat)) return NextResponse.json({ error: 'Unknown retreat' }, { status: 400 });
  try {
    const rooms = await publicAvailability(retreat);
    return NextResponse.json({ rooms }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('retreat availability', e.message);
    return NextResponse.json({ error: 'Couldn’t check availability' }, { status: 502 });
  }
}
