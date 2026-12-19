// "My Course Library" in a real browser: a fake Circle page at /c/library, the real public/circle/library.js, and stand-in
// answers for Circle's own space list and our /api/member/library. Checks: My Courses at the top (the course spaces the member
// has joined), the Courses / Learning Pathways / Certificate Programs toggle, locked items marked locked, the topic menu,
// the links in (?dept=, ?kind=), search, and phone width.
// Run: node --import ./scripts/ce-test/register.mjs scripts/member-test/library-ui.mjs
import assert from 'assert/strict';
import fs from 'fs';
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('../ops-test/pw.cjs');
const HOST = 'https://ss.example.test';
const OUT = process.env.OUT || new URL('../ops-test/out/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const js = fs.readFileSync(new URL('../../public/circle/library.js', import.meta.url), 'utf8');
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };

const item = (id, title, slug, topic, level, label, kind, extra = {}) => ({ id, title, url: `${HOST}/c/${slug}`, topics: [topic], department: topic, level, label, kind, teachers: 'Jacob Kyle', note: '', checkout: '', locked: false, ...extra });
const LIB = {
  admin: false, stars: [], source: 'circle', unavailable: [],
  departments: [{ name: 'Kashmir Śaivism & Tantra', count: 3 }, { name: 'Buddhism', count: 2 }, { name: 'Yoga Teaching', count: 1 }],
  items: [
    item('a', 'Śiva Sūtras: Opening to Absolute Consciousness', 'shiva-sutras', 'Kashmir Śaivism & Tantra', 'Foundations', 'Course', 'course'),
    item('b', 'The Supreme Goddess', 'supreme-goddess', 'Kashmir Śaivism & Tantra', 'Deepening', 'Course', 'course'),
    item('c', 'The Tibetan Book of the Dead', 'tibetan-book', 'Buddhism', 'Deepening', 'Course', 'course'),
    item('d', 'Loving Kindness Meditation', 'loving-kindness', 'Buddhism', 'Foundations', 'Workshop', 'course'),
    item('e', 'Non-Duality: Vedānta & Kashmir Śaivism', 'non-duality', 'Kashmir Śaivism & Tantra', 'Foundations', 'Learning Pathway', 'pathway', { locked: true, checkout: 'https://www.embodiedphilosophy.com/wisdom-school' }),
    item('f', 'Embodied Yoga Therapy', 'eyt', 'Yoga Teaching', 'Advanced', 'Certificate', 'certificate'),
  ],
};

const b = await chromium.launch(); const errs = [];
async function open({ joined = {}, query = '', vw = 1366, lib = LIB } = {}) {
  const ctx = await b.newContext({ viewport: { width: vw, height: 900 } });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.route(HOST + '/**', r => {
    const u = new URL(r.request().url());
    if (u.pathname === '/internal_api/spaces') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ records: Object.entries(joined).map(([slug, m], k) => (typeof m === 'object' ? { id: 900 + k, slug, ...m } : { id: 900 + k, slug, is_space_member: m, post_type: 'course' })), has_next_page: false }) });
    return r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><body><div data-testid="circle-ai-shell-workspace-body"><p id="circle">Circle page</p></div>' +
      '<script>window.circleUser={signedIn:true,identityToken:"t",email:"m@example.com"}</script><script src="https://www.embodiedphilosophy.com/circle/library.js"></script></body>' });
  });
  await p.route('https://www.embodiedphilosophy.com/**', r => {
    const path = new URL(r.request().url()).pathname, j = o => r.fulfill({ contentType: 'application/json', headers: CORS, body: JSON.stringify(o) });
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
    if (path === '/circle/library.js') return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: js });
    if (path === '/api/member/session') return j({ session: 's' });
    if (path === '/api/member/library') return j(lib);
    return j({});
  });
  await p.goto(HOST + '/c/library' + query);
  await p.waitForSelector('.elb-card', { timeout: 8000 });
  return { p, ctx };
}
const mineTitles = p => p.locator('#elb-mine .elb-card .elb-t').allInnerTexts();
const shelfTitles = p => p.locator('section[aria-labelledby="elb-all-h"] .elb-card .elb-t').allInnerTexts();
const pressed = p => p.locator('.elb-seg button[aria-pressed="true"]').innerText();
let n = 0; const t = async (name, fn) => { await fn(); n++; console.log('PASS ', name); };

await t('My Course Library: My Courses at the top lists only what the member joined', async () => {
  const { p, ctx } = await open({ joined: { 'shiva-sutras': true, 'tibetan-book': true, 'supreme-goddess': false, 'loving-kindness': false, 'non-duality': false } });
  assert.equal(await p.locator('.elb-h1').innerText(), 'My Course Library');
  assert.match(await p.locator('#elb-mine-h').innerText(), /^MY COURSES\s*2$/i);
  assert.deepEqual((await mineTitles(p)).sort(), ['Śiva Sūtras: Opening to Absolute Consciousness', 'The Tibetan Book of the Dead'].sort());
  assert.equal(await p.locator('#elb-mine .elb-card.is-locked').count(), 0);
  assert.equal(await p.locator('#elb-mine .elb-card a', { hasText: 'Tibetan' }).getAttribute('href'), `${HOST}/c/tibetan-book`);
  // the shelves: Courses first, open ones before locked ones
  assert.deepEqual(await p.locator('.elb-seg button').allInnerTexts(), ['Courses 4', 'Learning Pathways 1', 'Certificate Programs 1']);
  assert.match(await pressed(p), /^Courses/);
  const shelf = await shelfTitles(p);
  assert.equal(shelf.length, 4);
  assert.deepEqual(shelf.slice(0, 2).sort(), ['Śiva Sūtras: Opening to Absolute Consciousness', 'The Tibetan Book of the Dead'].sort(), 'open ones first');
  assert.equal(await p.locator('section[aria-labelledby="elb-all-h"] .elb-card.is-locked').count(), 2, 'courses they have not joined show locked');
  await p.screenshot({ path: OUT + 'library-my-course-library.png', fullPage: true });
  // Learning Pathways: locked by plan, the card goes to where they can join
  await p.locator('.elb-seg button', { hasText: 'Learning Pathways' }).click();
  assert.deepEqual(await shelfTitles(p), ['Non-Duality: Vedānta & Kashmir Śaivism']);
  assert.equal(await p.locator('section[aria-labelledby="elb-all-h"] .elb-card.is-locked').count(), 1);
  assert.equal(await p.locator('section[aria-labelledby="elb-all-h"] .elb-card a').getAttribute('href'), 'https://www.embodiedphilosophy.com/wisdom-school');
  assert.match(await p.locator('.elb-get').innerText(), /See how to join/);
  await p.locator('.elb-seg button', { hasText: 'Certificate Programs' }).click();
  assert.deepEqual(await shelfTitles(p), ['Embodied Yoga Therapy']);
  await ctx.close();
});

await t('the topic menu narrows the shelf', async () => {
  const { p, ctx } = await open({ joined: { 'shiva-sutras': true } });
  await p.selectOption('.elb-topic select', 'Buddhism');
  assert.deepEqual((await shelfTitles(p)).sort(), ['Loving Kindness Meditation', 'The Tibetan Book of the Dead'].sort());
  await p.selectOption('.elb-topic select', '');
  assert.equal((await shelfTitles(p)).length, 4);
  await ctx.close();
});

await t('one course bought: it is the first card on the page, on a phone too', async () => {
  const { p, ctx } = await open({ joined: { 'loving-kindness': true, 'shiva-sutras': false }, vw: 390 });
  assert.deepEqual(await mineTitles(p), ['Loving Kindness Meditation']);
  assert.equal(await p.locator('.elb-card .elb-t').first().innerText(), 'Loving Kindness Meditation');
  for (const box of await Promise.all((await p.locator('.elb-card').all()).map(c => c.boundingBox()))) assert.ok(box.x >= 0 && box.x + box.width <= 390, 'cards fit a phone');
  const seg = await p.locator('.elb-seg').boundingBox(); assert.ok(seg.x + seg.width <= 390, 'the toggle fits a phone');
  await p.screenshot({ path: OUT + 'library-my-course-library-phone.png', fullPage: true });
  await ctx.close();
});

await t('a member with no courses: a plain note under My Courses, and the shelves below', async () => {
  const { p, ctx } = await open({ joined: { 'shiva-sutras': false } });
  assert.equal(await p.locator('#elb-mine .elb-card').count(), 0);
  assert.match(await p.locator('#elb-mine .elb-none').innerText(), /When you join a course, it appears here/);
  assert.equal((await shelfTitles(p)).length, 4);
  await ctx.close();
});

await t('links in: ?kind=pathway opens that shelf; ?dept=Buddhism chooses the topic; ?dept=yours still opens the page', async () => {
  let { p, ctx } = await open({ query: '?kind=pathway' });
  assert.match(await pressed(p), /^Learning Pathways/); await ctx.close();
  ({ p, ctx } = await open({ query: '?dept=Buddhism' }));
  assert.equal(await p.locator('.elb-topic select').inputValue(), 'Buddhism');
  assert.equal((await shelfTitles(p)).length, 2); await ctx.close();
  ({ p, ctx } = await open({ query: '?dept=yours', joined: { 'tibetan-book': true } }));
  assert.deepEqual(await mineTitles(p), ['The Tibetan Book of the Dead']); await ctx.close();
});

await t('search finds across every shelf, open ones first', async () => {
  const { p, ctx } = await open({ joined: { 'shiva-sutras': true } });
  await p.fill('.elb-search input', 'kashmir'); // the topic of three items, one a locked pathway
  const hits = await p.locator('.elb-card .elb-t').allInnerTexts();
  assert.equal(hits.length, 3);
  assert.equal(hits[2], 'Non-Duality: Vedānta & Kashmir Śaivism', 'the locked one comes last');
  await p.fill('.elb-search input', 'SIVA SUTRAS');
  assert.deepEqual(await p.locator('.elb-card .elb-t').allInnerTexts(), ['Śiva Sūtras: Opening to Absolute Consciousness'], 'accents and case don’t matter');
  await ctx.close();
});

await t('Cyber Monday buyer: every course they have is at the top, each in a brand colour, events first; the rest locked below', async () => {
  const lib = { ...LIB, items: [...LIB.items,
    item('m', 'Meditation Resolution 2027', 'meditation-resolution-2027', 'Meditation & Daily Practice', 'Foundations', 'Special Event', 'course', { feature: true, note: 'Live on Zoom · Jan 1–5, 2027' }),
    // a PWYC course listed twice: its website page (with the PWYC flag) and its Circle space
    { ...item('w', 'Healing Stress', 'x', 'Buddhism', 'Foundations', 'Course', 'course', { feature: true }), url: 'https://www.embodiedphilosophy.com/courses/healing-stress' },
    item('h', 'Healing Stress', 'healing-stress', 'Buddhism', 'Foundations', 'Course', 'course'),
    item('p', 'A Course Bought Outright', 'bought', 'Buddhism', 'Foundations', 'Course', 'course', { locked: true, checkout: 'https://www.embodiedphilosophy.com/wisdom-school' })] };
  const { p, ctx } = await open({ lib, vw: 390, joined: {
    'shiva-sutras': true, 'meditation-resolution-2027': { is_space_member: true, post_type: 'event', name: 'Meditation Resolution 2027' },
    'healing-stress': true, bought: true, 'supreme-goddess': false, 'loving-kindness': false,
    'the-tibetan-book-of-the-dead-with-andrew-holecek': { is_space_member: true, post_type: 'course', name: 'The Tibetan Book of the Dead with Andrew Holecek' },
    'mentorship-chat': { is_space_member: true, post_type: 'chat', name: 'Mentorship Chat' } } });
  const mine = await mineTitles(p);
  assert.equal(mine[0], 'Meditation Resolution 2027', 'the live event first');
  assert.equal(mine[1], 'Healing Stress', 'then pay-what-you-can courses');
  assert.ok(mine.includes('The Tibetan Book of the Dead with Andrew Holecek'), 'a Circle course the Library does not list still shows');
  assert.ok(!mine.includes('Mentorship Chat'), 'chats and other non-course spaces stay out');
  assert.deepEqual([...mine].sort(), ['A Course Bought Outright', 'Healing Stress', 'Meditation Resolution 2027', 'The Tibetan Book of the Dead with Andrew Holecek', 'Śiva Sūtras: Opening to Absolute Consciousness'].sort());
  assert.equal(await p.locator('#elb-mine .elb-card.is-mine').count(), mine.length, 'every one of them coloured');
  const bgs = await p.locator('#elb-mine .elb-card').evaluateAll(es => es.map(e => getComputedStyle(e).backgroundColor));
  assert.equal(bgs[0], 'rgb(32, 48, 42)'); assert.equal(new Set(bgs).size, bgs.length, 'each in its own colour');
  assert.ok(!bgs.includes('rgb(250, 245, 235)'), 'none beige');
  assert.equal(await p.locator('#elb-mine .elb-card.is-locked').count(), 0, 'nothing they have shows locked');
  assert.equal(await p.locator('#elb-mine .elb-card', { hasText: 'Tibetan' }).locator('.elb-star').count(), 0, 'no star on a card the Library cannot save yet');
  assert.equal((await p.locator('.elb-card .elb-t', { hasText: 'Healing Stress' }).allInnerTexts()).length, 2, 'listed once on the shelf (plus once in My Courses)');
  assert.equal(await p.locator('#elb-mine .elb-card a', { hasText: 'Healing Stress' }).getAttribute('href'), `${HOST}/c/healing-stress`, 'the Circle copy is kept');
  const lockedBelow = await p.locator('section[aria-labelledby="elb-all-h"] .elb-card.is-locked .elb-t').allInnerTexts();
  assert.deepEqual(lockedBelow.sort(), ['Loving Kindness Meditation', 'The Supreme Goddess'].sort(), 'what they do not have shows locked below');
  assert.equal(await p.locator('section[aria-labelledby="elb-all-h"] .elb-card.is-mine').count(), 0, 'the shelves stay plain');
  await p.screenshot({ path: OUT + 'library-mine-coloured-phone.png', fullPage: true });
  await ctx.close();
});

await b.close();
assert.deepEqual(errs, [], 'no page errors');
console.log(`all ${n} passed`);
