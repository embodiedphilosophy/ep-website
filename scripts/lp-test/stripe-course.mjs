// Our own Stripe checkout for pay-what-you-can courses (lib/purchases/stripecourse.js): the switch, the amount rules, the session we
// ask Stripe for, and reading a paid session back. Nothing real is contacted (no Stripe, Circle, Kit or database calls).
// node --import ./scripts/ce-test/register.mjs scripts/lp-test/stripe-course.mjs
process.env.REVALIDATE_SECRET ||= 'test-secret';
const S = await import('../../lib/purchases/stripecourse.js'), F = await import('../../lib/learn/funnels.js');
let bad = 0, good = 0;
const ck = (n, c, extra = '') => { if (c) { good++; console.log('ok  ', n); } else { bad++; console.log('FAIL', n, extra); } };
const f = F.funnel('embodied-anatomy');

// The switch: only with a Stripe key AND the course named, and only for courses that know their Circle space and Kit name
ck('on from the code (Dec 26 2026)', S.usesStripeCheckout('embodied-anatomy', { STRIPE_SECRET_KEY: 'x' }));
ck('off without a Stripe key', !S.usesStripeCheckout('embodied-anatomy', { STRIPE_COURSE_CHECKOUT: 'embodied-anatomy' }));
ck('on when named', S.usesStripeCheckout('embodied-anatomy', { STRIPE_SECRET_KEY: 'x', STRIPE_COURSE_CHECKOUT: 'dream-yoga, embodied-anatomy' }));
ck('a course without its Circle space stays on Kit even if named', !S.usesStripeCheckout('dream-yoga', { STRIPE_SECRET_KEY: 'x', STRIPE_COURSE_CHECKOUT: 'dream-yoga' }));

// Amounts
ck('$79 → 7900 cents', S.checkAmount(f, 79).cents === 7900);
ck('"$27.50" → 2750', S.checkAmount(f, '$27.50').cents === 2750);
ck('below the lowest is refused', !!S.checkAmount(f, 0.5).error && !!S.checkAmount(f, 0).error);
ck('a $5-minimum course refuses $3', !!S.checkAmount({ ...f, min: 5 }, 3).error && S.checkAmount({ ...f, min: 5 }, 5).cents === 500);
ck('nonsense is refused', !!S.checkAmount(f, 'abc').error && !!S.checkAmount(f, -4).error);
ck('over $2000 is refused', !!S.checkAmount(f, 2500).error);

// The session
const b = S.sessionBody({ f, cents: 7900, bump: true, email: 'a@b.co', utm: { utm_campaign: 'EA-Ads', utm_source: 'facebook', utm_content: 'has spaces <x>' }, origin: 'https://www.embodiedphilosophy.com' });
ck('older callers (bump: true): Part 1 at the chosen amount and the Toolkit at $147, Part 2 not charged beside it', b.line_items.length === 2 && b.line_items[0].price_data.unit_amount === 7900 && b.line_items[1].price_data.unit_amount === 14700);
ck('one payment, the buyer’s email', b.mode === 'payment' && b.customer_email === 'a@b.co');
ck('metadata says what was bought', b.metadata.kind === 'course' && b.metadata.course === 'embodied-anatomy' && b.metadata.amount === '79.00' && b.metadata.bump === '1' && b.metadata.bump_cents === '14700');
ck('campaign tags kept only when tag-shaped (lower case)', b.metadata.utm_campaign === 'ea-ads' && b.metadata.utm_source === 'facebook' && !('utm_content' in b.metadata));
ck('back to the thank-you page with the session id', b.success_url === 'https://www.embodiedphilosophy.com/welcome/embodied-anatomy?s={CHECKOUT_SESSION_ID}' && b.cancel_url.endsWith('/lp/embodied-anatomy#join'));
const nb = S.sessionBody({ f, cents: 2700, bump: false, email: 'a@b.co' });
ck('no tick: one line, bump 0', nb.line_items.length === 1 && nb.metadata.bump === '0' && nb.metadata.bump_cents === '0');

// Reading a session back
const sess = { id: 'cs_test_1', object: 'checkout.session', status: 'complete', payment_status: 'paid', amount_total: 22600, created: 1797400000, customer_details: { email: 'Buyer@Example.com', name: 'A B' }, metadata: b.metadata };
const r = S.readSession(sess);
ck('paid session read: course, email lower-cased, amounts, bump', r.f.slug === 'embodied-anatomy' && r.email === 'buyer@example.com' && r.cents === 7900 && r.bump && r.bumpCents === 14700 && r.total === 226);
ck('isPaid', S.isPaid(sess) && !S.isPaid({ ...sess, payment_status: 'unpaid' }) && !S.isPaid({ ...sess, status: 'open' }));
ck('a retreat session is not a course', S.readSession({ ...sess, metadata: { booking: 'B1' } }) === null);
ck('fulfil skips what isn’t a paid course checkout, before touching anything', (await S.fulfil({ ...sess, metadata: { booking: 'B1' } })).skipped === 'not a course checkout' && (await S.fulfil({ ...sess, payment_status: 'unpaid' })).skipped === 'not paid');
const k1 = S.numericKey('cs_test_1'), k2 = S.numericKey('cs_test_2');
ck('purchase key: stable, distinct, a safe whole number above Kit’s ids', k1 === S.numericKey('cs_test_1') && k1 !== k2 && Number.isSafeInteger(k1) && k1 > 1e15);
ck('the thank-you back-up ignores anything that isn’t a session id', (await S.sessionForThanks('embodied-anatomy', 'not-a-session')) === null);

// Embodied Anatomy in two parts (Dec 26 2026): Part 1 pay what you can, Part 2 $79, the Toolkit a separate extra that already holds both
{
  const it = S.itemFor('embodied-anatomy'), sum = x => x.line_items.reduce((t, l) => t + l.price_data.unit_amount, 0);
  const mk = bumps => S.sessionBody({ item: it, cents: 500, bumps, email: 'a@b.co' });
  const back = (s, total) => S.readSession({ id: 'cs_p', status: 'complete', payment_status: 'paid', amount_total: total, created: 1797400000, customer_details: { email: 'x@y.co' }, metadata: s.metadata });
  const spacesOf = r => [...new Set([r.item.space, ...r.bumps.flatMap(b => [b.space, ...(b.spaces || [])])])].sort().join();
  ck('Part 1 alone: $5, its own Circle course and not the full one', sum(mk([])) === 500 && spacesOf(back(mk([]), 500)) === '2999052');
  ck('Part 1 + Part 2: $84, and the full course opens', sum(mk(['part2'])) === 8400 && spacesOf(back(mk(['part2']), 8400)) === '2956179,2999052');
  ck('Part 1 + the Toolkit: $152, and the full course opens too', sum(mk(['offer'])) === 15200 && spacesOf(back(mk(['offer']), 15200)) === '2956179,2988101,2999052');
  ck('both ticked: Part 2 is never charged beside the Toolkit', sum(mk(['part2', 'offer'])) === 15200 && mk(['part2', 'offer']).metadata.bumps === 'offer');
  const p = S.itemFor('embodied-anatomy-part-2');
  ck('Part 2 on its own: $79 exactly, the full course, back to the same thank-you page', p.min === 79 && p.max === 79 && p.space === 2956179 && p.partOf === 'embodied-anatomy' && p.success.startsWith('/welcome/embodied-anatomy?s='));
  ck('no other course has a Part 2', S.itemFor('dream-yoga-part-2') === null && !S.itemFor('subtle-alignment').bumps.some(b => b.key === 'part2'));
  const W = await import('../../lib/learn/pwycwindows.js');
  ck('pay what you can all year: its window rows are not used, the others are', W.withoutAlways([{ slug: 'embodied-anatomy' }, { slug: 'dream-yoga' }]).map(w => w.slug).join() === 'dream-yoga');
}

// Meditation Resolution (an event): free allowed, several bumps, its own pages
const mr = S.itemFor('meditation-resolution');
ck('MedRes: on only when named (no Circle space needed)', S.usesStripeCheckout('meditation-resolution', { STRIPE_SECRET_KEY: 'x', STRIPE_COURSE_CHECKOUT: 'meditation-resolution' }) && !S.usesStripeCheckout('meditation-resolution', { STRIPE_SECRET_KEY: 'x' }));
ck('MedRes: $0 is a free place; 50¢ is refused; $27 is fine', S.checkAmount(mr, 0).cents === 0 && !!S.checkAmount(mr, 0.5).error && S.checkAmount(mr, 27).cents === 2700);
ck('MedRes: every place, paid or free, joins its Circle space', mr.space === 2991743 && mr.free === true);
ck('a course still refuses $0', !!S.checkAmount(f, 0).error);
const prices = { hamsa: 'price_h', chakra: 'price_c', yp: 'price_y' };
const mb = S.sessionBody({ item: mr, cents: 2700, bumps: ['hamsa', 'yp'], email: 'a@b.co', origin: 'https://www.embodiedphilosophy.com' });
ck('MedRes: the place plus the add-ons ticked on our page, as line items (no Stripe optional items)', mb.line_items.length === 3 && mb.line_items[0].price_data.unit_amount === 2700 && mb.line_items[1].price_data.unit_amount === 4700 && mb.line_items[2].price_data.unit_amount === 12700 && !('optional_items' in mb) && mb.metadata.bumps === 'hamsa,yp' && mb.metadata.bump_cents === '17400');
ck('MedRes: back to its thank-you page with the session id', mb.success_url === 'https://www.embodiedphilosophy.com/lp/meditation-resolution/thanks?s={CHECKOUT_SESSION_ID}' && mb.cancel_url.endsWith('/lp/meditation-resolution#join'));
ck('lookup keys: stable and Stripe-safe', S.lookupKey(mr, mr.bumps[0]) === 'ep_meditation_resolution_hamsa_4700');
const lines = { data: [{ price: { lookup_key: null } }, { price: { lookup_key: S.lookupKey(mr, mr.bumps[0]) } }, { price: { lookup_key: S.lookupKey(mr, mr.bumps[2]) } }] };
const mr2 = S.readSession({ id: 'cs_m', status: 'complete', payment_status: 'paid', amount_total: 20100, created: 1797400000, customer_details: { email: 'x@y.co' }, metadata: { ...mb.metadata, bumps: '', bump: '0', bump_cents: '0' }, line_items: lines });
ck('an older MedRes session (add-ons added on Stripe’s page) still read back from its line items (Haṃsa + certificate)', mr2.item.slug === 'meditation-resolution' && mr2.bumps.map(b => b.key).join() === 'hamsa,yp' && mr2.bumpCents === 17400 && mr2.f === null);
const mr3 = S.readSession({ id: 'cs_n', status: 'complete', payment_status: 'paid', amount_total: 20100, created: 1797400000, customer_details: { email: 'x@y.co' }, metadata: mb.metadata });
ck('a new MedRes session read back from its metadata (Haṃsa + certificate)', mr3.bumps.map(b => b.key).join() === 'hamsa,yp' && mr3.bumpCents === 17400);
ck('a course keeps its own tick-box (no optional items)', !('optional_items' in S.sessionBody({ f, cents: 7900, bump: true, email: 'a@b.co' })));

// Open Sessions (Two Tongues): $79 seat (then the recording in the library for a week, no Circle), all eight $497 in all, the YP certificate $197.
// Dec 20 2026: earlier sessions are no longer sold one by one (their recordings come with all eight). The library's own tests: lp-test/library.mjs
const ot = S.itemFor('two-tongues');
ck('Two Tongues is an Open Session item, with no Circle space for the seat', ot && ot.kind === 'event' && ot.title === 'Two Tongues · Open Session (Sat Feb 6)' && !ot.space && ot.credit === false);
ck('the Open Sessions switch turns it on, and only for Open Sessions', S.usesStripeCheckout('two-tongues', { STRIPE_SECRET_KEY: 'x', STRIPE_OPEN_SESSIONS: 'two-tongues' }) && !S.usesStripeCheckout('dream-yoga', { STRIPE_SECRET_KEY: 'x', STRIPE_OPEN_SESSIONS: 'embodied-anatomy' }));
ck('on only when named', !S.usesStripeCheckout('two-tongues', { STRIPE_SECRET_KEY: 'x' }) && S.usesStripeCheckout('two-tongues', { STRIPE_SECRET_KEY: 'x', STRIPE_COURSE_CHECKOUT: 'two-tongues' }));
ck('the seat is $79, no more and no less', S.checkAmount(ot, 79).cents === 7900 && !!S.checkAmount(ot, 5).error && !!S.checkAmount(ot, 80).error);
ck('no single earlier recordings', !ot.bumps.some(b => b.inAll));
ck('Kit tag matches what a Circle purchase gives', ot.tagNames[0] === 'Purchased: Two Tongues · Open Session (Sat Feb 6)');
const oa = S.sessionBody({ item: ot, cents: 7900, bumps: ['all', 'yp'], email: 'a@b.co', origin: 'https://www.embodiedphilosophy.com' });
ck('all eight + certificate = $79 + $418 + $197 = $694', oa.line_items.reduce((t, l) => t + l.price_data.unit_amount, 0) === 69400 && oa.metadata.bumps === 'all,yp');
ck('all eight carries the tags of the other seven sessions and the series tag', ot.bumps.find(b => b.key === 'all').tagNames.length === 8);
ck('after paying: into the library', oa.success_url.includes('/api/library/enter?s=') && oa.cancel_url.endsWith('/lp/two-tongues'));
const or = S.readSession({ id: 'cs_o', status: 'complete', payment_status: 'paid', amount_total: 69400, created: 1797400000, customer_details: { email: 'x@y.co' }, metadata: oa.metadata });
ck('read back: all eight + certificate', or.bumps.map(b => b.key).join() === 'all,yp');
ck('Grace & Initiation cancels back to its landing page', S.itemFor('grace-and-initiation').cancel === '/lp/grace-and-initiation');

console.log(bad ? `FAIL ${bad} of ${good + bad}` : `ok all ${good}`);
// Dec 21 2026: Śiva Sūtras is switched on in the code (FUNNELS['shiva-sutras'].stripe), whatever the Vercel setting says
{
  const S2 = await import('../../lib/purchases/stripecourse.js');
  console.log((S2.usesStripeCheckout('shiva-sutras', { STRIPE_SECRET_KEY: 'x', STRIPE_COURSE_CHECKOUT: '' }) ? 'ok  ' : 'FAIL') + ' shiva-sutras: on from the code');
  console.log((!S2.usesStripeCheckout('shiva-sutras', { STRIPE_COURSE_CHECKOUT: '' }) ? 'ok  ' : 'FAIL') + ' shiva-sutras: still off without a Stripe key');
  console.log((!S2.usesStripeCheckout('dream-yoga', { STRIPE_SECRET_KEY: 'x', STRIPE_COURSE_CHECKOUT: '' }) ? 'ok  ' : 'FAIL') + ' other courses: unchanged (off unless named)');
}
process.exit(bad ? 1 : 0);
