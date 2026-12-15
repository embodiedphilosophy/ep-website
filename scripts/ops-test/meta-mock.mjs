// A stand-in for Meta's Marketing API (Graph) on :4560, in memory. Point the app at it with META_GRAPH_BASE=http://localhost:4560.
// Campaigns, ad sets, the pixel and account spend are synthetic; a POST that switches a campaign on or off is applied in memory and logged.
// Anything else is refused. Control it for a test with POST /_set {pixelAgeHours, month, today, campaigns}.
// Run: node scripts/ops-test/meta-mock.mjs   (the log is out/meta.log)
import http from 'node:http';
import fs from 'node:fs';
const LOG = new URL('./out/meta.log', import.meta.url);
const log = (...a) => fs.appendFileSync(LOG, a.join(' ') + '\n');
// S.clock: the pretend "now" a test sets, so the pixel's age is measured against it
const hoursAgo = h => new Date((S.clock ? Date.parse(S.clock) : Date.now()) - h * 3600e3).toISOString();
let S = reset();
function reset() {
  return {
    pixelAgeHours: 2, month: 1200, today: 40, copies: 0, ads: { A_TPL: { name: 'Template', status: 'PAUSED' } }, adCopies: 0,
    insights: {}, // campaign id → { spend, value } over the last 7 days
    // id → { name, status, adsets: [{ id, status, daily (cents) }] }
    campaigns: {
      C_PWYC2: { name: 'PWYC 2: Embodied Anatomy', status: 'PAUSED', adsets: [{ id: 'S1', status: 'PAUSED', daily: 4000 }, { id: 'S2', status: 'PAUSED', daily: 2000 }] },
      C_PWYC3: { name: 'PWYC 3: The Inner Saboteur', status: 'PAUSED', adsets: [{ id: 'S3', status: 'PAUSED', daily: 4000 }] },
      C_PASS: { name: 'Meditation Pass', status: 'PAUSED', adsets: [{ id: 'S4', status: 'PAUSED', daily: 2500 }] },
      C_QUIZ: { name: 'Practice Quiz', status: 'ACTIVE', adsets: [{ id: 'S5', status: 'ACTIVE', daily: 5000 }] },
    },
  };
}
const send = (res, code, o) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
const body = req => new Promise(r => { let b = ''; req.on('data', d => b += d); req.on('end', () => r(b)); });
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), p = u.pathname.replace(/^\/+/, '');
  if (req.method === 'POST' && p === '_set') { const b = JSON.parse(await body(req)); if (b.reset) S = reset(); S = { ...S, ...b.state }; log('SET', JSON.stringify(b)); return send(res, 200, {}); }
  if (req.method === 'GET' && p === '_state') return send(res, 200, S);
  let cm = req.method === 'POST' && p.match(/^(C_\w+)\/copies$/);
  if (cm && S.campaigns[cm[1]]) { // a paused deep copy of a template
    const id = `C_COPY${++S.copies}`, src = S.campaigns[cm[1]];
    S.campaigns[id] = { name: src.name + ' (copy)', status: 'PAUSED', copiedFrom: cm[1], adsets: src.adsets.map((a, i) => ({ ...a, id: `${id}_${i}`, status: 'PAUSED' })) };
    log('COPY', cm[1], '→', id); return send(res, 200, { copied_campaign_id: id });
  }
  let am = req.method === 'POST' && p.match(/^(A_\w+)\/copies$/);
  if (am && S.ads[am[1]]) { // a paused copy of a template ad, put in the ad set named
    const f = new URLSearchParams(await body(req)), id = `A_COPY${++S.adCopies}`;
    S.ads[id] = { name: S.ads[am[1]].name + ' (copy)', status: f.get('status_option') || 'PAUSED', adset: f.get('adset_id'), copiedFrom: am[1] };
    log('COPY AD', am[1], '→', id, 'in', f.get('adset_id')); return send(res, 200, { copied_ad_id: id });
  }
  if (req.method === 'POST' && S.ads[p]) { const f = new URLSearchParams(await body(req)); if (f.get('name')) S.ads[p].name = f.get('name'); if (f.get('status')) S.ads[p].status = f.get('status'); log('SET AD', p, f.get('name') || '', f.get('status') || ''); return send(res, 200, { success: true }); }
  if (req.method === 'POST' && S.campaigns[p]) {
    const f = new URLSearchParams(await body(req)), st = f.get('status');
    if (f.get('name')) { S.campaigns[p].name = f.get('name'); log('SET NAME', p, f.get('name')); }
    if (f.get('stop_time') && !st) { S.campaigns[p].stop_time = f.get('stop_time'); log('SET STOP_TIME', p, f.get('stop_time')); return send(res, 200, { success: true }); }
    if (!['ACTIVE', 'PAUSED'].includes(st)) return send(res, 400, { error: 'bad status' });
    if (f.get('stop_time')) S.campaigns[p].stop_time = f.get('stop_time');
    S.campaigns[p].status = st; S.campaigns[p].adsets.forEach(a => a.status = st); log('SET STATUS', p, st); return send(res, 200, { success: true });
  }
  if (req.method !== 'GET') { log('REFUSED', req.method, p); return send(res, 405, {}); }
  const m = p.match(/^(C_\w+)(\/adsets|\/insights)?$/);
  if (m && S.campaigns[m[1]]) {
    const c = S.campaigns[m[1]];
    if (m[2] === '/insights') { const i = S.insights[m[1]]; return send(res, 200, { data: i ? [{ spend: String(i.spend), action_values: [{ action_type: 'omni_purchase', value: String(i.value || 0) }], actions: [...(i.trials ? [{ action_type: 'start_trial_total', value: String(i.trials) }] : []), ...(i.purchases ? [{ action_type: 'omni_purchase', value: String(i.purchases) }] : [])] }] : [] }); }
    return send(res, 200, m[2] ? { data: c.adsets.map(a => ({ id: a.id, effective_status: a.status, daily_budget: String(a.daily) })) } : { id: m[1], name: c.name, status: c.status, stop_time: c.stop_time });
  }
  if (p === 'PIXEL1') return send(res, 200, { id: 'PIXEL1', last_fired_time: S.pixelAgeHours == null ? undefined : hoursAgo(S.pixelAgeHours) });
  if (/^act_\w+\/adsets$/.test(p)) return send(res, 200, { data: Object.values(S.campaigns).flatMap(c => c.adsets).filter(a => a.status === 'ACTIVE').map(a => ({ daily_budget: String(a.daily) })) });
  if (/^act_\w+\/insights$/.test(p)) return send(res, 200, { data: [{ spend: String(u.searchParams.get('date_preset') === 'today' ? S.today : S.month) }] });
  log('REFUSED', req.method, p); send(res, 404, { error: 'not found' });
}).listen(4560, () => console.log('meta mock on :4560'));
