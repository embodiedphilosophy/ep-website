// The Meditation Resolution thank-you sums (lib/lp/medres.js) and the signed buyer note (lib/lp/buyer.js). Nothing real is contacted.
// node --import ./scripts/ce-test/register.mjs scripts/lp-test/medres.mjs
import assert from 'node:assert/strict';
process.env.REVALIDATE_SECRET = 'test-secret';
const { medresPlans, couponsFromEnv } = await import('../../lib/lp/medres.js');
const { buyerCookie, buyerEmail } = await import('../../lib/lp/buyer.js');
const { kitCredits } = await import('../../lib/member/credits.js');

const site = { prices: { meditationMonthly: '$9.99', meditationYearly: '$99', wisdomMonthly: '$27', wisdomYear: '$297' },
  links: { meditationMonthly: 'https://c/mp?price_id=1', meditationYearly: 'https://c/mp?price_id=2', wisdomMonthly: 'https://c/ws?price_id=3', wisdomJoin: 'https://c/ws?price_id=4' } };
const coupons = { mp_month: { 5: 'P5', '9.99': 'P10' }, mp_year: { 10: 'PY10' }, ws_month: { 10: 'W10', 20: 'W20', 27: 'W27' }, ws_year: { 10: 'WY10', 20: 'WY20', 30: 'WY30' } };

// $54 before the 17th: Pass first month free, $10 off the Pass year, Wisdom School first month free, $30 off its year
let r = medresPlans({ site, gift: 54, today: '2026-12-20', coupons });
assert.equal(r.credit, true);
assert.deepEqual([r.plans.mp_month.pay, r.plans.mp_year.pay, r.plans.ws_month.pay, r.plans.ws_year.pay], [0, 89, 0, 267]);
assert.equal(r.plans.ws_month.href, 'https://c/ws?price_id=3&coupon_code=W27');
// $15: the largest coupon at or below the gift, never more
r = medresPlans({ site, gift: 15, today: '2026-12-20', coupons });
assert.deepEqual([r.plans.mp_month.off, r.plans.ws_month.off, r.plans.ws_year.off], [9.99, 10, 10]);
// $3: no coupon small enough, so usual prices and no banner
r = medresPlans({ site, gift: 3, today: '2026-12-20', coupons });
assert.equal(r.credit, false); assert.equal(r.plans.ws_month.href, 'https://c/ws?price_id=3');
// After Sunday Jan 17, or no coupons set up: usual prices
assert.equal(medresPlans({ site, gift: 54, today: '2027-01-18', coupons }).credit, false);
assert.equal(medresPlans({ site, gift: 54, today: '2026-12-20', coupons: {} }).credit, false);
assert.deepEqual(couponsFromEnv('not json'), {});

// The buyer note: round trip, tampering, age
const c = buyerCookie('Me@Example.com', 1000).split(';')[0].split('=')[1];
assert.equal(buyerEmail(c, 2000), 'me@example.com');
assert.equal(buyerEmail(c.replace(/.$/, x => (x === 'a' ? 'b' : 'a')), 2000), '');
assert.equal(buyerEmail(c, 1000 + 4 * 86400000), '');
assert.match(buyerCookie('a@b.co'), /HttpOnly; Secure; SameSite=Lax/);

// The Kit purchase webhook saves the gift for Meditation Resolution (and nothing for another product)
const hook = name => ({ purchase: { email_address: 'X@y.com', status: 'paid', total: 54, products: [{ name, unit_price: 54, quantity: 1 }] } });
assert.deepEqual(kitCredits(hook('Meditation Resolution 2027'))[0].fields, { medres_credit: 54 });
assert.deepEqual(kitCredits(hook('Something else'))[0].fields, {});
console.log('medres: all checks passed');
