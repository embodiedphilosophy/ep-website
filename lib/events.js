import placeholder from '@/data/events.json';
import { readTab } from './sheet';
import { calendarConfigured, loadCalendar } from './calendar';
import { SESSIONS } from '@/components/opensessions/data';
import { unheld } from './holds';

// Programs: lrl | wisdom | sadhana | seasonal
// Sheet columns (header row, any order):
// id, title, date (YYYY-MM-DD), end_date, time (display text, e.g. "7pm ET"), program,
// price (Free | Pay what you can | By donation | Members | Enrolled | Enroll | $79),
// host, note, registration_url, series, publish (TRUE/FALSE)

// "Today" in US Eastern time, as YYYY-MM-DD
export function todayET() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
}

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const iso = d => d.toISOString().slice(0, 10);

// Which sheet drives the website's events: "site" (EP Site Events tab, the default) or
// "calendar" (the Master Schedule). Set events_source in Links & Prices. Ops always uses the calendar.
async function useCalendar() {
  if (!calendarConfigured()) return false;
  const links = (await readTab('links')) || [];
  const v = String(links.find(r => r.key === 'events_source')?.value || 'site').trim().toLowerCase();
  return v === 'calendar';
}

// Tidy rows typed by hand: "mm" means Meditation Mondays
function normalize(e) {
  const prog = String(e.program || '').trim().toLowerCase();
  if (prog === 'mm' || /^meditation mondays?$/i.test(String(e.title || '').trim())) {
    return { ...e, program: 'wisdom', series: e.series || 'meditation-mondays' };
  }
  return { ...e, program: prog };
}
const live = e => e.title && e.date && String(e.publish).toUpperCase() !== 'FALSE';

// Private columns: used by the Zoom sync and teacher reminders, never sent to website pages.
// EP Site Events headers: zoom_link, teacher_host_emails  (Master Schedule: "Zoom Link", "Teacher/Host Emails")
export const zoomLinkOf = e => String(e.zoom_link || e['zoom link'] || '').trim();
export const emailsOf = e => [...new Set(String(e.teacher_host_emails || e['teacher/host emails'] || e.emails || '')
  .split(/[\s,;]+/).map(x => x.trim().toLowerCase()).filter(x => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)))];
const PRIVATE = ['zoom_link', 'zoom link', 'teacher_host_emails', 'teacher/host emails', 'emails', 'course_host_emails', 'circle_event', 'circle_sync', 'replay_link', 'details_zoom_link'];
const stripPrivate = e => Object.fromEntries(Object.entries(e).filter(([k]) => !PRIVATE.includes(k)));
// The Sādhana School Open Sessions (Saturdays) open their landing page wherever an event card shows them (/events, /sadhana-school,
// Wisdom School and Circle lists), whatever link the schedule row carries. Sessions without a landing page yet keep the row's link,
// or their /courses/ page when the row has none. The Sunday practicums are left alone.
function withLanding(e) {
  const s = SESSIONS.find(x => x.sat === e.date);
  if (!s || /practicum/i.test(`${e.title} ${e.public_title || ''}`)) return e;
  const url = s.page ? `/lp/${s.page}` : (e.registration_url || (s.course ? `/courses/${s.course}` : ''));
  return url ? { ...e, registration_url: unheld(url) } : e;   // a workshop on hold (data/page-holds.json) sends its card to the whole series
}
const publicOnly = e => withLanding(stripPrivate(e));

// Expand the Recurring tab (e.g. Meditation Mondays) into dated events for the next 10 weeks
export async function recurringRules() {
  if (await useCalendar()) return []; // weekly series live in the Master Schedule
  return ((await readTab('recurring')) || []).filter(r => r.title && String(r.publish).toUpperCase() !== 'FALSE');
}

const skip = r => new Set(String(r.skip_dates || '').split(',').map(x => x.trim()).filter(Boolean));
async function recurringRows() {
  const rules = await recurringRules();
  const today = todayET();
  const out = [];
  for (const r of rules) {
    const wd = String(r.weekday || '').trim().toLowerCase();
    if (wd === 'daily') {
      for (let i = 0, d = new Date(today + 'T12:00:00Z'); i < 70; i++, d.setUTCDate(d.getUTCDate() + 1)) {
        const date = iso(d);
        if ((r.start_date && date < r.start_date) || (r.end_date && date > r.end_date) || skip(r).has(date)) continue;
        out.push({ ...r, teacher_host_emails: '', _generated: true, id: `${r.series || r.title}-${date}`, date, end_date: '', publish: 'TRUE' });
      }
      continue;
    }
    const dow = DAYS.indexOf(wd);
    if (dow < 0) continue;
    const skip = new Set(String(r.skip_dates || '').split(',').map(x => x.trim()).filter(Boolean));
    const d = new Date(today + 'T12:00:00Z');
    while (d.getUTCDay() !== dow) d.setUTCDate(d.getUTCDate() + 1);
    for (let i = 0; i < 10; i++, d.setUTCDate(d.getUTCDate() + 7)) {
      const date = iso(d);
      if ((r.start_date && date < r.start_date) || (r.end_date && date > r.end_date) || skip.has(date)) continue;
      out.push({ ...r, teacher_host_emails: '', _generated: true, id: `${r.series || r.title}-${date}`, date, end_date: '', publish: 'TRUE' });
    }
  }
  return out;
}

// Website event rows (plus generated weekly sessions). A row typed into the events tab
// for the same series and date replaces the generated one, so you can name that week's teacher.
async function siteRows() {
  const typed = ((await readTab('events')) || placeholder).filter(live).map(normalize);
  const taken = new Set(typed.filter(e => e.series).map(e => `${e.series}|${e.date}`));
  const generated = (await recurringRows()).map(normalize).filter(e => !taken.has(`${e.series}|${e.date}`));
  return [...typed, ...generated];
}

// Every event (website or not), used by the Zoom automation
export async function eventRows() {
  if (await useCalendar()) {
    try { return await loadCalendar(); } catch (e) { console.error('Calendar read failed, using EP Website sheet', e.message); }
  }
  return ((await readTab('events')) || placeholder).filter(live).map(normalize);
}

// Teacher reminders: every event row, plus the dated sessions of Recurring rules
// A Recurring rule's course_host_emails go to the course host(s) for EVERY session of that course;
// nobody else on the rule is emailed. Session teachers are named per session on EP Site Events
// (a row with the same series + date), and only those people get that session's reminders.
export async function reminderRows() {
  if (await useCalendar()) return eventRows();
  const hosts = {};
  for (const r of (await recurringRules())) if (r.series && r.course_host_emails) hosts[r.series] = r.course_host_emails;
  return (await siteRows()).map(e => ({ ...e, teacher_host_emails: e.teacher_host_emails || '', course_host_emails: hosts[e.series] || e.course_host_emails || '' }));
}
export const hostEmailsOf = e => emailsOf({ teacher_host_emails: e.course_host_emails });

export async function loadRows() {
  if (await useCalendar()) {
    try { return (await loadCalendar()).filter(e => e.website).map(publicOnly); } catch (e) { console.error('Calendar read failed, using EP Website sheet', e.message); }
  }
  return (await siteRows()).filter(live).map(publicOnly);
}

// Members' pages (Circle Schedule, Today, calendar feed, mentee schedule) also get the weekly Sādhana School sessions
// that are kept off the public website (the SS track's Website default is FALSE): students still need to see them.
// Cancelled rows stay out (loadCalendar drops them); private columns are stripped as on the website.
// Only the weekly-session track (SS): the Sunday Practicums are mentees-only and stay as the sheet says.
export const forMembers = e => e.website || String(e.track || '').toUpperCase() === 'SS';
// series: also the sessions of these programmes that are kept off the website (someone enrolled in one sees each of its sessions).
export async function getMemberEvents({ series = [] } = {}) {
  const extra = new Set(series), shown = e => forMembers(e) || extra.has(String(e.series || '').toLowerCase());
  if (await useCalendar()) {
    try {
      const today = todayET();
      return (await loadCalendar()).filter(shown).map(publicOnly)
        .filter(e => (e.end_date || e.date) >= today)
        .sort((a, b) => a.date.localeCompare(b.date));
    } catch (e) { console.error('Calendar read failed (members), using the website list', e.message); }
  }
  return getEvents();
}

// Upcoming and ongoing events, soonest first
export async function getEvents() {
  const today = todayET();
  return (await loadRows())
    .filter(e => (e.end_date || e.date) >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Past events, most recent first
export async function getPastEvents() {
  const today = todayET();
  return (await loadRows())
    .filter(e => (e.end_date || e.date) < today)
    .sort((a, b) => b.date.localeCompare(a.date));
}

// Past events of one program, most recent first, each with has_replay (true once Event Details has a replay link).
// The link itself stays private; only the yes/no reaches the page. The EP Site Events tab has no replay column,
// so without the calendar every row reads has_replay: false.
export async function getPastWithReplays(program) {
  const today = todayET();
  const past = e => e.program === program && (e.end_date || e.date) < today;
  const byDate = (a, b) => b.date.localeCompare(a.date);
  if (await useCalendar()) {
    try {
      return (await loadCalendar()).filter(e => e.website && past(e))
        .map(e => ({ ...publicOnly(e), has_replay: Boolean(String(e.replay_link || '').trim()) })).sort(byDate);
    } catch (e) { console.error('Calendar read failed, using EP Website sheet', e.message); }
  }
  return (await getPastEvents()).filter(past).map(e => ({ ...e, has_replay: false }));
}

export const isFree = e => ['free', 'pay what you can', 'by donation'].includes(String(e.price).toLowerCase());

// Website display only: give each Meditation Monday its own title from its stream, e.g. "Meditation Mondays · Mystical".
// The stream is the one named in the row's title or notes, else the stream its teacher leads (MM Streams tab, as on the hub).
// A row whose Public Title already says something more than "Meditation Mondays" keeps it. Other events pass through untouched.
export async function withSessionTitles(events) {
  if (!events.some(e => e.series === 'meditation-mondays')) return events;
  const [{ normStreams, streamIn, streamOfTeacher }, { readSiteTab }, seed] = await Promise.all([
    import('./hub/meditation.js'), import('./member/sitetab.js'), import('../data/mm-streams.json'),
  ]);
  const streams = normStreams(await readSiteTab('MM Streams', { cols: 'A1:F50', valid: r => r.stream, fallback: seed.default || seed }));
  return events.map(e => {
    if (e.series !== 'meditation-mondays' || !/^meditation mondays?$/i.test(String(e.title || '').trim())) return e;
    const s = streamIn([e.internal_title, e.note, e.summary].filter(Boolean).join(' · '), streams) || streamOfTeacher(e.teachers, streams);
    return s ? { ...e, title: `Meditation Mondays · ${s.name}` } : e;
  });
}
