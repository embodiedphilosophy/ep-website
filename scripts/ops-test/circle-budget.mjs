// Circle's Admin API budget (Dec 2026): lib/circlecache.js + the one-member lookups in lib/circle.js, used by the member level
// (lib/member/tier.js) and the season second opinion (lib/school/access.js). Against a local stand-in for Circle and an in-memory
// Postgres (PGlite) as the shared Neon table. No real network.
// Run: npm i --no-save @electric-sql/pglite && node --import ./scripts/ce-test/register.mjs scripts/ops-test/circle-budget.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import { PGlite } from '@electric-sql/pglite';

const WISDOM_GROUP = Object.keys((await import('../../lib/membership.js')).circleTierGroups())[0];
const FALL = 2911545, WINTER = 2911552;
const hits = [];
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  hits.push(`${req.method} ${u.pathname}`);
  const send = b => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(b)); };
  if (req.method !== 'GET') { res.writeHead(201); return res.end('{}'); }
  if (u.pathname.endsWith('/community_members/search')) return send(u.searchParams.get('email') === 'student@test' ? { id: 6236549 } : {});
  if (u.pathname.endsWith('/community_members/6236549/access_groups')) return send({ records: WISDOM_GROUP ? [{ id: Number(WISDOM_GROUP), name: 'Wisdom' }] : [], has_next_page: false });
  if (u.pathname.endsWith('/community_member_spaces')) return send({ records: u.searchParams.get('community_member_id') === '6236549' ? [{ id: FALL }] : [], has_next_page: false });
  if (u.pathname.includes('/access_groups/') && u.pathname.endsWith('/community_members')) { res.writeHead(500); return res.end('{"message":"the old whole-list read must not happen"}'); }
  if (u.pathname.endsWith('/space_members')) { res.writeHead(500); return res.end('{"message":"the old whole-list read must not happen"}'); }
  res.writeHead(404); res.end('{}');
});
await new Promise(r => srv.listen(4578, r));
process.env.CIRCLE_API_TOKEN = 'test';
process.env.CIRCLE_API_BASE = 'http://127.0.0.1:4578/api/admin/v2';
delete process.env.DATABASE_URL; delete process.env.POSTGRES_URL; delete process.env.KIT_API_KEY;

const cache = await import('../../lib/circlecache.js');
const db = new PGlite();
cache._setSql((strings, ...vals) => db.sql(strings, ...vals).then(r => r.rows));
const { circleTagIds } = await import('../../lib/member/tier.js');
const { adminConfirmsMember } = await import('../../lib/school/access.js');
const circle = await import('../../lib/circle.js');
const reads = () => hits.filter(h => h.startsWith('GET')).length;

// The level: one member's own groups, not every group's whole member list
const tags = await circleTagIds('student@test');
assert.equal(tags.length, WISDOM_GROUP ? 1 : 0, 'the member’s Circle group gives its tag');
assert.deepEqual(hits.filter(h => h.startsWith('GET')).map(h => h.split(' ')[1].replace('/api/admin/v2', '')), ['/community_members/search', '/community_members/6236549/access_groups']);

// Asked again: no Circle call (this server's memory)
let n = reads(); await circleTagIds('student@test'); assert.equal(reads(), n, 'second ask answered from memory');

// Another server (fresh memory, same Neon table): still no Circle call
cache._setSql((strings, ...vals) => db.sql(strings, ...vals).then(r => r.rows));
n = reads(); assert.equal((await circleTagIds('student@test')).length, tags.length); assert.equal(reads(), n, 'another server reuses the shared answer');

// No email address is stored, only hashes and Circle ids
const rows = (await db.sql`SELECT key, value FROM circle_cache`).rows;
assert.ok(rows.length >= 2 && rows.every(r => !JSON.stringify(r).includes('student@test')), 'no email in the shared table');

// Expired: asks Circle again
await db.sql`UPDATE circle_cache SET at = now() - interval '1 hour' WHERE key LIKE 'cmag:%'`;
cache._setSql((strings, ...vals) => db.sql(strings, ...vals).then(r => r.rows));
n = reads(); await circleTagIds('student@test'); assert.equal(reads(), n + 1, 'an old group answer is fetched again (the id is still kept)');

// Someone Circle doesn't know: no groups, and "not found" is kept too (briefly)
assert.deepEqual(await circleTagIds('nobody@test'), []);
n = reads(); await circleTagIds('nobody@test'); assert.equal(reads(), n, '"not in Circle" is kept for a while');

// The season second opinion: the member's own spaces
assert.equal(await adminConfirmsMember('student@test', FALL), true);
assert.equal(await adminConfirmsMember('student@test', WINTER), false);
n = reads(); await adminConfirmsMember('student@test', FALL); await adminConfirmsMember('student@test', WINTER); assert.equal(reads(), n, 'spaces asked once');

// When the site itself adds them to a space, what was kept is forgotten, so the next check sees it
await circle.addToSpace('student@test', WINTER);
assert.equal((await db.sql`SELECT count(*)::int AS c FROM circle_cache WHERE key LIKE 'cmsp:%'`).rows[0].c, 0, 'kept spaces forgotten after adding');
n = reads(); await adminConfirmsMember('student@test', WINTER); assert.equal(reads(), n + 1, 'asks Circle afresh after a change');

// Neon down: still answers, straight from Circle
cache._setSql(() => Promise.reject(new Error('neon down')));
assert.equal((await circleTagIds('student@test')).length, tags.length, 'works without the database');

// No database at all (local): this server's memory alone, as before
cache._setSql(null);
assert.equal((await circleTagIds('student@test')).length, tags.length);

// Circle down: never throws, answers "nothing"
cache._setSql(null);
process.env.CIRCLE_API_BASE = 'http://127.0.0.1:1/x';
assert.deepEqual(await circleTagIds('other@test'), []);
assert.equal(await adminConfirmsMember('other@test', FALL), false);

assert.ok(!hits.some(h => /\/access_groups\/\d+\/community_members|\/space_members/.test(h) && h.startsWith('GET')), 'never downloads a whole member list');
srv.close();
console.log('circle-budget: all checks passed');
