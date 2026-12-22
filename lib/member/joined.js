// One-off programmes a member has signed up for (Meditation Resolution, a seasonal sādhana…), so the Calendar and Today show them as theirs.
//
// Why (22 Dec 2026): both pages decided "yours or not" from the membership level alone. Someone registered for Meditation Resolution was in its
// Circle space, but the Calendar said "Not in your plan · Enrol to join" and Today left it out, for every one of its registrants.
//
// The truth comes from two places, nothing typed here:
//   • which Circle space a programme lives in: its Course Library entry in Ops (circle_space_id), matched by the programme's series
//     (the calendar's Series is the entry's offering_id)
//   • whether this person is in that space: Circle's Admin API, one member at a time, shared by every server (lib/circlecache.js)
// Never throws: if Circle or the Library can't be read, nothing is marked as theirs and the pages show what they did before.
import { circleConfigured, memberIdFor, memberSpaceIds } from '../circle';
import { getCatalogRows } from '../catalog';
import { getMemberEvents } from '../events';
import { oneOff } from './programmes';

const TTL = 15 * 60 * 1000; // signing up through the site clears the kept answer at once (freshen in lib/circle.js), so this can be long
const val = (r, k) => String(r?.[k] ?? '').trim();

// Pure: the upcoming one-off programmes that have a Circle space → [{ series, title, space, url }]
export function programmesWithSpace(events, rows) {
  const wanted = new Set((events || []).filter(oneOff).map(e => val(e, 'series').toLowerCase()).filter(Boolean));
  return (rows || []).filter(r => wanted.has(val(r, 'offering_id').toLowerCase()) && /^\d+$/.test(val(r, 'circle_space_id')) && /^https:\/\//.test(val(r, 'library_url')))
    .map(r => ({ series: val(r, 'offering_id').toLowerCase(), title: val(r, 'title'), space: val(r, 'circle_space_id'), url: val(r, 'library_url') }));
}

// Pure: the events with this person's one-off programmes marked `enrolled`. `all` is every session of the calendar, including those kept
// off the website: a programme's own sessions (each with its time) replace its one multi-day row, once there are any.
export function markEnrolled(events, joined, all = []) {
  if (!joined.length) return events;
  const by = new Map(joined.map(j => [j.series, j])), of = e => by.get(val(e, 'series').toLowerCase());
  const mark = e => {
    const j = of(e), lead = `${j.title}: `;
    return { ...e, title: String(e.title || '').startsWith(lead) ? e.title.slice(lead.length) : e.title, enrolled: { series: j.series, title: j.title, url: j.url } };
  };
  const sessions = all.filter(e => of(e) && !e.end_date), split = new Set(sessions.map(e => of(e).series));
  return [...events.filter(e => !of(e) || !split.has(of(e).series)).map(e => (of(e) ? mark(e) : e)), ...sessions.map(mark)]
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function joinedProgrammes(email, events) {
  if (!circleConfigured() || !email || !(events || []).some(oneOff)) return [];
  try {
    const list = programmesWithSpace(events, await getCatalogRows());
    if (!list.length) return [];
    const id = await memberIdFor(email);
    if (!id) return [];
    const mine = await memberSpaceIds(id, TTL);
    return list.filter(p => mine.has(p.space));
  } catch (e) { console.error('one-off programmes', String(e.message || e).replace(/email=[^\s:&]+/, 'email=…').slice(0, 200)); return []; }
}

// The members' events, with this person's one-off programmes marked as theirs
export async function eventsFor(email) {
  const events = await getMemberEvents(), joined = await joinedProgrammes(email, events);
  if (!joined.length) return events;
  return markEnrolled(events, joined, await getMemberEvents({ series: joined.map(j => j.series) }).catch(() => []));
}
