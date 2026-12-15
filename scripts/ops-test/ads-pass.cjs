// Meditation Pass judging and the weekly Monday ad, end to end against the sheet mock and the Meta stand-in (never real Meta).
// Start the app with:  OPS_TEST_ADS_LIVE=1 OPS_TEST_RESEND=1 bash scripts/ops-test/run.sh   then   node scripts/ops-test/ads-pass.cjs
const { chromium } = require('./pw.cjs');
const assert = require('assert/strict');
const fs = require('fs');
const A = 'http://localhost:3100', META = 'http://localhost:4560', D = __dirname + '/out/';
const cookie = fs.readFileSync(D + 'cookie.txt', 'utf8').trim();
const H = c => ({ 'Content-Type': 'application/json', Cookie: `ep_ops=${c}` });
const api = async (path, body, c = cookie) => { const r = await fetch(A + path, body ? { method: 'POST', headers: H(c), body: JSON.stringify(body) } : { headers: H(c) }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const meta = (state, reset) => fetch(META + '/_set', { method: 'POST', body: JSON.stringify({ reset, state }) });
const metaState = async () => (await fetch(META + '/_state')).json();
const morning = async today => (await fetch(`${A}/api/ops/ads-morning?key=mock-cron&force=1&today=${today}`)).json();
const rows = async tab => (await api('/api/ops/site?tab=' + tab)).json.rows;
const byName = async (tab, re, key = 'campaign') => (await rows(tab)).find(r => re.test(r.values[key]));
const edit = async (tab, found, changes) => { const r = await api('/api/ops/site', { tab, row: found.row, changes, before: found.values }); assert.equal(r.status, 200, JSON.stringify(r.json)); };
(async () => {
  for (const tab of ['ads', 'adssettings']) if ((await api('/api/ops/site?tab=' + tab)).status === 404) assert.equal((await api('/api/ops/site', { tab, create: true })).status, 200);
  if ((await api('/api/ops/site?tab=adssettings')).json.missingSeed) await api('/api/ops/site', { tab: 'adssettings', topup: true });
  const setting = async (key, value) => edit('adssettings', await byName('adssettings', new RegExp('^' + key + '$'), 'key'), { value });
  await setting('autostart', 'no'); await setting('pass_target_cpa', '12'); await setting('pass_max_cpa', '20'); await setting('pass_min_spend', '75');
  await setting('monday_template_ad', ''); await setting('pass_adset', '');
  await edit('ads', await byName('ads', /^Meditation Pass/), { status: 'running', meta_campaign_id: 'C_PASS' });
  await meta({ clock: '2026-12-24T13:30:00Z', insights: { C_PASS: { spend: 210, trials: 5, purchases: 5 } }, campaigns: { C_PASS: { name: 'Meditation Pass', status: 'ACTIVE', adsets: [{ id: 'S_PASS', status: 'ACTIVE', daily: 3000 }] } } }, true);

  // 1. Thursday Dec 24: $210 for 10 results = $21 each, over the $20 limit → a proposal (nothing paused), and Monday's ad is drafted
  let r = await morning('2026-12-24');
  assert.equal(r.pass.length, 1); assert.equal(r.pass[0].state, 'over'); assert.ok(r.pass[0].proposalId);
  assert.equal(r.monday.length, 1); assert.equal(r.monday[0].date, '2026-12-28'); assert.equal(r.monday[0].warning, '');
  assert.match(fs.readFileSync(D + 'mock.log', 'utf8'), /EMAIL .*Ads 2026-12-24: .*Monday ad to approve, Pass over its limit/);
  assert.equal((await metaState()).campaigns.C_PASS.status, 'ACTIVE', 'proposing pauses nothing');
  const mon = await byName('adsproposals', /^This Monday with Mary/); assert.equal(mon.values.status, 'pending'); assert.equal(mon.values.kind, 'monday-ad');
  const cost = await byName('adsproposals', /Meditation Pass/); assert.equal(cost.values.kind, 'pass-cost');
  // the same morning again: no second Monday ad, no second pause proposal
  r = await morning('2026-12-24'); assert.deepEqual(r.monday, []); assert.equal(r.pass[0].proposalId, undefined);
  assert.equal((await rows('adsproposals')).length, 2);
  // Friday Jan 1: the Jan 4 Monday has no teacher yet, so the ad carries a warning
  r = await morning('2027-01-01'); assert.equal(r.monday.length, 1); assert.match(r.monday[0].warning, /No teacher/);
  // Saturday Dec 26 for Dec 28 is already drafted: nothing new
  assert.deepEqual((await morning('2026-12-26')).monday, []);
  // Monday itself and Tuesday draft nothing
  assert.deepEqual((await morning('2026-12-28')).monday, []);

  // 2. The page and Today
  const b = await chromium.launch(); const errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 800 }, isMobile: true }); await c.addCookies([{ name: 'ep_ops', value: cookie, domain: 'localhost', path: '/' }]);
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(A + '/ops/ads', { waitUntil: 'networkidle' });
  const prop = await p.locator('#proposals').innerText();
  assert.match(prop, /Monday ad: This Monday with Mary Reilly Nichols/); assert.match(prop, /Meditation Pass: drop-ins and trials cost too much/);
  assert.match(prop, /No teacher is on the Master Schedule/);
  await p.screenshot({ path: D + 'ads-pass-phone.png' });
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'sideways scroll');
  await p.goto(A + '/ops', { waitUntil: 'networkidle' });
  const w = await p.locator('.ops-waiting').innerText();
  assert.match(w, /Approve the Monday ad: This Monday with Mary/); assert.match(w, /Pause Meditation Pass\? Its drop-ins and trials cost too much/);

  // 3. Approving the Monday ad needs the template and ad set (Ads › Settings) first
  let d = await api('/api/ops/ads/proposal', { id: mon.row, decision: 'approve' });
  assert.equal(d.status, 400); assert.match(d.json.error, /Set the template ad/);
  assert.equal((await byName('adsproposals', /^This Monday with Mary/)).values.status, 'pending');
  await setting('monday_template_ad', 'A_TPL'); await setting('pass_adset', 'S_PASS');
  d = await api('/api/ops/ads/proposal', { id: mon.row, decision: 'approve' });
  assert.equal(d.status, 200, JSON.stringify(d.json)); assert.equal(d.json.dry, false);
  const m = await metaState(); const copy = Object.entries(m.ads).find(([k]) => k.startsWith('A_COPY'));
  assert.ok(copy, 'an ad copy was made'); assert.equal(copy[1].status, 'PAUSED', 'never switched on'); assert.equal(copy[1].adset, 'S_PASS');
  assert.equal(copy[1].name, 'This Monday with Mary Reilly Nichols (December 28)');
  assert.equal((await byName('adsproposals', /^This Monday with Mary/)).values.status, 'approved');
  assert.equal((await api('/api/ops/ads/proposal', { id: mon.row, decision: 'approve' })).status, 400, 'a second approval is refused');

  // 4. Skipping a week, then approving the Pass pause
  const jan = await byName('adsproposals', /^This Monday: ?|^This Monday with the teacher/) || (await rows('adsproposals')).find(x => x.values.kind === 'monday-ad' && x.values.status === 'pending');
  d = await api('/api/ops/ads/proposal', { id: jan.row, decision: 'dismiss' }); assert.equal(d.status, 200);
  d = await api('/api/ops/ads/proposal', { id: cost.row, decision: 'approve' }); assert.equal(d.status, 200, JSON.stringify(d.json));
  assert.equal((await metaState()).campaigns.C_PASS.status, 'PAUSED');
  assert.equal((await byName('ads', /^Meditation Pass/)).values.status, 'stopped');
  assert.equal((await byName('adsproposals', /Meditation Pass/)).values.status, 'approved');
  // a stopped campaign is not judged again
  r = await morning('2027-01-08'); assert.deepEqual(r.pass, []);

  // 5. StartTrial not firing: spend past the minimum, drop-ins only
  await edit('ads', await byName('ads', /^Meditation Pass/), { status: 'running' });
  await meta({ insights: { C_PASS: { spend: 96, trials: 0, purchases: 8 } } });
  r = await morning('2027-01-12'); assert.equal(r.pass[0].state, 'good'); assert.equal(r.pass[0].trialsMissing, true);
  assert.equal(r.pass[0].proposalId, undefined);
  await b.close();
  assert.deepEqual(errs, [], 'page errors');
  const log = fs.readFileSync(D + 'meta.log', 'utf8');
  assert.doesNotMatch(log, /REFUSED/); assert.match(log, /COPY AD A_TPL/);
  console.log('ads pass flow: ok');
})().catch(e => { console.error(e); process.exit(1); });
