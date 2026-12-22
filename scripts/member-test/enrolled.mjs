// One-off sign-ups (Meditation Resolution) show as the member's own on the Calendar, Today and the calendar feed (lib/member/joined.js).
// The 22 Dec 2026 fault: enrolled in Circle, but the Calendar said "Not in your plan". A local stand-in for Circle; nothing real is called.
// Run: node --import ./scripts/ce-test/register.mjs scripts/member-test/enrolled.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
const J = await import('../../lib/member/joined.js');
const P = await import('../../lib/member/programmes.js');
const { buildSchedule, toIcs } = await import('../../lib/member/schedule.js');
const TIERS = ['none', 'course', 'meditation', 'wisdom', 'wisdom_plus', 'ss_season', 'ss_year', 'mentee'];

const S = 'meditation-resolution-2027', T = 'Meditation Resolution 2027', URL_ = 'https://ss.embodiedphilosophy.com/c/meditation-resolution-2027';
const umbrella = { id: '2027-01-01-event', title: T, date: '2027-01-01', end_date: '2027-01-05', time: '', program: 'seasonal', series: S, registration_url: 'https://www.embodiedphilosophy.com/lp/meditation-resolution' };
const monday = { id: 'mm', title: 'Meditation Mondays', date: '2027-01-11', time: '12pm ET', program: 'wisdom', series: 'meditation-mondays' };
const other = { id: 'nav', title: 'Navarātri', date: '2027-03-22', end_date: '2027-03-30', time: '', program: 'seasonal', series: '' };
const events = [umbrella, monday, other];
const sess = (id, date, time, name, teachers = '') => ({ id, title: `${T}: ${name}`, date, end_date: '', time, program: 'seasonal', series: S, teachers });
const all = [...events, sess('s6', '2027-01-01', '9am ET', 'Lecture: Patañjali’s map of the mind', 'Edwin Bryant'), sess('s1', '2027-01-01', '2pm ET', 'Meditation: Binding attention to a place'), sess('s2', '2027-01-02', '9am ET', 'Meditation: The unbroken stream')];
const rows = [{ offering_id: S, title: T, circle_space_id: '2991743', library_url: URL_ }, { offering_id: 'sadhana-winter-2027', title: 'Kālī', circle_space_id: '2911552', library_url: 'https://x.test/c/k' }, { offering_id: 'no-space', title: 'x', circle_space_id: '', library_url: URL_ }];

// which programmes can be looked up: only upcoming one-off ones with a Circle space
const list = J.programmesWithSpace(events, rows);
assert.deepEqual(list, [{ series: S, title: T, space: '2991743', url: URL_ }]);
assert.deepEqual(J.programmesWithSpace([monday], rows), []);

// not enrolled: exactly as before, at every level
for (const tier of TIERS) {
  const it = P.fullSchedule(J.markEnrolled(events, [], all), tier, '2026-12-22').find(i => i.title === T);
  assert.equal(it.locked, true, tier); assert.equal(it.url, umbrella.registration_url);
}
// enrolled: never "not in your plan" at any level; each session with its time, its short name and a way in
const mine = J.markEnrolled(events, list, all);
for (const tier of TIERS) {
  const sched = P.fullSchedule(mine, tier, '2026-12-22').filter(i => i.series === S);
  assert.equal(sched.length, 3, tier); assert.ok(sched.every(i => !i.locked && i.live === '/c/meditation-resolution-2027' && i.url === URL_ && i.programme === T), tier);
  assert.equal(sched[0].title, 'Lecture: Patañjali’s map of the mind'); assert.equal(sched[0].start, '2027-01-01T14:00:00.000Z'); assert.equal(sched[0].sub, 'with Edwin Bryant');
  // Today: the card, the "next" session, and this week's list
  const cards = P.openCards({ events: mine, tier, today: '2026-12-22' });
  assert.equal(cards[0].title, T, tier); assert.equal(cards[0].next.start, '2027-01-01T14:00:00.000Z'); assert.equal(cards.filter(c => c.title === T).length, 1);
  const wk = P.weekAhead(mine, tier, '2026-12-30').filter(i => i.programme === T);
  assert.equal(wk.length, 3); assert.ok(wk.every(i => !i.locked && i.href === URL_));
  assert.equal(P.comingUp(mine, tier, '2026-12-22').find(i => i.kind !== 'one' && i.start).start, '2027-01-01T14:00:00.000Z', tier); // (a mentee's one-to-one window comes first)
  // the private calendar feed
  assert.match(toIcs(buildSchedule(mine, tier, '2026-12-22')).replace(/\r\n /g, ''), /SUMMARY:Lecture: Patañjali’s map of the mind/);
}
// someone else's programme stays locked
assert.equal(P.fullSchedule(mine, 'wisdom', '2026-12-22').find(i => i.id === 'nav').locked, true);
// no separate sessions in the calendar yet: the one multi-day row is theirs
const one = P.fullSchedule(J.markEnrolled(events, list, events), 'none', '2026-12-22').find(i => i.series === S);
assert.equal(one.locked, false); assert.equal(one.end_date, '2027-01-05');

// the Library: a space Circle lists without its "joined" flag isn't counted as joined when others carry it
const { ownedFrom } = await import('../../lib/library/load.js');
assert.deepEqual([...ownedFrom([{ id: 1, name: 'In', is_member: true }, { id: 2, name: 'Not said' }, { id: 3, name: 'Out', is_member: false }]).ids], ['1']);
assert.deepEqual([...ownedFrom([{ id: 1, name: 'A' }, { id: 2, name: 'B' }]).ids], ['1', '2'], 'no flags at all: as before');

// "what does this member see" (lib/member/view.js, for the Tech Issues agent): the 22 Dec fault is named; the fixed pages give no difference
const { compare } = await import('../../lib/member/view.js');
const look = ev => compare({ spaces: new Set(['2991743']), rows, items: P.fullSchedule(ev, 'wisdom', '2026-12-22'), cards: P.openCards({ events: ev, tier: 'wisdom', today: '2026-12-22' }), library: [] });
assert.match(look(events).differences[0], /Not in your plan/); assert.deepEqual(look(mine).differences, []); assert.equal(look(mine).joined[0].title, T);
assert.equal(compare({ spaces: null, rows, items: [], cards: [], library: [] }).joined, null, 'Circle not read: "could not look", not "none"');

// the lookup itself, against a stand-in for Circle: in the space, not in it, not a member, Circle down
let down = false; const hits = [];
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'); hits.push(q.method + ' ' + u.pathname); if (down) { r.writeHead(500); return r.end('{}'); }
  const send = b => { r.writeHead(200, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(b)); };
  if (u.pathname.endsWith('/community_members/search')) return send({ 'in@test': { id: 1 }, 'out@test': { id: 2 } }[u.searchParams.get('email')] || {});
  if (u.pathname.endsWith('/community_member_spaces')) return send({ records: u.searchParams.get('community_member_id') === '1' ? [{ id: 2991743 }] : [{ id: 5 }], has_next_page: false });
  r.writeHead(404); r.end('{}');
}).listen(0); await new Promise(r => srv.on('listening', r));
for (const k of ['DATABASE_URL', 'POSTGRES_URL', 'GOOGLE_SERVICE_ACCOUNT_EMAIL', 'GOOGLE_PRIVATE_KEY']) delete process.env[k];
assert.deepEqual(await J.joinedProgrammes('in@test', events), [], 'no Circle key: nothing marked, nothing thrown');
Object.assign(process.env, { CIRCLE_API_TOKEN: 't', CIRCLE_API_BASE: `http://127.0.0.1:${srv.address().port}/api/admin/v2` });
const http2 = http.createServer((q, r) => { r.end([Object.keys(rows[0]).join(','), ...rows.map(o => Object.values(o).join(','))].join('\n')); }).listen(0); await new Promise(r => http2.on('listening', r));
process.env.CATALOG_CSV_URL = `http://127.0.0.1:${http2.address().port}/`;
assert.equal((await J.joinedProgrammes('in@test', events)).length, 1);
assert.equal((await J.joinedProgrammes('out@test', events)).length, 0);
assert.equal((await J.joinedProgrammes('nobody@test', events)).length, 0);
const before = hits.length; await J.joinedProgrammes('in@test', events); assert.equal(hits.length, before, 'asked again: the kept answer, no Circle request');
assert.equal((await J.joinedProgrammes('in@test', [monday])).length, 0); assert.equal(hits.length, before, 'no one-off programme coming up: Circle is never asked');
down = true; assert.deepEqual(await J.joinedProgrammes('new@test', events), []);
assert.ok(hits.every(h => h.startsWith('GET ')), 'only ever reads');
srv.close(); http2.close();
console.log('one-off sign-ups: ok');
process.exit(0);
