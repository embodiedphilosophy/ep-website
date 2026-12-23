// "What does this member see?", for the Tech Issues agent in Ops (ep-ops lib/ops/agenttools.js, member_view).
// Kit and Circle can both be right while the page a student looks at is wrong (22 Dec 2026: enrolled in Meditation Resolution, but the Calendar
// said "Not in your plan"). This works the pages out with the same code the pages use, and sets it beside what Circle says. Reads only.
// POST { email } (never in the address) with x-ep-key = ADS_TAGS_KEY, the read-only key Ops already uses with this site. Without it, 404.
import { memberView } from '@/lib/member/view';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const key = (process.env.ADS_TAGS_KEY || '').trim();
  if (!key || req.headers.get('x-ep-key') !== key) return new Response('Not found', { status: 404 });
  const b = await req.json().catch(() => ({})), email = String(b.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) return Response.json({ error: 'Send an email address.' }, { status: 400 });
  try { return Response.json({ ok: true, ...(await memberView(email)) }, { headers: { 'Cache-Control': 'no-store' } }); }
  catch (e) { console.error('member view', String(e.message || e).replace(/email=[^\s:&]+/, 'email=…').slice(0, 160)); return Response.json({ ok: false, error: 'What they see couldn’t be worked out just now.' }, { status: 503 }); }
}
