// The free-lesson signup (/api/free-lesson): tag + sequence in Kit, campaign tags kept, bad input refused, a Kit failure answered kindly.
// Against a stand-in Kit on :4568; nothing real is touched.
// node --import ./scripts/ce-test/register.mjs scripts/ops-test/free-lesson.mjs
import assert from 'node:assert/strict';
import http from 'node:http';

const log = []; let fail = false;
const server = http.createServer(async (req, res) => {
  let body = ''; for await (const c of req) body += c;
  log.push(`${req.method} ${new URL(req.url, 'http://x').pathname} ${body}`);
  if (fail) { res.writeHead(500); return res.end('{}'); }
  res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ subscriber: { id: 7 } }));
});
await new Promise(r => server.listen(4568, r));
Object.assign(process.env, { KIT_API_KEY: 'test', KIT_BASE: 'http://localhost:4568' });
const { POST } = await import('../../app/api/free-lesson/route.js');
const call = async b => { const r = await POST(new Request('http://x/api/free-lesson', { method: 'POST', body: JSON.stringify(b) })); return [r.status, await r.json()]; };

let [s, j] = await call({ lesson: 'shiva-sutras', email: 'nope' });
assert.equal(s, 400); assert.match(j.error, /email/);
[s] = await call({ lesson: 'other', email: 'a@b.co' });
assert.equal(s, 400);
assert.equal(log.length, 0, 'nothing sent to Kit for bad input');

[s, j] = await call({ lesson: 'shiva-sutras', email: 'Reader@Example.com ', utm: { utm_source: 'meta', utm_campaign: 'shiva-sutras-oct2026', evil: 'x' } });
assert.equal(s, 200); assert.equal(j.ok, true);
assert.ok(log.some(l => l.startsWith('POST /tags/27328289/subscribers') && l.includes('reader@example.com')), 'tagged');
assert.ok(log.some(l => l.startsWith('POST /sequences/3012598/subscribers')), 'in the sequence');
const fields = log.find(l => l.includes('"fields"'));
assert.ok(fields && fields.includes('shiva-sutras-oct2026') && !fields.includes('evil'), 'campaign tags kept, nothing else');

fail = true; log.length = 0;
[s, j] = await call({ lesson: 'shiva-sutras', email: 'a@b.co' });
assert.equal(s, 502); assert.match(j.error, /try again/);
server.close();
console.log('free-lesson: all ok');
