// "Get the retreat guide" on a retreat page (app/lp/way-of-the-waves/GuideSignup.js): adds the person to Kit with the
// retreat's guide tag and starts its follow-up emails (the first sends the guide link straight away). Only retreats
// listed in GUIDES are accepted. Campaign tags (utm_*) go on the subscriber's Kit fields when those fields exist, so
// leads can be traced to the ad, the same way as /api/free-lesson.
import { upsertSubscriber, addTag, addToSequence, setFields, kitConfigured } from '@/lib/kit';

export const dynamic = 'force-dynamic';

// tag: "Way of the Waves · Guide request"; sequence: "Way of the Waves · Retreat interest (no booking yet)"
const GUIDES = {
  'way-of-the-waves': { tag: 27417815, sequence: 3006132 },
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

export async function POST(req) {
  let b = {};
  try { b = await req.json(); } catch {}
  if (b.hp_trap === true) return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 400 });
  const guide = GUIDES[String(b.retreat || '')];
  const email = String(b.email || '').trim();
  const first = String(b.first_name || '').trim().slice(0, 60);
  if (!guide) return Response.json({ error: 'That retreat isn’t one we recognise.' }, { status: 400 });
  if (!EMAIL.test(email) || email.length > 200) return Response.json({ error: 'Please enter a full email address.' }, { status: 400 });
  if (!kitConfigured()) return Response.json({ ok: true, preview: true });   // local preview: nothing is sent
  try {
    await upsertSubscriber(email, first || undefined);
    await addTag(guide.tag, email);
    await addToSequence(guide.sequence, email);
  } catch (e) {
    console.error('retreat guide signup failed', String(e.message || e).slice(0, 200));
    return Response.json({ error: 'That didn’t go through. Please try again in a moment.' }, { status: 502 });
  }
  // Campaign tags are a nice-to-have: a missing Kit field must never fail the signup
  const utm = Object.fromEntries(UTM.map(k => [k, typeof b.utm?.[k] === 'string' ? b.utm[k].slice(0, 120) : '']).filter(([, v]) => v));
  if (Object.keys(utm).length) { try { await setFields(email, utm); } catch {} }
  return Response.json({ ok: true });
}
