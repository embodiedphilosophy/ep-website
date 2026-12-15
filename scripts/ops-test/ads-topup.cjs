// An Ads Settings tab made by PR 2 (three rows) gets the newer settings added by one button, without touching the rows it has.
// Run on a fresh mock:  bash scripts/ops-test/run.sh --no-build  then  node scripts/ops-test/ads-topup.cjs
const assert = require('assert/strict');
const fs = require('fs');
const A = 'http://localhost:3100', M = 'http://localhost:4555/v4/spreadsheets/mock-sheet';
const cookie = fs.readFileSync(__dirname + '/out/cookie.txt', 'utf8').trim();
const H = { 'Content-Type': 'application/json', Cookie: `ep_ops=${cookie}` };
const api = async (path, body) => { const r = await fetch(A + path, body ? { method: 'POST', headers: H, body: JSON.stringify(body) } : { headers: H }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
(async () => {
  await fetch(`${M}:batchUpdate`, { method: 'POST', body: JSON.stringify({ requests: [{ addSheet: { properties: { title: 'Ads Settings' } } }] }) });
  const old = [['key', 'value', 'what it does'], ['autostart', 'yes', 'x'], ['daily_ceiling', '300', 'x'], ['monthly_ceiling', '5000', 'x']];
  await fetch(`${M}/values/${encodeURIComponent("'Ads Settings'!A1:C4")}?valueInputOption=RAW`, { method: 'PUT', body: JSON.stringify({ values: old }) });
  let g = await api('/api/ops/site?tab=adssettings'); assert.equal(g.status, 200); assert.equal(g.json.missingSeed, 10);
  assert.equal((await api('/api/ops/site', { tab: 'adssettings', topup: true })).status, 200);
  g = await api('/api/ops/site?tab=adssettings'); assert.equal(g.json.missingSeed, 0);
  const by = Object.fromEntries(g.json.rows.map(r => [r.values.key, r.values.value]));
  assert.deepEqual([by.autostart, by.daily_ceiling, by.monthly_ceiling], ['yes', '300', '5000'], 'existing values untouched');
  assert.deepEqual([by.draft_wisdom, by.draft_lead_days, by.skip_lectures], ['no', '14', '2027-01-05']);
  assert.equal(g.json.rows.length, 13);
  // pressing it again adds nothing
  await api('/api/ops/site', { tab: 'adssettings', topup: true }); assert.equal((await api('/api/ops/site?tab=adssettings')).json.rows.length, 13);
  // someone without the role can't
  const irene = fs.readFileSync(__dirname + '/out/cookie-irene.txt', 'utf8').trim();
  assert.equal((await fetch(A + '/api/ops/site', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: `ep_ops=${irene}` }, body: JSON.stringify({ tab: 'adssettings', topup: true }) })).status, 403);
  console.log('ads topup: ok');
})().catch(e => { console.error(e); process.exit(1); });
