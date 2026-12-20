// No network: the retreat booking rules (lib/retreat/rules.js) with synthetic places, bookings and Kit payloads.
// node scripts/ops-test/retreat.mjs
import assert from 'node:assert/strict';
import { availability, takesPlace, holdLapsed, fitsInOrder, purchasesIn, productFor, findProduct, tierOn, validEmail, groupFriends, friendRows, sharedRooms, balanceOptions, planChoices, LONG_PLANS, STRIPE_RETREATS, codeDeposit, codeDiscount, discountNote, discountOf, stripePlans, stripePayments, addMonths, signOff, takesPlace as tp } from '../../lib/retreat/rules.js';
import { verifySignature } from '../../lib/retreat/stripe.js';
import crypto from 'node:crypto';
import places from '../../data/retreat-places.json' with { type: 'json' };
import checkout from '../../data/retreat-checkout.json' with { type: 'json' };

const R = 'way-of-the-waves', now = Date.parse('2027-01-10T15:00:00Z'), today = '2027-01-10';
const soon = new Date(now + 10 * 60e3).toISOString(), past = new Date(now - 60e3).toISOString();
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok', name); };
const co = checkout.map((c, i) => ({ ...c, kit_product_id: String(1000 + i), checkout_url: `https://kit.example/p/${i}` }));
const pl = places.map(p => ({ ...p })); // triple 9, double 12, private 1

t('empty retreat: every place left, early prices, open once a deposit URL exists', () => {
  const a = availability(R, pl, [], { now, today, checkout: co });
  assert.deepEqual(a.map(x => [x.room_type, x.left, x.price, x.deposit, x.open]), [['triple', 6, 2650, 750, true], ['double', 6, 2950, 750, true], ['private', 2, 3695, 750, true], ['suite', 1, 4395, 750, true]]);
  assert.equal(availability(R, pl, [], { now, today, checkout }).every(x => !x.open), true, 'no checkout URL = not open');
});

t('deposits and running holds take places; lapsed holds and cancellations do not', () => {
  const b = [
    { retreat: R, room_type: 'private', status: 'deposit paid' },
    { retreat: R, room_type: 'private', status: 'held', hold_until: soon },
    { retreat: R, room_type: 'double', status: 'held', hold_until: past },
    { retreat: R, room_type: 'double', status: 'cancelled' },
    { retreat: R, room_type: 'double', status: 'paid in full' },
    { retreat: 'other-retreat', room_type: 'double', status: 'deposit paid' },
  ];
  const a = Object.fromEntries(availability(R, pl, b, { now, today, checkout: co }).map(x => [x.room_type, x]));
  assert.equal(a.private.left, 0); assert.equal(a.private.paid, 1); assert.equal(a.private.held, 1);
  assert.equal(a.double.left, 5);
  assert.equal(holdLapsed(b[2], now), true); assert.equal(takesPlace(b[2], now), false);
});

t('two holds for the last place at once: the earlier row keeps it', () => {
  const b = [
    { _row: 2, retreat: R, room_type: 'private', status: 'deposit paid' },
    { _row: 3, retreat: R, room_type: 'private', status: 'held', hold_until: soon },
    { _row: 4, retreat: R, room_type: 'private', status: 'held', hold_until: soon },
  ];
  assert.equal(fitsInOrder(3, 'private', R, 2, b, now), true);
  assert.equal(fitsInOrder(4, 'private', R, 2, b, now), false);
});

t('early rate up to and including early_until, standard after; blank = early', () => {
  assert.equal(tierOn({ early_until: '2027-01-10' }, '2027-01-10'), 'early');
  assert.equal(tierOn({ early_until: '2027-01-10' }, '2027-01-11'), 'standard');
  assert.equal(tierOn({ early_until: '' }, '2027-03-01'), 'early');
  const a = availability(R, pl.map(p => ({ ...p, early_until: '2027-01-01' })), [], { now, today, checkout: co });
  assert.deepEqual(a.map(x => [x.tier, x.price, x.deposit]), [['standard', 2850, 750], ['standard', 3150, 750], ['standard', 3895, 750], ['standard', 4595, 750]]);
});

t('Kit purchase payloads: single purchase and batched events; unpaid ignored', () => {
  const one = purchasesIn({ purchase: { id: 77, email_address: 'Ana@Example.com ', first_name: 'Ana', status: 'paid', products: [{ pid: 1002, name: 'Deposit' }] } });
  assert.deepEqual(one.map(p => [p.id, p.email, p.name, p.products.length]), [['77', 'ana@example.com', 'Ana', 1]]);
  const many = purchasesIn({ events: [{ data: { purchase: { id: 1, email_address: 'a@x.com', products: [] } } }, { data: { purchase: { id: 2, email_address: 'b@x.com', status: 'refunded', products: [] } } }] });
  assert.deepEqual(many.map(p => p.email), ['a@x.com']);
  assert.equal(productFor(co, { pid: 1002 })?.room_type, 'triple');
  assert.equal(productFor(co, { pid: 999 }), null);
  assert.equal(findProduct(co, R, 'double', 'balance', 'standard')?.amount, '2200');
});

t('group of three: two friend emails, valid, all different', () => {
  assert.deepEqual(groupFriends([' A@x.com', 'b@x.com'], 'me@x.com').friends, ['a@x.com', 'b@x.com']);
  assert.ok(groupFriends(['a@x.com'], 'me@x.com').error, 'needs two');
  assert.ok(groupFriends(['a@x.com', 'nope'], 'me@x.com').error, 'valid');
  assert.ok(groupFriends(['a@x.com', 'A@x.com'], 'me@x.com').error, 'different from each other');
  assert.ok(groupFriends(['me@x.com', 'b@x.com'], 'Me@x.com').error, 'different from mine');
  assert.ok(groupFriends(null, 'me@x.com').error);
});

t('a group holds three triple places; its friend rows are found by the lead booking', () => {
  const lead = { booking: 'B-LEAD1', retreat: R, room_type: 'triple', status: 'held', hold_until: soon };
  const b = [lead,
    { booking: 'B-F1', retreat: R, room_type: 'triple', status: 'held', hold_until: soon, roommate: 'B-LEAD1' },
    { booking: 'B-F2', retreat: R, room_type: 'triple', status: 'held', hold_until: soon, roommate: 'B-LEAD1' },
    { booking: 'B-X', retreat: R, room_type: 'triple', status: 'deposit paid', roommate: 'B-LEAD1' }];
  assert.deepEqual(friendRows(b, lead).map(x => x.booking), ['B-F1', 'B-F2'], 'only friends still held');
  const a = availability(R, pl, b.slice(0, 3), { now, today, checkout: co }).find(x => x.room_type === 'triple');
  assert.deepEqual([a.groupRooms, a.soloLeft], [1, 3], 'one group takes a triple; the other is open to friends or solo guests');
});

t('triples: every triple has three beds; solo guests fill rooms together, groups take whole rooms', () => {
  const solo = n => Array.from({ length: n }, (_, i) => ({ booking: `B-S${i}`, room_type: 'triple', status: 'deposit paid' }));
  const grp = id => [{ booking: id, roommate: 'x@y.z, w@y.z', status: 'deposit paid' }, { booking: id + 'a', roommate: id, status: 'held' }, { booking: id + 'b', roommate: id, status: 'held' }];
  const r = (c) => { const x = sharedRooms(c, 9, 'triple'); return [x.groupRooms, x.soloLeft, x.ok]; };
  assert.deepEqual(r([]), [3, 9, true]);
  assert.deepEqual(r(solo(1)), [2, 8, true], 'a solo guest starts a room for solos');
  assert.deepEqual(r(solo(3)), [2, 6, true]);
  assert.deepEqual(r([...grp('B-G1'), ...grp('B-G2')]), [1, 3, true]);
  assert.deepEqual(r([...grp('B-G1'), ...grp('B-G2'), ...solo(1)]), [0, 2, true]);
  assert.deepEqual(r([...grp('B-G1'), ...grp('B-G2'), ...grp('B-G3')]), [0, 0, true], 'three groups fill all rooms');
  assert.equal(sharedRooms([...grp('B-G1'), ...grp('B-G2'), ...grp('B-G3'), ...solo(1)], 9, 'triple').ok, false, 'no room left for a solo guest');
  assert.equal(sharedRooms(solo(10), 9, 'triple').ok, false, 'no more than nine places');
});

t('doubles: pairs take whole rooms, solo guests pair up in the rest', () => {
  const solo = n => Array.from({ length: n }, (_, i) => ({ booking: `B-S${i}`, status: 'deposit paid' }));
  const pair = id => [{ booking: id, roommate: 'p@y.z', status: 'deposit paid' }, { booking: id + 'a', roommate: id, status: 'held' }];
  const r = c => { const x = sharedRooms(c, 12, 'double'); return [x.groupRooms, x.soloLeft, x.ok]; };
  assert.deepEqual(r([]), [6, 12, true]);
  assert.deepEqual(r(solo(1)), [5, 11, true], 'one solo guest leaves the other bed in their room for a solo guest');
  assert.deepEqual(r([...pair('B-P1'), ...solo(3)]), [3, 7, true]);
  assert.deepEqual(r([...pair('B-P1'), ...pair('B-P2'), ...pair('B-P3'), ...pair('B-P4'), ...pair('B-P5'), ...solo(1)]), [0, 1, true]);
  assert.equal(sharedRooms([...pair('B-P1'), ...pair('B-P2'), ...pair('B-P3'), ...pair('B-P4'), ...pair('B-P5'), ...solo(3)], 12, 'double').ok, false);
  assert.deepEqual(groupFriends(['p@x.com'], 'me@x.com', 2).friends, ['p@x.com']);
  assert.ok(groupFriends(['p@x.com', 'q@x.com'], 'me@x.com', 2).error);
});

t('payment plans: offered only when the last monthly payment lands by the due date', () => {
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2026-11-29', 2), '2027-01-29');
  const b = { retreat: R, room_type: 'double', tier: 'early' }, due = '2027-02-15';
  const ns = today => balanceOptions(co, b, { today, due }).map(o => o.n);
  assert.deepEqual(ns('2026-11-29'), [1, 2, 3]);
  assert.deepEqual(ns('2026-12-15'), [1, 2, 3], 'Dec 15, Jan 15, Feb 15');
  assert.deepEqual(ns('2026-12-16'), [1, 2]);
  assert.deepEqual(ns('2027-01-15'), [1, 2]);
  assert.deepEqual(ns('2027-01-16'), [1]);
  assert.deepEqual(ns('2027-03-01'), [1], 'late bookings pay in full');
  const three = balanceOptions(co, b, { today: '2026-11-29', due }).find(o => o.n === 3);
  assert.equal(three.amount, 2000); assert.equal(three.each, 666.67); assert.equal(three.last, '2027-01-29');
  assert.equal(tp({ status: 'on payment plan' }), true, 'a plan keeps the place');
});

t('Being With the Heart: shared rooms book whole by two, glamping tents (dorm) and private rooms one per place, untiered checkout', () => {
  const H = 'being-with-the-heart';
  const rooms = availability(H, pl, [], { now, today, checkout: co });
  assert.deepEqual(rooms.map(r => r.room_type), ['dorm', 'shared', 'private', 'ensuite']);
  const shared = rooms.find(r => r.room_type === 'shared');
  assert.equal(shared.groupSize, 2); assert.equal(shared.rooms, 4); assert.equal(shared.groupRooms, 4); assert.equal(shared.soloLeft, 8);
  assert.equal(rooms.find(r => r.room_type === 'dorm').groupSize, undefined, 'dorm beds are solo only');
  assert.equal(shared.deposit, 500); assert.equal(shared.open, true, 'an untiered deposit row opens the room type');
  const b = { retreat: H, room_type: 'shared', tier: 'early' };
  assert.deepEqual(balanceOptions(co, b, { today: '2027-01-10', due: '2027-06-01' }).map(o => [o.n, o.amount]), [[1, 1597], [2, 1597], [3, 1597], [6, 1596.96]]);
  assert.match(signOff(H), /Nataraj/); assert.match(signOff(R), /Patricia/);
});

t('plan choices before checkout: in full, then every plan that finishes by the due date', () => {
  assert.deepEqual(planChoices(2000, '2026-11-29', '2027-02-15').map(o => [o.n, o.each, o.dates.at(-1) || '']), [[1, 2000, ''], [2, 1000, '2026-12-29'], [3, 666.67, '2027-01-29']]);
  assert.deepEqual(planChoices(2000, '2027-01-20', '2027-02-15').map(o => o.n), [1]);
  assert.deepEqual(planChoices(2000, '2026-11-29', '').map(o => o.n), [1], 'no due date: in full only');
});

t('Stripe plans: deposit today, then 1–3 monthly payments ending on the due date', () => {
  const ps = (today, due = '2027-02-15') => stripePlans(2750, 750, today, due).map(o => [o.n, o.each, o.dates.join(' ')]);
  assert.deepEqual(ps('2026-11-29'), [[0, 0, ''], [1, 2000, '2027-02-15'], [2, 1000, '2027-01-15 2027-02-15'], [3, 666.66, '2026-12-15 2027-01-15 2027-02-15']], 'rounded down: never more than the price');
  assert.deepEqual(ps('2026-12-13').map(o => o[0]), [0, 1, 2], 'Dec 15 is too soon after a Dec 13 booking');
  assert.deepEqual(ps('2027-02-10').map(o => o[0]), [0, 1]);
  assert.deepEqual(ps('2027-02-14').map(o => o[0]), [0], 'too late for a plan: pay in full');
  assert.equal(stripePayments('stripe:2'), 2); assert.equal(stripePayments('2'), null); assert.equal(stripePayments('stripe:0'), 0);
});

t('Stripe webhook signature', () => {
  const secret = 'whsec_test', body = '{"a":1}', ts = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex');
  assert.equal(verifySignature(body, `t=${ts},v1=${sig}`, secret), true);
  assert.equal(verifySignature(body + ' ', `t=${ts},v1=${sig}`, secret), false, 'body changed');
  assert.equal(verifySignature(body, `t=${ts - 3600},v1=${crypto.createHmac('sha256', secret).update(`${ts - 3600}.${body}`).digest('hex')}`, secret), false, 'too old');
  assert.equal(verifySignature(body, '', secret), false);
});

t('Being With the Heart: a 6-month plan that finishes by July 15, alongside 2 and 3 by the due date', () => {
  const H = 'being-with-the-heart';
  assert.deepEqual(planChoices(1597, '2026-11-29', '2027-06-01', H).map(o => [o.n, o.each, o.dates.at(-1) || '']), [[1, 1597, ''], [2, 798.5, '2026-12-29'], [3, 532.33, '2027-01-29'], [6, 266.16, '2027-04-29']]);
  assert.deepEqual(planChoices(1597, '2027-03-01', '2027-06-01', H).map(o => o.n), [1, 2, 3], 'Mar 1: 6 payments would end Aug 1');
  assert.deepEqual(planChoices(1597, '2027-04-20', '2027-06-01', H).map(o => o.n), [1, 2], 'Apr 20: 3 payments would end Jun 20');
  assert.deepEqual(planChoices(1597, '2027-01-15', '2027-06-01', H).map(o => o.n), [1, 2, 3, 6], 'Jan 15: 6 payments end Jun 15');
  assert.deepEqual(planChoices(1000, '2026-11-29', '2027-02-15', 'way-of-the-waves').map(o => o.n), [1, 2, 3], 'other retreats: no 6-month plan');
  const b = { retreat: H, room_type: 'shared', tier: 'early' };
  assert.deepEqual(balanceOptions(checkout, b, { today: '2027-01-15', due: '2027-06-01' }).map(o => [o.n, o.amount, o.each]), [[1, 1597, 1597], [2, 1597, 798.5], [3, 1597, 532.33], [6, 1596.96, 266.16]]);
  assert.equal(balanceOptions(checkout, b, { today: '2027-03-01', due: '2027-06-01' }).some(o => o.n === 6), false);
  assert.equal(LONG_PLANS[H].until, '2027-07-15');
});

t('Being With the Heart on Stripe: deposit now, then 1–3 payments ending June 1 or 6 ending July 15, in one checkout', () => {
  const H = 'being-with-the-heart';
  const plans = stripePlans(2097, 500, '2026-11-29', '2027-06-01', H);
  assert.deepEqual(plans.map(o => [o.n, o.each, o.dates[0] || '', o.dates.at(-1) || '']), [[0, 0, '', ''], [1, 1597, '2027-06-01', '2027-06-01'], [2, 798.5, '2027-05-01', '2027-06-01'], [3, 532.33, '2027-04-01', '2027-06-01'], [6, 266.16, '2027-02-15', '2027-07-15']]);
  assert.deepEqual(stripePlans(2097, 500, '2027-02-14', '2027-06-01', H).map(o => o.n), [0, 1, 2, 3], 'Feb 14: the first of 6 (Feb 15) is too soon');
  assert.deepEqual(stripePlans(2097, 500, '2026-11-29', '2027-02-15').map(o => o.n), [0, 1, 2, 3], 'Way of the Waves unchanged');
  assert.ok(STRIPE_RETREATS.includes(H));
});

t('email check', () => { assert.equal(validEmail('a@b.co'), true); assert.equal(validEmail('nope'), false); });

t('a private deposit code lowers the deposit only for that code; the price and the public deposit stay the same', () => {
  const withCode = [...co, { retreat: R, room_type: '', kind: 'deposit', tier: 'early', amount: '500', code: 'WAVES500', publish: 'TRUE' }];
  const pub = availability(R, pl, [], { now, today, checkout: withCode });
  assert.deepEqual(pub.map(x => [x.deposit, x.code]), [[750, undefined], [750, undefined], [750, undefined], [750, undefined]], 'no code: $750, and the code row is never the public deposit');
  const mine = availability(R, pl, [], { now, today, checkout: withCode, code: ' waves500 ' });
  assert.deepEqual(mine.map(x => [x.room_type, x.price, x.deposit, x.depositStandard, x.code, x.open]), [['triple', 2650, 500, 750, 'WAVES500', true], ['double', 2950, 500, 750, 'WAVES500', true], ['private', 3695, 500, 750, 'WAVES500', true], ['suite', 4395, 500, 750, 'WAVES500', true]]);
  assert.equal(availability(R, pl, [], { now, today, checkout: withCode, code: 'NOPE' })[0].deposit, 750, 'wrong code: $750');
  assert.equal(codeDeposit(withCode, R, 'triple', 'standard', 'WAVES500'), null, 'early-tier code ends with the early rate');
  assert.equal(codeDeposit(withCode.map(c => c.code ? { ...c, publish: 'FALSE' } : c), R, 'triple', 'early', 'WAVES500'), null, 'Publish = No switches it off');
  const plans = stripePlans(2650, 500, today, '2027-02-15', R);
  assert.deepEqual(plans.map(o => [o.n, o.total, o.each]), [[0, 2650, 0], [1, 2650, 2150], [2, 2650, 1075]], 'same total, bigger balance');
  assert.deepEqual(findProduct(withCode, R, 'triple', 'deposit', 'early').amount, '750');
});

t('a discount code takes its amount off the price, once', () => {
  const ck = [...checkout, { retreat: 'way-of-the-waves', room_type: '', kind: 'discount', tier: '', amount: '200', code: 'ALUMNI200', publish: 'TRUE' }];
  const plain = availability('way-of-the-waves', places, [], { checkout: ck, today: '2026-12-20' });
  const coded = availability('way-of-the-waves', places, [], { checkout: ck, today: '2026-12-20', code: 'alumni200' });
  coded.forEach((r, i) => { assert.equal(r.price, Math.max(0, plain[i].price - 200)); assert.equal(r.discount, 200); assert.equal(r.code, 'ALUMNI200'); assert.equal(r.deposit, plain[i].deposit); });
  assert.equal(findProduct(ck, 'way-of-the-waves', 'triple', 'deposit', 'early').amount, '750'); // discount rows aren't products
  const note = discountNote('alumni200', '200');
  assert.equal(discountOf(`Something. ${note}`), 200);
  const soon = new Date(Date.now() + 10 * 60e3).toISOString();
  const paid = [{ retreat: 'way-of-the-waves', status: 'on payment plan', notes: note, email: 'a@x.com' }];
  const held = [{ retreat: 'way-of-the-waves', status: 'held', hold_until: soon, notes: note, email: 'a@x.com' }];
  assert.equal(codeDiscount(ck, 'way-of-the-waves', 'triple', 'ALUMNI200', paid), null);
  assert.equal(codeDiscount(ck, 'way-of-the-waves', 'triple', 'ALUMNI200', held, { email: 'b@x.com' }), null);
  assert.ok(codeDiscount(ck, 'way-of-the-waves', 'triple', 'ALUMNI200', held, { email: 'a@x.com' }));
  assert.ok(codeDiscount(ck, 'way-of-the-waves', 'triple', 'ALUMNI200', [{ ...paid[0], status: 'cancelled' }]));
  assert.equal(codeDiscount(ck, 'way-of-the-waves', 'triple', 'NOPE', []), null);
});

console.log(`\n${n} checks passed`);
