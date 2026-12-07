// No network: the Kit purchase rules (lib/purchases/rules.js) against purchase shapes copied from Kit.
// node --import ./scripts/ce-test/register.mjs scripts/ops-test/purchase-rules.mjs
import assert from 'node:assert/strict';
import { plan, slugOf, needsTags } from '../../lib/purchases/rules.js';

const spaces = [{ id: 111, name: 'Embodied Anatomy', slug: 'embodied-anatomy' }, { id: 222, name: 'Other', slug: 'subtle-alignment-half-day-workshop' }];
const buy = (name, price, extra = {}) => ({ id: 97106466, transaction_id: 'W7exjM5vACydKe3Z0vDr', status: 'paid', source: 'Commerce', email_address: ' Rev.Robin11@gmail.com ', currency: 'USD', transaction_time: '2026-12-07T13:54:12Z', total: price, products: [{ quantity: 1, unit_price: price, name }], ...extra });
const kinds = r => r.steps.map(s => s.kind);

// $44 PWYC course with a matching Circle space: Practice track, existing space, Meta
let r = plan(buy('Embodied Anatomy (On Demand)', 44), { spaces });
assert.deepEqual(kinds(r), ['pwyc', 'space', 'meta']);
assert.equal(r.steps[0].tag, 24873173); assert.equal(r.steps[0].sequence, 2938981);
assert.equal(r.steps[0].fields.pwyc_course_url, 'https://ss.embodiedphilosophy.com/c/embodied-anatomy');
assert.equal(r.steps[1].space, 111);
assert.equal(r.steps[2].event_id, 'kit-97106466'); assert.equal(r.pu.email, 'rev.robin11@gmail.com');

// $79 → Study track; slug match; members skip the PWYC follow-up but still get the course
r = plan(buy('Subtle Alignment: Half-Day Workshop (On Demand)', 79), { spaces });
assert.equal(r.steps[0].sequence, 2938980); assert.equal(r.steps[1].space, 222);
r = plan(buy('Subtle Alignment: Half-Day Workshop (On Demand)', 79), { spaces, tagNames: ['member: wisdom school'] });
assert.deepEqual(kinds(r), ['space', 'meta']);

// Fixed space ids and the old-slug aliases
r = plan(buy('Introduction to Sanskrit: A Workshop for Yoga, Meditation, and Chanting Practitioners (On Demand)', 5), { spaces });
assert.equal(r.steps[1].space, 2909322);
assert.equal(r.steps[0].fields.pwyc_course_url, 'https://ss.embodiedphilosophy.com/c/bonus-seminar-introduction-to-sanskrit');
assert.equal(slugOf('Body of Sādhana: Seminar & Workshop (On Demand)'), 'body-of-sadhana-seminar-workshop');

// Unknown course → made in Circle
r = plan(buy('Creating Sacred Moments: Practical Skills from Ayurveda (On Demand)', 1), { spaces });
assert.equal(r.steps[1].kind, 'newCourse'); assert.equal(r.steps[1].name, 'Creating Sacred Moments: Practical Skills from Ayurveda');

// Haṃsa and Tibetan Book
assert.deepEqual(kinds(plan(buy('21-Day Haṃsa Sādhana', 33), { spaces })), ['space', 'meta']);
assert.deepEqual(kinds(plan(buy('The Tibetan Book of the Dead', 50), { spaces })), ['tag', 'sequence', 'space', 'meta']);

// Memberships: no course, still Meta. $0: nothing.
assert.deepEqual(kinds(plan(buy('Wisdom School Plus (Annual)', 297), { spaces })), ['meta']);
assert.deepEqual(kinds(plan(buy('Embodied Anatomy (On Demand)', 0), { spaces })), ['pwyc', 'space']);

// SamCart (all-digit transaction id): Meta only, with SamCart's event id
r = plan(buy('Fall Sādhana', 497, { transaction_id: '1234567', source: 'SamCart' }), { spaces });
assert.deepEqual(kinds(r), ['meta']); assert.equal(r.steps[0].event_id, 'samcart-1234567');
assert.equal(needsTags(buy('X (On Demand)', 1, { transaction_id: '99' })), false);

// Shopify / Uscreen: no course; refunded or no email: nothing
assert.deepEqual(kinds(plan(buy('Some Book', 20, { source: 'Shopify' }), { spaces })), ['meta']);
assert.equal(plan(buy('Embodied Anatomy (On Demand)', 5, { status: 'refunded' }), { spaces }).steps.length, 0);
assert.equal(plan(buy('Embodied Anatomy (On Demand)', 5, { email_address: '' }), { spaces }).steps.length, 0);

// Webhook shape (no source, flat): treated as Kit Commerce by its lettered transaction id
r = plan({ id: 97103764, transaction_id: 'vAOLkpXKDC7vop27wzdY', status: null, email_address: 'a@b.com', total: 1, transaction_time: '2026-12-07T11:17:43.000Z', products: [{ unit_price: 1, name: 'Working with Metaphor, Mantra, and Meditation (On Demand)' }] }, { spaces });
assert.deepEqual(kinds(r), ['pwyc', 'space', 'meta']); assert.equal(r.steps[1].space, 2956108);
console.log('purchase rules: all checks passed');
