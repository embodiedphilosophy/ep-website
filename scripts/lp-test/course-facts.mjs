// Audit steps 8 and 9 on the website (lib/coursefacts.js, lib/programcourse.js and where pages and cards call them), on a synthetic sheet server on this machine.
//   node --import ./scripts/ce-test/register.mjs scripts/lp-test/course-facts.mjs
// Proves:
//   1. the pure rules, on the fixture shared with ep-ops (scripts/ops-test/course-facts-fixture.json), and that the two copies of lib/coursefacts.js are one text
//   2. SWITCHED OFF (unset, "off", or anything unreadable): drawLanding hands back the very object it was given and sends no request; getCatalog and the
//      hand-made Upcoming programs cards are byte for byte what origin/main's code gives for the same sheet; no request is made for the switch
//   3. SHADOW: the same output, and the differences are written to the log (no names, no links)
//   4. ON: the landing page's words differ from the typed ones in the intended places only; the cards' date, start time and length words follow the program and
//      nothing else on a card changes (price, title, teachers, checkout, session list); a program with no length is flagged and no 90 appears
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';

let fails = 0, passes = 0;
const ok = async (name, f) => { try { await f(); passes++; console.log('ok  ', name); } catch (e) { fails++; console.log('FAIL', name, '\n    ', e.message.split('\n').slice(0, 8).join('\n     ')); } };
const C = await import('../../lib/coursefacts.js');
const fixture = JSON.parse(fs.readFileSync(new URL('./course-facts-fixture.json', import.meta.url), 'utf8'));

// ---------- 1. the rules ----------
const addDays = (d, n) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10) + n)).toISOString().slice(0, 10);
const rowsOf = p => {
  const mins = Array.isArray(p.min) ? p.min : Array.from({ length: p.n }, () => p.min);
  return [...Array.from({ length: p.n }, (_, i) => ({ date: addDays(p.start, 7 * i), time: p.time, duration_minutes: mins[i], teachers: p.teachers || '', website: true, track: p.track, status: '', price: p.price || '' })),
    ...(p.extra || []).map(x => ({ website: true, track: p.track, teachers: '', price: '', status: '', ...x, duration_minutes: x.min }))];
};
for (const k of fixture.cases) await ok(`rules: ${k.name}`, () => {
  const facts = C.factsOf(rowsOf(k.program), { kindUsual: k.kindUsual || {} });
  if (k.flag) assert.ok(facts.flags.some(f => f.toLowerCase().includes(k.flag.toLowerCase())));
  const diffs = C.findDifferences(k.content, facts);
  assert.equal(diffs.length, k.differences.length, JSON.stringify(diffs.map(d => [d.kind, d.typed, d.program, d.apply])));
  for (const want of k.differences) {
    const got = diffs.find(d => d.kind === want.kind && (want.typed === undefined || d.typed === want.typed));
    assert.ok(got, `no ${want.kind} "${want.typed}"`);
    for (const key of ['program', 'apply', 'path', 'state']) if (want[key] !== undefined) assert.equal(got[key], want[key], `${want.kind}.${key}`);
  }
  if (k.sentence) { assert.equal(C.sentence(diffs[0]), k.sentence); assert.equal(C.buttonLabel(diffs[0]), k.button); }
  const r = C.reconcile(k.content, facts);
  if (k.fixed === null || !diffs.length) assert.equal(r.content, k.content); else if (k.fixed) assert.deepEqual(r.content, k.fixed);
});
await ok('the two copies of lib/coursefacts.js are one text (checked when ../ep-ops is beside this repo)', () => {
  const other = new URL('../../../ep-ops/lib/coursefacts.js', import.meta.url);
  if (!fs.existsSync(other)) return console.log('     (../ep-ops not found: skipped)');
  assert.equal(fs.readFileSync(other, 'utf8'), fs.readFileSync(new URL('../../lib/coursefacts.js', import.meta.url), 'utf8'));
});

// ---------- the synthetic sheet ----------
const tabs = {}, seen = [];
const server = http.createServer((req, res) => {
  const send = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (req.url.startsWith('/token')) return send(200, { access_token: 'synthetic', expires_in: 3600 });
  seen.push(`${req.method} ${decodeURIComponent(req.url.split('?')[0]).replace(/\/v4\/spreadsheets\/[^/]+\/values\//, '')}`);
  const m = /\/values\/([^?]+)/.exec(req.url);
  if (req.method === 'GET' && m) { const q = decodeURIComponent(m[1]), tab = /^'?([^'!]+)'?!/.exec(q)?.[1], from = +(/![A-Z]+(\d+)/.exec(q)?.[1] || 1); return tabs[tab] ? send(200, { values: tabs[tab].slice(from - 1) }) : send(400, { error: { message: 'Unable to parse range' } }); }
  send(405, {});
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
Object.assign(process.env, { SHEETS_BASE: `http://127.0.0.1:${server.address().port}`, GOOGLE_TOKEN_URL: `http://127.0.0.1:${server.address().port}/token`, GOOGLE_SERVICE_ACCOUNT_EMAIL: 'synthetic@example.invalid',
  GOOGLE_PRIVATE_KEY: crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' }), CALENDAR_SHEET_ID: 'synthetic-sheet' });
for (const k of ['LANDING_FROM_COURSE', 'CARDS_FROM_COURSE', 'CATALOG_CSV_URL', 'CATALOG_USE_SEED']) delete process.env[k];

const H = ['ID', 'Date', 'Day', 'Track', 'Event', 'Teachers', 'Time', 'Status', 'Series', 'Website', 'Duration'];
const wed = ['2027-01-27', '2027-02-03', '2027-02-10', '2027-02-17', '2027-02-24', '2027-03-03', '2027-03-10', '2027-03-17'];
tabs['Master Schedule'] = [[], [], [], H,
  ...wed.map((d, i) => [`E10${i}`, d, 'Wed', 'SS', `Winter week ${i + 1}`, 'Tova & Nataraj', '9am ET', '', 'winter-2027', 'TRUE', '150']),
  ['E108', '2027-01-06', 'Wed', 'SS', 'Winter: enrollment opens', '', '9am ET', 'Cancelled', 'winter-2027', 'FALSE', '150'],
  ...['2027-02-04', '2027-02-11'].map((d, i) => [`E20${i}`, d, 'Thu', 'ZZ', `Blank week ${i + 1}`, '', '11am ET', '', 'blank-2027', 'TRUE', ''])];
tabs['Track Defaults'] = [['track', 'program', 'price_label', 'time', 'duration', 'website'], ['SS', 'Sādhana School', '$497', '9am ET', '90', 'TRUE'], ['ZZ', 'Nothing usual', '', '', '', 'TRUE']];
const CH = ['offering_id', 'status', 'programme', 'card_label', 'kind', 'format', 'title', 'access', 'price_label', 'checkout_url', 'included', 'length', 'next_date', 'description', 'promise', 'when_label', 'start_time', 'page_url', 'sessions', 'teachers', 'upcoming'];
const crow = o => CH.map(h => o[h] ?? '');
tabs.catalog = [CH,
  crow({ offering_id: 'winter-2027', status: 'published', programme: 'sadhana_school', kind: 'Seasonal Deep Dives', format: 'Live', title: 'The Winter sādhana', access: 'purchase', price_label: '$497', checkout_url: 'https://example.org/checkout', included: 'Recordings', length: 'Eight sessions, each 90 minutes', next_date: '2027-01-20', description: 'Each session is 90 minutes.', promise: 'Eight weeks.', start_time: '12pm ET', page_url: '/lp/winter-2027', sessions: '[{"date":"2027-01-27","title":"Opening"}]', teachers: '[{"name":"Tova Olsson"}]', upcoming: 'yes' }),
  crow({ offering_id: 'blank-2027', status: 'published', programme: 'seasonal', kind: 'Course', format: 'Live', title: 'The Blank one', access: 'purchase', price_label: '$97', included: 'Recordings', length: 'Each session is 2.5 hours', next_date: '2027-02-04', page_url: '/lp/blank-2027' }),
  crow({ offering_id: 'on-demand-x', status: 'published', programme: 'on_demand', kind: 'Course', format: 'On demand', title: 'On demand', access: 'purchase', price_label: '$47', included: 'Videos', length: 'Each session is 90 minutes' })];
const LH = ['slug', 'series', 'status', 'content', 'updated_at', 'updated_by', 'published_at', 'link'];
const TYPED = { meta: { title: 'Winter', description: 'Eight live sessions, each 90 minutes, from January 27 – March 17, 2027.' }, hero: { title: 'Winter', schedule: '8 live sessions · Wednesdays, January 27 – March 17, 2027 · 9am ET', cta_label: 'Join — $497' },
  included: { items: ['Eight live sessions, each 90 minutes, on Wednesdays at 9am ET', 'Recordings of every session'] }, teachers: { list: [{ name: 'Tova Olsson', bio: 'A 90-minute talk' }] } };
const lrow = (slug, series, content) => [slug, series, 'live', JSON.stringify(content), '', '', '', ''];
tabs['Site Landing Pages'] = [LH, lrow('winter-2027', 'winter-2027', TYPED), lrow('blank-2027', 'blank-2027', { hero: { title: 'Blank' }, included: { items: ['Each session is 2.5 hours'] } })];

const { forgetSheetReads } = await import('../../lib/google.js');
const L = await import('../../lib/programcourse.js');
const sees = () => seen.length;
const logs = []; const realLog = console.log;
const quiet = async f => { const keep = console.log; console.log = (...a) => { logs.push(a.join(' ')); }; try { return await f(); } finally { console.log = keep; } };
const mode = (landing, cards) => { for (const [k, v] of [['LANDING_FROM_COURSE', landing], ['CARDS_FROM_COURSE', cards]]) if (v === undefined) delete process.env[k]; else process.env[k] = v; forgetSheetReads(); };

// origin/main's own code, written beside the branch's so the same inputs can be given to both
const mainOf = (path, as) => { const out = new URL(`../../${as}`, import.meta.url); fs.writeFileSync(out, execSync(`git show origin/main:${path}`, { cwd: new URL('../..', import.meta.url) }).toString()); return out; };
const mainCatalog = mainOf('lib/catalog.js', 'lib/.main-catalog.js'), mainPrograms = mainOf('app/courses/programs.js', 'app/courses/.main-programs.js');
process.on('exit', () => { for (const f of [mainCatalog, mainPrograms]) fs.rmSync(f, { force: true }); });
const MC = await import(mainCatalog.href), MP = await import(mainPrograms.href);
const BC = await import('../../lib/catalog.js'), BP = await import('../../app/courses/programs.js');
const WISDOM = [{ track: 'WSML', date: '2027-02-02', time: '6pm ET', public_title: 'A lecture', title: 'A lecture', public_note: 'A question' }];
const TODAY = '2027-01-01';

// ---------- 2. off ----------
for (const off of [undefined, 'off', '', 'no', 'onn', 'enabled', '0', 'false']) await ok(`off (${JSON.stringify(off)}): the page's own object, no request; cards byte for byte origin/main's`, async () => {
  mode(off, off);
  const n = sees();
  const content = JSON.parse(JSON.stringify(TYPED));
  assert.equal(await L.drawLanding(content, 'winter-2027'), content, 'the very same object');
  assert.equal(await L.drawLanding(content, ''), content);
  const items = [{ id: 'x', length: 'Each session is 90 minutes' }];
  assert.equal(await L.drawCards(items), items); assert.deepEqual(await L.handCardFacts(BP.HAND_HREFS), {});
  assert.equal(sees(), n, 'no request was sent for any of that');
  const want = JSON.stringify(await MC.getCatalog()), got = JSON.stringify(await BC.getCatalog());
  assert.equal(got, want, 'getCatalog: the same bytes as origin/main');
  const items2 = (await BC.getCatalog()).map(o => ({ ...o, unlockLine: BC.unlockLine(o) }));
  assert.equal(JSON.stringify(BP.upcomingPrograms(TODAY, WISDOM, items2)), JSON.stringify(MP.upcomingPrograms(TODAY, WISDOM, items2)), 'upcomingPrograms: the same bytes as origin/main');
  assert.equal(JSON.stringify(BP.upcomingPrograms(TODAY, WISDOM, items2, {})), JSON.stringify(MP.upcomingPrograms(TODAY, WISDOM, items2)));
});
await ok('off: the catalog fixture really has the stale card (so the "same bytes" above compared something)', async () => {
  mode(undefined, undefined);
  const k = (await BC.getCatalog()).find(o => o.id === 'winter-2027');
  assert.equal(k.next, '2027-01-20'); assert.equal(k.startTime, '12pm ET'); assert.equal(k.length, 'Eight sessions, each 90 minutes');
});

// ---------- 3. shadow ----------
await ok('shadow: the same output as off; the differences are logged without a name or a link', async () => {
  mode('shadow', 'shadow'); logs.length = 0;
  const content = JSON.parse(JSON.stringify(TYPED));
  assert.equal(await quiet(() => L.drawLanding(content, 'winter-2027', 'winter-2027')), content, 'the page is not changed');
  assert.equal(JSON.stringify(await quiet(() => BC.getCatalog())), JSON.stringify(await MC.getCatalog()), 'the cards are not changed');
  const items = (await BC.getCatalog()).map(o => ({ ...o, unlockLine: BC.unlockLine(o) }));
  const hand = await quiet(() => L.handCardFacts(BP.HAND_HREFS));
  assert.equal(JSON.stringify(await quiet(() => BP.upcomingPrograms(TODAY, WISDOM, items, hand))), JSON.stringify(MP.upcomingPrograms(TODAY, WISDOM, items)));
  assert.ok(logs.some(l => /^\[landing-shadow\] winter-2027: 3 differences? .*length in included\.items\.0 "90 minutes" vs "2\.5 hours"/.test(l)), logs.join('\n'));
  assert.ok(logs.some(l => /^\[cards-shadow\] winter-2027: /.test(l)), logs.join('\n'));
  for (const l of logs) assert.ok(!/@|https?:|Tova|Nataraj/.test(l), l);
});

// ---------- 4. on ----------
await ok('on: the landing page differs only where it typed a fact the program says differently', async () => {
  mode('on', undefined);
  const content = JSON.parse(JSON.stringify(TYPED)), before = JSON.stringify(content);
  const drawn = await quiet(() => L.drawLanding(content, 'winter-2027'));
  assert.equal(JSON.stringify(content), before, 'the input is not changed');
  const want = JSON.parse(before);
  want.meta.description = 'Eight live sessions, each 2.5 hours, from January 27 – March 17, 2027.';
  want.included.items[0] = 'Eight live sessions, each 2.5 hours, on Wednesdays at 9am ET';
  assert.deepEqual(drawn, want);
  assert.equal(drawn.hero.cta_label, 'Join — $497'); assert.deepEqual(drawn.teachers, TYPED.teachers);
});
await ok('on: a program with no session length is flagged and its page is left alone; no 90 is made up', async () => {
  const content = { hero: { title: 'Blank' }, included: { items: ['Each session is 2.5 hours'] } };
  const drawn = await quiet(() => L.drawLanding(content, 'blank-2027'));
  assert.equal(drawn, content);
  const f = await L.courseFacts('blank-2027');
  assert.equal(f.minutes, null); assert.ok(f.flags.some(x => /no session length/i.test(x))); assert.ok(!JSON.stringify(f).includes('90'));
});
await ok('on (cards): the next date, the start time and the length words follow the program; nothing else on a card changes', async () => {
  mode(undefined, 'on');
  const base = await MC.getCatalog(), drawn = await quiet(() => BC.getCatalog());
  assert.equal(drawn.length, base.length);
  for (const [i, o] of drawn.entries()) {
    const was = base[i], changed = Object.keys(o).filter(k => JSON.stringify(o[k]) !== JSON.stringify(was[k])).sort();
    if (o.id === 'winter-2027') {
      assert.deepEqual(changed, ['description', 'length', 'next', 'startTime']);
      assert.equal(o.next, '2027-01-27'); assert.equal(o.startTime, '9am ET'); assert.equal(o.length, 'Eight sessions, each 2.5 hours'); assert.equal(o.description, 'Each session is 2.5 hours.');
      for (const k of ['priceLabel', 'title', 'teachers', 'checkout', 'sessions', 'included', 'programme']) assert.deepEqual(o[k], was[k], k);
    } else assert.deepEqual(changed, [], `${o.id} is not drawn from a program: unchanged`);
  }
  assert.equal(drawn.find(o => o.id === 'blank-2027').length, 'Each session is 2.5 hours', 'a blank length changes no words');
});
await ok('on (cards): the hand-made cards follow their program too, and only in date, time and the facts in their words', async () => {
  mode(undefined, 'on');
  const items = (await quiet(() => BC.getCatalog())).map(o => ({ ...o, unlockLine: BC.unlockLine(o) }));
  const hand = await quiet(() => L.handCardFacts(['/lp/winter-2027']));
  assert.deepEqual(Object.keys(hand), ['/lp/winter-2027']);
  const card = { id: 'k', date: '2027-01-27', time: '10am ET', meta: 'with Someone · 8 Wednesdays · each 90 minutes', price: '$497', href: '/lp/winter-2027', title: 'T' };
  const drawn = L.drawHandCard(card, hand['/lp/winter-2027'], TODAY);
  assert.deepEqual(Object.keys(drawn).filter(k => drawn[k] !== card[k]), ['time', 'meta']);
  assert.equal(drawn.time, '9am ET'); assert.equal(drawn.meta, 'with Someone · 8 Wednesdays · each 2.5 hours');
  assert.ok(items.length >= 2);
});
await ok('on: still no request but reads (a stand-in server that refuses everything else saw only GETs)', () => { assert.ok(seen.every(s => s.startsWith('GET '))); });

server.close();
realLog(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
