// No imports, so the test kit can run it without the app (scripts/ops-test/lp-sessions.mjs). Read by lib/lp/sessions.js.
const fmt = d => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).replace(',', '');
// The rows of one series, soonest first, in the shape the page draws (null when there are none)
export function sessionsOf(cal, series) {
  const rows = cal.filter(e => e.series === series).sort((a, b) => a.date.localeCompare(b.date));
  if (!rows.length) return null;
  return rows.map((e, i) => ({
    n: String(i + 1), date: e.date, day: fmt(e.date),
    title: e.module_title || '', teachers: String(e.teachers || '').trim(), summary: String(e.summary || '').trim(), time: String(e.time || '').trim(),
    whole: !!(e.end_date && e.end_date !== e.date), // a multi-day row standing for the whole program (Meditation Resolution's listing)
  }));
}
