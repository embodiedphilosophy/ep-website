// The day-8 fail-early rule end to end, against the sheet mock and the Meta stand-in (never real Meta).
// Start the app with:  OPS_TEST_ADS_LIVE=1 OPS_TEST_RESEND=1 bash scripts/ops-test/run.sh   then   node scripts/ops-test/ads-failearly.cjs
// (needs out/cookie.txt and out/cookie-irene.txt). Sheet writes: out/mock.log. "Meta" calls: out/meta.log.
const { chromium } = require('./pw.cjs');
const assert = require('assert/strict');
const fs = require('fs');
const A = 'http://localhost:3100', META = 'http://localhost:4560', D = __dirname + '/out/';
const cookie = fs.readFileSync(D + 'cookie.txt', 'utf8').trim(), irene = fs.readFileSync(D + 'cookie-irene.txt', 'utf8').trim();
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
  const setting = async (key, value) => edit('adssettings', await byName('adssettings', new RegExp('^' + key + '$'), 'key'), { value });
  await setting('autostart', 'yes'); await setting('daily_ceiling', '500'); await setting('monthly_ceiling', '9000');
  // PWYC 2 started Dec 27 and is running; PWYC 3 is built (paused, with its Meta campaign) for Jan 10
  await edit('ads', await byName('ads', /^PWYC 2/), { status: 'running', meta_campaign_id: 'C_PWYC2', started: '2026-12-27T13:30:00.000Z' });
  await edit('ads', await byName('ads', /^PWYC 3/), { status: 'built', meta_campaign_id: 'C_PWYC3' });
  await meta({ clock: '2027-01-03T13:30:00Z', pixelAgeHours: 2, insights: { C_PWYC2: { spend: 140, value: 100 } } }, true);
  await meta({ clock: '2027-01-03T13:30:00Z', campaigns: { ...(await metaState()).campaigns, C_PWYC2: { name: 'PWYC 2', status: 'ACTIVE', adsets: [{ id: 'S1', status: 'ACTIVE', daily: 4000 }] } } });

  // 1. Day 8 (Sunday Jan 3): 0.71× on $140 fails; a proposal is recorded and the digest asks for a yes
  let r = await morning('2027-01-03');
  assert.equal(r.dayEight.length, 1); assert.equal(r.dayEight[0].failed, true); assert.match(r.dayEight[0].why, /0\.71×/);
  assert.equal(r.digest.sent, true);
  assert.match(fs.readFileSync(D + 'mock.log', 'utf8'), /EMAIL .*Ads 2027-01-03: 0 started, 0 held, 1 needs your yes/);
  const prop = await byName('adsproposals', /PWYC 2/, 'campaign'); assert.equal(prop.values.status, 'pending'); assert.equal(prop.values.kind, 'fail-early');
  assert.equal((await metaState()).campaigns.C_PWYC2.status, 'ACTIVE', 'proposing pauses nothing');
  // the next morning does not propose it again
  assert.deepEqual((await morning('2027-01-03')).dayEight, []);
  assert.equal((await rows('adsproposals')).filter(x => x.values.kind === 'fail-early').length, 1);

  const b = await chromium.launch(); const errs = [];
  // 2. Not approvable until the site's windows exist in the sheet (the site must follow the ads)
  const c = await b.newContext({ viewport: { width: 1366, height: 900 } }); await c.addCookies([{ name: 'ep_ops', value: cookie, domain: 'localhost', path: '/' }]);
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(A + '/ops/ads', { waitUntil: 'networkidle' });
  assert.match(await p.locator('#proposals').innerText(), /PWYC 2: Embodied Anatomy has failed its day-8 check/);
  assert.match(await p.locator('#proposals').innerText(), /windows aren’t in the sheet yet/);
  // the page sends today's date; the test pretends it is Jan 3
  const pretend = day => ctx => ctx.route('**/api/ops/ads/proposal', route => route.continue({ postData: JSON.stringify({ ...JSON.parse(route.request().postData()), today: day }) }));
  await pretend('2027-01-03')(c);
  await p.locator('button:text-is("Pause it and move the rest")').click(); await p.waitForTimeout(1200);
  assert.match(await p.locator('#proposals').innerText(), /Create it, so the site follows/);
  assert.equal((await metaState()).campaigns.C_PWYC2.status, 'ACTIVE', 'nothing happened');
  // Today shows it in "Waiting on your yes"
  await p.goto(A + '/ops', { waitUntil: 'networkidle' });
  assert.match(await p.locator('.ops-waiting').innerText(), /Pause PWYC 2: Embodied Anatomy and move the later courses a week earlier/);

  // 3. Create the windows tab (fills the 2027 schedule), then the card lists every move, and one press does it all
  assert.equal((await api('/api/ops/site', { tab: 'pwyc', create: true })).status, 200);
  await p.goto(A + '/ops/ads', { waitUntil: 'networkidle' });
  const card = await p.locator('#proposals').innerText();
  assert.match(card, /moves 8 later courses a week earlier/); assert.match(card, /PWYC 3: The Inner Saboteur: 01-10 → 01-03/); assert.match(card, /PWYC 10: Sāṁkhyakārikā & Yoga Sūtras: 04-18 → 04-11/);
  await p.screenshot({ path: D + 'ads-proposal-desktop.png' });
  await p.locator('button:text-is("Pause it and move the rest")').click(); await p.waitForTimeout(2500);
  const m = await metaState();
  assert.equal(m.campaigns.C_PWYC2.status, 'PAUSED'); assert.equal(m.campaigns.C_PWYC3.stop_time, '2027-01-16T23:59:59-05:00');
  const ads = async n => (await byName('ads', new RegExp('^PWYC ' + n + ':'))).values;
  assert.deepEqual([(await ads(2)).status, (await ads(2)).ends], ['stopped', '2027-01-03']);
  assert.deepEqual([(await ads(3)).starts, (await ads(3)).ends], ['2027-01-03', '2027-01-16']);
  assert.deepEqual([(await ads(10)).starts, (await ads(10)).ends], ['2027-04-11', '2027-04-24']);
  const win = async slug => (await byName('pwyc', new RegExp('^' + slug + '$'), 'slug')).values;
  assert.equal((await win('embodied-anatomy')).ends, '2027-01-03');
  assert.deepEqual([(await win('inner-saboteur')).starts, (await win('inner-saboteur')).ends], ['2027-01-03', '2027-01-16']);
  assert.deepEqual([(await win('samkhya-karika-yoga-sutras')).starts, (await win('samkhya-karika-yoga-sutras')).ends], ['2027-04-11', '2027-04-24']);
  assert.equal((await byName('adsproposals', /PWYC 2/, 'campaign')).values.status, 'approved'); assert.equal((await byName('adsproposals', /PWYC 2/, 'campaign')).values.decided_by, 'Jacob Kyle');
  const log = fs.readFileSync(D + 'mock.log', 'utf8');
  assert.match(log, /"Jacob Kyle","Ads Schedule","PWYC 3: The Inner Saboteur","starts","2027-01-10","2027-01-03"/);
  assert.match(log, /"Jacob Kyle","Site PWYC Windows","\d+","starts","2027-01-10","2027-01-03"/);
  // 4. Deciding twice does nothing more (no double shift); someone without the role is refused
  assert.match((await api('/api/ops/ads/proposal', { id: prop.row, decision: 'approve', today: '2027-01-03' })).json.error, /already approved/);
  assert.equal((await ads(3)).starts, '2027-01-03');
  assert.equal((await api('/api/ops/ads/proposal', { id: prop.row, decision: 'approve', today: '2027-01-03' }, irene)).status, 403);
  // 5. The morning check after the move: PWYC 3 now starts Jan 3, so it is due, and it starts (its window moved too)
  await meta({ clock: '2027-01-04T13:30:00Z', pixelAgeHours: 2 });
  r = await morning('2027-01-04'); const sab = r.results.find(x => /^PWYC 3/.test(x.campaign)); assert.equal(sab.action, 'started', JSON.stringify(r));
  // 6. Phone width, and dismissing ("keep it running") on a second proposal
  const ph = await b.newContext({ viewport: { width: 390, height: 844 } }); await ph.addCookies([{ name: 'ep_ops', value: cookie, domain: 'localhost', path: '/' }]);
  const pp = await ph.newPage(); pp.on('pageerror', e => errs.push(e.message));
  await edit('ads', await byName('ads', /^PWYC 4/), { status: 'running', meta_campaign_id: 'C_PASS', started: '2026-12-27T13:30:00.000Z' });
  await edit('ads', await byName('ads', /^PWYC 4/), { starts: '2026-12-27', ends: '2027-01-09' });
  await meta({ clock: '2027-01-04T13:30:00Z', insights: { C_PASS: { spend: 200, value: 90 } } });
  r = await morning('2027-01-04'); assert.equal(r.dayEight.find(d => /^PWYC 4/.test(d.campaign)).failed, true);
  await pp.goto(A + '/ops/ads', { waitUntil: 'networkidle' });
  await pp.screenshot({ path: D + 'ads-proposal-phone.png' });
  assert.ok(await pp.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'sideways scroll');
  await pp.locator('button:text-is("Keep it running")').click(); await pp.waitForTimeout(1500);
  assert.equal((await byName('adsproposals', /PWYC 4/, 'campaign')).values.status, 'dismissed');
  assert.equal((await ads(4)).status, 'running');
  await b.close();
  assert.deepEqual(errs, [], 'page errors');
  assert.doesNotMatch(fs.readFileSync(D + 'meta.log', 'utf8'), /REFUSED/);
  console.log('ads fail-early flow: ok');
})().catch(e => { console.error(e); process.exit(1); });
