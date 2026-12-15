// Wisdom School drafts end to end, against the sheet mock and the Meta stand-in (never real Meta).
// Start the app with:  OPS_TEST_ADS_LIVE=1 OPS_TEST_RESEND=1 bash scripts/ops-test/run.sh   then   node scripts/ops-test/ads-drafts.cjs
// The mock Master Schedule has a Wisdom School lecture on Tue Jun 1 2027 (not on the ads schedule), so its draft is made from May 4.
const { chromium } = require('./pw.cjs');
const assert = require('assert/strict');
const fs = require('fs');
const A = 'http://localhost:3100', META = 'http://localhost:4560', D = __dirname + '/out/';
const cookie = fs.readFileSync(D + 'cookie.txt', 'utf8').trim();
const H = { 'Content-Type': 'application/json', Cookie: `ep_ops=${cookie}` };
const api = async (path, body) => { const r = await fetch(A + path, body ? { method: 'POST', headers: H, body: JSON.stringify(body) } : { headers: H }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const metaState = async () => (await fetch(META + '/_state')).json();
const morning = async today => (await fetch(`${A}/api/ops/ads-morning?key=mock-cron&force=1&today=${today}`)).json();
const rows = async tab => (await api('/api/ops/site?tab=' + tab)).json.rows;
const edit = async (tab, found, changes) => { const r = await api('/api/ops/site', { tab, row: found.row, changes, before: found.values }); assert.equal(r.status, 200, JSON.stringify(r.json)); };
(async () => {
  for (const tab of ['ads', 'adssettings']) if ((await api('/api/ops/site?tab=' + tab)).status === 404) assert.equal((await api('/api/ops/site', { tab, create: true })).status, 200);
  const setting = async (key, value) => edit('adssettings', (await rows('adssettings')).find(r => r.values.key === key), { value });
  await fetch(META + '/_set', { method: 'POST', body: JSON.stringify({ reset: true, state: { clock: '2027-05-04T13:30:00Z' } }) });

  // 1. Drafts are off by default: nothing is made, even in the window
  let r = await morning('2027-05-04'); assert.deepEqual(r.drafts || [], []);
  assert.equal((await rows('ads')).filter(x => /Jun 1/.test(x.values.campaign)).length, 0);

  // 2. On, but no templates: the schedule rows are made, each saying why Meta has no draft
  await setting('draft_wisdom', 'yes');
  r = await morning('2027-05-04');
  assert.equal(r.drafts.length, 2); assert.ok(r.drafts.every(d => /No template campaign is set/.test(d.error) && !d.metaId));
  let main = (await rows('ads')).find(x => x.values.campaign === 'Wisdom School: Jun 1 lecture');
  assert.deepEqual([main.values.starts, main.values.ends, main.values.kind, main.values.status, main.values.landing], ['2027-05-18', '2027-06-01', 'wisdom', 'planned', '/wisdom-school']);
  // and a second run makes nothing more
  assert.deepEqual((await morning('2027-05-04')).drafts, []);
  assert.equal((await rows('ads')).filter(x => /Jun 1/.test(x.values.campaign)).length, 2);

  // 3. With templates set, a paused copy is made in Meta for the next lecture (Jul 6 in the mock calendar has none, so use a fresh pass on Jun 1's row)
  //    Remove the rows from step 2 by renaming them away so the draft is made again from templates.
  for (const x of (await rows('ads')).filter(x => /Jun 1/.test(x.values.campaign))) await edit('ads', x, { kind: 'other', campaign: 'old ' + x.values.campaign, starts: '2020-01-01', ends: '2020-01-02', status: 'ended' });
  await setting('wisdom_template', 'C_PASS'); await setting('retarget_template', 'C_QUIZ');
  r = await morning('2027-05-04');
  assert.equal(r.drafts.length, 2, JSON.stringify(r)); assert.ok(r.drafts.every(d => /^C_COPY\d+$/.test(d.metaId) && !d.error));
  const m = await metaState(); const ids = r.drafts.map(d => d.metaId);
  for (const id of ids) assert.equal(m.campaigns[id].status, 'PAUSED', 'a draft is a paused copy');
  assert.equal(m.campaigns[ids[0]].copiedFrom, 'C_PASS'); assert.equal(m.campaigns[ids[1]].copiedFrom, 'C_QUIZ');
  assert.equal(m.campaigns[ids[0]].name, 'Wisdom School: Jun 1 lecture'); assert.equal(m.campaigns[ids[0]].stop_time, '2027-06-01T23:59:59-04:00');
  assert.equal(m.campaigns[ids[1]].name, 'Wisdom School: Jun 1 drop-in retargeting'); assert.equal(m.campaigns[ids[1]].stop_time, '2027-06-08T23:59:59-04:00');
  assert.equal(m.campaigns.C_PASS.status, 'PAUSED', 'the template itself is untouched');
  const adsRows = await rows('ads'); main = adsRows.find(x => x.values.campaign === 'Wisdom School: Jun 1 lecture');
  assert.deepEqual([main.values.meta_campaign_id, main.values.status], [ids[0], 'planned']);
  const re = adsRows.find(x => x.values.campaign === 'Wisdom School: Jun 1 drop-in retargeting');
  assert.deepEqual([re.values.kind, re.values.starts, re.values.ends, re.values.meta_campaign_id], ['retarget', '2027-06-02', '2027-06-08', ids[1]]);
  // a draft is never started by itself: on May 18 it is still "planned", so the morning check leaves it alone
  await setting('autostart', 'yes'); await setting('daily_ceiling', '900'); await setting('monthly_ceiling', '9000');
  r = await morning('2027-05-18'); assert.ok(!r.results.some(x => /Jun 1/.test(x.campaign)));
  assert.equal((await metaState()).campaigns[ids[0]].status, 'PAUSED');
  const log = fs.readFileSync(D + 'mock.log', 'utf8');
  assert.match(log, /"Ads draft maker","Ads Schedule"/); assert.match(log, /EMAIL .*2 drafts made/);

  // 4. The Ads page lists the drafts to check; Settings offers new settings to an older tab
  const b = await chromium.launch(); const errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addCookies([{ name: 'ep_ops', value: cookie, domain: 'localhost', path: '/' }]);
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await edit('ads', (await rows('ads')).find(x => x.values.campaign === 'Wisdom School: Jun 1 lecture'), { note: 'Draft made from the template 2027-05-04. Check the ads, then set it to built.' });
  await p.goto(A + '/ops/ads', { waitUntil: 'networkidle' });
  assert.match(await p.locator('.ops-ads-now').innerText(), /Drafts to check[\s\S]*Wisdom School: Jun 1 lecture/i);
  await p.screenshot({ path: D + 'ads-drafts-phone.png' });
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'sideways scroll');
  await b.close();
  // an older Ads Settings tab (no draft rows) gets a button; pressing it adds only the missing rows
  const set = await rows('adssettings'); assert.ok(set.some(x => x.values.key === 'draft_wisdom'));
  const g = await api('/api/ops/site?tab=adssettings'); assert.equal(g.json.missingSeed, 0);
  assert.deepEqual(errs, [], 'page errors');
  assert.doesNotMatch(fs.readFileSync(D + 'meta.log', 'utf8'), /REFUSED/);
  console.log('ads drafts flow: ok');
})().catch(e => { console.error(e); process.exit(1); });
