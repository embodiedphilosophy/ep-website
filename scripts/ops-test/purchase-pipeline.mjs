// The Kit purchase pipeline end to end against stand-ins: a local server playing Kit (v4), Circle (Admin v2) and
// Meta, and an in-memory Postgres (PGlite). Nothing real is touched.
// npm i --no-save @electric-sql/pglite && node --import ./scripts/ce-test/register.mjs scripts/ops-test/purchase-pipeline.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import { PGlite } from '@electric-sql/pglite';

const log = [];
const purchases = [
  { id: 3, transaction_id: 'cCc', status: 'paid', source: 'Commerce', email_address: 'new@example.com', currency: 'USD', transaction_time: '2026-12-07T13:00:00Z', total: 1, products: [{ unit_price: 1, name: 'Brand New Course (On Demand)' }] },
  { id: 2, transaction_id: 'bBb', status: 'paid', source: 'Commerce', email_address: 'member@example.com', currency: 'USD', transaction_time: '2026-12-07T12:00:00Z', total: 90, products: [{ unit_price: 90, name: 'Embodied Anatomy (On Demand)' }] },
  { id: 1, transaction_id: 'aAa', status: 'paid', source: 'Commerce', email_address: 'buyer@example.com', currency: 'USD', transaction_time: '2026-12-07T11:00:00Z', total: 5, products: [{ unit_price: 5, name: 'Embodied Anatomy (On Demand)' }] },
  { id: 0, transaction_id: 'old', status: 'paid', source: 'Commerce', email_address: 'old@example.com', currency: 'USD', transaction_time: '2026-11-01T11:00:00Z', total: 5, products: [{ unit_price: 5, name: 'Embodied Anatomy (On Demand)' }] },
];
const spaces = [{ id: 111, name: 'Embodied Anatomy', slug: 'embodied-anatomy' }];
const server = http.createServer(async (req, res) => {
  let body = ''; for await (const c of req) body += c;
  const u = new URL(req.url, 'http://x');
  log.push(`${req.method} ${u.pathname}${req.method === 'GET' ? '' : ' ' + body}`);
  const json = (o, s = 200) => { res.writeHead(s, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (u.pathname === '/kit3/purchases') { assert.equal(u.searchParams.get('api_secret'), 'test'); const pg = Number(u.searchParams.get('page')); const asc = [...purchases].reverse(); return json({ page: pg, total_pages: 2, purchases: pg === 1 ? asc.slice(0, 2) : asc.slice(2) }); }
  if (u.pathname === '/kit/tags') return json({ tags: [{ id: 9, name: 'Member: Wisdom School' }], pagination: {} });
  if (u.pathname === '/kit/subscribers' && req.method === 'GET') return json({ subscribers: u.searchParams.get('email_address') === 'member@example.com' ? [{ id: 77 }] : [] });
  if (u.pathname === '/kit/subscribers/77/tags') return json({ tags: [{ id: 9 }], pagination: {} });
  if (u.pathname.startsWith('/kit/')) return json({ subscriber: { id: 1 } });
  if (u.pathname === '/circle/spaces' && req.method === 'GET') return json({ records: spaces, has_next_page: false });
  if (u.pathname === '/circle/spaces' && req.method === 'POST') { const s = { id: 555, ...JSON.parse(body), url: 'https://x/c/brand-new-course' }; spaces.push(s); return json({ space: s }); }
  if (u.pathname === '/circle/community_members/search') return json({}, 404);
  if (u.pathname.startsWith('/circle/')) return json({ ok: true });
  if (u.pathname.startsWith('/meta/')) return json({ events_received: 1 });
  json({ error: 'unexpected' }, 500);
});
await new Promise(r => server.listen(4566, r));
Object.assign(process.env, { KIT_API_KEY: 'test', KIT_BASE: 'http://localhost:4566/kit', KIT_V3_BASE: 'http://localhost:4566/kit3', KIT_API_SECRET: 'test', CIRCLE_API_TOKEN: 'test', CIRCLE_API_BASE: 'http://localhost:4566/circle', META_GRAPH_BASE: 'http://localhost:4566/meta', META_CAPI_TOKEN: 'test', PURCHASE_PIPELINE_SINCE: '2026-12-06T12:00:00Z' });
delete process.env.DATABASE_URL; delete process.env.GOOGLE_PRIVATE_KEY; delete process.env.PURCHASE_PIPELINE;

const runs = await import('../../lib/purchases/runs.js');
const db = new PGlite();
runs._setSql((strings, ...vals) => db.sql(strings, ...vals).then(r => r.rows));
const pipe = await import('../../lib/purchases/pipeline.js');

// Not live yet: a dry run reads but writes nothing, and the old purchase (before the start date) is left out
let r = await pipe.catchUp({ budgetMs: 60_000 });
assert.equal(r.dry, true); assert.equal(r.found, 3);
assert.ok(!log.some(l => /^(POST|PUT)/.test(l)), 'dry run wrote something');
assert.deepEqual(r.results.map(x => x.steps.join(',')), ['pwyc practice,space 111,meta', 'space 111,meta', 'pwyc practice,new course "Brand New Course",meta']);

// Live
process.env.PURCHASE_PIPELINE = 'live'; log.length = 0;
const t0 = Date.now();
r = await pipe.catchUp({ budgetMs: 60_000 });
assert.equal(r.handled, 3); assert.equal(r.failed, 0, JSON.stringify(r.results));
const writes = log.filter(l => /^(POST|PUT)/.test(l));
assert.ok(writes.some(l => l.startsWith('POST /kit/sequences/2938981/subscribers') && l.includes('buyer@example.com')));
assert.ok(writes.some(l => l.startsWith('POST /kit/tags/24873173/subscribers')));
assert.ok(!writes.some(l => l.includes('member@example.com') && l.includes('/sequences/')), 'member got the PWYC sequence');
assert.ok(writes.some(l => l.startsWith('POST /circle/space_members') && l.includes('"space_id":111')));
assert.ok(writes.some(l => l.startsWith('POST /circle/spaces ') && l.includes('Brand New Course')));
assert.ok(writes.some(l => l.startsWith('PUT /circle/spaces/555') && l.includes('is_draft')));
assert.ok(writes.some(l => l.startsWith('POST /circle/space_members') && l.includes('"space_id":555')));
assert.equal(writes.filter(l => l.startsWith('POST /meta/')).length, 3);
assert.ok(writes.some(l => l.includes('"event_id":"kit-1"')));

// Again: everything is done, nothing repeats; the webhook path is stopped by the same record
log.length = 0;
r = await pipe.catchUp({ budgetMs: 60_000 });
assert.equal(r.todo, 0);
assert.equal((await pipe.handlePurchase(purchases[0])).skipped, 'already handled');
assert.ok(!log.some(l => /^(POST|PUT)/.test(l)));
console.log('purchase pipeline: all checks passed', `(${Math.round((Date.now() - t0) / 1000)}s)`, JSON.stringify(await runs.summary()));
server.close();
