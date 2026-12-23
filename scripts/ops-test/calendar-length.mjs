// One length, one start time (lib/calendar.js lengthOf, startOf), no network for the first part. The website's repo runs the same fixture.
//   node --import ./scripts/ce-test/register.mjs scripts/ops-test/calendar-length.mjs
// 1. every row of calendar-length-fixture.json gives the answer written beside it; a blank is blank WITH its flag, never 90;
// (the website has the calendar and the Zoom plan; the other callers live in ep-ops)
import fs from 'fs';
import { lengthOf, startOf, lengthOfRow, startOfRow, NO_LENGTH, NO_START } from '../../lib/calendar.js';
let bad = 0;
const t = (name, got, want) => { const g = JSON.stringify(got), w = JSON.stringify(want), ok = g === w; if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${name}${ok ? '' : `: got ${g}, want ${w}`}`); };

const fixture = JSON.parse(fs.readFileSync(new URL('./calendar-length-fixture.json', import.meta.url), 'utf8'));
for (const c of fixture.length) t(`length: ${c.name}`, lengthOf(c.own, c.usual), { minutes: c.minutes, source: c.source, flag: c.flag ? NO_LENGTH : '' });
for (const c of fixture.start) t(`start: ${c.name}`, startOf(c.own, c.usual), { time: c.time, source: c.source, flag: c.flag ? NO_START : '' });
t('the two flag sentences are plain words, one each', [NO_LENGTH, NO_START].map(s => /^No /.test(s) && !/[{}]/.test(s)), [true, true]);
t('lengthOf never answers 90 for a blank', [lengthOf('', '').minutes, lengthOf(undefined, undefined).minutes, lengthOf('x', '90').minutes], [null, null, null]);
t('row helpers: a calendar row with 75 minutes and 7pm ET', [lengthOfRow({ duration_minutes: '75' }), startOfRow({ time: '7pm ET' })], [{ minutes: 75, flag: '' }, { time: '7pm ET', flag: '' }]);
t('row helpers: a blank row is blank with the flag', [lengthOfRow({ duration_minutes: '' }), startOfRow({ time: '' }), lengthOfRow(undefined)], [{ minutes: null, flag: NO_LENGTH }, { time: '', flag: NO_START }, { minutes: null, flag: NO_LENGTH }]);

// ---- caller: the Zoom plan, on hand-made rows (no mock needed) ----
{
  const { planMeetings } = await import('../../lib/zoomplan.js');
  const row = (id, extra) => ({ id, date: '2030-01-07', track: 'SS', title: `Session ${id}`, time: '9am ET', zoom: 'one-off', ...extra });
  const { plans, skipped } = planMeetings([row('a', { duration_minutes: '150' }), row('b', { duration_minutes: '' }), row('c', { duration_minutes: 'an hour' }), row('d', { duration_minutes: '60' })], [], '2000-01-01');
  t('zoom plan: a session with a length keeps it (150 and 60)', plans.map(p => [p.key, p.duration]).sort(), [['a', 150], ['d', 60]]);
  t('zoom plan: a blank or unreadable length is skipped with the shared sentence, never a 90-minute meeting', skipped.filter(x => x.reason === NO_LENGTH).map(x => x.id).sort(), ['b', 'c']);
  t('zoom plan: a series takes the first real length of its sessions', planMeetings([row('s1', { zoom: 'series', series: 'x', duration_minutes: '' }), row('s2', { zoom: 'series', series: 'x', date: '2030-01-14', duration_minutes: '90' })], [], '2000-01-01').plans.map(p => p.duration), [90]);
}

console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
