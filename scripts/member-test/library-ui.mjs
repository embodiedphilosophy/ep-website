// The Circle Library page in a real browser: a fake Circle page at /c/library, the real public/circle/library.js, and stand-in
// answers for Circle's own space list and our /api/member/library. Checks "Your courses": it opens there for a member who has
// joined course spaces, lists only those, links them, and the topic chips still work; a member with none opens on a topic.
// Run: node --import ./scripts/ce-test/register.mjs scripts/member-test/library-ui.mjs
import assert from 'assert/strict';
import fs from 'fs';
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('../ops-test/pw.cjs');
const HOST = 'https://ss.example.test';
const OUT = process.env.OUT || new URL('../ops-test/out/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const js = fs.readFileSync(new URL('../../public/circle/library.js', import.meta.url), 'utf8');
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };

const item = (id, title, slug, topic, level, label) => ({ id, title, url: `${HOST}/c/${slug}`, topics: [topic], department: topic, level, label, teachers: 'Jacob Kyle', note: '', checkout: '' });
const LIB = {
  admin: false, stars: [], source: 'circle', unavailable: [],
  departments: [{ name: 'Kashmir Śaivism & Tantra', count: 2 }, { name: 'Buddhism', count: 2 }],
  items: [
    item('a', 'Śiva Sūtras: Opening to Absolute Consciousness', 'shiva-sutras', 'Kashmir Śaivism & Tantra', 'Foundations', 'Course'),
    item('b', 'The Supreme Goddess', 'supreme-goddess', 'Kashmir Śaivism & Tantra', 'Deepening', 'Course'),
    item('c', 'The Tibetan Book of the Dead', 'tibetan-book', 'Buddhism', 'Deepening', 'Course'),
    item('d', 'Loving Kindness Meditation', 'loving-kindness', 'Buddhism', 'Foundations', 'Workshop'),
  ],
};

const b = await chromium.launch(); const errs = [];
async function open({ joined = {}, query = '', vw = 1366 } = {}) {
  const ctx = await b.newContext({ viewport: { width: vw, height: 900 } });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.route(HOST + '/**', r => {
    const u = new URL(r.request().url());
    if (u.pathname === '/internal_api/spaces') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ records: Object.entries(joined).map(([slug, m]) => ({ slug, is_space_member: m })), has_next_page: false }) });
    return r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<!doctype html><body><div data-testid="circle-ai-shell-workspace-body"><p id="circle">Circle page</p></div>' +
      '<script>window.circleUser={signedIn:true,identityToken:"t",email:"m@example.com"}</script><script src="https://www.embodiedphilosophy.com/circle/library.js"></script></body>' });
  });
  await p.route('https://www.embodiedphilosophy.com/**', r => {
    const path = new URL(r.request().url()).pathname, j = o => r.fulfill({ contentType: 'application/json', headers: CORS, body: JSON.stringify(o) });
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
    if (path === '/circle/library.js') return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: js });
    if (path === '/api/member/session') return j({ session: 's' });
    if (path === '/api/member/library') return j(LIB);
    return j({});
  });
  await p.goto(HOST + '/c/library' + query);
  await p.waitForSelector('.elb-card', { timeout: 8000 });
  return { p, ctx };
}
const titles = p => p.locator('.elb-card .elb-t').allInnerTexts();
let n = 0; const t = (name, fn) => fn().then(() => { n++; console.log('PASS ', name); });

// a member who bought two courses
await t('a member with courses opens on Your courses, with only theirs', async () => {
  const { p, ctx } = await open({ joined: { 'shiva-sutras': true, 'tibetan-book': true, 'supreme-goddess': false, 'loving-kindness': false } });
  assert.equal(await p.locator('.elb-h1').innerText(), 'Your courses');
  assert.deepEqual((await titles(p)).sort(), ['Śiva Sūtras: Opening to Absolute Consciousness', 'The Tibetan Book of the Dead'].sort());
  assert.match(await p.locator('.elb-chip.elb-mine').innerText(), /Your courses\s*2/);
  assert.equal(await p.locator('.elb-chip.elb-mine').getAttribute('aria-pressed'), 'true');
  assert.match(await p.locator('.elb-intro').innerText(), /choose a topic below/);
  assert.equal(await p.locator('.elb-card a', { hasText: 'Tibetan' }).getAttribute('href'), `${HOST}/c/tibetan-book`);
  assert.equal(await p.locator('.elb-card.is-locked').count(), 0, 'nothing of theirs shows locked');
  await p.screenshot({ path: OUT + 'library-your-courses.png', fullPage: true });
  // the topics still work, and the locked course shows locked there
  await p.locator('.elb-chip', { hasText: 'Kashmir' }).click();
  assert.equal(await p.locator('.elb-h1').innerText(), 'Kashmir Śaivism & Tantra');
  assert.equal(await p.locator('.elb-card.is-locked').count(), 1);
  await p.locator('.elb-chip.elb-mine').click();
  assert.equal(await p.locator('.elb-h1').innerText(), 'Your courses');
  await ctx.close();
});

await t('one course bought: it is the first thing they see, on a phone too', async () => {
  const { p, ctx } = await open({ joined: { 'loving-kindness': true, 'shiva-sutras': false }, vw: 390 });
  assert.equal(await p.locator('.elb-h1').innerText(), 'Your courses');
  assert.deepEqual(await titles(p), ['Loving Kindness Meditation']);
  const box = await p.locator('.elb-card').first().boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 390, 'the card fits a phone');
  await p.screenshot({ path: OUT + 'library-your-courses-phone.png', fullPage: true });
  await ctx.close();
});

await t('a member with no courses opens on the first topic, with no Your courses chip', async () => {
  const { p, ctx } = await open({ joined: { 'shiva-sutras': false } });
  assert.equal(await p.locator('.elb-h1').innerText(), 'Kashmir Śaivism & Tantra');
  assert.equal(await p.locator('.elb-chip.elb-mine').count(), 0);
  await ctx.close();
});

await t('?dept=yours opens it; ?dept=Buddhism still opens a topic for a member who has courses', async () => {
  let { p, ctx } = await open({ joined: { 'tibetan-book': true }, query: '?dept=yours' });
  assert.equal(await p.locator('.elb-h1').innerText(), 'Your courses'); await ctx.close();
  ({ p, ctx } = await open({ joined: { 'tibetan-book': true }, query: '?dept=Buddhism' }));
  assert.equal(await p.locator('.elb-h1').innerText(), 'Buddhism'); await ctx.close();
});

await b.close();
assert.deepEqual(errs, [], 'no page errors');
console.log(`all ${n} passed`);
