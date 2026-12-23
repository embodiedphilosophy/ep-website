// The SLBT Workshops (the Sādhana School Saturday sessions) as Ops names them (Dec 20 2026).
// The eight are a program in Ops (Program Design › Sādhana School › its sessions). Once that program's "Session titles" setting
// says each session goes by its own title (Title Prefix = off), the website takes from Ops what a visitor reads: each workshop's
// title and subtitle (one Module Title, "Two Tongues: Teaching the Subtle in Secular Rooms"), its date and its teachers.
// Everything else stays in components/opensessions/data.js: the pages, pictures, Sanskrit, and the keys that purchases, the library
// and emails depend on (`title` there names Stripe products and Kit tags, so the Ops title is kept apart as `shownTitle`).
// Read only. If the calendar can't be read, or the program isn't switched over, the list is exactly as written in the code.
import { loadCalendar, calendarConfigured } from '@/lib/calendar';
import { SESSIONS } from '@/components/opensessions/data';

const practicum = e => /practicum/i.test(`${e.title || ''} ${e.internal_title || ''} ${e.module_title || ''}`);

// "Title: Subtitle" → { title, sub } (the first colon only; "Cult or Community?" has none)
export function splitTitle(t) {
  const s = String(t || '').trim(), i = s.indexOf(': ');
  return i > 0 ? { title: s.slice(0, i).trim(), sub: s.slice(i + 2).trim() } : { title: s, sub: '' };
}

// Pure: the code's list with what Ops says laid over it. `cal` is loadCalendar()'s rows.
export function overlayOps(list, cal) {
  const sats = new Set(list.map(s => s.sat));
  // The program: the series most of the code's Saturdays belong to
  const count = {};
  for (const e of cal) if (e.series && sats.has(e.date) && !practicum(e)) count[e.series] = (count[e.series] || 0) + 1;
  const series = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!series) return list;
  const prog = cal.filter(e => e.series === series && !practicum(e)).sort((a, b) => a.date.localeCompare(b.date));
  if (!prog.length || !prog.every(e => e.title_prefix === 'off')) return list;
  // Matched in order when the counts agree (a date moved in Ops still finds its workshop), otherwise by date
  const byIndex = prog.length === list.length;
  return list.map((s, i) => {
    const e = byIndex ? prog[i] : prog.find(x => x.date === s.sat);
    if (!e) return s;
    const { title, sub } = splitTitle(e.module_title || e.title);
    const teacher = String(e.teachers || '').split(',').map(x => x.trim()).filter(Boolean).join(' & ');
    return { ...s, shownTitle: title || s.title, sub: sub || s.sub, sat: e.date || s.sat, teacher: teacher || s.teacher, fromOps: true };
  });
}

export async function sessionsFromOps() {
  if (!calendarConfigured()) return SESSIONS;
  try {
    const cal = await loadCalendar(), list = overlayOps(SESSIONS, cal);
    // SLBT_ONE_COURSE=shadow only: log how the one-course loader (lib/course.js) differs from this list. Never changes the list; unset, this line does nothing.
    if (String(process.env.SLBT_ONE_COURSE || '').trim().toLowerCase() === 'shadow') import('./partsshadow.js').then(m => m.shadowCompare(list, cal)).catch(() => {});
    return list;
  } catch (e) { console.error('SLBT workshops from Ops failed', e.message); return SESSIONS; }
}
