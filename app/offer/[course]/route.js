import { cookies } from 'next/headers';
import { funnel } from '@/lib/learn/funnels';
import { clockState, readClock, WINDOW_MS } from '@/lib/lp/offerclock';

// The only way to a course funnel's NEW STUDENT Circle checkout (lib/learn/funnels.js): inside the buyer's 72 hours (their signed clock, from
// the cookie or a `?t=` token), to the new-student price; after that, or with no clock at all, to the upgrade's usual checkout. Never to anything
// else, so it can't be used to send someone elsewhere.
export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const { course } = await params, f = funnel(course);
  if (!f) return Response.redirect(new URL('/', req.url), 302);
  const now = Date.now(), t = new URL(req.url).searchParams.get('t');
  let open = clockState(f.slug, await cookies(), now).open;
  if (!open && t) { const started = readClock(f.slug, t); open = !!started && started <= now && now < started + WINDOW_MS; }
  return new Response(null, { status: 302, headers: { Location: open ? f.o.newStudent : f.o.standard, 'Cache-Control': 'no-store' } });
}
