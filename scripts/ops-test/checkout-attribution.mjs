// Ad attribution for Kit checkouts (lib/attribution/store.js, /api/checkout/start, /api/ads/purchase-tags, lib/purchases/pipeline.js), against
// stand-ins (Kit, Circle and Meta on :4567) and an in-memory Postgres (PGlite). Nothing real is touched.
// npm i --no-save @electric-sql/pglite && node --import ./scripts/ce-test/register.mjs scripts/ops-test/checkout-attribution.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import { PGlite } from '@electric-sql/pglite';

const log = [];
const server = http.createServer(async (req, res) => {
  let body = ''; for await (const c of req) body += c;
  const u = new URL(req.url, 'http://x');
  log.push(`${req.method} ${u.pathname} ${body}`);
  const json = (o, s = 200) => { res.writeHead(s, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (u.pathname === '/kit/tags') return json({ tags: [], pagination: {} });
  if (u.pathname === '/kit/subscribers' && req.method === 'GET') return json({ subscribers: [] });
  if (u.pathname.startsWith('/kit/')) return json({ subscriber: { id: 1 } });
  if (u.pathname === '/circle/spaces' && req.method === 'GET') return json({ records: [{ id: 222, name: 'Śiva Sūtras', slug: 'shiva-sutras' }], has_next_page: false });
  if (u.pathname === '/circle/community_members/search') return json({}, 404);
  if (u.pathname.startsWith('/circle/')) return json({ ok: true });
  if (u.pathname.startsWith('/meta/')) return json({ events_received: 1 });
  json({ error: 'unexpected' }, 500);
});
await new Promise(r => server.listen(4567, r));
Object.assign(process.env, { KIT_API_KEY: 'test', KIT_BASE: 'http://localhost:4567/kit', CIRCLE_API_TOKEN: 'test', CIRCLE_API_BASE: 'http://localhost:4567/circle', META_GRAPH_BASE: 'http://localhost:4567/meta', META_CAPI_TOKEN: 'test', PURCHASE_PIPELINE: 'live', ADS_TAGS_KEY: 'tags-test-key' });
delete process.env.DATABASE_URL; delete process.env.GOOGLE_PRIVATE_KEY;

const db = new PGlite(), q = (strings, ...vals) => db.sql(strings, ...vals).then(r => r.rows);
const runs = await import('../../lib/purchases/runs.js'), store = await import('../../lib/attribution/store.js');
runs._setSql(q); store._setSql(q);
const start = await import('../../app/api/checkout/start/route.js'), tagsRoute = await import('../../app/api/ads/purchase-tags/route.js');
const pipe = await import('../../lib/purchases/pipeline.js');
const post = (b, h = {}) => start.POST(new Request('https://embodiedphilosophy.com/api/checkout/start', { method: 'POST', headers: { 'Content-Type': 'application/json', 'user-agent': 'TestBrowser/1', 'x-forwarded-for': '203.0.113.9', ...h }, body: JSON.stringify(b) }));
const CHECKOUT = 'https://embodied-philosophy-2.kit.com/products/shiva-sutras';
let ok = 0; const pass = m => { ok++; console.log('ok  ', m); };

// ---- the email step
let r = await post({ email: 'buyer@example.com', checkout: 'https://evil.example/products/x', track: true });
assert.equal(r.status, 400); pass('a checkout that isn’t a Kit product page is refused (no open redirect)');
r = await post({ email: 'not-an-email', checkout: CHECKOUT, track: true });
assert.equal(r.status, 400); assert.match((await r.json()).error, /email/); pass('a half-typed email is sent back with a plain message');
r = await post({ email: 'noconsent@example.com', checkout: CHECKOUT, track: false, utm: { utm_campaign: 'shiva-dec' } });
assert.equal(r.status, 200); await store.purchaseTagTotals({ from: '2000-01-01', to: '2000-01-01' });   // makes the tables
assert.equal((await q`SELECT count(*)::int AS n FROM checkout_intents`)[0].n, 0); pass('without consent: the checkout goes ahead and nothing is kept');
r = await post({ email: 'Buyer@Example.com ', checkout: CHECKOUT, track: true, landing: '/lp/shiva-sutras', fbc: 'fb.1.1700000000000.CLICKID', fbp: 'fb.1.1700000000000.123', utm: { utm_source: 'meta', utm_medium: 'paid_social', utm_campaign: 'Shiva-Dec', utm_content: 'ad1', evil: 'x' } });
const j = await r.json();
assert.equal(r.status, 200); assert.equal(new URL(j.url).origin + new URL(j.url).pathname, CHECKOUT); assert.equal(new URL(j.url).searchParams.get('utm_campaign'), 'Shiva-Dec'); assert.ok(!new URL(j.url).searchParams.has('evil'));
pass('with consent: it answers the Kit checkout with the campaign tags on it (and nothing else)');
const kept = await q`SELECT * FROM checkout_intents`;
assert.equal(kept.length, 1); assert.equal(kept[0].email_hash, store.hashEmail('buyer@example.com')); assert.equal(kept[0].utm_campaign, 'shiva-dec'); assert.equal(kept[0].product, 'shiva-sutras'); assert.equal(kept[0].ip, '203.0.113.9');
assert.ok(!JSON.stringify(kept).includes('example.com'), 'an email address was stored'); pass('the intent keeps the email’s hash only (lower-cased, trimmed), the product, the tag and Meta’s ids');

// ---- the purchase arrives
const buy = (id, email, at, total = 10) => ({ id, transaction_id: `T${id}`, status: 'paid', source: 'Commerce', email_address: email, currency: 'USD', transaction_time: at, total, products: [{ unit_price: total, name: 'Śiva Sūtras: Opening to Absolute Consciousness (On Demand)' }] });
const soon = new Date(Date.now() + 2 * 60e3).toISOString();
log.length = 0;
let res = await pipe.handlePurchase(buy(101, 'buyer@example.com', soon));
assert.deepEqual(res.failed, []); assert.ok(res.done.includes('attributed'), JSON.stringify(res));
const metaCall = log.find(l => l.startsWith('POST /meta/')), payload = JSON.parse(metaCall.slice(metaCall.indexOf('{')));
const ud = payload.data[0].user_data;
assert.equal(ud.fbc, 'fb.1.1700000000000.CLICKID'); assert.equal(ud.fbp, 'fb.1.1700000000000.123'); assert.equal(ud.client_user_agent, 'TestBrowser/1'); assert.equal(ud.client_ip_address, '203.0.113.9');
pass('Meta’s Purchase event now carries the click id, browser id, browser and address from the email step');
const tagged = await q`SELECT * FROM purchase_tags`;
assert.equal(tagged.length, 1); assert.equal(tagged[0].utm_campaign, 'shiva-dec'); assert.equal(tagged[0].cents, 1000); assert.ok(!JSON.stringify(tagged).includes('@'));
pass('the purchase is kept with its campaign tag and amount, and no email');
res = await pipe.handlePurchase(buy(102, 'someone.else@example.com', soon, 5));
assert.ok(!res.done.includes('attributed')); const meta2 = log.filter(l => l.startsWith('POST /meta/')).pop(); assert.ok(!/fbc|client_ip_address/.test(meta2));
pass('a buyer who never came through the email step: no tag, and Meta gets the email only, as before');
res = await pipe.handlePurchase(buy(103, 'buyer@example.com', new Date(Date.now() + 9 * 864e5).toISOString()));
assert.ok(!res.done.includes('attributed')); pass('an intent more than a week before the purchase doesn’t count');

// ---- what Ops reads
const day = new Date(soon).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
let g = await tagsRoute.GET(new Request(`https://x/api/ads/purchase-tags?from=${day}&to=${day}`));
assert.equal(g.status, 404); pass('without the key the address answers “not found”');
g = await tagsRoute.GET(new Request(`https://x/api/ads/purchase-tags?from=${day}&to=${day}`, { headers: { 'x-ep-key': 'tags-test-key' } }));
const gj = await g.json();
assert.deepEqual(gj.rows, [{ day, product: 'Śiva Sūtras: Opening to Absolute Consciousness (On Demand)', utm_campaign: 'shiva-dec', count: 1, cents: 1000 }]);
assert.ok(!JSON.stringify(gj).includes('@')); pass('with the key: totals per day, product and tag, nothing about the buyer');

server.close();
console.log(`${ok} passed`);
