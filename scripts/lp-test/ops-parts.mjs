// Access for program parts sold one by one (lib/purchases/opsparts.js), with a stand-in database, sheet, Circle, Kit and Resend.
// Nothing real is contacted. node --import ./scripts/ce-test/register.mjs scripts/lp-test/ops-parts.mjs
process.env.REVALIDATE_SECRET ||= 'test-secret';
Object.assign(process.env, { KIT_API_KEY: 'x', CIRCLE_API_TOKEN: 'x', RESEND_API_KEY: 'x', KIT_BASE: 'https://kit.test/v4', RESEND_BASE: 'https://resend.test', DATABASE_URL: '' });
let calls = [];
globalThis.fetch = async (u, o = {}) => {
  const url = String(u), body = o.body ? JSON.parse(o.body) : null, method = o.method || 'GET';
  calls.push({ url, method, body });
  const j = url.includes('/community_member') && method === 'GET' ? { id: 1, email: 'a@b.co' } : url.includes('/tags') && method === 'GET' ? { tags: [], pagination: {} }
    : url.endsWith('/tags') ? { tag: { id: 555 } } : url.includes('/subscribers') ? { subscriber: { id: 9 } } : {};
  return new Response(JSON.stringify(j), { status: 200, headers: { 'Content-Type': 'application/json' } });
};
const S = await import('../../lib/purchases/stripecourse.js'), P = await import('../../lib/purchases/opsparts.js');
let bad = 0, good = 0;
const ck = (n, c, extra = '') => { if (c) { good++; console.log('ok  ', n); } else { bad++; console.log('FAIL', n, extra); } };

const entries = { 'kali-one': { title: 'Kālī, part one', series: 'kali-one', circle_course_id: '111', stripe_checkout: { url: 'https://buy.test/1' } },
  'kali-two': { title: 'Kālī, part two', series: 'kali-two', stripe_checkout: { url: 'https://buy.test/2' } } };
const tabs = { 'Circle Groups': [{ offering: 'kali-one', circle_event_space_id: '222' }], 'Program Emails': [{ series: 'kali-one', enrolled_tag: 'Enrolled · Kālī one', tag_id: '777', welcome_state: 'on' }] };
const runs = new Map();
S._setSql(async (parts, ...v) => {
  const q = parts.join('?');
  if (q.includes('INSERT INTO stripe_course_runs')) { const id = v[0]; if (runs.get(id) && runs.get(id) !== 'failed') return []; runs.set(id, 'running'); return [{ id }]; }
  if (q.includes('UPDATE stripe_course_runs')) runs.set(v[2], v[0]);
  return [];
});
P._setSources({ sql: async (parts, ...v) => parts.join('?').includes('stripe_checkout') ? Object.entries(entries).map(([id, d]) => ({ data: { offering_id: id, ...d } })) : entries[v[0]] ? [{ data: entries[v[0]] }] : [], tab: async n => tabs[n] });

// Exactly the fields ep-ops puts on a part's payment link (lib/ops/partcheckouts.js checkoutFor)
const linkData = (course, over = {}) => ({ kind: 'course', course, ops_part: '1', space: '111', title: entries[course]?.title || 'A part', amount: '79.00', ops_key: `ep_part_${course}_7900`, ops_program: 'kali', ...over });
const sale = (id, course, extra = {}) => ({ id, object: 'checkout.session', status: 'complete', payment_status: 'paid', amount_total: 7900, created: 1797400000,
  customer_details: { email: 'a@b.co', name: 'A B' }, metadata: linkData(course), ...extra });
const spaces = () => calls.filter(c => c.url.includes('/space_members') && c.method === 'POST').map(c => c.body.space_id);
const tagged = () => calls.filter(c => /\/tags\/\d+\/subscribers/.test(c.url)).map(c => Number(c.url.match(/tags\/(\d+)/)[1]));
const mails = () => calls.filter(c => c.url.startsWith('https://resend.test'));

let r = await S.fulfil(sale('cs_1', 'kali-one'));
ck('a mapped part: both Circle spaces', spaces().join() === '111,222', spaces().join());
ck('a mapped part: the Enrolled tag and the Purchased tag, no email to staff', tagged().join() === '777,555' && !r.failed.length && !mails().length, JSON.stringify([tagged(), r]));
ck('the price paid is the session total', S.readSession(sale('cs_1', 'kali-one'), P.partItem({ offering_id: 'kali-one', ...entries['kali-one'] }, [], []).item).cents === 7900);
calls = []; r = await S.fulfil(sale('cs_1', 'kali-one'));
ck('a repeat of the same payment does nothing', r.skipped === 'already handled' && !calls.length);

calls = []; r = await S.fulfil(sale('cs_2', 'kali-two'));
ck('no Enrolled tag yet: the link’s space is given, marked failed and staff emailed', r.failed.map(f => f.kind).join() === 'kit' && spaces().join() === '111' && mails().length === 1 && runs.get('cs_2') === 'failed', JSON.stringify(r));
calls = []; r = await S.fulfil(sale('cs_8', 'kali-two', { metadata: linkData('kali-two', { space: '' }) }));
ck('no space anywhere: failed for Circle too, nothing added to Circle', r.failed.map(f => f.kind).join() === 'circle,kit' && !spaces().length && mails().length === 1);
calls = []; tabs['Circle Groups'].push({ offering: 'kali-two', circle_home_space_id: '333' }); tabs['Program Emails'].push({ series: 'kali-two', enrolled_tag: 'Enrolled · Kālī two', tag_id: '888', welcome_state: 'on' });
r = await S.fulfil(sale('cs_2', 'kali-two'));
ck('fixed in Ops, the retry gives it', !r.failed.length && spaces().join() === '333' && tagged().includes(888) && !mails().length, JSON.stringify(r));

calls = [];
r = await S.fulfil(sale('cs_3', 'gone'));
ck('a part with no entry: the link’s space and tag are given, marked failed, staff emailed', spaces().join() === '111' && tagged().join() === '555' && r.failed.some(f => f.kind === 'entry') && mails().length === 1, JSON.stringify(r));
calls = []; await S.fulfil(sale('cs_4', 'two-tongues'));
ck('an Ops part is never read from the website’s own list, even with the same name', spaces().join() === '111' && calls.some(c => c.body?.name === 'Purchased: A part') && !calls.some(c => String(c.body?.name).includes('Open Session')));
calls = []; const was = entries['kali-one'].title; entries['kali-one'].title = 'Renamed';
await S.fulfil(sale('cs_7', 'kali-one', { metadata: linkData('kali-one', { title: was }) }));
ck('renamed after the checkout was made: the tag keeps the name on the link', calls.some(c => c.body?.name === `Purchased: ${was}`) && !calls.some(c => c.body?.name === 'Purchased: Renamed'));
entries['kali-one'].title = was;
calls = []; r = await S.fulfil({ ...sale('cs_5', 'nothing-here'), metadata: { kind: 'course', course: 'nothing-here' } });
ck('an unknown course checkout: failed and staff emailed', r.failed?.length === 1 && mails().length === 1);
calls = []; r = await S.fulfil(sale('cs_6', 'kali-one', { payment_status: 'unpaid' }));
ck('unpaid: nothing', r.skipped === 'not paid' && !calls.length);
const check = await P.checkParts();
ck('the check lists each part and what is missing', check.length === 2 && check.every(p => !p.problems.length));
console.log(`\n${good} ok, ${bad} failed`);
process.exit(bad ? 1 : 0);
