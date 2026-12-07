// A landing page's session list, read from the Programming calendar (what Ops edits), so the page and the
// dashboard say the same thing: dates, module titles, teachers and descriptions come from the program's rows
// (Programs → Sessions and Modules in Ops). Read only and best effort: when the sheet can't be read or has no
// rows for the series, the page's own list is used instead.
import { calendarConfigured, loadCalendar } from '../calendar';
import { sessionsOf } from './sessionsof';


// series: the program's Series value (the Ops program key without "P-"). → [{ n, date, day, title, teachers, summary }] or null
export async function programSessions(series) {
  if (!series || !calendarConfigured()) return null;
  try {
    return sessionsOf(await loadCalendar(), series);
  } catch (err) { console.error('Landing page sessions: using the page’s own list', err.message); return null; }
}

