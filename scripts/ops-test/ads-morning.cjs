// The ads morning run end to end, against the sheet mock and the Meta stand-in (meta-mock.mjs): never real Meta.
// Start the app with:  OPS_TEST_ADS_LIVE=1 OPS_TEST_RESEND=1 bash scripts/ops-test/run.sh   (live = against the stand-in only; the digest goes to the mock's /resend)
// Then: node scripts/ops-test/ads-morning.cjs   (needs out/cookie.txt). Writes and "Meta" calls are in out/mock.log and out/meta.log.
const { chromium } = require('./pw.cjs');
const assert = require('assert/strict');
const fs = require('fs');
const A = 'http://localhost:3100', META = 'http://localhost:4560';
const cookie = fs.readFileSync(__dirname + '/out/cookie.txt', 'utf8').trim();
const H = { 'Content-Type': 'application/json', Cookie: `ep_ops=${cookie}` };
const api = async (path, body) => { const r = await fetch(A + path, body ? { method: 'POST', headers: H, body: JSON.stringify(body) } : { headers: H }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const meta = async (state, reset) => fetch(META + '/_set', { method: 'POST', body: JSON.stringify({ reset, state }) });
const metaState = async () => (await fetch(META + '/_state')).json();
const morning = async today => (await fetch(`${A}/api/ops/ads-morning?key=mock-cron&force=1&today=${today}`)).json();
const rowOf = async (tab, match) => { const j = (await api('/api/ops/site?tab=' + tab)).json; const r = j.rows.find(r => match(r.values)); assert.ok(r, 'row'); return { row: r.row, values: r.values, all: j.rows }; };
const edit = async (tab, found, changes) => { const r = await api('/api/ops/site', { tab, row: found.row, changes, before: found.values }); assert.equal(r.status, 200, JSON.stringify(r.json)); };
(async () => {
  for (const tab of ['ads', 'adssettings']) { const r = await api('/api/ops/site?tab=' + tab); if (r.status === 404) assert.equal((await api('/api/ops/site', { tab, create: true })).status, 200); }
  // Build two campaigns in Meta terms: PWYC 2 starts Dec 27, PWYC 3 starts Jan 10
  await edit('ads', await rowOf('ads', v => /^PWYC 2/.test(v.campaign)), { status: 'built', meta_campaign_id: 'C_PWYC2' });
  await edit('ads', await rowOf('ads', v => /^PWYC 3/.test(v.campaign)), { status: 'built', meta_campaign_id: 'C_PWYC3' });
  const setting = async (key, value) => { const f = await rowOf('adssettings', v => v.key === key); await edit('adssettings', f, { value }); };
  const ceilings = (d, m) => Promise.all([setting('daily_ceiling', d), setting('monthly_ceiling', m)]);

  // a. Auto-start is off (the default): everything stays paused, and the reason is said first
  await meta({ clock: '2026-12-27T13:30:00Z' }, true);
  await ceilings('200', '4000');
  let r = await morning('2026-12-27');
  assert.equal(r.live, true); assert.equal(r.results.length, 1);
  assert.equal(r.results[0].action, 'held'); assert.match(r.results[0].reasons[0], /switched off/);
  assert.equal((await metaState()).campaigns.C_PWYC2.status, 'PAUSED');
  await setting('autostart', 'yes');

  // b. The pixel hasn't fired for 30 hours: held, with the reason
  await meta({ pixelAgeHours: 30 });
  r = await morning('2026-12-27');
  assert.equal(r.results[0].action, 'held'); assert.match(r.results[0].reasons.join(' '), /24 hours/);
  assert.equal((await metaState()).campaigns.C_PWYC2.status, 'PAUSED');

  // c. Everything checks out: it starts, the sheet says so, the Change Log records it, the digest goes out with a Stop link
  await meta({ pixelAgeHours: 2 });
  r = await morning('2026-12-27');
  assert.equal(r.results[0].action, 'started', JSON.stringify(r));
  assert.equal(r.digest.sent, true);
  const m = await metaState(); assert.equal(m.campaigns.C_PWYC2.status, 'ACTIVE'); assert.equal(m.campaigns.C_PWYC2.adsets.every(a => a.status === 'ACTIVE'), true);
  const ea = await rowOf('ads', v => /^PWYC 2/.test(v.campaign)); assert.equal(ea.values.status, 'running'); assert.match(ea.values.started, /^2026-12-27T13:30/);
  const log = fs.readFileSync(__dirname + '/out/mock.log', 'utf8');
  assert.match(log, /Ads morning start","Ads Schedule","PWYC 2: Embodied Anatomy","status","built","running"/);
  assert.match(log, /EMAIL .*Ads 2026-12-27: 1 started, 0 held/);
  // a second run the same morning does nothing more (it is no longer a paused draft)
  assert.deepEqual((await morning('2026-12-27')).results, []);

  // d. The next campaign would take spending past the daily ceiling ($50 quiz + $60 PWYC 2 + $40 = $150 > $120): held, stays paused
  await meta({ clock: '2027-01-10T13:30:00Z', pixelAgeHours: 2 });
  await ceilings('120', '4000');
  r = await morning('2027-01-10');
  const saboteur = r.results.find(x => /^PWYC 3/.test(x.campaign)); assert.equal(saboteur.action, 'held'); assert.match(saboteur.reasons.join(' '), /over the \$120 ceiling/);
  assert.equal((await metaState()).campaigns.C_PWYC3.status, 'PAUSED');

  // e. The Stop button, as the digest link opens it: confirm, then one press
  const b = await chromium.launch(); const errs = [];
  for (const [vw, w, h] of [['desktop', 1366, 900], ['phone', 390, 844]]) {
    const c = await b.newContext({ viewport: { width: w, height: h } });
    await c.addCookies([{ name: 'ep_ops', value: cookie, domain: 'localhost', path: '/' }]);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    if (vw === 'desktop') {
      await p.goto(`${A}/ops/ads?stop=${ea.row}`, { waitUntil: 'networkidle' });
      assert.match(await p.locator('.ops-stop-ask').innerText(), /Stop PWYC 2: Embodied Anatomy\?/);
      await p.screenshot({ path: `${__dirname}/out/ads-stop-desktop.png` });
      await p.locator('button:text-is("Yes, stop it")').click(); await p.waitForTimeout(1500);
      assert.equal((await metaState()).campaigns.C_PWYC2.status, 'PAUSED');
      assert.equal((await rowOf('ads', v => /^PWYC 2/.test(v.campaign))).values.status, 'stopped');
    } else {
      // phone: the "Started this morning" list shows a Stop button for a campaign started in the last 3 days
      const found = await rowOf('ads', v => /^PWYC 3/.test(v.campaign)); await edit('ads', found, { status: 'running', started: new Date().toISOString() });
      await p.goto(`${A}/ops/ads`, { waitUntil: 'networkidle' });
      assert.match(await p.locator('.ops-ads-now').innerText(), /started this morning/i);
      await p.screenshot({ path: `${__dirname}/out/ads-stop-phone.png` });
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'sideways scroll');
    }
    await c.close();
  }
  await b.close();
  // f. Stop is refused for someone who can't edit ads
  const irene = fs.readFileSync(__dirname + '/out/cookie-irene.txt', 'utf8').trim();
  assert.equal((await fetch(A + '/api/ops/ads/stop', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: `ep_ops=${irene}` }, body: JSON.stringify({ row: ea.row }) })).status, 403);
  // g. The cron route needs its key
  assert.equal((await fetch(A + '/api/ops/ads-morning')).status, 401);
  assert.deepEqual(errs, [], 'page errors');
  // Nothing outside the stand-ins was asked for
  assert.doesNotMatch(fs.readFileSync(__dirname + '/out/meta.log', 'utf8'), /REFUSED/);
  console.log('ads morning: ok');
})().catch(e => { console.error(e); process.exit(1); });
