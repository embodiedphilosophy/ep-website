// Wisdom School lecture tickets (lib/lectures/tickets.js, lib/lectures/emails.js, and their part of lib/purchases/stripecourse.js):
// the switch, which lectures sell, the price, the Stripe session, reading it back, the replay key and window, and which emails are due.
// Nothing real is contacted. node --import ./scripts/ce-test/register.mjs scripts/lp-test/lecture-tickets.mjs
process.env.REVALIDATE_SECRET ||= 'test-secret';
const env = { CRON_SECRET: 'cron-test', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_COURSE_CHECKOUT: 'two-tongues, lectures' };
Object.assign(process.env, { CRON_SECRET: env.CRON_SECRET });
const T = await import('../../lib/lectures/tickets.js'), S = await import('../../lib/purchases/stripecourse.js'), E = await import('../../lib/lectures/emails.js');
let bad = 0, good = 0;
const ck = (n, c, extra = '') => { if (c) { good++; console.log('ok  ', n); } else { bad++; console.log('FAIL', n, extra); } };
const H = 3600e3, D = 24 * H;

const row = { sched_id: 'E053', track: 'WSML', date: '2027-01-12', time: '7pm ET', duration_minutes: '90', title: 'The Scattered Mind', public_title: 'The Scattered Mind in the Modern World',
  teachers: 'Joe Loizzo', access: 'Members', status: 'Not started' };
const start = T.startOf(row), end = T.endOf(row), closes = T.replayClosesAt(row);

// The switch
ck('off without "lectures"', !S.usesStripeCheckout('lecture-e053', { STRIPE_SECRET_KEY: 'x', STRIPE_COURSE_CHECKOUT: 'two-tongues' }));
ck('off without a Stripe key', !S.usesStripeCheckout('lecture-e053', { STRIPE_COURSE_CHECKOUT: 'lectures' }));
ck('on with "lectures"', S.usesStripeCheckout('lecture-e053', env) && T.ticketsOn(env));
ck('or with LECTURE_TICKETS=on alone', S.usesStripeCheckout('lecture-e053', { STRIPE_SECRET_KEY: 'x', LECTURE_TICKETS: 'on' }) && !S.usesStripeCheckout('lecture-e053', { STRIPE_SECRET_KEY: 'x', LECTURE_TICKETS: 'off' }));
ck('the other items are unchanged by "lectures"', !S.usesStripeCheckout('embodied-anatomy', env));

// Which lectures sell
ck('a monthly lecture with a time sells', T.sellsTicket(row));
ck('no time yet → no ticket', !T.sellsTicket({ ...row, time: '' }));
ck('a seminar track doesn’t sell', !T.sellsTicket({ ...row, track: 'WSQ' }));
ck('cancelled doesn’t sell', !T.sellsTicket({ ...row, status: 'Cancelled' }));
ck('on sale until the start only', T.onSale(row, start - 60000) && !T.onSale(row, start + 1000));
ck('7pm ET on Jan 12 is midnight UTC', new Date(start).toISOString() === '2027-01-13T00:00:00.000Z');

// Price
ck('the usual price is $17', T.priceOf(row) === 17);
ck('a price in the Access column wins', T.priceOf({ ...row, access: 'Members, or $25 to join live' }) === 25);

// The item and the Stripe session
const it = T.lectureItem('E053', row);
ck('slug round-trips', it.slug === 'lecture-e053' && T.lectureIdOf('lecture-e053') === 'E053' && S.itemFor('lecture-e053').lecture === 'E053');
ck('fixed price: $17 only', !S.checkAmount(it, 17).error && !!S.checkAmount(it, 5).error && !!S.checkAmount(it, 30).error);
ck('three add-ons from the config', it.bumps.map(b => `${b.key}:${b.cents}`).join() === 'hamsa:4700,pilgrimage:9700,yp:19700');
ck('the ticket tag names the lecture', it.tagNames[0] === 'Lecture ticket · E053');
ck('add-ons have a Circle space and a tag', it.bumps.every(b => b.space && (b.tag || b.tagNames?.length)));
ck('no Circle space for the ticket itself, and no MedRes credit', !it.space && it.credit === false);
const b = S.sessionBody({ item: it, cents: 1700, bumps: ['hamsa', 'yp'], email: 'a@b.co', origin: 'https://www.embodiedphilosophy.com' });
ck('ticket + Haṃsa + certificate = $261', b.line_items.reduce((t, l) => t + l.price_data.unit_amount, 0) === 26100);
ck('Stripe shows the lecture by name and date', /Scattered Mind in the Modern World/.test(b.line_items[0].price_data.product_data.name) && /January 12/.test(b.line_items[0].price_data.product_data.description));
ck('thank-you and cancel pages', b.success_url === 'https://www.embodiedphilosophy.com/lectures/E053/thanks?s={CHECKOUT_SESSION_ID}' && b.cancel_url.endsWith('/wisdom-school?event=E053#two-ways'));
ck('the lecture’s own message on the pay button', /Zoom link arrives by email an hour before/.test(b.custom_text.submit.message));
const back = S.readSession({ id: 'cs_l', status: 'complete', payment_status: 'paid', amount_total: 26100, created: 1797400000, customer_details: { email: 'X@Y.co' }, metadata: b.metadata });
ck('read back: the lecture, $17, two add-ons', back.item.lecture === 'E053' && back.cents === 1700 && back.bumps.map(x => x.key).join() === 'hamsa,yp' && back.email === 'x@y.co');

// The replay key and window
const k = T.replayKey('E053', env);
ck('a key is made from the secret', k.length === 24 && T.keyOk('E053', k, env));
ck('the key is per lecture', !T.keyOk('E062', k, env));
ck('a wrong or missing key fails', !T.keyOk('E053', 'x'.repeat(24), env) && !T.keyOk('E053', undefined, env));
ck('no secret → no key at all', T.replayKey('E053', {}) === '' && !T.keyOk('E053', '', {}));
ck('window: early, open, closed', T.replayState(row, end - 1) === 'early' && T.replayState(row, end + H) === 'open' && T.replayState(row, closes + 1) === 'closed');
ck('closes thirty days after the end', closes - end === 30 * D);

// Which emails are due
const due = (now, made = [], hasVideo = false) => T.emailsDue({ row, now, made, hasVideo }).map(d => d.kind).join();
ck('nothing two days ahead', due(start - 2 * D) === '');
ck('the reminder the day before, for an hour before the start', due(start - 20 * H) === 'reminder' && T.emailsDue({ row, now: start - 20 * H })[0].send_at === new Date(start - H).toISOString());
ck('never a second reminder', due(start - 20 * H, ['[LECTURE-REMINDER E053]']) === '');
ck('too late for the reminder → none', due(start - 30 * 60000) === '');
ck('no replay email until the recording is found', due(end + H) === '' && due(end + H, [], true) === 'replay');
ck('never a second replay email', due(end + 2 * H, ['[LECTURE-REPLAY E053]'], true) === '');
ck('last-day email only after a replay email', due(closes - 26 * H, [], true) === 'replay' && due(closes - 26 * H, ['[LECTURE-REPLAY E053]']) === 'lastday');
ck('no last-day email once it’s closed', due(closes + H, ['[LECTURE-REPLAY E053]']) === '');
ck('a lecture without a time gets no emails', T.emailsDue({ row: { ...row, time: '' }, now: start - 20 * H }).length === 0);

// The emails
const facts = { id: 'E053', title: 'The Scattered Mind in the Modern World', teachers: 'Joe Loizzo', timeText: '7pm ET', zoom: 'https://zoom.us/j/1', replayUrl: 'https://x/lectures/E053/replay?k=abc', closes: 'Wednesday, January 20', days: 7, joinUrl: 'https://ss/checkout/wisdom-school', price: '$27' };
for (const kind of ['reminder', 'replay', 'lastday']) {
  const e = E.buildLectureEmail(kind, facts);
  ck(`${kind} email has subject, preview and content`, e.subject && e.preview_text && e.content.length > 500);
}
ck('the reminder carries the Zoom link', E.buildLectureEmail('reminder', facts).content.includes('https://zoom.us/j/1'));
ck('the replay and last-day emails carry the replay link and the join link', ['replay', 'lastday'].every(k2 => { const c = E.buildLectureEmail(k2, facts).content; return c.includes(facts.replayUrl) && c.includes(facts.joinUrl); }));
ck('titles are escaped', E.buildLectureEmail('replay', { ...facts, title: '<b>x</b>' }).content.includes('&lt;b&gt;'));

console.log(bad ? `FAIL: ${bad} of ${good + bad}` : `all ${good} passed`);
process.exit(bad ? 1 : 0);
