// Audit step 5: seed → Products tab → shadow reader, against a synthetic sheet server on this machine (nothing real is asked or written).
//   node --import ./scripts/ce-test/register.mjs scripts/lp-test/products-shadow.mjs
// Proves: PRODUCTS_SHADOW off does nothing (no request at all); no tab does nothing; an exact copy of the code reports nothing; and injected
// differences are reported exactly (and a free-to-change column is not). The reader only ever sends GET reads.
import http from 'node:http';
import crypto from 'node:crypto';
let bad = 0;
const ck = (n, c, x = '') => { if (c) console.log('ok  ', n); else { bad++; console.log('FAIL', n, x); } };

const tabs = {}, seen = [];
const server = http.createServer((req, res) => {
  seen.push(`${req.method} ${req.url.split('?')[0].replace(/\/v4\/spreadsheets\/[^/]+/, '')}`);
  const send = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (req.url.startsWith('/token')) return send(200, { access_token: 'synthetic', expires_in: 3600 });
  const m = /\/values\/([^?]+)/.exec(req.url);
  if (req.method === 'GET' && m) {
    const tab = /^'?([^'!]+)'?!/.exec(decodeURIComponent(m[1]))?.[1];
    return tabs[tab] ? send(200, { values: tabs[tab] }) : send(400, { error: { message: 'Unable to parse range' } });
  }
  send(404, {});
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
Object.assign(process.env, {
  SHEETS_BASE: `http://127.0.0.1:${server.address().port}`, GOOGLE_TOKEN_URL: `http://127.0.0.1:${server.address().port}/token`,
  GOOGLE_SERVICE_ACCOUNT_EMAIL: 'synthetic@example.invalid', GOOGLE_PRIVATE_KEY: privateKey.export({ type: 'pkcs8', format: 'pem' }), CALENDAR_SHEET_ID: 'synthetic-sheet',
});
delete process.env.PRODUCTS_SHADOW;

const { runShadow, compareProducts } = await import('../../lib/products/shadow.js');
const { codeRows, PRODUCT_COLUMNS, buildProducts } = await import('../../lib/products/code.js');
const { forgetSheetReads } = await import('../../lib/google.js');
const logs = []; const log = m => logs.push(m);
const before = JSON.stringify(codeRows());

console.log('-- the code list');
const rows = codeRows();
ck('every product has a unique key', new Set(rows.map(r => r.product_key)).size === rows.length, rows.length);
ck('eight seats, the series, and the new-student offer', rows.filter(r => r.kind === 'seat').length === 8 && rows.some(r => r.product_key === 'os-series') && rows.some(r => r.product_key === 'os-series-ns'));
ck('only names and numbers: no key, id or address in any cell', rows.every(r => PRODUCT_COLUMNS.every(c => !/sk_(live|test)|pk_(live|test)|whsec_|price_[A-Za-z0-9]{8,}|@/.test(r[c]))));
ck('the frozen seat names are today\'s Circle paywall names', rows.find(r => r.product_key === 'os-seat-3').frozen_name === 'Two Tongues · Open Session (Sat Feb 6)', rows.find(r => r.product_key === 'os-seat-3').frozen_name);
ck('the Śiva Sūtras copies are flagged as differing', buildProducts().find(e => e.row.product_key === 'course-shiva-sutras').differs);

console.log('-- switched off: nothing happens');
let r = await runShadow({ log });
ck('off by default and no request made', r.off === true && seen.length === 0, JSON.stringify(seen));

console.log('-- switched on, no Products tab');
process.env.PRODUCTS_SHADOW = 'on';
r = await runShadow({ log });
ck('no tab: nothing to compare, nothing logged', r.tab === false && logs.length === 0);

console.log('-- the tab is an exact copy of the code');
tabs.Products = [PRODUCT_COLUMNS, ...rows.map(x => PRODUCT_COLUMNS.map(c => x[c]))];
forgetSheetReads();
r = await runShadow({ log });
ck('no differences, nothing logged', r.tab && r.differences === 0 && logs.length === 0, JSON.stringify(r).slice(0, 200));

console.log('-- injected differences');
const t = tabs.Products.map(x => [...x]), col = c => PRODUCT_COLUMNS.indexOf(c), row = k => t.find(x => x[0] === k);
row('os-seat-4')[col('price_cents')] = '8900';                       // a changed price
row('course-shiva-sutras')[col('frozen_name')] = 'Renamed by hand';   // a changed frozen name
row('os-seat-5')[col('display_name')] = 'A new display name';         // free to change: must NOT count
t.splice(t.findIndex(x => x[0] === 'offer-bp'), 1);                    // a product missing from the tab
t.push(['made-up-product', 'x', '', 'seat', 'Not in code', '', '100', '', '', 'usd', 'Kit', '', '', '', '', '']);   // a product only in the tab
tabs.Products = t; forgetSheetReads();
r = await runShadow({ log });
ck('exactly four differences', r.differences === 4, JSON.stringify(r).slice(0, 300));
ck('the missing and the extra one', r.missing.join() === 'offer-bp' && r.extra.join() === 'made-up-product');
ck('the two changes, with both values', r.changed.length === 2 && r.changed.some(c => c.product_key === 'os-seat-4' && c.column === 'price_cents' && c.sheet === '8900' && c.code === '7900') && r.changed.some(c => c.product_key === 'course-shiva-sutras' && c.column === 'frozen_name'));
ck('the display name is free to change: not reported', !r.changed.some(c => c.column === 'display_name'));
ck('one log line, saying the code is still used', logs.length === 1 && /\[products-shadow\] 4 differences/.test(logs[0]) && /still the ones used/.test(logs[0]));
ck('compareProducts is pure: the same answer again', compareProducts(t.slice(1).map(x => Object.fromEntries(PRODUCT_COLUMNS.map((c, i) => [c, x[i]]))), rows).missing.join() === 'offer-bp');

console.log('-- nothing changed');
ck('the code values are exactly what they were', JSON.stringify(codeRows()) === before);
ck('only reads were sent (token and GET)', seen.every(s => s.startsWith('GET ') || s.startsWith('POST /token')), seen.join(' | '));

server.close();
console.log(bad ? `\n${bad} FAILED` : '\nall passed');
process.exit(bad ? 1 : 0);
