// Our own Stripe course checkout after payment (lib/purchases/stripecourse.js fulfil, through the Stripe webhook route) against stand-ins:
// a local server playing Kit (v4), Circle (Admin v2) and Meta, and an in-memory Postgres (PGlite). Nothing real is touched.
// npm i --no-save @electric-sql/pglite && node --import ./scripts/ce-test/register.mjs scripts/ops-test/stripe-course.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';

const log = [];
const stripeSessions = {};
const server = http.createServer(async (req, res) => {
  let body = ''; for await (const c of req) body += c;
  const u = new URL(req.url, 'http://x');
  log.push(`${req.method} ${u.pathname}${req.method === 'GET' ? '' : ' ' + body}`);
  const json = (o, s = 200) => { res.writeHead(s, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (u.pathname === '/kit/tags') return json({ tags: [{ id: 9, name: 'Member: Wisdom School' }], pagination: {} });
  if (u.pathname === '/kit/subscribers' && req.method === 'GET') return json({ subscribers: [] });
  if (u.pathname.startsWith('/kit/')) return json({ subscriber: { id: 1 } });
  if (u.pathname === '/circle/spaces' && req.method === 'GET') return json({ records: [{ id: 2956179, name: 'Embodied Anatomy', slug: 'embodied-anatomy' }], has_next_page: false });
  if (u.pathname === '/circle/community_members/search') return json({}, 404);
  if (u.pathname.startsWith('/circle/')) return json({ ok: true });
  if (u.pathname.startsWith('/meta/')) return json({ events_received: 1 });
  // Stripe: the paid MedRes session read back with its line items (what was added on Stripe's page)
  if (u.pathname === '/stripe/v1/checkout/sessions/cs_test_mr') return json({ ...stripeSessions.cs_test_mr, line_items: { data: [{ price: { lookup_key: null } }, { price: { lookup_key: 'ep_meditation_resolution_hamsa_4700' } }, { price: { lookup_key: 'ep_meditation_resolution_chakra_4700' } }] } });
  json({ error: 'unexpected' }, 500);
});
await new Promise(r => server.listen(4567, r));
const WH = 'whsec_test';
Object.assign(process.env, { KIT_API_KEY: 'test', KIT_BASE: 'http://localhost:4567/kit', CIRCLE_API_TOKEN: 'test', CIRCLE_API_BASE: 'http://localhost:4567/circle', META_GRAPH_BASE: 'http://localhost:4567/meta', META_CAPI_TOKEN: 'test', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_API_BASE: 'http://localhost:4567/stripe', STRIPE_WEBHOOK_SECRET: WH, STRIPE_COURSE_CHECKOUT: 'embodied-anatomy,meditation-resolution' });
delete process.env.DATABASE_URL; delete process.env.PURCHASE_PIPELINE;

const db = new PGlite();
const q = (strings, ...vals) => db.sql(strings, ...vals).then(r => r.rows);
(await import('../../lib/purchases/stripecourse.js'))._setSql(q);
(await import('../../lib/attribution/store.js'))._setSql(q);
const S = await import('../../lib/purchases/stripecourse.js');
const { POST } = await import('../../app/api/retreat/stripe/route.js');

const F = await import('../../lib/learn/funnels.js');
const f = F.funnel('embodied-anatomy');
const body = S.sessionBody({ f, cents: 7900, bump: true, email: 'buyer@example.com', utm: { utm_campaign: 'ea-ads' } });
const session = { id: 'cs_test_abc', object: 'checkout.session', status: 'complete', payment_status: 'paid', amount_total: 22600, created: Math.floor(Date.now() / 1000), customer_details: { email: 'Buyer@Example.com', name: 'A Buyer' }, metadata: body.metadata };
const send = async (ev, secret = WH) => {
  const raw = JSON.stringify(ev), t = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex');
  const r = await POST(new Request('http://x/api/retreat/stripe', { method: 'POST', body: raw, headers: { 'stripe-signature': `t=${t},v1=${sig}` } }));
  return { status: r.status, json: await r.json() };
};

// A forged event is refused before anything happens
let r = await send({ type: 'checkout.session.completed', data: { object: session } }, 'wrong');
assert.equal(r.status, 400); assert.ok(!log.length);

// The real one: Circle course + Toolkit, the PWYC follow-up ($79 = Study track), one Meta Purchase for $226, the funnel row
r = await send({ type: 'checkout.session.completed', data: { object: session } });
assert.equal(r.status, 200, JSON.stringify(r.json));
assert.deepEqual(r.json.failed, []);
const writes = log.filter(l => /^(POST|PUT)/.test(l));
assert.ok(writes.some(l => l.startsWith('POST /circle/community_members ') && l.includes('buyer@example.com')), 'joined Circle');
assert.ok(writes.some(l => l.startsWith('POST /circle/space_members') && l.includes('"space_id":2956179')), 'course space');
assert.ok(writes.some(l => l.startsWith('POST /circle/space_members') && l.includes('"space_id":2988101')), 'Toolkit space');
assert.ok(writes.some(l => l.startsWith('POST /kit/tags/24873172/subscribers')), 'PWYC supporter tag ($79+)');
assert.ok(writes.some(l => l.startsWith('POST /kit/sequences/2938980/subscribers')), 'Study sequence');
const meta = writes.find(l => l.startsWith('POST /meta/'));
assert.ok(meta && meta.includes('"value":226') && meta.includes('"event_id":"stripe-cs_test_abc"'), 'one Meta Purchase for the whole payment');
const rows = await S.courseCheckoutRows({ from: '2020-01-01', to: '2099-01-01' });
assert.equal(rows.length, 1);
assert.deepEqual({ ...rows[0], day: 'x' }, { day: 'x', course: 'embodied-anatomy', course_cents: 7900, bump: true, bump_cents: 14700, utm_campaign: 'ea-ads' });
assert.ok(!JSON.stringify(rows).includes('@'), 'no email in the Ops rows');

// Stripe sends it again (or the thank-you page asks): nothing is done twice
log.length = 0;
r = await send({ type: 'checkout.session.completed', data: { object: session } });
assert.equal(r.json.skipped, 'already handled'); assert.ok(!log.some(l => /^(POST|PUT)/.test(l)));

// No tick: course only; and a retreat checkout still goes to the retreat code (here: unpaid → skipped)
log.length = 0;
const s2 = { ...session, id: 'cs_test_def', amount_total: 2700, metadata: S.sessionBody({ f, cents: 2700, bump: false, email: 'x@example.com' }).metadata, customer_details: { email: 'x@example.com' } };
r = await send({ type: 'checkout.session.completed', data: { object: s2 } });
assert.deepEqual(r.json.failed, []);
assert.ok(log.some(l => l.includes('"space_id":2956179')) && !log.some(l => l.includes('"space_id":2988101')), 'no Toolkit without the tick');
assert.ok(log.some(l => l.startsWith('POST /kit/sequences/2938981/subscribers')), 'Practice sequence under $79');
r = await send({ type: 'checkout.session.completed', data: { object: { ...session, id: 'cs_r', metadata: { booking: 'B9' }, payment_status: 'unpaid' } } });
assert.equal(r.json.skipped, 'not paid');

// Meditation Resolution: the registered tag (the Zoom emails), what they gave as the Meditation Pass / Wisdom School credit, Haṃsa and the
// chakra sādhanā in Circle (+ the Haṃsa tag), no course follow-up emails
log.length = 0;
const mr = S.itemFor('meditation-resolution');
const s3 = { ...session, id: 'cs_test_mr', amount_total: 2700 + 4700 + 4700, metadata: S.sessionBody({ item: mr, cents: 2700, email: 'm@example.com' }).metadata, customer_details: { email: 'm@example.com' } };
stripeSessions.cs_test_mr = s3;   // the webhook's copy has no line items: fulfil reads them from Stripe
r = await send({ type: 'checkout.session.completed', data: { object: s3 } });
assert.deepEqual(r.json.failed, [], JSON.stringify(r.json));
assert.ok(log.some(l => l.startsWith('GET /stripe/v1/checkout/sessions/cs_test_mr')), 'read the line items from Stripe');
const w3 = log.filter(l => /^(POST|PUT)/.test(l));
assert.ok(w3.some(l => l.startsWith('POST /kit/tags/26240079/subscribers') && l.includes('m@example.com')), 'MedRes registered tag');
assert.ok(w3.some(l => /\/kit\/(subscribers|custom_fields)/.test(l) && l.includes('medres_credit') && l.includes('27')), 'medres_credit = 27');
assert.ok(w3.some(l => l.includes('"space_id":2896984')) && w3.some(l => l.includes('"space_id":2956161')) && !w3.some(l => l.includes('"space_id":2900101')), 'Haṃsa + Chakra spaces only');
assert.ok(w3.some(l => l.startsWith('POST /kit/tags/24372059/subscribers')), 'Haṃsa tag');
assert.ok(!w3.some(l => l.includes('/sequences/')), 'no course follow-up for MedRes');
assert.ok(w3.find(l => l.startsWith('POST /meta/')).includes('"value":121'), 'Meta: the whole payment');

// A free place: no Stripe, just the registered tag
log.length = 0;
const fr = await S.registerFree(mr, 'guest@example.com');
assert.ok(fr.url.endsWith('/lp/meditation-resolution/thanks'));
assert.ok(log.some(l => l.startsWith('POST /kit/tags/26240079/subscribers') && l.includes('guest@example.com')) && !log.some(l => l.startsWith('POST /meta/')));

server.close();
console.log('ok stripe checkout (courses + Meditation Resolution): forged refused; Circle course + Toolkit; PWYC follow-up by amount; one Meta event; anonymous Ops row; no double fulfil; no Toolkit without the tick');
