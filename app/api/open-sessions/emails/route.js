import { NextResponse } from 'next/server';
import { listTags } from '@/lib/kit';
import { SESSIONS } from '@/components/opensessions/data';
import { sessionTag, SERIES_TAG, endsAt, replayClosesAt } from '@/lib/opensessions/library';
import { recordingFor } from '@/lib/opensessions/libraryload';
import { buildLibraryEmail, libraryEmailsDue } from '@/lib/opensessions/emails';
import { usesStripeCheckout, OPEN_SESSIONS_ALL } from '@/lib/purchases/stripecourse';

// The library emails for single Open Session tickets (lib/opensessions/emails.js), every 15 minutes (vercel.json). For a session in its
// replay week it schedules in Kit, to the session's tag and never to all-eight holders (SERIES_TAG):
//   replay   the recording is in your library, as soon as the recording is found
//   lastday  the day before the replay week ends, to whoever was sent the replay
// Each broadcast's description carries a marker like [OS-REPLAY 3]; it is never made twice.
// Creates broadcasts only with OPEN_SESSION_EMAILS=live (Vercel). Otherwise, and with ?dry=1, it only says what it would do.
// By hand (?key=CRON_SECRET): &dry=1 · &preview=replay|lastday&n=3 (the email as a web page; sends nothing)
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const KIT = 'https://api.kit.com/v4';
const SITE = () => (process.env.SITE_URL || 'https://www.embodiedphilosophy.com').replace(/\/$/, '');

async function kit(path, { method = 'GET', body } = {}) {
  if (!process.env.KIT_API_KEY) throw new Error('KIT_API_KEY is not set');
  const res = await fetch(KIT + path, { method, cache: 'no-store', headers: { 'X-Kit-Api-Key': process.env.KIT_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const text = await res.text();
  if (!res.ok) throw new Error(`Kit ${method} ${path} failed: ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}
const MARK = /\[OS-(?:REPLAY|LASTDAY) \d\]/g;

export async function GET(req) {
  const url = new URL(req.url);
  const secret = process.env.CRON_SECRET;
  if (!secret || (req.headers.get('authorization') !== `Bearer ${secret}` && url.searchParams.get('key') !== secret)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const preview = url.searchParams.get('preview');
  if (preview) {
    const s = SESSIONS.find(x => x.n === Number(url.searchParams.get('n')));
    if (!s) return NextResponse.json({ error: 'n must be 1–8' }, { status: 400 });
    const e = buildLibraryEmail(preview, s, SITE());
    return new NextResponse(`<!doctype html><meta charset="utf-8"><title>${e.subject.replace(/</g, '&lt;')}</title><body style="margin:0;background:#ddd"><div style="max-width:600px;margin:20px auto">${e.content}</div></body>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
  if (!usesStripeCheckout(OPEN_SESSIONS_ALL)) return NextResponse.json({ skipped: 'The Open Sessions aren’t sold on our Stripe checkout (STRIPE_OPEN_SESSIONS is empty).' });
  const live = process.env.OPEN_SESSION_EMAILS === 'live' && !url.searchParams.get('dry');
  try {
    const now = Date.now();
    const near = SESSIONS.filter(s => now >= endsAt(s) && now <= replayClosesAt(s));
    if (!near.length) return NextResponse.json({ ok: true, sessions: 0 });
    const [tags, list] = await Promise.all([listTags(), kit('/broadcasts?per_page=100')]);
    const made = [...new Set((list.broadcasts || []).flatMap(b => String(b.description || '').match(MARK) || []))];
    const series = tags.find(t => t.name === SERIES_TAG);
    const out = [];
    for (const s of near) {
      const tag = tags.find(t => t.name === sessionTag(s));
      if (!tag) { out.push({ n: s.n, skipped: 'no single tickets for this session' }); continue; }
      const sent = made.includes(`[OS-REPLAY ${s.n}]`);
      const video = sent ? 'sent' : await recordingFor(s).catch(() => '');
      const due = libraryEmailsDue({ s, now, made, hasVideo: !!video });
      if (!due.length) { out.push({ n: s.n, nothing_due: true, recording: video ? (sent ? 'sent' : 'found') : 'not yet' }); continue; }
      for (const d of due) {
        const email = buildLibraryEmail(d.kind, s, SITE());
        const summary = { n: s.n, kind: d.kind, send_at: d.send_at, subject: email.subject };
        if (!live) { out.push({ ...summary, dry: true }); continue; }
        const r = await kit('/broadcasts', { method: 'POST', body: {
          ...email, public: false, send_at: d.send_at, description: `${d.marker} Open Session library email · auto-scheduled · ${s.title}`,
          email_template_id: Number(process.env.LECTURE_EMAILS_TEMPLATE_ID || 5578308),
          subscriber_filter: [{ any: [{ type: 'tag', ids: [Number(tag.id)] }], ...(series ? { none: [{ type: 'tag', ids: [Number(series.id)] }] } : {}) }],
        } });
        out.push({ ...summary, scheduled: true, broadcast: r.broadcast?.id });
      }
    }
    return NextResponse.json({ ok: true, live, sessions: out });
  } catch (e) {
    console.error('open-session emails', e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
