// Where a Zoom recording goes (docs in app/api/recordings/where/route.js).
// Read-only: this only works out the plan. The Make scenario "EP trimmed recording → Vimeo → Circle" does every write.
//
// planRecording() is pure (no network), so it can be tested with made-up rows; loadAndPlan() fetches the real data.
import seasons from '@/data/school-seasons.json';
import mmHub from '@/data/mm-hub.json';
import wsHub from '@/data/ws-hub.json';
import mentee from '@/data/mentee.json';
import streams from '@/data/mm-streams.json';
import { replayTitle, normStreams, opsDays } from './hub/meditation.js';
import { thumbUrl } from './hub/mm-thumb.js';
import { parseTime, zonedToUtc, kindOf } from './member/schedule.js';

const TZ = 'America/New_York';
export const etDay = iso => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(iso));
const label = (day, opts) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...opts }).format(new Date(`${day}T12:00:00Z`));
const longDate = day => label(day, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); // "Wed, Oct 21, 2026"
const lower = s => String(s || '').trim().toLowerCase();
const digits = s => String(s || '').replace(/\D/g, '');
const linksOf = v => String(v || '').split(/\s+/).filter(u => /^https:\/\//.test(u));
// The Master Schedule's Zoom Link column is broken (#REF!), so the link typed in Event Details is checked too
const zoomLinkOf = e => String(e.zoom_link || e['zoom link'] || e.details_zoom_link || '').trim();
const linkHasMeeting = (link, id) => !!id && digits(String(link).split('?')[0]).endsWith(id);
const cancelled = e => /cancel/i.test(e.status || '');
const onDay = (e, day) => e.date === day || (e.end_date && e.date <= day && day <= e.end_date);
const startOf = (e, day) => { const t = parseTime(e.time); return t ? zonedToUtc(day, t.h, t.m, t.zone).getTime() : NaN; };

// Which calendar row is this recording? In order: the row's own Zoom link; the meeting the Zoom sync made for it
// ([ep:key] in the meeting's agenda); Meditation Mondays' hand-made meeting; another row of the same series with that
// link; and last, the only session that day starting within 90 minutes of the recording.
export function matchRow({ rows, meetingId, topic, start, agenda = '', mmMeetingId = '' }) {
  const id = digits(meetingId), day = etDay(start), t0 = Date.parse(start);
  const today = rows.filter(e => onDay(e, day) && !cancelled(e));
  const tag = (String(agenda).match(/\[ep:([^\]]+)\]/) || [])[1] || '';
  const seriesWithLink = new Set(rows.filter(e => e.series && linkHasMeeting(zoomLinkOf(e), id)).map(e => e.series));
  const near = e => Math.abs(startOf(e, day) - t0) <= 90 * 60000;
  const tests = [
    ['zoom link', e => linkHasMeeting(zoomLinkOf(e), id)],
    ['zoom sync tag', e => tag && (lower(e.series) === lower(tag) || lower(e.id) === lower(tag) || lower(e.sched_id) === lower(tag))],
    ['meditation mondays meeting', e => lower(e.series) === 'meditation-mondays' && ((mmMeetingId && digits(mmMeetingId) === id) || /meditation mondays?/i.test(topic || ''))],
    ['series link', e => e.series && seriesWithLink.has(e.series)],
  ];
  for (const [how, test] of tests) {
    const hits = today.filter(test);
    if (hits.length) return { row: hits.sort((a, b) => Math.abs(startOf(a, day) - t0) - Math.abs(startOf(b, day) - t0))[0], how, day };
  }
  const close = today.filter(near);
  if (close.length === 1) return { row: close[0], how: 'only session at that time', day };
  return { row: null, day, why: close.length > 1 ? `${close.length} sessions that day start near the recording's time, and none of them names this Zoom meeting` : 'no calendar session that day matches this Zoom meeting' };
}

// Which programme a row belongs to
export function programmeOf(e) {
  const p = lower(e.program), s = lower(e.series), t = String(e.title || ''), tr = lower(e.track);
  if (s === 'meditation-mondays') return 'meditation';
  if (/practicum|sah[ṛr]daya|mentorship|mentee/i.test(`${t} ${s} ${tr}`)) return 'mentorship';
  if (p === 'sadhana' || /^sadhana/.test(s) || /sādhana school|sadhana school/i.test(t)) return 'sadhana';
  if (p === 'wisdom') return 'wisdom';
  return 'other';
}
const seasonFor = day => seasons.find(s => s.starts_on && s.ends_on && s.starts_on <= day && day <= s.ends_on && s.hub_space_id) || null;
const sessionNumber = (row, rows) => {
  if (!row.series) return 0;
  const list = rows.filter(e => e.series === row.series && !cancelled(e)).sort((a, b) => a.date.localeCompare(b.date));
  return list.findIndex(e => e === row || (e.date === row.date && e.title === row.title)) + 1;
};

// The Circle event for this session: the row's own Circle Event link, else the one in the expected space that day
function findEvent(events, row, day, spaceId, t0) {
  const links = linksOf(row.circle_event);
  const sameDay = events.filter(e => e.starts_at && etDay(e.starts_at) === day);
  const byLink = sameDay.find(e => links.includes(e.url)) || events.find(e => links.includes(e.url));
  if (byLink) return byLink;
  const inSpace = sameDay.filter(e => spaceId && String(e.space?.id || e.space_id) === String(spaceId) && !/orientation/i.test(e.name || '') === !/orientation/i.test(row.title || ''));
  if (inSpace.length) return inSpace.sort((a, b) => Math.abs(Date.parse(a.starts_at) - t0) - Math.abs(Date.parse(b.starts_at) - t0))[0];
  return null;
}
const bodyText = e => String(e?.body || '').replace(/<[^>]+>/g, ' ').replace(/▶ Watch the recording/g, '').replace(/\s+/g, ' ').trim();
const eventAction = (ev, fallbackText) => ev ? [{ type: 'event', event_id: ev.id, space_id: ev.space?.id || ev.space_id, url: ev.url || '', keep_text: bodyText(ev) || fallbackText }] : [];

// The Apprentice Workbook lesson for an immersion weekend's recording (or nothing on any other day).
// sections: the workbook course's sections (Admin API), each named "N · Title · dates" with its lessons.
export const WORKBOOK_LESSON = { open: 'Recording · Open Session', practicum: 'Recording · Practicum' };
export function workbookLesson({ day, title = '', sections = [] }) {
  const im = (mentee.immersions || []).find(i => i.sat === day || i.sun === day);
  if (!im || !mentee.workbook_space_id) return {};
  if (/orientation/i.test(title)) return {};
  const which = day === im.sun ? 'practicum' : 'open', name = WORKBOOK_LESSON[which];
  const sec = (sections || []).find(s => (/^\s*(\d+)\s*·/.exec(String(s.name || '')) || [])[1] === String(im.n));
  if (!sec) return { note: `No section for Immersion ${im.n} in the Apprentice Workbook, so the recording wasn't added there.` };
  const lessons = sec.lessons || sec.course_lessons || [];
  if (lessons.some(l => lower(l.name) === lower(name))) return { note: `The Workbook already has "${name}" for Immersion ${im.n}, so no second one was added.` };
  return { action: { type: 'lesson', space_id: mentee.workbook_space_id, section_id: sec.id, name, comments: 'off' } };
}

// The plan: names, and the Circle actions Make carries out (post / lesson / event)
export function planRecording({ rows, events = [], sections = {}, meetingId, topic, start, agenda, mmMeetingId }) {
  const m = matchRow({ rows, meetingId, topic, start, agenda, mmMeetingId });
  if (!m.row) return { matched: false, day: m.day, topic, reason: m.why };
  const row = m.row, day = m.day, t0 = Date.parse(start), prog = programmeOf(row), kind = kindOf(row);
  const title = String(row.public_title || row.title || '').trim(), dateLabel = longDate(day);
  const notes = [], actions = [];
  let programme = 'Embodied Philosophy', vimeo = `${title} · ${dateLabel}`, thumbnail = '';

  if (prog === 'meditation') {
    programme = 'Meditation Mondays';
    const lessonName = replayTitle({ ...row, date: day }, normStreams(streams));
    const monthName = `${label(day, { month: 'long' })} ${day.slice(0, 4)}`;
    const sec = (sections[mmHub.circle.course_space_id] || []).find(s => lower(s.name) === lower(monthName));
    if (sec) actions.push({ type: 'lesson', space_id: mmHub.circle.course_space_id, section_id: sec.id, name: lessonName });
    else notes.push(`No "${monthName}" section in the Meditation Pass course yet, so no replay lesson was added. Add the section in Circle, then add the lesson by hand.`);
    actions.push(...eventAction(findEvent(events, row, day, mmHub.circle.live_space_id, t0), 'A live guided meditation.'));
    vimeo = `Meditation Mondays · ${lessonName} ${day.slice(0, 4)}`;
    // The branded picture for this replay (Make sets it as the Vimeo thumbnail)
    const d = opsDays([{ ...row, date: day }], normStreams(streams))[day];
    thumbnail = thumbUrl({ stream: d?.stream || '', teacher: d?.teacher || '', date: day });
  } else if (prog === 'sadhana') {
    const season = seasonFor(day);
    programme = `Sādhana School${season ? ` · ${season.short}` : ''}`;
    const n = kind === 'session' ? sessionNumber(row, rows) : 0;
    const what = kind === 'session' && n ? `Session ${n}` : /open session/i.test(title) ? 'Open Session' : kind === 'orientation' ? 'Orientation' : title;
    if (season) {
      actions.push({ type: 'post', space_id: season.hub_space_id, topic_ids: [season.topic_ids?.recordings].filter(Boolean), name: `${what} · Recording · ${dateLabel}`, link_text: `▶ Watch the ${what} recording`, slug: `recording-${day}-${digits(meetingId).slice(-6)}` });
    } else notes.push(`${day} isn't inside any season in data/school-seasons.json, so no post in a season hub; only the session page gets the link.`);
    actions.push(...eventAction(findEvent(events, row, day, season?.event_space_id, t0), `${what} of ${season?.title || 'Sādhana School'}.`));
    vimeo = `Sādhana School · ${season ? season.short + ' · ' : ''}${what} · ${dateLabel}`;
  } else if (prog === 'mentorship') {
    programme = 'Sahṛdaya Upāya';
    actions.push({ type: 'post', space_id: mentee.mentorship_circle_space_id, topic_ids: [], name: `${title} · Recording · ${dateLabel}`, link_text: `▶ Watch the recording`, slug: `recording-${day}-${digits(meetingId).slice(-6)}` });
    actions.push(...eventAction(findEvent(events, row, day, mentee.mentorship_sessions_space_id, t0), title));
    vimeo = `Sahṛdaya Upāya · ${title} · ${dateLabel}`;
  } else if (prog === 'wisdom') {
    programme = 'Wisdom School';
    const c = wsHub.circle, year = Number(day.slice(0, 4)), month = Number(day.slice(5, 7));
    const section = /book club/i.test(title) ? c.book_club_section_id : /workshop/i.test(title) ? c.workshops_section_id
      : year === Number(wsHub.settings.year) ? c.month_sections[month - 1] : null;
    if (section) actions.push({ type: 'lesson', space_id: c.year_course_id, section_id: section, name: title });
    else notes.push(`No Wisdom School course section for ${day} (the year course in data/ws-hub.json is ${wsHub.settings.year}), so no lesson was added.`);
    // The session page: in the Wisdom School live space, or in a learning pathway's own space (e.g. Christian Mysticism),
    // so the "Watch the recording" link sits on the session page the pathway's members already use
    // (the one nearest the recording's start, if both spaces have a session that day)
    const gap = e => Math.abs(Date.parse(e.starts_at) - t0);
    const ev = [c.live_space_id, ...(c.pathway_space_ids || [])].map(sid => findEvent(events, row, day, sid, t0)).filter(Boolean).sort((a, b) => gap(a) - gap(b))[0] || null;
    // A pathway's session page keeps what its teachers put there (slides, notes): the link goes in as a comment, never a rewrite
    const inPathway = ev && (c.pathway_space_ids || []).map(String).includes(String(ev.space?.id || ev.space_id));
    if (inPathway) actions.push({ type: 'comment', post_id: ev.id, event_id: ev.id, space_id: ev.space?.id || ev.space_id, url: ev.url || '' });
    else actions.push(...eventAction(ev, title));
    vimeo = `Wisdom School · ${title} · ${dateLabel}`;
  } else {
    actions.push(...eventAction(findEvent(events, row, day, null, t0), title));
  }
  // A Sahṛdaya Upāya immersion weekend: the recording also goes into that immersion's section of the Apprentice Workbook, as its own lesson
  // ("Recording · Open Session" on the Saturday, "Recording · Practicum" on the Sunday), so mentees find both players next to Prepare/Practicum/Integrate.
  // Added last, so the session page's "Watch the recording" link (the event step) still points at the post above.
  if (prog === 'sadhana' || prog === 'mentorship') {
    const wb = workbookLesson({ day, title, sections: sections[mentee.workbook_space_id] || [] });
    if (wb.action) actions.push(wb.action);
    if (wb.note) notes.push(wb.note);
  }
  if (!actions.some(a => a.type === 'event' || a.type === 'comment')) notes.push('No Circle event found for this session, so its session page has no recording link.');
  return { matched: true, how: m.how, day, programme, title, row_id: row.sched_id || row.id || '', series: row.series || '', vimeo_name: vimeo.slice(0, 120), thumbnail_url: thumbnail, actions, notes };
}

// ---------- network ----------
async function circleGet(path) {
  const res = await fetch(`https://app.circle.so/api/admin/v2${path}`, { cache: 'no-store', headers: { Authorization: `Bearer ${process.env.CIRCLE_API_TOKEN}` } });
  if (!res.ok) throw new Error(`Circle ${path}: ${res.status}`);
  return res.json();
}
async function eventsAround(day) {
  const out = [];
  for (let page = 1; page <= 30; page++) {
    const r = await circleGet(`/events?per_page=100&page=${page}`);
    out.push(...(r.records || []).filter(e => e.starts_at && Math.abs(Date.parse(e.starts_at) - Date.parse(`${day}T12:00:00Z`)) < 3 * 864e5));
    if (!r.has_next_page) break;
  }
  return out;
}

export async function loadAndPlan({ meetingId, topic, start }) {
  const [{ reminderRows }, { getMeeting }, { loadCalendar, calendarConfigured }] = await Promise.all([import('./events'), import('./zoom'), import('./calendar')]);
  const day = etDay(start);
  // Every session on the calendar, website or not (Practicums and mentee sessions aren't on the website, and the
  // website's events can come from the EP Site Events tab instead).
  // If Google is busy (429), keep trying for about half a minute. If the calendar still can't be read, fail with a
  // plain reason rather than falling back to the website's rows: those lack Practicums and mentee sessions, so the
  // fallback used to report a real session as "not matched" and the recording was dropped (Practicum, 6 Dec 2026).
  const calendarRows = () => calendarConfigured()
    ? loadCalendar({ fresh: true, retries: 5 }).catch(e => { console.error('recordings calendar', e.message); throw new Error(`Couldn't read the calendar sheet (Google was busy). Re-run this recording in Make. ${e.message}`); })
    : reminderRows();
  const [rows, events, agenda, mmSections] = await Promise.all([
    calendarRows(),
    eventsAround(day).catch(e => { console.error('recordings events', e.message); return []; }),
    getMeeting(digits(meetingId)).then(m => m?.agenda || '').catch(() => ''),
    circleGet(`/course_sections?space_id=${mmHub.circle.course_space_id}&per_page=100`).then(r => r.records || []).catch(() => []),
  ]);
  // The Apprentice Workbook's sections, only on an immersion weekend (one more Circle read)
  const weekend = (mentee.immersions || []).some(i => i.sat === day || i.sun === day);
  const wbSections = weekend && mentee.workbook_space_id
    ? await circleGet(`/course_sections?space_id=${mentee.workbook_space_id}&per_page=100`).then(r => r.records || []).catch(e => { console.error('recordings workbook', e.message); return []; })
    : [];
  return planRecording({ rows, events, sections: { [mmHub.circle.course_space_id]: mmSections, [mentee.workbook_space_id]: wbSections }, meetingId, topic, start, agenda, mmMeetingId: process.env.MEDITATION_MONDAYS_MEETING_ID || '' });
}
