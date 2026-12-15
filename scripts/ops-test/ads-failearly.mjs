// No network: the pay-what-you-can fail-early rule (lib/ops/adsfail.js) against the real 2027 seed and the site's windows.
// Run: node --import ./scripts/ce-test/register.mjs scripts/ops-test/ads-failearly.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { judge, dayEightDue, planShift, addDays } from '../../lib/ops/adsfail.js';
import { toCampaign } from '../../lib/ops/ads.js';
import { etEndOfDay } from '../../lib/ops/meta.js';
const seed = JSON.parse(fs.readFileSync(new URL('../../data/ads-schedule.json', import.meta.url)));
const wins = JSON.parse(fs.readFileSync(new URL('../../data/pwyc-windows.json', import.meta.url)));
const rows = seed.map((v, i) => ({ row: i + 2, values: { ...v } }));
const winRows = wins.map((v, i) => ({ row: i + 2, values: v }));
const rowOf = name => rows.find(r => r.values.campaign.startsWith(name));

// judge: every ad set paused → failed; under 1.2× after $75 → failed; under $75 → runs on; 1.2× or more → passes
const ads = s => [{ status: s }, { status: s }];
assert.equal(judge({ adsets: ads('PAUSED'), insights: { spend: 10, value: 50 } }).failed, true);
assert.match(judge({ adsets: ads('PAUSED'), insights: { spend: 0, value: 0 } }).why, /Every ad set is already paused/);
assert.equal(judge({ adsets: [{ status: 'PAUSED' }, { status: 'ACTIVE' }], insights: { spend: 10, value: 0 } }).failed, false, 'one ad set still on is not "every ad set paused"');
let j = judge({ adsets: ads('ACTIVE'), insights: { spend: 140, value: 100 } });
assert.equal(j.failed, true); assert.match(j.why, /0\.71× on \$140 in 7 days, under 1\.2×/);
j = judge({ adsets: ads('ACTIVE'), insights: { spend: 75, value: 89.99 } }); assert.equal(j.failed, true, '$75 exactly counts, 1.1999×');
j = judge({ adsets: ads('ACTIVE'), insights: { spend: 75, value: 90 } }); assert.equal(j.failed, false, '1.2× exactly passes'); assert.match(j.why, /full two weeks/);
j = judge({ adsets: ads('ACTIVE'), insights: { spend: 74.99, value: 0 } }); assert.equal(j.failed, false); assert.match(j.why, /under the \$75 needed/);
assert.equal(judge({ adsets: [], insights: { spend: 0, value: 0 } }).failed, false, 'no ad sets read is not a failure');

// the 8th morning: a campaign starting Sunday Dec 27 is checked on Sunday Jan 3, not before
const c = o => toCampaign({ campaign: 'x', kind: 'pwyc', starts: '2026-12-27', ends: '2027-01-09', status: 'running', ...o }, 2);
assert.equal(dayEightDue(c(), '2027-01-02'), false); assert.equal(dayEightDue(c(), '2027-01-03'), true); assert.equal(dayEightDue(c(), '2027-01-09'), true); assert.equal(dayEightDue(c(), '2027-01-10'), false);
assert.equal(dayEightDue(c({ status: 'built' }), '2027-01-03'), false); assert.equal(dayEightDue(c({ kind: 'wisdom' }), '2027-01-03'), false);

// the plan if PWYC 2 (Embodied Anatomy) fails on Jan 3: every later pay-what-you-can slot moves a week earlier
rowOf('PWYC 2').values.status = 'running';
for (const r of rows) if (/^PWYC 1:/.test(r.values.campaign)) r.values.status = 'ended';
const plan = planShift(rows, rowOf('PWYC 2').row, '2027-01-03', winRows);
assert.equal(plan.shifts.length, 8, 'PWYC 3 to 10');
assert.deepEqual(plan.shifts[0].to, { starts: '2027-01-03', ends: '2027-01-16' }); assert.equal(plan.shifts[0].from.starts, '2027-01-10');
assert.deepEqual(plan.shifts.at(-1).to, { starts: '2027-04-11', ends: '2027-04-24' });
for (const s of plan.shifts) { assert.equal(new Date(s.to.starts + 'T00:00:00Z').getUTCDay(), 0, 'still starts on a Sunday'); assert.equal(addDays(s.to.starts, 7), addDays(s.from.starts, 0)); }
assert.deepEqual(plan.shifts.map(s => s.campaign.match(/^PWYC (\d+)/)[1]), ['3', '4', '5', '6', '7', '8', '9', '10'], 'the order never changes');
plan.shifts.slice(1).forEach((s, i) => assert.ok(s.to.starts > plan.shifts[i].to.ends));
assert.deepEqual(plan.failed.to, { ends: '2027-01-03' });
// the site's windows follow: the failed course's window ends today, each later course's window moves with its campaign
assert.equal(plan.windows.length, 9, 'the failed one plus eight later ones');
assert.deepEqual(plan.windows[0], { row: winRows.find(w => w.values.slug === 'embodied-anatomy').row, campaign: plan.failed.campaign, from: { ends: '2027-01-09' }, to: { ends: '2027-01-03' } });
assert.deepEqual(plan.windows.find(w => w.campaign.startsWith('PWYC 3')).to, { starts: '2027-01-03', ends: '2027-01-16' });
// things that must not move: wisdom lectures, the Pass, campaigns already built into the past
assert.ok(!plan.shifts.some(s => /Wisdom|Pass|Resolution/.test(s.campaign)));
// a campaign that has already started or ended is never shifted
rowOf('PWYC 4').values.status = 'ended'; assert.equal(planShift(rows, rowOf('PWYC 2').row, '2027-01-03', winRows).shifts.length, 7);
assert.throws(() => planShift(rows, rowOf('Meditation Pass').row, '2027-01-03'), /isn’t a pay-what-you-can/);

// Meta's end time is the end of the day in New York: EST in winter, EDT in summer
assert.equal(etEndOfDay('2027-01-16'), '2027-01-16T23:59:59-05:00'); assert.equal(etEndOfDay('2027-04-24'), '2027-04-24T23:59:59-04:00');
console.log('ads fail-early: ok');
