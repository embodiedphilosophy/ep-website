import { googleConfigured, readRange, toObjects } from './google';

// The Master Schedule (EP-Programming-Calendar) is the ONE calendar: website events, Zoom meetings,
// teacher reminders and Motion tasks all read it. It is a read-only view built by formulas from the
// Schedule + Event Details tabs (matched by the event ID in column AB) — edit those tabs, never this one. Per-row columns override the Track Defaults tab:
// Time, Website, Public Title, Teachers, Course Host, Zoom (blank | one-off | series), Duration,
// Registration URL, Video ID, Summary, Series, Public Note, Host Label, Zoom Link, Teacher/Host Emails, Enrolled Tag.
// A multi-day event keeps its date range in the Event name, e.g. "Navaratri  (Oct 11–Oct 20)".
// Vercel: CALENDAR_SHEET_ID
export const calendarConfigured = () => !!process.env.CALENDAR_SHEET_ID && googleConfigured();
const SHEET = () => process.env.CALENDAR_SHEET_ID;
// The tab of teacher bios and headshots written by /teach onboarding (it used to be called "Teacher Profiles")
export const PROFILES_TAB = 'Teachers';
const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const HOST = { MM: 'Wisdom School', WSML: 'Wisdom School', WSQ: 'Wisdom School', LRL: 'Living Room Lectures', CHIT: 'CHITHEADS Live', SS: 'Sādhana School', SSWW: 'Sādhana School', EVENT: 'Seasonal immersion' };
const yes = v => String(v || '').trim().toUpperCase() === 'TRUE';

function normDate(s) {
  s = String(s || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); // 8/3/2026
  if (m) return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  // A date the sheet holds as a bare number (46701 is 2027-11-10): days since 30 Dec 1899, Google Sheets' day zero.
  // Without this the session had no date and vanished from the website and the dashboard (9 Dec 2026: E163 and E182–E184).
  if (/^\d{5}(\.\d+)?$/.test(s) && +s > 30000 && +s < 80000) return new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 864e5).toISOString().slice(0, 10);
  return '';
}
// "(Oct 11–Oct 19)" in the event name → end date
function rangeEnd(title, start) {
  const m = String(title).match(/\(([A-Za-z]{3})\s*(\d{1,2})\s*[–-]\s*([A-Za-z]{3})\s*(\d{1,2})\)/);
  if (!m) return '';
  let y = Number(start.slice(0, 4));
  const sm = MONTHS[m[1].toLowerCase()], em = MONTHS[m[3].toLowerCase()];
  if (em < sm) y += 1;
  return `${y}-${String(em).padStart(2, '0')}-${String(m[4]).padStart(2, '0')}`;
}
const cleanTitle = t => String(t).replace(/\s*\[PROPOSED\]\s*/i, ' ').replace(/\s*\([A-Za-z]{3}\s*\d{1,2}\s*[–-]\s*[A-Za-z]{3}\s*\d{1,2}\)\s*$/, '').trim();

// The website's title for a session, most specific first:
//   1. its own Public Title, read from Event Details (where Ops writes it) before the Master Schedule's formula copy,
//      so an Ops edit shows even if the formula hasn't caught up;
//   2. the program and module named in Ops (Programs → Modules), e.g. "The Many Faces of Kālī: Devotion as Practice",
//      for sessions saved by a path that set a Module Title but no Public Title;
//   3. the track default (Track Defaults → public_title), then the Event name.
function titleOf(r, d, x = {}) {
  const own = String(x.public_title || r.public_title || '').trim();
  if (own) return own;
  const prog = String(x.program_name || '').trim(), mod = String(x.module_title || '').trim();
  // A program whose Title Prefix is "off" (Ops › the program › For every session) shows each session under its own title alone
  if (mod) return prog && !mod.startsWith(prog) && String(x.title_prefix || '').trim().toLowerCase() !== 'off' ? `${prog}: ${mod}` : mod;
  return d.public_title || cleanTitle(r.event);
}

// How long a session is, and when it starts: ONE answer for everything that needs them (payroll hours, the Circle sync, the Zoom plan, the
// reminder emails, the replay watch). The same text as ep-website/lib/calendar.js: keep the two identical (scripts/ops-test/calendar-length.mjs,
// with calendar-length-fixture.json, holds the rows both must agree on).
//   the session's own value (Schedule/Event Details), else its kind's usual one (Track Defaults), else BLANK WITH A FLAG.
// Never a silent 90 minutes and never a guessed time: a caller that gets a blank shows the flag sentence and does not go on with a guess.
//   lengthOf(own, usual) → { minutes: number | null, source: 'own' | 'kind' | '', flag: '' | NO_LENGTH }
//   startOf(own, usual)  → { time: string, source: 'own' | 'kind' | '', flag: '' | NO_START }
// A length is a plain positive number of minutes ("90"; the editor saves whole numbers). Anything else in the cell ("an hour", "90 min", 0) is not
// a length: it comes out blank with the flag, it is never read as 90 and never quietly replaced by the kind's usual (that would hide the typo).
// A time is kept exactly as typed ("7pm ET": it is also the words the website shows); this function only says whether there is one.
export const NO_LENGTH = 'No session length on the sheet or the track default: add the length in minutes';
export const NO_START = 'No start time on the sheet or the track default: add the time';
const hasText = v => String(v ?? '').trim() !== '';
const minutesIn = v => { const s = String(v ?? '').trim(); if (!/^\d+(\.\d+)?$/.test(s)) return null; const n = Number(s); return n > 0 ? n : null; };
export function lengthOf(own, usual) {
  const pick = hasText(own) ? ['own', own] : hasText(usual) ? ['kind', usual] : null;
  const minutes = pick ? minutesIn(pick[1]) : null;
  return minutes == null ? { minutes: null, source: '', flag: NO_LENGTH } : { minutes, source: pick[0], flag: '' };
}
export function startOf(own, usual) {
  if (hasText(own)) return { time: String(own).trim(), source: 'own', flag: '' };
  if (hasText(usual)) return { time: String(usual).trim(), source: 'kind', flag: '' };
  return { time: '', source: '', flag: NO_START };
}
// The same two answers for a row loadCalendar already made (what every caller has in its hand): minutes (null when blank), time ('' when blank), flag
export const lengthOfRow = e => ({ minutes: minutesIn(e?.duration_minutes), flag: minutesIn(e?.duration_minutes) == null ? NO_LENGTH : '' });
export const startOfRow = e => ({ time: String(e?.time ?? '').trim(), flag: hasText(e?.time) ? '' : NO_START });

// Cancelled rows (Status = Cancelled) are left out everywhere: website, reminders, tasks, Zoom, newsletter.
// includeCancelled: the dashboard's Cancelled list, to restore one.
export async function loadCalendar({ fresh = false, includeCancelled = false, retries } = {}) {
  const [sched, defs, details] = await Promise.all([
    readRange(SHEET(), "'Master Schedule'!A4:AB1000", { fresh, retries }),
    readRange(SHEET(), "'Track Defaults'!A1:T50", { fresh, retries }),
    // Columns the Master Schedule formulas don't carry (the Circle sync's own), read by ID from Event Details
    readRange(SHEET(), "'Event Details'!A4:AZ3000", { fresh, retries }).catch(() => []),
  ]);
  const D = Object.fromEntries(toObjects(defs).map(d => [d.track, d]));
  const X = Object.fromEntries(toObjects(details).filter(d => d.id).map(d => [d.id, d]));
  const seen = {};
  return toObjects(sched).map(r => {
    const date = normDate(r.date);
    const track = String(r.track || '').toUpperCase();
    if (!date || !track) return null;
    const d = D[track] || {};
    let id = `${date}-${track.toLowerCase()}`;
    seen[id] = (seen[id] || 0) + 1; if (seen[id] > 1) id += `-${seen[id]}`;
    return {
      id, date, end_date: rangeEnd(r.event, date), track,
      title: titleOf(r, d, X[r.id]), internal_title: r.event,
      time: startOf(r.time, d.time).time, program: d.program || '', series: r.series || d.series || '',
      price: d.price_label || r.access || '', host: r.host_label || HOST[track] || '',
      note: X[r.id]?.public_note || r.public_note || d.public_note || '', zoom_registration: r.zoom_registration || d.zoom_registration || '',
      teachers: r.teachers || '', course_host: r.course_host || '',
      zoom: r.zoom ? r.zoom : (d.zoom || ''), duration_minutes: String(lengthOf(r.duration, d.duration).minutes ?? ''),
      zoom_link: r.zoom_link || '', teacher_host_emails: r.teacher_host_emails || r.emails || '',
      public_title: String(X[r.id]?.public_title || r.public_title || '').trim(), public_note: X[r.id]?.public_note || r.public_note || '', registration_url: r.registration_url || '', video_id: r.video_id || '', summary: r.summary || '',
      website: r.website ? yes(r.website) : yes(d.website),
      owner: r.teacher_owner || '', audience: r.audience || '', access: r.access || '', promo_starts: r.promo_starts || '',
      status: r.status || '', notes: r.notes || '', publish: 'TRUE', _row: r._row + 3, sched_id: r.id || '',
      // Circle sync (lib/ops/circlesync.js): the event link(s), one per day, and what it last sent
      circle_event: X[r.id]?.circle_event || '', circle_sync: X[r.id]?.circle_sync || '',
      // Where the recording lives once the session is over (a Circle post or lesson)
      replay_link: X[r.id]?.replay_link || '',
      // A Vimeo video ID typed in Ops (Event Details); the lecture-ticket replay page plays it (lib/lectures/load.js)
      vimeo_video_id: X[r.id]?.vimeo_video_id || '',
      // The Zoom link typed in Event Details (read by lib/recordings.js; the Master Schedule's own column is broken)
      details_zoom_link: X[r.id]?.zoom_link || '',
      // The session's module title as set in Ops (Programs → Modules)
      module_title: String(X[r.id]?.module_title || '').trim(),
      // Whether its program puts its name before each session's title ("off" = sessions named in their own right; lib/opensessions/fromops.js)
      title_prefix: String(X[r.id]?.title_prefix || '').trim().toLowerCase(),
      // The session's program and part (Event Details 'Course ID' and 'Part': audit steps 4 and 6). Read here; nothing a visitor sees uses them
      course_id: String(X[r.id]?.course_id || '').trim(), part: String(X[r.id]?.part || '').trim(),
      // The session's program and part (Event Details 'Course ID' and 'Part', audit step 4 and 6): read here, used by nothing a visitor sees
      course_id: String(X[r.id]?.course_id || '').trim(), part: String(X[r.id]?.part || '').trim(),
      // Weekly Scaffolding newsletter (Track Defaults newsletter columns; Enrolled Tag adds tags for one row)
      newsletter: String(d.newsletter || 'show').trim().toLowerCase(),
      enrolled_tags: [...String(d.enrolled_tags || '').split(','), ...String(r.enrolled_tag || '').split(',')].map(s => s.trim()).filter(Boolean),
      enrolled_label: d.enrolled_label || '', enrolled_url: d.enrolled_url || '',
      open_label: d.open_label || '', open_url: d.open_url || '', button_color: d.button_color || '',
    };
  }).filter(Boolean).filter(e => includeCancelled || !/cancel/i.test(e.status));
}

export async function loadTeam({ fresh = false } = {}) {
  const rows = toObjects(await readRange(SHEET(), "'Team'!A1:Z300", { fresh }));
  return rows.filter(r => r.name && String(r.active).toUpperCase() !== 'FALSE').map(r => ({
    ...r, email: r.email.toLowerCase(),
    roles: String(r.roles || '').split(',').map(s => s.trim()).filter(Boolean),
    director: String(r.type).toLowerCase() === 'director',
  }));
}

export async function loadTemplates({ fresh = false } = {}) {
  return toObjects(await readRange(SHEET(), "'Task Templates'!A1:F500", { fresh })).filter(t => t.track && t.task);
}
