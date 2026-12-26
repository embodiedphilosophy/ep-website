import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { stripe, stripeConfigured, getSession } from '@/lib/retreat/stripe';
import { FUNNELS, funnel } from '@/lib/learn/funnels';
import { ensureMember, addToSpace, listSpaces } from '@/lib/circle';
import { setFields, addTag, addToSequence, upsertSubscriber, ensureTag } from '@/lib/kit';
import { SESSIONS, withStatus, longDate } from '@/components/opensessions/data';
import { SERIES_TAG, REPLAY_DAYS } from '@/lib/opensessions/library';
import { tagNameFor } from '@/lib/kittags/purchases';
import { kitCredits } from '@/lib/member/credits';
import { planOne, sendMeta } from './pipeline';
import { findIntent, tagPurchase } from '@/lib/attribution/store';
import { lectureItem, lectureIdOf, ticketsOn } from '@/lib/lectures/tickets';
import { isHeld } from '@/lib/holds';
import { isOpsPart, loadPart, alertStaff } from './opsparts';

// A pay-what-you-can course sold through our own Stripe checkout instead of Kit's (Jan 2027 test; lib/learn/funnels.js says which
// courses can be). The buyer chooses the amount on the landing page and may tick the course's offer (an order bump: the new-student
// price) into the same payment. One Stripe Checkout Session, one payment, one receipt from Stripe.
//
// After payment (the Stripe webhook, app/api/retreat/stripe, which already receives checkout.session.completed; or, as a back-up, the
// thank-you page asking /api/offer/clock), fulfil() does what the Kit purchase pipeline does for a Kit sale:
//   • Circle: the buyer joins (Circle emails the invitation) and is added to the course's space, and the offer's space if they ticked it
//   • Kit: the same pay-what-you-can follow-up as a Kit sale (tag by amount, pwyc_* fields, Study or Practice sequence), via the rules
//   • Meta: one Purchase event for the whole payment (course + offer), with the browser ids from the checkout step when allowed
//   • Ads: the campaign tag kept against the purchase (anonymous), and one anonymous row for Ops' Course funnels (course_checkouts)
// Each session is fulfilled once (stripe_course_runs); a failed one is tried again by Stripe's retries or the thank-you page.
//
// Besides the course funnels, EVENTS below are sold the same way: Meditation Resolution 2027 (Dec 2026), pay what you can (including
// nothing: a free place needs no payment and is registered straight away), with up to three one-time order bumps.
export const EVENTS = {
  'meditation-resolution': {
    title: 'Meditation Resolution 2027', description: 'A New Year Symposium on saṃyama: five meditations and five lectures, Jan 1–5, live on Zoom.',
    min: 1, free: true, kitName: 'Meditation Resolution 2027: A New Year Symposium',
    // The bumps are shown on our own page (components/MedresPay.js: a card for each, all three at once) and go into the payment as
    // line items, as a course's offer does. (Dec 15 2026: Stripe's own "optional items" showed only one at a time, in a carousel.)
    tag: 26240079,   // Kit "MedRes 2027: Registered": the Zoom links and schedule emails go to this tag
    // Circle "Meditation Resolution 2027" (Seasonal Sādhanas group, made Dec 17 2026): the ten sessions as Circle events, then the replays.
    // Everyone registered joins it, paid or free (Circle emails new members their invitation).
    space: 2991743,
    success: '/lp/meditation-resolution/thanks?s={CHECKOUT_SESSION_ID}', cancel: '/lp/meditation-resolution#join',
    bumps: [
      { key: 'hamsa', name: '21-Day Haṃsa Sādhana', cents: 4700, usual: '$79', space: 2896984, tag: 24372059, text: 'Twenty-one days of the breath-mantra practice, recorded: carry the resolution past January 5.' },
      { key: 'chakra', name: '30-Day Chakra Sādhanā', cents: 4700, usual: '$79', space: 2956161, text: 'Thirty days of practice from the Matsyendrasaṃhitā with Jacob Kyle, at your own pace.' },
      { key: 'yp', name: 'Yoga Philosophy Certificate', cents: 12700, usual: '$297', space: 2900101, text: 'The whole map in order, from Sāṃkhya and the Yoga Sūtras onward, with a certificate at the end.' },
    ],
  },
};
// The Sādhana School Open Sessions (components/opensessions/data.js), each also sold here with a popup on its landing page
// (components/opensessions/OpenSessionPay.js) when STRIPE_COURSE_CHECKOUT names its /courses/ slug (e.g. two-tongues); otherwise the page
// keeps its Circle paywall. The seat is $79. In the same payment the buyer can add the recordings of the sessions before it ($79 each),
// take all eight Open Sessions instead ($497 in all), and add the Yoga Philosophy Certificate ($197, usually $297).
// Access is what the Circle paywalls give: every Open Session paywall opens the one "Open Sessions" space; the certificate its own space.
// Kit tags are the ones a Circle purchase of each would get (lib/kittags/purchases.js), so the Zoom-link emails reach Stripe buyers too.
export const OPEN_SESSIONS = { seat: 79, all: 497, yp: 197, ypUsual: 297, space: 2897912, ypSpace: 2900101 };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const osDay = iso => { const [y, m, d] = iso.split('-').map(Number); return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${MON[m - 1]} ${d}`; };
export const osProduct = s => `${s.title} · Open Session (${osDay(s.sat)})`;   // the Circle paywall's name
// The Yoga Philosophy Certificate as an add-on to an Open Sessions checkout ($197, usually $297)
const ypBump = () => ({ key: 'yp', name: 'Yoga Philosophy Certificate', cents: OPEN_SESSIONS.yp * 100, usual: `$${OPEN_SESSIONS.ypUsual}`, space: OPEN_SESSIONS.ypSpace,
  tagNames: [tagNameFor('Yoga Philosophy Certificate')], text: 'The whole map in order, from Sāṃkhya and the Yoga Sūtras onward, with a certificate at the end.' });
export function openSessionItem(slug) {
  const s = SESSIONS.find(x => x.course === slug);
  if (!s) return null;
  const O = OPEN_SESSIONS, tag = x => tagNameFor(osProduct(x));
  const others = SESSIONS.filter(x => x.n !== s.n);
  // A single ticket (Dec 20 2026): the live session, then its recording in the buyer's library (/library) for REPLAY_DAYS days.
  // No Circle for a single ticket. Earlier sessions are no longer sold one by one: their recordings come with all eight.
  return { slug, kind: 'event', openSession: s.n, credit: false, title: osProduct(s), kitName: osProduct(s),
    description: `A live 2.5-hour SLBT Workshop with ${s.teacher} on Zoom (10:00am–12:30pm ET), then the recording in your library for ${REPLAY_DAYS} days.`,
    note: `Your Zoom link comes by email before the session. Afterwards the recording is in your library for ${REPLAY_DAYS} days. Refund requests within 30 days are fully honored.`,
    min: O.seat, max: O.seat, free: false, tagNames: [tag(s)],
    success: `/api/library/enter?s={CHECKOUT_SESSION_ID}`, cancel: s.page ? `/lp/${s.page}` : `/courses/${slug}`,
    bumps: [
      { key: 'all', name: 'All eight Open Sessions', cents: (O.all - O.seat) * 100, usual: `$${O.seat * SESSIONS.length}`, space: O.space, tagNames: [...others.map(tag), SERIES_TAG],
        text: 'Every Saturday of the year, live and in your library for good: this session and the other seven.' },
      ypBump(),
    ] };
}
// What the Save-your-seat popup shows (components/opensessions/OpenSessionPay.js), or null when this session isn't sold here (switch off,
// or the session is past: its recording stays on the Circle paywall)
export function openSessionOffer(slug) {
  if (isHeld(slug)) return null;   // its page is on hold (data/page-holds.json): no popup sells it
  const item = usesStripeCheckout(slug) ? openSessionItem(slug) : null;
  const st = withStatus(), s = item && st.find(x => x.course === slug);
  const done = new Set(st.filter(x => x.status === 'demand').map(x => `s${x.n}`));   // only sessions already given have a recording to add
  if (!s || s.status === 'demand') return null;
  const O = OPEN_SESSIONS, yp = item.bumps.find(b => b.key === 'yp');
  return { slug, title: s.title, when: `${longDate(s.sat)} · 10:00am–12:30pm ET · live on Zoom`, seat: O.seat, all: O.all, allUsual: O.seat * SESSIONS.length, count: SESSIONS.length,
    earlier: item.bumps.filter(b => b.inAll && done.has(b.key)).map(b => ({ key: b.key, name: b.name, text: b.text, price: b.cents / 100 })),
    yp: { key: yp.key, name: yp.name, text: yp.text, price: yp.cents / 100, usual: O.ypUsual }, replayDays: REPLAY_DAYS };
}
// One thing to sell, whatever it is: { slug, kind, title, description, min, free, space, kitName, tag, success, cancel, bumps: [{ key, name, cents, usual, space, tag, text }] }
// All eight Open Sessions at the new-student price: the 72-hour offer after a course whose offer is the Open Sessions (Subtle Alignment).
// Not in EVENTS, so it can't be bought through /api/course/checkout: only app/offer/[course] opens it, inside the buyer's 72 hours.
const ALL_OS_TAGS = () => SESSIONS.map(x => tagNameFor(osProduct(x)));
export const OPEN_SESSIONS_NS = 'open-sessions-ns';
function openSessionsNs() {
  return { slug: OPEN_SESSIONS_NS, kind: 'event', title: 'All eight Open Sessions (new-student price)', kitName: 'All eight Open Sessions',
    description: 'Every Saturday SLBT Workshop of 2026–27, live on Zoom (10:00am–12:30pm ET) or on demand in Circle.',
    min: 397, max: 397, free: false, space: OPEN_SESSIONS.space, tagNames: [...ALL_OS_TAGS(), SERIES_TAG],
    success: '/api/library/enter?s={CHECKOUT_SESSION_ID}', cancel: '/lp/subtle-alignment', bumps: [] };
}
// All eight from the library or a past session's page (Dec 20 2026): $497, less what this person has paid for single tickets
// (the checkout route works that out from their Kit tags: lib/opensessions/library.js upgradePrice). Everything in the library for good.
export const OPEN_SESSIONS_ALL = 'open-sessions-all';
function openSessionsAll() {
  return { slug: OPEN_SESSIONS_ALL, kind: 'event', openSessionsAll: true, title: 'All eight Open Sessions 2026–27', kitName: 'All eight Open Sessions',
    description: 'Every Saturday SLBT Workshop of 2026–27: the ones still to come live on Zoom, and every recording in your library, for good.',
    note: 'Everything opens in your library right after payment, and the Zoom links come by email before each session. Refund requests within 30 days are fully honored.',
    min: 1, max: OPEN_SESSIONS.all, free: false, space: OPEN_SESSIONS.space, tagNames: [...ALL_OS_TAGS(), SERIES_TAG],
    success: '/api/library/enter?s={CHECKOUT_SESSION_ID}', cancel: '/library', bumps: [ypBump()] };
}
// What the series page (/lp/slbt-workshops) offers as an add-on in its popup
export const seriesAddOn = () => { const b = ypBump(); return { key: b.key, name: b.name, text: b.text, price: b.cents / 100, usual: OPEN_SESSIONS.ypUsual }; };
export function itemFor(slug) {
  if (slug === OPEN_SESSIONS_NS) return openSessionsNs();
  if (slug === OPEN_SESSIONS_ALL) return openSessionsAll();
  const e = EVENTS[slug];
  if (e) return { slug, kind: 'event', ...e };
  const os = openSessionItem(slug);
  if (os) return os;
  // A single ticket to a Wisdom School lecture (lib/lectures/tickets.js): lecture-e053
  const lid = lectureIdOf(slug);
  if (lid) return lectureItem(lid);
  // Part 2 on its own, for someone who has Part 1 (app/offer/[course]?part=2): its fixed price, then the full course
  const whole = slug.endsWith(PART_2) ? funnel(slug.slice(0, -PART_2.length)) : null;
  if (whole?.part2) return { slug, kind: 'event', credit: false, partOf: whole.slug, title: `${whole.title}, Part 2 (on demand)`, kitName: `${whole.title}, Part 2`,
    description: `With ${whole.teacher}. Completes the course: ${whole.part2.length} more, with lifetime access in Circle.`,
    note: 'The full course opens in Circle right after payment. Refund requests within 30 days are fully honored.',
    min: whole.part2.price, max: whole.part2.price, free: false, space: whole.part2.space, page: whole.lp,
    success: `/welcome/${whole.slug}?s={CHECKOUT_SESSION_ID}`, cancel: `/welcome/${whole.slug}`, bumps: [] };
  const f = funnel(slug);
  if (!f) return null;
  const o = f.o, p2 = f.part2;
  return { slug, kind: 'course', f, title: `${f.title}${p2 ? ', Part 1' : ''} (on demand)`, description: `With ${f.teacher}. Pay what you can: lifetime access in Circle.`, min: f.min || 1, free: false,
    space: f.space, spaceSlug: f.spaceSlug, kitName: f.kitName, success: f.success || `/welcome/${slug}?s={CHECKOUT_SESSION_ID}`, cancel: f.cancel || `/lp/${slug}#join`,
    bumps: [...(p2 ? [{ key: 'part2', name: `${f.title}, Part 2 (completes the course)`, cents: p2.price * 100, space: p2.space, text: `${p2.length} more. Lifetime access in Circle.` }] : []),
      ...(o?.space ? [{ key: 'offer', ...(p2 && o.partTwoInside?.includes(slug) ? { covers: ['part2'], spaces: [p2.space] } : {}), name: o.usual ? `${o.shortCap}, new-student price` : o.shortCap, cents: Math.round(dollars(o.price) * 100), usual: o.usual, space: o.space,
      ...(o.openSessions ? { tagNames: [...ALL_OS_TAGS(), SERIES_TAG], text: `Usually ${o.usual}. Live on Zoom or on demand in Circle.` } : { text: o.bumpText || `Usually ${o.usual}. Lifetime access in Circle.` }) }] : [])] };
}
// A course's Part 2 sold on its own: <course>-part-2
export const PART_2 = '-part-2';
export const stripeCourses = () => String(process.env.STRIPE_COURSE_CHECKOUT || '').split(',').map(s => s.trim()).filter(Boolean);
export const usesStripeCheckout = (slug, env = process.env) => {
  // Lecture tickets are switched on together (lib/lectures/tickets.js: LECTURE_TICKETS=on, or "lectures" here)
  if (lectureIdOf(slug)) return ticketsOn(env);
  // The Open Sessions also have a switch of their own, STRIPE_OPEN_SESSIONS (comma-separated /courses/ slugs, e.g. two-tongues)
  if (env.STRIPE_SECRET_KEY && String(env.STRIPE_OPEN_SESSIONS || '').split(',').map(s => s.trim()).includes(slug) && openSessionItem(slug)) return true;
  // All eight (the library's upgrade) is on whenever any Open Session is sold here
  if (slug === OPEN_SESSIONS_ALL) return !!env.STRIPE_SECRET_KEY && String(env.STRIPE_OPEN_SESSIONS || '').split(',').map(s => s.trim()).filter(Boolean).length > 0;
  // A funnel course can also be switched on in the code (FUNNELS[slug].stripe, lib/learn/funnels.js): Dec 21 2026, because the Vercel
  // setting is stored as a secret that can't be read back, so adding a slug to it risks dropping the ones already there.
  const named = String(env.STRIPE_COURSE_CHECKOUT || '').split(',').map(s => s.trim()).includes(slug) || FUNNELS[slug]?.stripe === true;
  if (!env.STRIPE_SECRET_KEY || !named) return false;
  if (EVENTS[slug] || openSessionItem(slug)) return true;
  return !!(FUNNELS[slug]?.space || FUNNELS[slug]?.spaceSlug) && !!FUNNELS[slug]?.kitName;
};
const SITE = () => (process.env.SITE_URL || 'https://www.embodiedphilosophy.com').replace(/\/$/, '');
const dollars = s => Number(String(s).replace(/[^0-9.]/g, ''));
const TAG = /^[a-z0-9][a-z0-9._~+-]{0,79}$/i;
const tagOf = v => (typeof v === 'string' && TAG.test(v.trim()) ? v.trim().toLowerCase() : '');
export const MAX_AMOUNT = 2000;

// The amount someone typed or chose → whole cents, or an error the page can show
export function checkAmount(f, amount) {
  const n = Number(String(amount ?? '').replace(/[$,\s]/g, ''));
  const min = f.min || 1;
  if (f.free && n === 0) return { cents: 0 };
  if (!Number.isFinite(n) || n <= 0) return { error: 'Please choose an amount.' };
  if (n < min) return { error: `The lowest amount is $${min}.` };
  if (f.max && n > f.max) return { error: `The price is $${f.max}.` };
  if (n > MAX_AMOUNT) return { error: `For more than $${MAX_AMOUNT}, please write to hello@embodiedphilosophy.com.` };
  return { cents: Math.round(n * 100) };
}

// The Checkout Session we ask Stripe for (pure: tested in scripts/lp-test/stripe-course.mjs). item: itemFor(slug), or a course funnel
// (f, for the first version's callers); bump: true = all of the item's bumps (a course has one); bumps: the keys ticked.
// prices: { bumpKey → Stripe price id } for an item whose bumps Stripe offers (stripeBumps): they go in as optional items instead.
export function sessionBody({ item, f, cents, bump, bumps, email, utm = {}, origin = SITE(), prices = null, fixed = false }) {
  item ||= itemFor(f.slug);
  const asked = item.stripeBumps ? [] : Array.isArray(bumps) ? bumps : bump ? item.bumps.map(b => b.key) : [];
  // All eight Open Sessions already include the earlier recordings: never charge for both
  const keys = asked.includes('all') ? asked.filter(k => !item.bumps.find(b => b.key === k)?.inAll) : asked;
  // An add-on that already holds another (the Toolkit holds Part 2): never charge for both
  const covered = item.bumps.filter(b => keys.includes(b.key)).flatMap(b => b.covers || []);
  const chosen = item.bumps.filter(b => keys.includes(b.key) && !covered.includes(b.key));
  const bumpCents = chosen.reduce((t, b) => t + b.cents, 0);
  const metadata = { kind: 'course', course: item.slug, amount: (cents / 100).toFixed(2), ...(fixed ? { fixed: '1' } : {}), bump: chosen.length ? '1' : '0', bump_cents: String(bumpCents), bumps: chosen.map(b => b.key).join(','),
    ...Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, tagOf(utm[k])]).filter(([, v]) => v)) };
  const line_items = [{ quantity: 1, price_data: { currency: 'usd', unit_amount: cents, product_data: { name: item.title, description: item.description } } },
    ...chosen.map(b => ({ quantity: 1, price_data: { currency: 'usd', unit_amount: b.cents, product_data: { name: item.kind === 'course' ? b.name : `${b.name}, added`, description: b.text } } }))];
  return {
    mode: 'payment', customer_email: email, customer_creation: 'always', client_reference_id: item.slug, metadata,
    success_url: `${origin}${item.success}`, cancel_url: `${origin}${item.cancel}`,
    expires_at: Math.floor(Date.now() / 1000) + 60 * 60, line_items,
    ...(item.stripeBumps && prices ? { optional_items: item.bumps.filter(b => prices[b.key]).map(b => ({ price: prices[b.key], quantity: 1 })) } : {}),
    payment_intent_data: { metadata, description: `${item.title}${chosen.length ? ` + ${chosen.map(b => b.name).join(' + ')}` : ''}` },
    custom_text: { submit: { message: item.note ? item.note : item.kind === 'course' ? 'Your invitation to the course in Circle arrives by email right after payment. Refund requests within 30 days are fully honored.'
      : 'Your Zoom links and the schedule arrive by email.' + (chosen.length || item.stripeBumps ? ' Anything you add opens in Circle, with an invitation by email.' : '') + ' Refund requests within 30 days are fully honored.' } },
  };
}

const BRANDED = '2025-09-30.clover';
const BRANDING = { display_name: 'Embodied Philosophy', font_family: 'inter', border_style: 'rounded', background_color: '#FAF5EB', button_color: '#A5432A', logo: { type: 'url', url: `${SITE()}/brand/ep-wordmark-black.png` } };
// The Stripe price of each bump Stripe offers, made the first time (a product and a one-time price, found again by its lookup key)
export const lookupKey = (item, b) => `ep_${item.slug}_${b.key}_${b.cents}`.replace(/[^a-z0-9_]/gi, '_');
let priceCache = new Map();
export async function ensurePrices(item) {
  const out = {};
  for (const b of item.bumps) {
    const lk = lookupKey(item, b);
    if (priceCache.has(lk)) { out[b.key] = priceCache.get(lk); continue; }
    const found = (await stripe('GET', '/v1/prices', { lookup_keys: [lk], active: 'true', limit: 1 })).data?.[0];
    let id = found?.id;
    if (!id) {
      const product = await stripe('POST', '/v1/products', { name: b.name, description: b.text, metadata: { ep_item: item.slug, ep_bump: b.key } }, { idem: `ep-product-${lk}` });
      id = (await stripe('POST', '/v1/prices', { product: product.id, currency: 'usd', unit_amount: b.cents, lookup_key: lk, metadata: { ep_item: item.slug, ep_bump: b.key } }, { idem: `ep-price-${lk}` })).id;
    }
    priceCache.set(lk, id); out[b.key] = id;
  }
  return out;
}
export const _clearPrices = () => { priceCache = new Map(); };   // tests only

export async function createCourseCheckout(args) {
  if (!stripeConfigured()) throw new Error('Stripe is not set up');
  // What the server decides, whatever the page sent: the item's own bumps only
  const item = args.item || itemFor(args.f.slug);
  const prices = item.stripeBumps ? await ensurePrices(item) : null;
  const body = sessionBody({ ...args, item, prices });
  try { return await stripe('POST', '/v1/checkout/sessions', { ...body, branding_settings: BRANDING }, { version: BRANDED }); }
  catch (e) { console.error('Stripe branded course checkout refused, using the plain one:', e.message); return stripe('POST', '/v1/checkout/sessions', body, { version: BRANDED }); }
}

// ---- After payment
const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
let sqlFn = null;
const sql = () => { if (sqlFn) return sqlFn; if (!url()) throw new Error('DATABASE_URL is not set'); return (sqlFn = neon(url())); };
export const _setSql = fn => { sqlFn = fn; ready = null; };   // tests only
let ready = null;
function ensure() {
  return (ready ||= (async () => {
    await sql()`CREATE TABLE IF NOT EXISTS stripe_course_runs (id text PRIMARY KEY, status text NOT NULL, attempts int NOT NULL DEFAULT 1, result jsonb, updated_at timestamptz NOT NULL DEFAULT now())`;
    // For Ops' Course funnels: one anonymous row per paid checkout (no email, no buyer id)
    await sql()`CREATE TABLE IF NOT EXISTS course_checkouts (session_key text PRIMARY KEY, day text NOT NULL, course text NOT NULL, course_cents int NOT NULL, bump boolean NOT NULL, bump_cents int NOT NULL DEFAULT 0,
      utm_campaign text, utm_source text, utm_medium text, created_at timestamptz NOT NULL DEFAULT now())`;
  })().catch(e => { ready = null; throw e; }));
}
async function claim(id) {
  await ensure();
  const rows = await sql()`INSERT INTO stripe_course_runs (id, status) VALUES (${id}, 'running')
    ON CONFLICT (id) DO UPDATE SET status = 'running', attempts = stripe_course_runs.attempts + 1, updated_at = now()
    WHERE (stripe_course_runs.status = 'failed' AND stripe_course_runs.attempts < 8) OR (stripe_course_runs.status = 'running' AND stripe_course_runs.updated_at < now() - interval '15 minutes')
    RETURNING id`;
  return rows.length > 0;
}
const finish = (id, ok, result) => sql()`UPDATE stripe_course_runs SET status = ${ok ? 'done' : 'failed'}, result = ${JSON.stringify(result)}, updated_at = now() WHERE id = ${id}`;
// purchase_tags keys purchases by a number; a Stripe session id becomes a stable one (not a Kit id: those are far smaller)
export const numericKey = id => Number(BigInt('0x' + crypto.createHash('sha256').update(`stripe:${id}`).digest('hex').slice(0, 13)) + 10n ** 15n);
const nyDay = iso => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });

export const isPaid = s => s?.status === 'complete' && ['paid', 'no_payment_required'].includes(s?.payment_status);
// The parts of a session fulfil() needs → { item, f (a course funnel, or null), email, name, cents, bump, bumps, bumpCents, total, time, utm } or null
// A program part made in Ops (lib/purchases/opsparts.js) is never looked up in this code: its item is loaded first and passed in.
export function readSession(s, loaded = null) {
  const m = s?.metadata || {}, item = loaded || (m.kind === 'course' && !isOpsPart(m) ? itemFor(m.course) : null);
  if (!item) return null;
  const f = item.f || null;
  // Bumps chosen on Stripe's own page (optional items, MedRes until Dec 15 2026) are in the session's line items, by their price's lookup key
  const fromLines = (s.line_items?.data || []).map(li => li.price?.lookup_key).filter(Boolean)
    .map(lk => item.bumps.find(b => lookupKey(item, b) === lk)?.key).filter(Boolean);
  const onLines = item.stripeBumps || (fromLines.length > 0 && !m.bumps);
  const keys = onLines ? fromLines : m.bumps ? String(m.bumps).split(',').filter(Boolean) : m.bump === '1' ? item.bumps.map(b => b.key) : [];
  const email = String(s.customer_details?.email || s.customer_email || '').trim().toLowerCase();
  // A payment link carries no amount of its own: what was paid is the session's total
  return { item, f, fixed: m.fixed === '1', email, name: s.customer_details?.name || '', cents: item.opsPart ? s.amount_total || 0 : Math.round(Number(m.amount) * 100), bump: keys.length > 0, bumps: item.bumps.filter(b => keys.includes(b.key)),
    bumpCents: onLines ? item.bumps.filter(b => keys.includes(b.key)).reduce((t, b) => t + b.cents, 0) : Number(m.bump_cents) || 0,
    total: (s.amount_total || 0) / 100, time: new Date((s.created || Date.now() / 1000) * 1000).toISOString(),
    utm: { utm_campaign: m.utm_campaign || null, utm_source: m.utm_source || null, utm_medium: m.utm_medium || null, utm_content: m.utm_content || null } };
}

// → { skipped } or { id, done, failed, warnings }. Never charges or refunds anything.
// A program part, or a paid course checkout this code doesn't know, is never passed over quietly: what goes wrong is emailed to staff.
export async function fulfil(session) {
  const m = session?.metadata || {};
  if (m.kind !== 'course' || (!isOpsPart(m) && itemFor(m.course))) return give(session);
  if (!isPaid(session)) return { skipped: 'not paid' };
  const about = [`Stripe checkout: ${session.id}`, `Sold: ${m.course || '(not named)'}${m.ops_program ? ` (a part of ${m.ops_program})` : ''}`,
    `Buyer: ${session.customer_details?.email || session.customer_email || 'no email on the checkout'}`, `Paid: $${((session.amount_total || 0) / 100).toFixed(2)}`];
  const tell = (problems, after) => alertStaff(`Action needed: a buyer of “${m.course || 'something unknown'}” is missing access`, [...about, ...problems.map(p => `${p.kind}: ${p.error}`), after]);
  const again = 'Stripe will try again for a few days, so fixing this in Ops is usually enough. If these emails stop and the buyer still lacks access, add them by hand.';
  try {
    if (!isOpsPart(m)) {
      const failed = [{ kind: 'unknown item', error: `The website sells nothing called “${m.course || ''}”, so it gave no access.` }];
      await tell(failed, again);
      return { id: session.id, done: [], failed, warnings: [] };
    }
    const { item, problems, notes } = await loadPart(m.course, m);
    const r = await give(session, item, problems);
    if (r.failed?.length) await tell([...r.failed, ...notes], `${r.done.length ? `Given so far: ${r.done.join(', ')}. ` : ''}${again}`);
    else if (r.done && notes.length) await alertStaff(`Please check: “${item.title}” was sold`, [...about, 'The buyer has access. But:', ...notes.map(n => n.error)]);
    return r;
  } catch (e) {
    await tell([{ kind: 'error', error: String(e.message || e).slice(0, 300) }], again);
    throw e;
  }
}

async function give(session, loaded = null, problems = []) {
  // A webhook's session doesn't carry its line items: where Stripe offered the bumps (an event's session from before Dec 15 2026, with no
  // bumps in its metadata), read them (what was added) first
  const it0 = !loaded && session?.metadata?.kind === 'course' ? itemFor(session.metadata.course) : null;
  if (it0 && (it0.stripeBumps || (it0.kind === 'event' && !session.metadata.bumps)) && !session.line_items && isPaid(session))
    session = await stripe('GET', `/v1/checkout/sessions/${encodeURIComponent(session.id)}`, { expand: ['line_items.data.price'] });
  const r = readSession(session, loaded);
  if (!r) return { skipped: 'not a course checkout' };
  if (!isPaid(session)) return { skipped: 'not paid' };
  if (!r.email.includes('@')) return loaded ? { id: session.id, done: [], failed: [{ kind: 'email', error: 'The checkout has no email address.' }], warnings: [] } : { skipped: 'no email' };
  const id = session.id;
  if (!(await claim(id))) return { id, skipped: 'already handled' };
  const done = [], failed = [...problems], warnings = [];
  const step = async (kind, fn, soft = false) => { try { await fn(); done.push(kind); } catch (e) { (soft ? warnings : failed).push({ kind, error: String(e.message).slice(0, 200) }); } };
  const it = r.item;
  let inKit = false;
  const toKit = async () => { if (!inKit) { await upsertSubscriber(r.email); inKit = true; } };
  if (it.tag) await step('registered', async () => { await toKit(); await addTag(it.tag, r.email); });
  // Meditation Resolution: what they gave counts toward the Meditation Pass or Wisdom School (lib/member/credits.js), as for a Kit purchase
  if (it.kind === 'event' && it.credit !== false) await step('credit', async () => {
    const [c] = kitCredits({ purchase: { status: 'paid', email_address: r.email, total: r.cents / 100, products: [{ name: it.kitName, unit_price: r.cents / 100 }] } });
    if (c && Object.keys(c.fields).length) { await toKit(); await setFields(r.email, Object.fromEntries(Object.entries(c.fields).map(([k, v]) => [k, String(v)]))); }
  });
  // A course known by its Circle address only (spaceSlug): find its id now. Not found = that step fails and is retried, never skipped.
  let courseSpace = it.space;
  if (!courseSpace && it.spaceSlug) await step('find space', async () => {
    const found = (await listSpaces()).find(x => x.slug === it.spaceSlug);
    if (!found) throw new Error(`no Circle space at /c/${it.spaceSlug}`);
    courseSpace = found.id;
  });
  const spaces = [...new Set([courseSpace, ...(it.spaces || []), ...r.bumps.flatMap(b => [b.space, ...(b.spaces || [])])].filter(Boolean))];
  if (spaces.length) await step('circle', async () => { await ensureMember(r.email, r.name || undefined); for (const sp of spaces) await addToSpace(r.email, sp); });
  for (const b of r.bumps.filter(b => b.tag)) await step(`tag ${b.key}`, async () => { await toKit(); await addTag(b.tag, r.email); });
  // Tags named rather than numbered (the Open Sessions: the same "Purchased: …" tags a Circle purchase gets; made if missing)
  for (const name of [...new Set([...(it.tagNames || []), ...r.bumps.flatMap(b => b.tagNames || [])].filter(Boolean))])
    await step(`tag ${name}`, async () => { await toKit(); await addTag(await ensureTag(name), r.email); });
  // A course: the same follow-up a Kit sale of it gets (amount → tag, fields, sequence; skipped for members and students)
  // (not for a regular-price sale outside the window: those buyers didn't choose an amount)
  if (it.kind === 'course' && !r.fixed && /\(on demand\)/i.test(it.kitName || '')) await step('pwyc', async () => {
    // Someone with the whole course gets the whole course's name and link in the emails; Part 1 alone, Part 1's
    const kitName = r.f?.part2 && r.bumps.some(b => b.key === 'part2' || b.covers?.includes('part2')) ? r.f.part2.kitName : it.kitName;
    const { steps } = await planOne({ id, transaction_id: id, status: 'paid', email_address: r.email, total: r.cents / 100, transaction_time: r.time, products: [{ name: kitName, unit_price: r.cents / 100 }] });
    for (const s of steps.filter(x => x.kind === 'pwyc')) { await setFields(r.email, s.fields); await addTag(s.tag, r.email); await addToSequence(s.sequence, r.email); }
  });
  let intent = null;
  try { intent = await findIntent(r.email, r.time); } catch (e) { warnings.push({ kind: 'attribution', error: String(e.message).slice(0, 200) }); }
  if (r.total > 0) await step('meta', () => sendMeta({ value: r.total, currency: 'USD', order_id: id, event_id: `stripe-${id}`, source_url: `${SITE()}${it.page || `/lp/${it.slug}`}`, time: r.time,
    content_name: [it.kind === 'course' ? r.f.title : it.title, ...r.bumps.map(b => b.key === 'offer' ? r.f.o.shortCap : b.name)].join(', ') }, r.email, intent), true);
  const utm = intent ? { utm_campaign: intent.utm_campaign, utm_source: intent.utm_source, utm_medium: intent.utm_medium, utm_content: intent.utm_content } : r.utm;
  if (intent) await step('attributed', () => tagPurchase({ id: numericKey(id), time: r.time, product: it.kind === 'course' ? r.f.title : it.title, cents: Math.round(r.total * 100), intent }), true);
  // Part 2 is money for the course itself, not a taken offer: Ops' Course funnels counts only the other add-ons as the offer
  const partCents = r.bumps.filter(b => b.key === 'part2').reduce((t, b) => t + b.cents, 0), offerCents = r.bump ? r.bumpCents - partCents : 0;
  await step('funnel', () => sql()`INSERT INTO course_checkouts (session_key, day, course, course_cents, bump, bump_cents, utm_campaign, utm_source, utm_medium)
    VALUES (${crypto.createHash('sha256').update(id).digest('hex').slice(0, 24)}, ${nyDay(r.time)}, ${it.partOf || it.slug}, ${r.cents + partCents}, ${offerCents > 0}, ${offerCents}, ${utm.utm_campaign || null}, ${utm.utm_source || null}, ${utm.utm_medium || null})
    ON CONFLICT (session_key) DO NOTHING`, true);
  await finish(id, !failed.length, { done, failed, warnings });
  if (failed.length) console.error('Stripe course checkout step failed', id, JSON.stringify(failed));
  return { id, done, failed, warnings };
}

// The thank-you page's back-up: a session id from the success redirect → what the page may show (and fulfil, if the webhook hasn't)
export async function sessionForThanks(slug, sessionId) {
  if (!stripeConfigured() || !/^cs_[A-Za-z0-9_]+$/.test(String(sessionId || ''))) return null;
  const s = await getSession(sessionId).catch(() => null);
  const r = readSession(s);
  if (!r || (r.item.slug !== slug && r.item.partOf !== slug) || !isPaid(s)) return null;
  // The course's own Part 2 isn't its offer: `bump` says whether the offer was taken, `whole` whether they now have both parts
  const p2 = b => b.key === 'part2';
  return { session: s, partOnly: !!r.item.partOf, whole: !!r.item.partOf || r.bumps.some(b => p2(b) || b.covers?.includes('part2')), bump: r.bumps.some(b => !p2(b)), bumps: r.bumps.map(b => b.key), gift: r.cents / 100, startedAt: (s.created || 0) * 1000 };
}

// For Ops (/api/ads/course-checkouts): one anonymous row per paid checkout between two New York days
export async function courseCheckoutRows({ from, to }) {
  await ensure();
  const rows = await sql()`SELECT day, course, course_cents, bump, bump_cents, COALESCE(utm_campaign, '') AS utm_campaign FROM course_checkouts WHERE day >= ${from} AND day <= ${to} ORDER BY day`;
  return rows.map(r => ({ day: String(r.day), course: String(r.course), course_cents: Number(r.course_cents), bump: !!r.bump, bump_cents: Number(r.bump_cents), utm_campaign: String(r.utm_campaign) }));
}

// A free place (an event that allows it, nothing ticked): no payment, registered straight away (the same Kit tag a paid place gets)
export async function registerFree(item, email, origin = SITE()) {
  if (!item?.free || !item.tag) throw new Error('not free');
  await upsertSubscriber(email);
  await addTag(item.tag, email);
  // The event's Circle space too, as for a paid place. A Circle hiccup mustn't lose the registration: Kit has it, so log and go on.
  if (item.space) {
    try { await ensureMember(email); await addToSpace(email, item.space); }
    catch (e) { console.error('Free place: Circle not joined', item.slug, String(e.message || e).slice(0, 200)); }
  }
  return { url: `${origin}${item.success.replace(/[?&]s=\{CHECKOUT_SESSION_ID\}/, '')}` };
}
