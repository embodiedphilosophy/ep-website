import { NextResponse } from 'next/server';
import { sessionFrom, cors } from '@/lib/member/session';
import { courseProgress } from '@/lib/library/progress';

export const dynamic = 'force-dynamic';
const H = req => cors(req, 'POST, OPTIONS');

// Lessons done in each of the member's Circle courses: { spaces: [id, …] } → { progress: { id: { done, total } } }.
// Read as the member, so a course they are not in simply comes back empty.
export async function POST(req) {
  const s = sessionFrom(req);
  if (!s) return NextResponse.json({ error: 'Please sign in again', code: 'signin' }, { status: 401, headers: H(req) });
  const b = await req.json().catch(() => ({}));
  return NextResponse.json(await courseProgress(s.email, Array.isArray(b.spaces) ? b.spaces : []), { headers: H(req) });
}
export const OPTIONS = req => new NextResponse(null, { status: 204, headers: H(req) });
