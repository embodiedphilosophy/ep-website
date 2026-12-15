// Meditation Resolution 2027 thank-you page (app/lp/meditation-resolution/thanks): what the buyer's gift takes off the Meditation
// Pass or Wisdom School, and the checkout link that already carries the discount.
//
// The gift (what they gave for Meditation Resolution) is saved on their Kit record as `medres_credit` by the Kit purchase webhook
// (lib/member/credits.js). Until Sunday, January 17, 2027 it counts toward:
//   Meditation Pass   monthly: the first month (up to $9.99, after the free week)   yearly: up to $10 off
//   Wisdom School     monthly: up to $27 off the first month                       yearly: up to $30 off
// The discount is a Circle coupon in the checkout link (?coupon_code=), never a code to type. Circle coupons are fixed amounts,
// "Once", one per member, limited to that paywall, ending Jan 17. Each buyer gets the largest coupon at or below their credit, so
// the page never promises more than the checkout will take off. With no coupon set up for a plan, that plan shows its usual price.
//
// Which coupons exist: MEDRES_COUPONS in Vercel (JSON), by plan and amount, e.g.
//   { "mp_month": { "5": "MR27-PASS5", "9.99": "MR27-PASS" }, "mp_year": { "10": "MR27-PASSYEAR" },
//     "ws_month": { "10": "MR27-WS10", "20": "MR27-WS20", "27": "MR27-WS27" }, "ws_year": { "10": "MR27-WSY10", "20": "MR27-WSY20", "30": "MR27-WSY30" } }
import { couponFor } from '@/lib/member/pricing';

export const UNTIL = '2027-01-17';
export const OFFER_KEY = 'medres_2027';
const CAP = { mp_month: 9.99, mp_year: 10, ws_month: 27, ws_year: 30 };
const LINK = { mp_month: 'meditationMonthly', mp_year: 'meditationYearly', ws_month: 'wisdomMonthly', ws_year: 'wisdomJoin' };
const PRICE = { mp_month: 'meditationMonthly', mp_year: 'meditationYearly', ws_month: 'wisdomMonthly', ws_year: 'wisdomYear' };
const FALLBACK = { mp_month: 9.99, mp_year: 99, ws_month: 27, ws_year: 297 };

const num = v => { const n = parseFloat(String(v ?? '').replace(/[^0-9.]/g, '')); return Number.isFinite(n) ? n : 0; };
const cents = n => Math.round(n * 100) / 100;
const withCoupon = (url, code) => url + (code ? (url.includes('?') ? '&' : '?') + 'coupon_code=' + encodeURIComponent(code) : '');

export function couponsFromEnv(raw = process.env.MEDRES_COUPONS) {
  try { const j = JSON.parse(raw || '{}'); return j && typeof j === 'object' ? j : {}; } catch { return {}; }
}

// gift: what they gave (0 if unknown). today: New York date. Returns each plan's price, what comes off, what they pay, and the link.
export function medresPlans({ site, gift = 0, today, coupons = couponsFromEnv() }) {
  const open = today <= UNTIL && gift > 0;
  const out = {};
  for (const plan of Object.keys(CAP)) {
    const price = num(site?.prices?.[PRICE[plan]]) || FALLBACK[plan];
    const c = open ? couponFor(Math.min(gift, CAP[plan], price), coupons[plan] || {}) : null;
    const off = c ? cents(Math.min(c.amount, price)) : 0;
    out[plan] = { price, off, pay: cents(price - off), href: withCoupon(site?.links?.[LINK[plan]] || '', c?.code) };
  }
  return { gift: open ? gift : 0, until: UNTIL, credit: open && Object.values(out).some(p => p.off > 0), plans: out };
}
