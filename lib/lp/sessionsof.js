// No imports, so the test kit can run it without the app (scripts/ops-test/lp-sessions.mjs). Read by lib/lp/sessions.js.
const fmt = d => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '');
// The time of day as minutes ("9am ET" → 540, "7:30pm" → 1170); blank or unreadable sorts after the timed ones. The same rule as
// ep-ops lib/ops/when.js, so a landing page lists a program's sessions in the order Program Design shows them (date, then time).
export const minutesOf = t => { const s = String(t || '').trim().toLowerCase(); if (/^noon\b/.test(s)) return 720; const m = s.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/); return m ? (Number(m[1]) % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + Number(m[2] || 0) : 1440; };
// The rows of one series, soonest first, in the shape the page draws (null when there are none)
export function sessionsOf(cal, series) {
  const rows = cal.filter(e => e.series === series).sort((a, b) => a.date.localeCompare(b.date) || minutesOf(a.time) - minutesOf(b.time) || (Number(a._row) || 0) - (Number(b._row) || 0));
  if (!rows.length) return null;
  return rows.map((e, i) => ({
    n: String(i + 1), date: e.date, day: fmt(e.date),
    title: e.module_title || '', teachers: String(e.teachers || '').trim(), summary: String(e.summary || '').trim(), time: String(e.time || '').trim(),
    whole: !!(e.end_date && e.end_date !== e.date), // a multi-day row standing for the whole program (Meditation Resolution's listing)
  }));
}
