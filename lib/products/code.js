// The products as the website's CODE holds them today (audit step 5, docs/course-system-audit.md section 7). One row per thing that can be
// bought, built from the constants nobody has gathered before: OPEN_SESSIONS + EVENTS (lib/purchases/stripecourse.js), SEAT/ALL (lib/opensessions/library.js),
// FUNNELS + OFFERS (lib/learn/funnels.js), the Śiva Sūtras course (lib/learn/courses.js), the pay-what-you-can windows (data/pwyc-windows.json),
// and the Wisdom School prices in data/ws-hub.json.
//
// READ ONLY, and nothing here is used to sell anything: purchases still read the constants above, exactly as before. This list is what the seed
// script (scripts/products/seed.mjs) writes into the Products tab, and what the shadow reader (lib/products/shadow.js) compares the tab with.
// It holds NAMES only: the Stripe account name or "Kit", never a key, a price id or a customer.
import { SESSIONS } from '@/components/opensessions/data';
import { OPEN_SESSIONS, EVENTS, osProduct, itemFor, OPEN_SESSIONS_NS } from '@/lib/purchases/stripecourse';
import { SEAT, ALL, REPLAY_DAYS, SERIES_TAG, osProductName } from '@/lib/opensessions/library';
import { FUNNELS, OFFERS, tiersOf } from '@/lib/learn/funnels';
import LEARN from '@/lib/learn/courses';
import windows from '@/data/pwyc-windows.json';
import wsHub from '@/data/ws-hub.json';
import mentee from '@/data/mentee.json';
import { site } from '@/lib/site';

// The Products tab's columns, in order. A column found by name, so the order is only for reading.
export const PRODUCT_COLUMNS = ['product_key', 'course_id', 'part', 'kind', 'frozen_name', 'display_name', 'price_cents', 'usual_price_cents', 'pwyc_min_cents',
  'currency', 'checkout_system', 'window_starts', 'window_ends', 'access_days', 'sold_by', 'source'];
// Free to change in the sheet without it counting as a difference from the code: the name a buyer reads, and the "where it came from" note
export const FREE_COLUMNS = ['display_name', 'source'];

const cents = v => { const n = Number(String(v ?? '').replace(/[^0-9.]/g, '')); return String(v ?? '') === '' || Number.isNaN(n) ? '' : String(Math.round(n * 100)); };
const dollars = v => (v === '' ? '' : String(Math.round(Number(v)) * 100));
const same = (...xs) => xs.every(x => String(x) === String(xs[0]));

const STRIPE_SC = 'Stripe (SC account)';
const KIT = 'Kit';
const CIRCLE = 'Circle paywall (Stripe account: Circle)';
const HIDDEN = 'decided by a hidden Vercel setting';

// One entry: { row, copies: [{ where, value }], differs, why }. differs is worked out from the copies, never typed.
function entry(row, copies = [], why = '') {
  const full = Object.fromEntries(PRODUCT_COLUMNS.map(c => [c, String(row[c] ?? '')]));
  const values = copies.map(c => String(c.value));
  const differs = values.length > 1 && !values.every(v => v === values[0]);
  return { row: full, copies, differs, why: differs ? why : '' };
}

export function buildProducts() {
  const out = [];
  const course = 'slbt-workshops';   // the series key until step 4 gives every course a Course ID

  // ---- The eight Open Sessions: a seat for each Saturday
  const mentTitle = n => (mentee.immersions || []).find(i => i.n === n)?.title;
  for (const s of SESSIONS) {
    const copies = [
      { where: 'lib/purchases/stripecourse.js osProduct (Stripe items, Kit tags)', value: osProduct(s) },
      { where: 'lib/opensessions/library.js osProductName (the library)', value: osProductName(s) },
      { where: 'data/mentee.json immersions[].title (the title only)', value: mentTitle(s.n) },
    ];
    const titleMatch = same(s.title, mentTitle(s.n));
    out.push(entry({
      product_key: `os-seat-${s.n}`, course_id: course, part: String(s.n), kind: 'seat', frozen_name: osProduct(s), display_name: s.title,
      price_cents: dollars(OPEN_SESSIONS.seat), usual_price_cents: '', currency: 'usd', checkout_system: s.course ? `${STRIPE_SC} or ${CIRCLE}` : CIRCLE,
      window_starts: s.sat, window_ends: s.sat, access_days: String(REPLAY_DAYS),
      sold_by: s.course ? `the website's Stripe checkout when "${s.course}" is in STRIPE_OPEN_SESSIONS, otherwise the Circle paywall (${HIDDEN})` : 'the Circle paywall (past session: recording only)',
      source: 'components/opensessions/data.js SESSIONS; lib/purchases/stripecourse.js OPEN_SESSIONS.seat',
    }, [...copies.slice(0, 2), { where: 'data/mentee.json title vs SESSIONS title', value: titleMatch ? osProduct(s) : `title reads "${mentTitle(s.n)}" not "${s.title}"` }],
    'the workshop title differs between data.js and data/mentee.json (audit 4.1 conflict 8), or the two name builders disagree'));
    // the price is typed twice as well: OPEN_SESSIONS.seat and SEAT
    out[out.length - 1].copies.push({ where: 'price: stripecourse.js OPEN_SESSIONS.seat vs library.js SEAT', value: same(OPEN_SESSIONS.seat, SEAT) ? `$${SEAT}` : `$${OPEN_SESSIONS.seat} vs $${SEAT}` });
    out[out.length - 1].differs = out[out.length - 1].differs || !same(OPEN_SESSIONS.seat, SEAT);
  }

  // ---- All eight (the series), and the new-student price offered after Subtle Alignment
  out.push(entry({
    product_key: 'os-series', course_id: course, part: '', kind: 'series', frozen_name: SERIES_TAG, display_name: 'All eight SLBT Workshops 2026–27',
    price_cents: dollars(OPEN_SESSIONS.all), usual_price_cents: dollars(SEAT * SESSIONS.length), currency: 'usd', checkout_system: `${STRIPE_SC} or ${CIRCLE}`,
    window_starts: SESSIONS[0].sat, window_ends: SESSIONS[SESSIONS.length - 1].sat, access_days: 'for good',
    sold_by: `the website's Stripe checkout (the library's "all eight" upgrade is less what a buyer already paid), or the Circle paywall (${HIDDEN})`,
    source: 'lib/purchases/stripecourse.js OPEN_SESSIONS.all; lib/opensessions/library.js ALL + SERIES_TAG',
  }, [{ where: 'stripecourse.js OPEN_SESSIONS.all', value: `$${OPEN_SESSIONS.all}` }, { where: 'library.js ALL', value: `$${ALL}` }, { where: 'funnels.js OFFERS.opensessions.usual', value: OFFERS.opensessions.usual }],
  'the series price is typed in three places'));
  const ns = itemFor(OPEN_SESSIONS_NS);
  out.push(entry({
    product_key: 'os-series-ns', course_id: course, part: '', kind: 'offer', frozen_name: ns.kitName, display_name: ns.title,
    price_cents: dollars(ns.min), usual_price_cents: dollars(OPEN_SESSIONS.all), currency: 'usd', checkout_system: STRIPE_SC, window_starts: '', window_ends: '', access_days: 'for good',
    sold_by: 'the website only, inside the buyer\'s 72 hours after Subtle Alignment (app/offer/[course])',
    source: 'lib/purchases/stripecourse.js openSessionsNs; lib/learn/funnels.js OFFERS.opensessions',
  }, [{ where: 'stripecourse.js openSessionsNs min', value: `$${ns.min}` }, { where: 'funnels.js OFFERS.opensessions.price', value: OFFERS.opensessions.price }], 'the new-student price differs'));
  // The Yoga Philosophy Certificate as an add-on: $197 on the workshops, $127 on Meditation Resolution and as the new-student offer
  const ypMed = EVENTS['meditation-resolution'].bumps.find(b => b.key === 'yp');
  out.push(entry({
    product_key: 'os-bump-yoga-philosophy', course_id: 'yoga-philosophy-certificate', part: '', kind: 'bump', frozen_name: 'Yoga Philosophy Certificate', display_name: 'Yoga Philosophy Certificate (with the SLBT Workshops)',
    price_cents: dollars(OPEN_SESSIONS.yp), usual_price_cents: dollars(OPEN_SESSIONS.ypUsual), currency: 'usd', checkout_system: STRIPE_SC, window_starts: '', window_ends: '', access_days: 'for good',
    sold_by: 'the website\'s Stripe checkout, as a tick-box with a workshop ticket or the series', source: 'lib/purchases/stripecourse.js OPEN_SESSIONS.yp, ypBump',
  }, [{ where: 'stripecourse.js OPEN_SESSIONS.yp (the workshops\' tick-box)', value: `$${OPEN_SESSIONS.yp}` }, { where: 'stripecourse.js EVENTS medres bump yp', value: `$${ypMed.cents / 100}` }, { where: 'funnels.js OFFERS.yp.price (new-student paywall)', value: OFFERS.yp.price }],
  'the same certificate is $197 on the workshops, $127 on Meditation Resolution and as the new-student price (probably promos, but typed)'));

  // ---- Meditation Resolution 2027 (an event, pay what you can, free allowed) and its three tick-boxes
  const med = EVENTS['meditation-resolution'];
  out.push(entry({
    product_key: 'medres-2027', course_id: 'meditation-resolution', part: '', kind: 'pwyc', frozen_name: med.kitName, display_name: med.title,
    price_cents: '', usual_price_cents: '', pwyc_min_cents: dollars(med.min), currency: 'usd', checkout_system: `${STRIPE_SC} or ${KIT}`, window_starts: '2027-01-01', window_ends: '2027-01-05', access_days: '',
    sold_by: `the website's Stripe checkout when "meditation-resolution" is in STRIPE_COURSE_CHECKOUT, otherwise a Kit product (${HIDDEN}; the value can only be read in Vercel)`,
    source: 'lib/purchases/stripecourse.js EVENTS["meditation-resolution"]; dates from its description (Jan 1–5)',
  }));
  for (const b of med.bumps) {
    const offer = OFFERS[b.key];
    const copies = [{ where: `stripecourse.js EVENTS medres bump ${b.key}`, value: `$${b.cents / 100}` }];
    if (offer) copies.push({ where: `funnels.js OFFERS.${b.key}.price`, value: offer.price });
    out.push(entry({
      product_key: `medres-bump-${b.key}`, course_id: b.key === 'yp' ? 'yoga-philosophy-certificate' : b.key === 'hamsa' ? '21-day-hamsa-sadhana' : 'chakra-sadhana', part: '', kind: 'bump', frozen_name: b.name, display_name: b.name,
      price_cents: String(b.cents), usual_price_cents: cents(b.usual), currency: 'usd', checkout_system: STRIPE_SC, window_starts: '2027-01-01', window_ends: '2027-01-05', access_days: 'for good',
      sold_by: 'the website\'s Stripe checkout for Meditation Resolution (tick-box)', source: 'lib/purchases/stripecourse.js EVENTS["meditation-resolution"].bumps',
    }, copies, `the same course has two prices in code: this tick-box and the funnel offer (probably a promo: the funnel offer is the Śiva Sūtras', this is the New Year's)`));
  }

  // ---- The pay-what-you-can courses (lib/learn/funnels.js) with their windows (data/pwyc-windows.json)
  const win = slug => windows.filter(w => w.slug === slug);
  for (const [slug, f] of Object.entries(FUNNELS)) {
    const w = win(slug)[0];
    const learn = LEARN[slug];
    const copies = [{ where: 'funnels.js suggested', value: `$${f.suggested}` }];
    if (learn) copies.push({ where: 'courses.js suggested', value: `$${learn.suggested}` });
    const min = f.min || (learn?.min) || 1;
    if (learn) copies.push({ where: 'funnels.js min vs courses.js min', value: same(f.min || 1, learn.min) ? `$${learn.min}` : `$${f.min || 1} vs $${learn.min}` });
    let why = 'a copy of the suggested price or minimum differs';
    if (slug === 'shiva-sutras') {
      // the three pay-what-you-can choices: Kit's checkout shows supporter / community / accessible; our Stripe path shows its own three
      const stripeTiers = [19, learn.suggested, learn.suggested * 2], kitTiers = [learn.suggested * 2, learn.suggested, learn.min], funnelTiers = tiersOf(f.suggested);
      copies.push({ where: 'the choices shown: Stripe path (app/lp/shiva-sutras/page.js)', value: stripeTiers.map(x => `$${x}`).join(' / ') });
      copies.push({ where: 'the choices shown: Kit path (tiersFor in the same page)', value: kitTiers.map(x => `$${x}`).join(' / ') });
      copies.push({ where: 'the choices from funnels.js tiersOf', value: funnelTiers.map(x => `$${x}`).join(' / ') });
      why = 'the three choices a buyer sees depend on the checkout: $19 / $47 / $94 on Stripe, $94 / $47 / from $5 on Kit, $19 / $47 / $79 in funnels.js (audit 4.1 conflict 5)';
    }
    const regular = w ? cents(w.regular_price) : '';
    out.push(entry({
      product_key: `course-${slug}`, course_id: slug, part: '', kind: 'pwyc', frozen_name: f.kitName || `${[f.pre, f.course].filter(Boolean).join(' ')} (Kit product ${slug})`, display_name: [f.pre, f.course].filter(Boolean).join(' '),
      price_cents: dollars(f.suggested), usual_price_cents: regular, pwyc_min_cents: dollars(min), currency: 'usd',
      checkout_system: f.stripe ? STRIPE_SC : `${KIT} or ${STRIPE_SC}`, window_starts: w?.starts || '', window_ends: w?.ends || '', access_days: 'for good',
      sold_by: f.stripe ? 'the website\'s Stripe checkout (switched on in code, Dec 21 2026; Kit link kept as the way back)' : `Kit's checkout, or the website's Stripe checkout when "${slug}" is in STRIPE_COURSE_CHECKOUT (${HIDDEN})`,
      source: `lib/learn/funnels.js FUNNELS["${slug}"]${learn ? '; lib/learn/courses.js' : ''}${w ? '; data/pwyc-windows.json' : ''}`,
    }, copies, why));
  }

  // ---- The new-student offers after a course (Circle paywalls, or a tick-box)
  const offerCourse = { chakra: 'chakra-sadhana', toolkit: 'yoga-teachers-toolkit', esoteric: 'esoteric-bundle', foundations: 'fall-2024-foundations-of-yoga-philosophy', bp: 'buddhist-psychology-certificate', yp: 'yoga-philosophy-certificate' };
  for (const [key, o] of Object.entries(OFFERS)) {
    if (key === 'opensessions') continue;   // os-series-ns above
    out.push(entry({
      product_key: `offer-${key}`, course_id: offerCourse[key], part: '', kind: 'offer', frozen_name: o.shortCap, display_name: o.shortCap,
      price_cents: cents(o.price), usual_price_cents: cents(o.usual), currency: 'usd', checkout_system: o.bumpOnly ? STRIPE_SC : CIRCLE, window_starts: '', window_ends: '', access_days: 'for good',
      sold_by: o.bumpOnly ? 'a tick-box at the website\'s Stripe checkout only' : 'a secret Circle paywall, reached only from /offer/<course> inside the buyer\'s 72 hours; the usual paywall is public',
      source: `lib/learn/funnels.js OFFERS.${key}`,
    }));
  }

  // ---- Wisdom School and its Plus level (the membership prices typed in data/ws-hub.json; Circle holds the real prices)
  const monthly = /\$(\d+)\/mo/.exec(wsHub.settings.join_price), yearly = /\$(\d+)\/yr/.exec(wsHub.settings.join_price), plus = /\$(\d+)\/yr/.exec(wsHub.settings.plus_price);
  const member = (key, name, price, extra) => out.push(entry({ product_key: key, course_id: key.replace(/-(monthly|annual)$/, ''), part: '', kind: 'membership', frozen_name: name, display_name: name,
    price_cents: price, usual_price_cents: '', currency: 'usd', checkout_system: CIRCLE, window_starts: '', window_ends: '', access_days: '', sold_by: 'the Circle paywall (the join link is typed in lib/site.js and data/ws-hub.json)',
    source: 'data/ws-hub.json settings.join_price / plus_price', ...extra }, key.startsWith('wisdom-school-plus') ? [{ where: 'ws-hub.json plus_price', value: wsHub.settings.plus_price }, { where: 'cyber-2026.js (first-year promo)', value: '$297 first year' }]
      : key === 'wisdom-school-monthly' ? [{ where: 'lib/site.js wisdomJoin (join link)', value: /price_id=/.test(site.links.wisdomJoin) ? 'link with a price choice' : 'link without a price choice' }, { where: 'data/ws-hub.json join_url (join link)', value: /price_id=/.test(wsHub.settings.join_url) ? 'link with a price choice' : 'link without a price choice' }] : [],
    key.startsWith('wisdom-school-plus') ? 'Plus is $497 a year in the hub and $297 for the first year in the Cyber promo (a promo, but typed)' : 'the join link is typed twice, with and without a price choice (audit 4.1 conflict 6)'));
  member('wisdom-school-monthly', 'Wisdom School (monthly)', dollars(monthly?.[1] || ''));
  member('wisdom-school-annual', 'Wisdom School (annual)', dollars(yearly?.[1] || ''));
  member('wisdom-school-plus-annual', 'Wisdom School Plus (annual)', dollars(plus?.[1] || ''));
  return out;
}

// The rows only, keyed by product_key: what the shadow reader compares the tab with
export const codeRows = () => buildProducts().map(e => e.row);
