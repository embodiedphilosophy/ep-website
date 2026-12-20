import { NextResponse } from 'next/server';
import { eventRows } from '@/lib/events';
import { joinUrlFor, seriesLinksOf, upcomingMeetings } from '@/lib/ops/joinurl';
import { listTags } from '@/lib/kit';
import { getSite } from '@/lib/content';
import { sellsTicket, ticketsOn, ticketTag, emailsDue, startOf, replayClosesAt, replayPath, whenText, closesText, CONFIG } from '@/lib/lectures/tickets';
import { findRecording } from '@/lib/lectures/load';
import { buildLectureEmail } from '@/lib/lectures/emails';

// The lecture-ticket emails (lib/lectures/tickets.js), every 15 minutes (vercel.json). For each lecture that sells tickets, around its
// date, it schedules in Kit, to that lecture's ticket tag ("Lecture ticket · E053"):
//   reminder  the Zoom link, sent one hour before the start (scheduled during the day before)
//   replay    the private replay page, as soon as the recording is found (Ops "Vimeo video ID", or the link on its Circle event page)
//   lastday   the day before the replay page closes, to whoever was sent the replay
// Each broadcast carries a marker like [LECTURE-REPLAY E053] in its description and is never made twice. A lecture nobody has bought
// a ticket to (no tag yet) gets nothing.
//
// Creates broadcasts only with LECTURE_EMAILS=live (Vercel). Otherwise, and with ?dry=1, it only says what it would do.
// By hand (?key=CRON_SECRET): &dry=1 · &preview=reminder|replay|lastday&id=E053 (the email as a web page; sends nothing)
// Vercel: CRON_SECRET, KIT_API_KEY; optional LECTURE_REPLAY_SECRET (else CRON_SECRET signs the replay links), LECTURE_EMAILS_TEMPLATE_ID.
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const KIT = 'https://api.kit.com/v4';
const SITE = () => (process.env.SITE_URL || 'https://www.embodiedphilosophy.com').replace(/\/$/, '');

async function kit(path, { method = 'GET', body } = {}) {
  if (!process.env.KIT_API_KEY) throw new Error('KIT_API_KEY is not set');
  const res = await fetch(KIT + path, { method, cache: 'no-store',
    headers: { 'X-Kit-Api-Key': process.env.KIT_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}) });
  const text = await res.text();
  if (!res.ok) throw new Error(`Kit ${method} ${path} failed: ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}
const MARK = /\[LECTURE-(?:REMINDER|REPLAY|LASTDAY) E\d{3,}\]/g;
async function madeMarkers() {
  const r = await kit('/broadcasts?per_page=100');
  return [...new Set((r.broadcasts || []).flatMap(b => String(b.description || '').match(MARK) || []))];
}

async function lectureFacts(row, { rows, upcoming, site, need }) {
  const id = String(row.sched_id).toUpperCase();
  const zoom = need.includes('reminder') ? await joinUrlFor(row, seriesLinksOf(rows), upcoming).catch(() => '') : '';
  return { id, title: String(row.public_title || row.title).trim(), teachers: String(row.teachers || '').trim(), when: whenText(row), timeText: String(row.time || '').trim(),
    zoom, replayUrl: `${SITE()}${replayPath(id)}`, closes: closesText(row), days: CONFIG.replay_days, joinUrl: site.links?.wisdomJoin || `${SITE()}/wisdom-school#join`, price: site.prices?.wisdomMonthly || '' };
}

export async function GET(req) {
  const url = new URL(req.url);
  const secret = process.env.CRON_SECRET;
  if (!secret || (req.headers.get('authorization') !== `Bearer ${secret}` && url.searchParams.get('key') !== secret))
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const preview = url.searchParams.get('preview');
  const live = process.env.LECTURE_EMAILS === 'live' && !url.searchParams.get('dry') && !preview;
  try {
    const [rows, site] = await Promise.all([eventRows(), getSite()]);
    if (preview) {
      const row = rows.find(e => String(e.sched_id || '').toUpperCase() === String(url.searchParams.get('id') || '').toUpperCase());
      if (!row) return NextResponse.json({ error: 'No calendar row with that id' }, { status: 404 });
      const e = buildLectureEmail(preview, await lectureFacts(row, { rows, upcoming: await upcomingMeetings(), site, need: [preview] }));
      return new NextResponse(`<!doctype html><meta charset="utf-8"><title>${e.subject.replace(/</g, '&lt;')}</title><body style="margin:0;background:#ddd"><div style="max-width:600px;margin:20px auto">${e.content}</div></body>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
    if (!ticketsOn()) return NextResponse.json({ skipped: 'Lecture tickets are off (STRIPE_COURSE_CHECKOUT has no "lectures").' });
    const now = Date.now();
    const near = rows.filter(r => sellsTicket(r) && now >= startOf(r) - 36 * 3600e3 && now <= replayClosesAt(r));
    if (!near.length) return NextResponse.json({ ok: true, lectures: 0 });
    const [tags, made, upcoming] = await Promise.all([listTags(), madeMarkers(), upcomingMeetings()]);
    const out = [];
    for (const row of near) {
      const id = String(row.sched_id).toUpperCase();
      const tag = tags.find(t => t.name === ticketTag(id));
      if (!tag) { out.push({ id, skipped: 'no tickets sold yet' }); continue; }
      const replaySent = made.includes(`[LECTURE-REPLAY ${id}]`);
      const rec = !replaySent && now > startOf(row) ? await findRecording(row) : { video: '' };
      const due = emailsDue({ row, now, made, hasVideo: !!rec.video });
      if (!due.length) { out.push({ id, nothing_due: true, recording: rec.video ? 'found' : replaySent ? 'sent' : 'not yet' }); continue; }
      const facts = await lectureFacts(row, { rows, upcoming, site, need: due.map(d => d.kind) });
      for (const d of due) {
        if (d.kind === 'reminder' && !facts.zoom) { out.push({ id, kind: d.kind, skipped: 'no Zoom link found yet; tried again next run' }); continue; }
        const email = buildLectureEmail(d.kind, facts);
        const summary = { id, kind: d.kind, send_at: d.send_at, tag: tag.id, subject: email.subject };
        if (!live) { out.push({ ...summary, dry: true }); continue; }
        const r = await kit('/broadcasts', { method: 'POST', body: {
          ...email, public: false, send_at: d.send_at,
          description: `${d.marker} Lecture ticket email · auto-scheduled · ${facts.title}`,
          email_template_id: Number(process.env.LECTURE_EMAILS_TEMPLATE_ID || 5578308),
          subscriber_filter: [{ any: [{ type: 'tag', ids: [Number(tag.id)] }] }],
        } });
        out.push({ ...summary, scheduled: true, broadcast: r.broadcast?.id });
      }
    }
    return NextResponse.json({ ok: true, live, lectures: out });
  } catch (e) {
    console.error('lecture-tickets', e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
