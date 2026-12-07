// Kit purchases through the v3 API (lib/kit.js), against a local stand-in for Kit v3. Nothing real is touched.
// node --import ./scripts/ce-test/register.mjs scripts/ops-test/kit-purchases-v3.mjs
import assert from 'node:assert/strict';
import http from 'node:http';

// 120 purchases, one an hour; the stand-in can serve them oldest-first or newest-first, 50 a page
const all = Array.from({ length: 120 }, (_, i) => ({
  id: i + 1, transaction_id: `t${i + 1}`, status: 'paid', email_address: `b${i + 1}@example.com`, currency: 'USD',
  transaction_time: new Date(Date.UTC(2026, 11, 1) + i * 36e5).toISOString(), total: 5, products: [{ name: 'X (On Demand)', unit_price: 5 }],
}));
let order = 'asc';
const seen = [];
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  seen.push(u.pathname + '?' + [...u.searchParams.keys()].join(','));
  if (u.searchParams.get('api_secret') !== 'test-secret') { res.writeHead(401); return res.end('{"error":"bad"}'); }
  const one = u.pathname.match(/^\/purchases\/(\d+)$/);
  res.writeHead(200, { 'Content-Type': 'application/json' });
  if (one) return res.end(JSON.stringify(all.find(p => p.id === Number(one[1]))));
  const rows = order === 'asc' ? all : [...all].reverse();
  const page = Number(u.searchParams.get('page') || 1);
  res.end(JSON.stringify({ total_purchases: rows.length, page, total_pages: Math.ceil(rows.length / 50), purchases: rows.slice((page - 1) * 50, page * 50) }));
});
await new Promise(r => server.listen(0, r));
process.env.KIT_V3_BASE = `http://127.0.0.1:${server.address().port}`;
process.env.KIT_API_SECRET = 'test-secret';
process.env.KIT_API_KEY = 'unused';

const { listPurchasesPage, getPurchase } = await import('../../lib/kit.js');

async function walk() {
  const ids = []; let after = '';
  for (let i = 0; i < 10; i++) {
    const r = await listPurchasesPage(after);
    ids.push(...r.purchases.map(p => p.id));
    if (!r.pagination.has_next_page) break;
    after = r.pagination.end_cursor;
  }
  return ids;
}

for (order of ['asc', 'desc']) {
  const ids = await walk();
  assert.equal(ids.length, 120, `${order}: every purchase once`);
  assert.equal(new Set(ids).size, 120, `${order}: no duplicates`);
  assert.equal(ids[0], 120, `${order}: newest first`);
  assert.equal(ids[49] > ids[50], true, `${order}: pages run newest to oldest`);
}

const p = await getPurchase(7);
assert.equal(p.id, 7);
assert.equal(p.products[0].name, 'X (On Demand)');
assert.ok(seen.every(s => s.includes('api_secret')), 'secret sent on every call');

server.close();
console.log('kit purchases v3: all checks passed');
