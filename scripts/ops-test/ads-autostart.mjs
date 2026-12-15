// No network: the morning auto-start rules (lib/ops/adstart.js) with a stand-in Meta (a fake fetch) and synthetic rows.
// Every check on its own, the dry run, the switch, and the ceiling counting campaigns started earlier in the same run.
// Run: node --import ./scripts/ce-test/register.mjs scripts/ops-test/ads-autostart.mjs
import assert from 'node:assert/strict';
import { checkStart, dueToday, runAutoStart } from '../../lib/ops/adstart.js';
import { metaClient } from '../../lib/ops/meta.js';
import { toWindows } from '../../lib/learn/pwycwindows.js';

process.env.META_ADS_TOKEN = 'x'; process.env.META_AD_ACCOUNT_ID = '1';
const NOW = Date.parse('2026-12-27T13:30:00Z'), TODAY = '2026-12-27';
const windows = toWindows([{ slug: 'embodied-anatomy', course: 'EA', starts: '2026-12-27', ends: '2027-01-09', publish: 'TRUE' }]);
const row = (o = {}) => ({ campaign: 'PWYC 2: Embodied Anatomy', kind: 'pwyc', starts: '2026-12-27', ends: '2027-01-09', slug: 'embodied-anatomy', landing: '/lp/embodied-anatomy', meta_campaign_id: 'C1', status: 'built', ...o });
const metaState = (o = {}) => ({ status: 'PAUSED', adsets: [{ id: 'a', status: 'PAUSED', daily: 60 }], daily: 60, ...o });
const settings = { autostart: 'yes', daily_ceiling: '200', monthly_ceiling: '4000' };
const ok = { c: { campaign: 'x', kind: 'pwyc', slug: 'embodied-anatomy', landing: '/lp/embodied-anatomy', metaId: 'C1', starts: '2026-12-27', ends: '2027-01-09' },
  today: TODAY, now: NOW, meta: metaState(), page: { ok: true, status: 200 }, windows, pixelMs: NOW - 3600e3, account: { committedDaily: 50, monthSpend: 300 }, settings };
const why = o => checkStart({ ...ok, ...o });

assert.deepEqual(why({}), { ok: true, reasons: [] });
// each check alone holds it back, with a reason in plain words
assert.match(why({ c: { ...ok.c, metaId: '' } }).reasons[0], /no Meta campaign ID/);
assert.match(why({ meta: null }).reasons[0], /Meta didn’t answer/);
assert.match(why({ meta: metaState({ status: 'ACTIVE' }) }).reasons[0], /isn’t a paused draft/);
assert.match(why({ page: { ok: false, status: 404 } }).reasons[0], /landing page .* isn’t live .*404/);
assert.match(why({ c: { ...ok.c, landing: '' } }).reasons[0], /No landing page is listed/);
assert.match(why({ now: Date.parse('2026-12-26T13:30:00Z'), today: '2026-12-26', pixelMs: Date.parse('2026-12-26T12:00:00Z') }).reasons[0], /checkout isn’t open today/);
assert.match(why({ windows: toWindows([{ slug: 'embodied-anatomy', starts: '2026-12-27', ends: '2027-01-05', publish: 'TRUE' }]) }).reasons[0], /closes 2027-01-05, before the campaign ends 2027-01-09/);
assert.equal(why({ windows: [] }).ok, true, 'a course with no window row is pay what you can all year');
assert.match(why({ pixelMs: NOW - 25 * 3600e3 }).reasons[0], /hasn’t fired in the last 24 hours/);
assert.match(why({ pixelMs: 0 }).reasons[0], /never seen the pixel/);
assert.match(why({ settings: { ...settings, daily_ceiling: '' } }).reasons[0], /ceilings aren’t set/);
assert.match(why({ account: { committedDaily: 150, monthSpend: 300 } }).reasons[0], /take daily spend to \$210, over the \$200 ceiling/);
assert.match(why({ account: { committedDaily: 50, monthSpend: 3500 } }).reasons[0], /this month’s spend to about \$4050, over the \$4000 ceiling/);
assert.match(why({ account: null }).reasons[0], /ceiling can’t be checked/);
assert.equal(why({ page: { ok: false }, pixelMs: 0 }).reasons.length, 2, 'every failing check is listed');
// the monthly projection counts the days left this month, today included (5 days from Dec 27)
assert.equal(why({ account: { committedDaily: 50, monthSpend: 4000 - 110 * 5 } }).ok, true);
assert.equal(why({ account: { committedDaily: 50, monthSpend: 4000 - 110 * 5 + 1 } }).ok, false);

// Which rows are due: paused drafts (built) whose start is today or earlier and that haven't ended
const rows = [row(), row({ campaign: 'future', starts: '2027-01-10' }), row({ campaign: 'running', status: 'running' }), row({ campaign: 'ended', ends: '2026-12-26' }), row({ campaign: 'planned', status: 'planned' })]
  .map((v, i) => ({ row: i + 2, values: v }));
assert.deepEqual(dueToday(rows, TODAY).map(c => c.campaign), ['PWYC 2: Embodied Anatomy']);

// The run, against a fake Meta
function fakeMeta(state) {
  const calls = [];
  const f = async (url, init = {}) => {
    const u = new URL(url), p = u.pathname.replace(/^.*\/v21\.0\//, '').replace(/^\//, '');
    if (init.method === 'POST') { calls.push(['POST', p, String(init.body)]); state.campaigns[p].status = 'ACTIVE'; return { ok: true, json: async () => ({ success: true }) }; }
    const j = o => ({ ok: true, json: async () => o });
    let m;
    if ((m = p.match(/^(C\d)\/adsets$/))) return j({ data: state.campaigns[m[1]].adsets.map(a => ({ id: a.id, effective_status: a.status, daily_budget: String(a.daily) })) });
    if ((m = p.match(/^(C\d)$/))) return j({ name: m[1], status: state.campaigns[m[1]].status });
    if (p === 'PIX') return j({ last_fired_time: new Date(NOW - 3600e3).toISOString() });
    if (/adsets$/.test(p)) return j({ data: Object.values(state.campaigns).filter(c => c.status === 'ACTIVE').flatMap(c => c.adsets).map(a => ({ daily_budget: String(a.daily) })) });
    if (/insights$/.test(p)) return j({ data: [{ spend: u.searchParams.get('date_preset') === 'today' ? '10' : '300' }] });
    throw new Error('unexpected ' + p);
  };
  return { f, calls };
}
const mkState = () => ({ campaigns: { C1: { status: 'PAUSED', adsets: [{ id: 'a', status: 'PAUSED', daily: 6000 }] }, C2: { status: 'PAUSED', adsets: [{ id: 'b', status: 'PAUSED', daily: 9000 }] } } });
const deps = (state, o = {}) => { const m = fakeMeta(state); const started = []; return { m, started, d: { rows: [{ row: 2, values: row() }, { row: 3, values: row({ campaign: 'Second', meta_campaign_id: 'C2', slug: 'embodied-anatomy' }) }], settings, windows,
  client: metaClient(m.f), checkPage: async () => ({ ok: true, status: 200 }), pixelId: 'PIX', today: TODAY, now: NOW, live: true, onStart: async c => started.push(c.row), ...o } }; };

// dry run (ADS_AUTOSTART not live): passes every check, says "would start", switches nothing in Meta
delete process.env.ADS_AUTOSTART;
let s = mkState(), x = deps(s), r = await runAutoStart(x.d);
assert.deepEqual(r.map(a => a.action), ['would-start', 'would-start']);
assert.equal(x.m.calls.length, 0); assert.equal(s.campaigns.C1.status, 'PAUSED');
// live: the first starts; the second would take the day over the $200 ceiling (50 + 60 already, +90), so it is held
process.env.ADS_AUTOSTART = 'live';
s = mkState(); x = deps(s); r = await runAutoStart(x.d);
assert.deepEqual(r.map(a => a.action), ['started', 'started'], 'both fit: 0 committed + 60 + 90 = 150 ≤ 200');
assert.deepEqual(x.started, [2, 3]); assert.equal(x.m.calls.length, 2); assert.equal(s.campaigns.C1.status, 'ACTIVE');
s = mkState(); x = deps(s, { settings: { ...settings, daily_ceiling: '120' } }); r = await runAutoStart(x.d);
assert.deepEqual(r.map(a => a.action), ['started', 'held']);
assert.match(r[1].reasons[0], /over the \$120 ceiling/); assert.equal(s.campaigns.C2.status, 'PAUSED', 'the held one stays paused');
// the switch: autostart off holds everything, and says why first
s = mkState(); x = deps(s, { settings: { ...settings, autostart: 'no' } }); r = await runAutoStart(x.d);
assert.ok(r.every(a => a.action === 'held') && /switched off/.test(r[0].reasons[0])); assert.equal(x.m.calls.length, 0);
// a landing page that is down holds it and nothing starts
s = mkState(); x = deps(s, { checkPage: async () => ({ ok: false, status: 503 }) }); r = await runAutoStart(x.d);
assert.ok(r.every(a => a.action === 'held' && /503/.test(a.reasons.join())));
// Meta unreachable for the pixel: held (the pixel never seen), not started
s = mkState(); x = deps(s, { client: { ...metaClient(x.m.f), pixelLastFired: async () => { throw new Error('down'); } } }); r = await runAutoStart(x.d);
assert.ok(r.every(a => a.action === 'held' && /never seen the pixel/.test(a.reasons.join())));
// nothing due → nothing asked of Meta
s = mkState(); x = deps(s, { today: '2026-12-01' }); assert.deepEqual(await runAutoStart(x.d), []); assert.equal(x.m.calls.length, 0);
// setStatus is a dry run unless live
delete process.env.ADS_AUTOSTART; assert.deepEqual(await metaClient(async () => { throw new Error('no call'); }).setStatus('C1', 'ACTIVE'), { dry: true, id: 'C1', status: 'ACTIVE' });
console.log('ads autostart: ok');
