import { cookies } from 'next/headers';
import { funnel } from '@/lib/learn/funnels';
import { startClock, signClock } from '@/lib/lp/offerclock';

// The thank-you page (app/welcome/<slug>) asks here once it loads: starts this buyer's 72 hours at the new-student price if they haven't started
// (lib/lp/offerclock.js), and says when they end. Answers only the times and a signed token for /offer/<slug>?t=; nothing about the buyer.
export const dynamic = 'force-dynamic';

export async function POST(req) {
  let b = {};
  try { b = await req.json(); } catch {}
  const f = funnel(String(b.course || ''));
  if (!f) return Response.json({ error: 'unknown course' }, { status: 404 });
  const st = startClock(f.slug, await cookies());
  const body = { deadline: st.deadline, open: st.open, token: st.open ? signClock(f.slug, st.started) : '' };
  return Response.json(body, { headers: { 'Cache-Control': 'no-store', ...(st.setCookie ? { 'Set-Cookie': st.setCookie } : {}) } });
}
