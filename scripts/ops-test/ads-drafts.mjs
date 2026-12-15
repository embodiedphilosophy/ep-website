// No network: the Wisdom School draft rules (lib/ops/adsdrafts.js) with the doc's lecture dates and the real seed.
// Run: node --import ./scripts/ce-test/register.mjs scripts/ops-test/ads-drafts.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { planWisdomDrafts, makeDrafts, draftsOn } from '../../lib/ops/adsdrafts.js';
const seed = JSON.parse(fs.readFileSync(new URL('../../data/ads-schedule.json', import.meta.url)));
const rows = seed.map((v, i) => ({ row: i + 2, values: v }));
const lectures = ['2027-01-05', '2027-02-02', '2027-03-02', '2027-04-06', '2027-05-04', '2027-06-01', '2027-07-06'].map(date => ({ date, track: 'WSML', public_title: date === '2027-06-01' ? 'The Quiet Mind' : '' }));
const events = [...lectures, { date: '2027-02-08', track: 'MM' }];
const settings = { draft_wisdom: 'yes', draft_lead_days: '14', skip_lectures: '2027-01-05' };
const plan = today => planWisdomDrafts({ events, rows, settings, today });

assert.equal(draftsOn(settings), true); assert.equal(draftsOn({}), false);
// The four lectures in the doc already have their campaigns on the schedule: nothing new, though each has no retargeting yet
let p = plan('2027-01-05');
assert.deepEqual(p.map(x => x.lecture), ['2027-02-02'], 'only Feb 2 is inside its drafting window; Jan 5 is skipped');
assert.equal(p[0].main, null, 'the Feb 2 campaign is already on the schedule');
assert.deepEqual(p[0].retarget, { campaign: 'Wisdom School: Feb 2 drop-in retargeting', kind: 'retarget', goal: 'Sales', starts: '2027-02-03', ends: '2027-02-09', feeds: 'Wisdom School', landing: '/wisdom-school', status: 'planned', note: p[0].retarget.note });
assert.match(p[0].retarget.note, /Drop-in buyers of the Feb 2 lecture, 7 days/);
// Not before the window opens: Jun 1 campaign starts May 18, so its draft is made from May 4
assert.ok(!plan('2027-05-03').some(x => x.lecture === '2027-06-01'));
p = plan('2027-05-04'); const jun = p.find(x => x.lecture === '2027-06-01');
assert.deepEqual([jun.main.campaign, jun.main.starts, jun.main.ends, jun.main.kind, jun.main.status, jun.main.landing], ['Wisdom School: Jun 1 lecture', '2027-05-18', '2027-06-01', 'wisdom', 'planned', '/wisdom-school']);
assert.match(jun.main.note, /Lecture: The Quiet Mind\. Check the ads, then set it to built/);
assert.deepEqual([jun.retarget.starts, jun.retarget.ends], ['2027-06-02', '2027-06-08']);
// Past lectures never get drafts; the lead time is a setting
assert.ok(!plan('2027-06-02').some(x => x.lecture === '2027-06-01'));
assert.ok(planWisdomDrafts({ events, rows, settings: { ...settings, draft_lead_days: '7' }, today: '2027-05-04' }).every(x => x.lecture !== '2027-06-01'));
assert.ok(planWisdomDrafts({ events, rows, settings: { ...settings, draft_lead_days: '7' }, today: '2027-05-11' }).some(x => x.lecture === '2027-06-01'));
// A lecture already drafted is not drafted twice, and other tracks are ignored
const withJun = [...rows, ...[jun.main, jun.retarget].map((v, i) => ({ row: 100 + i, values: v }))];
assert.deepEqual(planWisdomDrafts({ events, rows: withJun, settings, today: '2027-05-04' }).filter(x => x.lecture === '2027-06-01'), []);
assert.ok(!plan('2027-02-08').some(x => x.lecture === '2027-02-08'));

// makeDrafts: copy the template in Meta, then add the row; no template → row only, with the reason
const calls = [], added = [];
const client = { async copyCampaign(tpl, name, end) { calls.push([tpl, name, end]); return { dry: false, id: 'C_NEW' + calls.length }; } };
let made = await makeDrafts({ plans: [jun], settings: { wisdom_template: 'C_T1', retarget_template: 'C_T2' }, client, addRow: async v => (added.push(v), 100 + added.length) });
assert.deepEqual(calls, [['C_T1', 'Wisdom School: Jun 1 lecture', '2027-06-01'], ['C_T2', 'Wisdom School: Jun 1 drop-in retargeting', '2027-06-08']]);
assert.deepEqual(added.map(a => a.meta_campaign_id), ['C_NEW1', 'C_NEW2']); assert.ok(added.every(a => a.status === 'planned'));
made = await makeDrafts({ plans: [jun], settings: {}, client, addRow: async v => (added.push(v), 1) });
assert.match(made[0].error, /No template campaign is set for the lecture campaign/); assert.equal(made[0].metaId, '');
assert.match(added.at(-1).note, /No template campaign is set/);
made = await makeDrafts({ plans: [jun], settings: { wisdom_template: 'T' }, client: { copyCampaign: async () => ({ dry: true, id: '' }) }, addRow: async v => (added.push(v), 1) });
assert.match(added.at(-2).note, /Meta draft not made yet \(dry run\)/);
made = await makeDrafts({ plans: [jun], settings: { wisdom_template: 'T' }, client: { copyCampaign: async () => { throw new Error('403'); } }, addRow: async v => (added.push(v), 1) });
assert.match(made[0].error, /Meta couldn’t copy the template: 403/);
console.log('ads drafts: ok');
