// Run: node --import ./scripts/ce-test/register.mjs scripts/ops-test/recordings-workbook.mjs
// An immersion weekend's recordings also become lessons in the Apprentice Workbook (after the post and the session page link);
// other days, the orientation, and a lesson that already exists get nothing.
import assert from 'node:assert/strict';
import { planRecording, workbookLesson } from '../../lib/recordings.js';
import mentee from '../../data/mentee.json' with { type: 'json' };
const WB = mentee.workbook_space_id;
const im = mentee.immersions.find(i => i.n === 2);
const sections = { [WB]: [{ id: 501, name: '1 · Beneath the Pose · Nov 14–15', lessons: [] }, { id: 502, name: '2 · Tasting the Real · Dec 5–6, 2026', lessons: [{ id: 1, name: 'Prepare' }, { id: 2, name: 'Practicum' }, { id: 3, name: 'Integrate' }] }] };
const open = { date: im.sat, time: '10am ET', title: 'Sādhana School Open Session: Tasting the Real', program: 'sadhana', series: '', zoom_link: 'https://us02web.zoom.us/j/111', status: '' };
const prac = { date: im.sun, time: '10am ET', title: 'Sahṛdaya Upāya Practicum: Tasting the Real', program: 'sadhana', series: '', zoom_link: 'https://us02web.zoom.us/j/222', status: '' };
const rows = [open, prac];

const a = planRecording({ rows, sections, meetingId: '111', topic: 'x', start: `${im.sat}T14:58:00Z` });
const la = a.actions.at(-1);
assert.deepEqual([la.type, la.space_id, la.section_id, la.name, la.comments], ['lesson', WB, 502, 'Recording · Open Session', 'off'], 'Saturday → Open Session lesson, last');
assert.equal(a.actions[0].type, 'post', 'the season-hub post still comes first');

const b = planRecording({ rows, sections, meetingId: '222', topic: 'x', start: `${im.sun}T14:58:00Z` });
assert.equal(b.programme, 'Sahṛdaya Upāya');
assert.deepEqual(b.actions.map(x => x.type), ['post', 'lesson'], 'Sunday → Mentorship Circle post, then the Workbook lesson');
assert.equal(b.actions.at(-1).name, 'Recording · Practicum');

// already there → a note, no second lesson
const dup = JSON.parse(JSON.stringify(sections)); dup[WB][1].lessons.push({ id: 9, name: 'Recording · Practicum' });
assert.deepEqual(workbookLesson({ day: im.sun, sections: dup[WB] }).action, undefined);
assert.match(workbookLesson({ day: im.sun, sections: dup[WB] }).note, /already has/);
// not a weekend, the orientation, or no section
assert.deepEqual(workbookLesson({ day: '2026-12-09', sections: sections[WB] }), {});
assert.deepEqual(workbookLesson({ day: im.sat, title: 'Mentorship Orientation', sections: sections[WB] }), {});
assert.match(workbookLesson({ day: im.sat, sections: [] }).note, /No section for Immersion 2/);
console.log('ok   immersion weekend recordings → Workbook lessons (Open Session Saturday, Practicum Sunday), once, never on other days');
