// The email step of a course's free lesson (components/FreeLesson.js): adds the person to Kit with the lesson's tag and puts them in
// its follow-up sequence (the first email sends the lesson link straight away). Only lessons listed in lib/lp/freelessons.js are
// accepted. Campaign tags (utm_*) are kept on the subscriber's Kit fields when those fields exist, so leads can be traced to the ad.
import FREE_LESSONS from '@/lib/lp/freelessons';
import { upsertSubscriber, addTag, addToSequence, setFields, kitConfigured, ensureTag } from '@/lib/kit';

export const dynamic = 'force-dynamic';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

export async function POST(req) {
  let b = {};
  try { b = await req.json(); } catch {}
  const lesson = FREE_LESSONS[String(b.lesson || '')];
  const email = String(b.email || '').trim();
  if (!lesson) return Response.json({ error: 'That lesson isn’t one we recognise.' }, { status: 400 });
  if (!EMAIL.test(email) || email.length > 200) return Response.json({ error: 'Please enter a full email address.' }, { status: 400 });
  if (!kitConfigured()) return Response.json({ ok: true, preview: true });   // local preview: nothing is sent
  try {
    await upsertSubscriber(email);
    await addTag(lesson.tag || await ensureTag(lesson.tagName), email);
    if (lesson.sequence) await addToSequence(lesson.sequence, email);
  } catch (e) {
    console.error('free lesson signup failed', String(e.message || e).slice(0, 200));
    return Response.json({ error: 'That didn’t go through. Please try again in a moment.' }, { status: 502 });
  }
  // Campaign tags are a nice-to-have: a missing Kit field must never fail the signup
  const utm = Object.fromEntries(UTM.map(k => [k, typeof b.utm?.[k] === 'string' ? b.utm[k].slice(0, 120) : '']).filter(([, v]) => v));
  const source = typeof b.source === 'string' ? b.source.replace(/[^a-z0-9-]/gi, '').slice(0, 60) : '';
  if (source) utm.lead_source = source;
  if (Object.keys(utm).length) { try { await setFields(email, utm); } catch {} }
  return Response.json({ ok: true });
}
