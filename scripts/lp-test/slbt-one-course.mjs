// SLBT Workshops as one course with eight parts (audit step 6: lib/course.js, lib/opensessions/partsshadow.js, data/slbt-parts.json, components/opensessions/partart.js).
// Nothing real is contacted: pure functions, and one tiny stand-in sheet server on localhost for the "flag off = today" check.
//   - the data copies agree with SESSIONS field by field, and with the same file in ep-ops (pinned by hash in both repos)
//   - every purchase name the money code builds is byte-identical to the frozen copy (literals written here), for all eight
//   - old buyers' tags still match (ownsSession) exactly the sessions they matched before
//   - the loader gives exactly what sessionsFromOps gives today, field by field, when every part is linked
//   - a reorder and a ninth row: no title lands on the wrong page (the case position matching gets wrong)
//   - SLBT_ONE_COURSE unset / "live" / anything else: sessionsFromOps returns the same list and logs nothing; "shadow" only logs
// node --import ./scripts/ce-test/register.mjs scripts/lp-test/slbt-one-course.mjs
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';

process.env.REVALIDATE_SECRET ||= 'test-secret';
let fails = 0;
const ok = async (name, f) => { try { await f(); console.log('ok  ', name); } catch (e) { fails++; console.log('FAIL', name, '\n    ', e.message.split('\n').slice(0, 8).join('\n     ')); } };

const { SESSIONS, withStatus } = await import('../../components/opensessions/data.js');
const { PART_ART } = await import('../../components/opensessions/partart.js');
const { overlayOps } = await import('../../lib/opensessions/fromops.js');
const C = await import('../../lib/course.js');
const SH = await import('../../lib/opensessions/partsshadow.js');
const LIB = await import('../../lib/opensessions/library.js');
const STR = await import('../../lib/purchases/stripecourse.js');
const { default: record } = await import('../../data/slbt-parts.json');

const WANT = [   // written out literally: a later edit to the data can't move both sides
  ['part-1', 'Beneath the Pose · Open Session (Sat Nov 14)', 'Purchased: Open Session · Beneath the Pose'],
  ['part-2', 'Tasting the Real · Open Session (Sat Dec 5)', 'Purchased: Tasting the Real · Open Session (Sat Dec 5)'],
  ['part-3', 'Two Tongues · Open Session (Sat Feb 6)', 'Purchased: Two Tongues · Open Session (Sat Feb 6)'],
  ['part-4', 'Shadow Speech · Open Session (Sat Feb 20)', 'Purchased: Shadow Speech · Open Session (Sat Feb 20)'],
  ['part-5', 'Dying Before Death · Open Session (Sat Mar 13)', 'Purchased: Dying Before Death · Open Session (Sat Mar 13)'],
  ['part-6', 'Grace & Initiation · Open Session (Sat Apr 10)', 'Purchased: Grace & Initiation · Open Session (Sat Apr 10)'],
  ['part-7', 'Cult or Community? · Open Session (Sat May 8)', 'Purchased: Cult or Community? · Open Session (Sat May 8)'],
  ['part-8', 'The Practice (& Spectre) of Authenticity · Open Session (Sat May 29)', 'Purchased: The Practice (& Spectre) of Authenticity · Open Session (Sat May 29)'],
];
const SERIES_TAG = 'Open Sessions · All eight 2026–27';

await ok('data/slbt-parts.json is the file we pin by its hash (ep-ops keeps a twin and pins its own copy: update both when it changes)', () => {
  const sha = crypto.createHash('sha256').update(fs.readFileSync(new URL('../../data/slbt-parts.json', import.meta.url))).digest('hex');
  assert.equal(sha, 'fda2f90cc20c29000498333c02eb3fcc1f11ea673d56e4787dd71580eb87b8c2');
});
await ok('the parts + PART_ART equal today’s SESSIONS field by field, for all eight', () => {
  assert.equal(record.parts.length, 8); assert.equal(Object.keys(PART_ART).length, 8);
  for (const s of SESSIONS) {
    const p = record.parts.find(x => x.part_id === `part-${s.n}`), a = PART_ART[`part-${s.n}`];
    assert.deepEqual({ n: p.n, title: p.title, sub: p.subtitle, sat: p.saturday, sun: p.sunday, teacher: p.teachers.join(' & '), page: p.landing, course: p.course_slug || undefined, ...a },
      { n: s.n, title: s.title, sub: s.sub, sat: s.sat, sun: s.sun, teacher: s.teacher, page: s.page, course: s.course, img: s.img, alt: s.alt, ground: s.ground, deva: s.deva, term: s.term, competency: s.competency, thread: s.thread }, `part ${s.n}`);
  }
});

await ok('byte-identical names: osProduct, osProductName, sessionTag and every Kit tag the series checkout gives, for all eight', () => {
  for (const s of SESSIONS) {
    const w = WANT[s.n - 1], p = record.parts[s.n - 1];
    assert.equal(STR.osProduct(s), w[1]); assert.equal(LIB.osProductName(s), w[1]); assert.equal(LIB.sessionTag(s), w[2]);
    assert.equal(p.legacy.product_name, w[1]); assert.equal(p.legacy.tag_name, w[2]);
  }
  assert.equal(LIB.SERIES_TAG, SERIES_TAG); assert.equal(record.series_tag, SERIES_TAG);
  const ns = STR.itemFor(STR.OPEN_SESSIONS_NS);
  assert.deepEqual(ns.tagNames, [...WANT.map(w => w[2]), SERIES_TAG]);
  assert.deepEqual(STR.itemFor(STR.OPEN_SESSIONS_ALL).tagNames, ns.tagNames);
});
await ok('old buyers: each old tag still owns exactly its session, a "Purchased:" paywall tag still counts, the series tag owns none by itself', () => {
  for (const s of SESSIONS) {
    const owned = SESSIONS.filter(x => LIB.ownsSession([WANT[s.n - 1][2]], x)).map(x => x.n);
    assert.deepEqual(owned, [s.n], `tag of part ${s.n}`);
  }
  assert.equal(LIB.ownsSession(['Purchased: Two Tongues - Open Session (Sat Feb 6)'], SESSIONS[2]), true);
  assert.equal(LIB.ownsSession(['purchased: grace and initiation open session'], SESSIONS[5]), true);
  assert.deepEqual(SESSIONS.filter(x => LIB.ownsSession([SERIES_TAG], x)), []);
});

// ---------- the loader against the code's list ----------
const SER = 'ss-open-sessions';
const sat = (s, o = {}) => ({ sched_id: `E${100 + s.n}`, id: `${s.sat}-ssww`, date: s.sat, title: `Open Session ${s.n}`, internal_title: `Open Session ${s.n}`, module_title: s.title, title_prefix: 'off', teachers: s.teacher, series: SER, course_id: SER, part: `part-${s.n}`, status: '', ...o });
const sun = (s, o = {}) => ({ sched_id: `E${200 + s.n}`, id: `${s.sun}-ssww`, date: s.sun, title: `Practicum ${s.n}`, internal_title: `Practicum ${s.n}`, module_title: `Practicum: ${s.title}`, title_prefix: 'off', teachers: s.teacher, series: 'su-practicum', course_id: SER, part: `part-${s.n}`, status: '', ...o });
const rowsFor = (f = x => x) => SESSIONS.flatMap(s => [f(sat(s), s), f(sun(s), s)]);
const other = { sched_id: 'E300', id: '2027-02-03-ss', date: '2027-02-03', title: 'Sādhana School week 4', module_title: '', title_prefix: '', teachers: 'Someone', series: 'ss-winter-2027', course_id: 'ss-winter-2027', part: '', status: '' };
const TODAY = '2027-01-20';

await ok('every part linked and every Saturday named in its own right: the loader gives exactly what sessionsFromOps gives, field by field', () => {
  const cal = [...rowsFor(), other];
  const course = C.buildCourse(cal, { today: TODAY });
  assert.deepEqual(course.problems, []); assert.equal(course.ready, true); assert.equal(course.courseId, SER);
  assert.deepEqual(C.sessionsFromCourse(course), overlayOps(SESSIONS, cal));
});
await ok('…also with titles, a teacher and a date changed in Ops (Part 3 "Title: Subtitle", Part 5 a new teacher, Part 7 a week later)', () => {
  const cal = rowsFor((r, s) => s.n === 3 && r.sched_id < 'E200' ? { ...r, module_title: 'Two Tongues: Teaching the Subtle in Secular Rooms' } : s.n === 5 && r.sched_id < 'E200' ? { ...r, teachers: 'Tias Little' } : s.n === 7 && r.sched_id < 'E200' ? { ...r, date: '2027-05-15' } : r);
  const got = C.sessionsFromCourse(C.buildCourse(cal, { today: TODAY }));
  assert.deepEqual(got, overlayOps(SESSIONS, cal));
  assert.equal(got[2].shownTitle, 'Two Tongues'); assert.equal(got[2].sub, 'Teaching the Subtle in Secular Rooms'); assert.equal(got[2].title, SESSIONS[2].title);
  assert.equal(got[4].teacher, 'Tias Little'); assert.equal(got[6].sat, '2027-05-15');
});
await ok('the program still putting its name first (Title Prefix not off): not ready, the code’s list as it is, like today', () => {
  const cal = rowsFor(r => ({ ...r, title_prefix: '' }));
  const c = C.buildCourse(cal, { today: TODAY });
  assert.equal(c.ready, false); assert.equal(C.sessionsFromCourse(c), SESSIONS); assert.equal(overlayOps(SESSIONS, cal), SESSIONS);
});
await ok('no Course ID / Part yet (step 4 not run): not ready, says why, the code’s list', () => {
  const cal = rowsFor(r => ({ ...r, course_id: '', part: '' }));
  const c = C.buildCourse(cal, { today: TODAY });
  assert.equal(c.ready, false); assert.match(c.problems[0], /no Saturday carries a Course ID/); assert.equal(C.sessionsFromCourse(c), SESSIONS);
  assert.equal(C.sessionsFromCourse(C.buildCourse([], { today: TODAY })), SESSIONS);
});
await ok('the course in parts: dates, status, art, frozen names, held flag, as the design’s interface says', () => {
  const c = C.buildCourse(rowsFor(), { today: TODAY });
  assert.equal(c.parts.length, 8); assert.equal(c.name, 'SLBT Workshops 2026–27');
  assert.deepEqual(c.parts.map(p => p.saturday.status), withStatus(TODAY).map(s => s.status));
  assert.deepEqual(c.parts.map(p => p.saturday.status), ['demand', 'demand', 'next', 'coming', 'coming', 'coming', 'coming', 'coming']);
  const p3 = c.parts[2];
  assert.equal(p3.saturday.date, '2027-02-06'); assert.equal(p3.sunday.date, '2027-02-07'); assert.deepEqual(p3.teachers, ['Mary Reilly Nichols']);
  assert.equal(p3.saturday.startsAt, LIB.startsAt(SESSIONS[2])); assert.equal(p3.saturday.endsAt, LIB.endsAt(SESSIONS[2]));
  assert.deepEqual(p3.legacy, { productName: WANT[2][1], tagName: WANT[2][2] }); assert.equal(p3.art.img, 'parrot');
  assert.equal(typeof p3.held, 'boolean');
});

await ok('REORDER: two weeks swap dates in Ops; each title stays with its part (position matching puts them on the wrong pages)', () => {
  const swapped = rowsFor(r => r.sched_id === 'E103' ? { ...r, date: '2027-02-20' } : r.sched_id === 'E104' ? { ...r, date: '2027-02-06' } : r);
  const got = C.sessionsFromCourse(C.buildCourse(swapped, { today: TODAY }));
  assert.equal(got[2].shownTitle, 'Two Tongues'); assert.equal(got[2].sat, '2027-02-20');
  assert.equal(got[3].shownTitle, 'Shadow Speech'); assert.equal(got[3].sat, '2027-02-06');
  const byPosition = overlayOps(SESSIONS, swapped);                     // what the site does today with the same rows
  assert.equal(byPosition[2].shownTitle, 'Shadow Speech', 'position matching lands Shadow Speech on part 3’s page: the bug this step removes');
});
await ok('a ninth row in the program, and a row with no Part: reported, never guessed; the site keeps its own list', () => {
  const ninth = sat(SESSIONS[0], { sched_id: 'E909', date: '2027-06-05', module_title: 'Extra', part: '' });
  const c = C.buildCourse([ninth, ...rowsFor()], { today: TODAY });
  assert.equal(c.ready, false); assert.deepEqual(c.problems, ['E909 is in the course but has no Part']); assert.equal(C.sessionsFromCourse(c), SESSIONS);
  const dup = C.buildCourse([...rowsFor(), sat(SESSIONS[2], { sched_id: 'E910', date: '2027-02-13' })], { today: TODAY });
  assert.ok(dup.problems.includes('2 Saturday sessions claim part-3'));
  const stray = C.buildCourse([...rowsFor(), sat(SESSIONS[2], { sched_id: 'E911', part: 'part-9' })], { today: TODAY });
  assert.ok(stray.problems.some(m => /part-9, which is not one of the 8/.test(m)));
});

// ---------- the shadow log ----------
await ok('shadow: agrees → "0 differences"; a real difference is named; rate-limited; never throws; off does nothing', () => {
  const lines = [], log = m => lines.push(m);
  const cal = [...rowsFor(), other], list = overlayOps(SESSIONS, cal);
  SH._forget();
  assert.equal(SH.shadowCompare(list, cal, { env: {}, log, now: 1e9 }), null); assert.equal(SH.shadowCompare(list, cal, { env: { SLBT_ONE_COURSE: 'live' }, log, now: 1e9 }), null);
  assert.deepEqual(lines, [], 'unset and "live" log nothing');
  const r = SH.shadowCompare(list, cal, { env: { SLBT_ONE_COURSE: 'shadow' }, log, now: 2e9, today: TODAY });
  assert.deepEqual([r.diffs.length, r.problems.length, r.ready], [0, 0, true]); assert.match(lines[0], /^\[slbt-parts\] 0 differences, 0 problems \(ready\)$/);
  lines.length = 0;
  assert.equal(SH.shadowCompare(list, cal, { env: { SLBT_ONE_COURSE: 'shadow' }, log, now: 2e9 + 60000 }), null, 'not again within ten minutes'); assert.deepEqual(lines, []);
  // one Saturday loses its Part: the site (position) still names it, the loader refuses and says why
  const broken = rowsFor(r => (r.sched_id === 'E105' ? { ...r, part: '' } : r)); const l2 = overlayOps(SESSIONS, broken);
  const r2 = SH.shadowCompare(l2, broken, { env: { SLBT_ONE_COURSE: 'shadow' }, log, now: 3e9, today: TODAY });
  assert.equal(r2.ready, false); assert.ok(r2.diffs.length > 0 && r2.problems.some(p => /E105 is in the course but has no Part/.test(p)));
  assert.ok(lines.some(l => /problem: E105/.test(l)) && lines.some(l => /part 5 .* the site says/.test(l)));
  assert.doesNotThrow(() => SH.shadowCompare(list, { nope: 1 }, { env: { SLBT_ONE_COURSE: 'shadow' }, log: () => { throw new Error('log broke'); }, now: 5e9 }));
});

// ---------- flag off = today: sessionsFromOps against a stand-in sheet ----------
const COLS = ['ID', 'Date', 'Track', 'Event', 'Teachers', 'Time', 'Status', 'Series', 'Public Title'];
const sched = [['Date', 'Track', 'Event', 'Teachers', 'Time', 'Status', 'Series', 'Public Title', 'ID'], ...rowsFor().map(r => [r.date, 'SSWW', r.title, r.teachers, '10am ET', '', r.series, '', r.sched_id])];
const det = [['ID', 'Module Title', 'Title Prefix', 'Course ID', 'Part'], ...rowsFor().map(r => [r.sched_id, r.module_title, r.title_prefix, r.course_id, r.part])];
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const send = o => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (u === '/token') return send({ access_token: 'x', expires_in: 3600 });
  if (u.includes("'Master Schedule'")) return send({ values: sched });
  if (u.includes("'Event Details'")) return send({ values: det });
  if (u.includes("'Track Defaults'")) return send({ values: [['Track', 'Program', 'Series', 'Time', 'Duration'], ['SSWW', 'SLBT Workshops', SER, '10am ET', '150']] });
  send({ values: [] });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
Object.assign(process.env, { SHEETS_BASE: `http://127.0.0.1:${server.address().port}`, GOOGLE_TOKEN_URL: `http://127.0.0.1:${server.address().port}/token`, CALENDAR_SHEET_ID: 'stand-in', GOOGLE_SERVICE_ACCOUNT_EMAIL: 'stand-in-account',
  GOOGLE_PRIVATE_KEY: crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' }) });
const { sessionsFromOps } = await import('../../lib/opensessions/fromops.js');
await ok('sessionsFromOps returns the same list whatever SLBT_ONE_COURSE says, and only "shadow" logs', async () => {
  const seen = [], real = console.log; console.log = (...a) => { seen.push(a.join(' ')); };
  try {
    delete process.env.SLBT_ONE_COURSE; const off = await sessionsFromOps();
    process.env.SLBT_ONE_COURSE = 'live'; const live = await sessionsFromOps();
    process.env.SLBT_ONE_COURSE = '1'; const one = await sessionsFromOps();
    assert.deepEqual(live, off); assert.deepEqual(one, off); assert.equal(off.length, 8); assert.ok(off.every(s => s.fromOps));
    assert.deepEqual(seen.filter(l => /slbt-parts/.test(l)), []);
    SH._forget(); process.env.SLBT_ONE_COURSE = 'shadow'; const sh = await sessionsFromOps();
    await new Promise(r => setTimeout(r, 300));
    assert.deepEqual(sh, off, 'the list is the same in shadow');
    assert.ok(seen.some(l => /\[slbt-parts\] \d+ differences, \d+ problems/.test(l)), seen.join('\n'));
  } finally { console.log = real; delete process.env.SLBT_ONE_COURSE; }
});

server.close();
console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
