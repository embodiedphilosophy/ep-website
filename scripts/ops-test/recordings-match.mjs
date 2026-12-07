// No network: lib/recordings.js matchRow with the 6 Dec 2026 Practicum as it is on the calendar
// (no Zoom link on the row, Zoom link only in Event Details). node --import ./scripts/ce-test/register.mjs scripts/ops-test/recordings-match.mjs
import assert from 'node:assert/strict';
import { matchRow, planRecording } from '../../lib/recordings.js';
const practicum = { id: '2026-12-06-ssww', date: '2026-12-06', title: 'Practicum 2 · Tasting the Real', time: '10am ET', series: 'su-practicum', track: 'SSWW', website: false, zoom_link: '', status: 'Not started' };
let m = matchRow({ rows: [practicum], meetingId: '84834374248', topic: 'Sahṛdaya Upāya · Sunday Practicum (Sādhana School Weekends)', start: '2026-12-06T14:45:27.000Z' });
assert.equal(m.row, practicum); assert.equal(m.how, 'only session at that time');
// Two sessions near the same time: the Event Details link decides
const other = { ...practicum, id: 'x', title: 'Other', series: 'x' };
m = matchRow({ rows: [other, { ...practicum, details_zoom_link: 'https://us02web.zoom.us/j/84834374248?pwd=abc' }], meetingId: '84834374248', start: '2026-12-06T14:45:27.000Z' });
assert.equal(m.how, 'zoom link'); assert.equal(m.row.title, practicum.title);
// The website-only rows (no Practicum) give the old answer
assert.equal(matchRow({ rows: [], meetingId: '84834374248', start: '2026-12-06T14:45:27.000Z' }).row, null);
const plan = planRecording({ rows: [practicum], meetingId: '84834374248', topic: 'Practicum', start: '2026-12-06T14:45:27.000Z' });
assert.equal(plan.matched, true); console.log('recordings match: all checks passed ·', plan.programme, '·', plan.vimeo_name);
