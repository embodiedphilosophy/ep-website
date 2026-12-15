import crypto from 'crypto';
import { HOURS } from '@/lib/learn/funnels';
import { BUYER_COOKIE, buyerEmail } from './buyer';

// Each buyer's 72 hours at a course funnel's new-student price (lib/learn/funnels.js). Kit's redirect after purchase carries nothing, so the clock
// starts the first time this browser reaches the thank-you page (or, if the email step before the checkout was used, when that happened: the
// signed buyer note, lib/lp/buyer.js, whichever is earlier). It is kept in a signed, httpOnly cookie per course, `ep_oc_<slug>`, holding only
// the course and the moment: no email, no name. The same signed value works as `?t=` on /offer/<slug>, so a link in an email can carry it.
// Clearing cookies can't give a buyer more time than they'd get by coming back to the page: the clock only starts once, from the purchase.
const key = () => process.env.REVALIDATE_SECRET || process.env.MEMBERS_WEBHOOK_SECRET || '';
const sig = v => crypto.createHmac('sha256', key()).update(`offer:${v}`).digest('base64url').slice(0, 32);
export const clockCookieName = slug => `ep_oc_${slug.replace(/[^a-z0-9-]/g, '')}`;
export const WINDOW_MS = HOURS * 3600e3;

export function signClock(slug, at) {
  if (!key()) return '';
  const v = Buffer.from(JSON.stringify({ s: slug, t: Math.floor(at) })).toString('base64url');
  return `${v}.${sig(v)}`;
}
// → the moment the clock started (ms), or 0 if missing, tampered with, or for another course
export function readClock(slug, raw) {
  const [v, s] = String(raw || '').split('.');
  if (!v || !s || !key()) return 0;
  const a = Buffer.from(sig(v)), b = Buffer.from(s);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return 0;
  try { const { s: sl, t } = JSON.parse(Buffer.from(v, 'base64url').toString()); return sl === slug && Number.isFinite(t) ? t : 0; } catch { return 0; }
}
// When the email step was used, the moment it was (lib/lp/buyer.js writes { e, t }; the signature is checked there, so only a valid note counts)
export function buyerAt(raw, now = Date.now()) {
  if (!buyerEmail(raw, now)) return 0;
  try { return Number(JSON.parse(Buffer.from(String(raw).split('.')[0], 'base64url').toString()).t) || 0; } catch { return 0; }
}
// The state for a course: { started, deadline, open }. `cookies` is a Next cookie store (or anything with get(name) → { value }).
export function clockState(slug, cookies, now = Date.now()) {
  const started = readClock(slug, cookies.get(clockCookieName(slug))?.value);
  if (!started) return { started: 0, deadline: 0, open: false };
  const deadline = started + WINDOW_MS;
  return { started, deadline, open: now < deadline };
}
// Start the clock if it hasn't started (paidAt: when the course was paid, if known): → { started, deadline, open, setCookie } (setCookie '' when nothing new needs keeping)
export function startClock(slug, cookies, now = Date.now(), paidAt = 0) {
  const have = clockState(slug, cookies, now);
  if (have.started) return { ...have, setCookie: '' };
  // From the payment itself when we know it (our own Stripe checkout), else from the email step, else now
  const fromBuyer = paidAt && paidAt <= now ? paidAt : buyerAt(cookies.get(BUYER_COOKIE)?.value, now);
  const started = fromBuyer && fromBuyer <= now ? fromBuyer : now, value = signClock(slug, started);
  const deadline = started + WINDOW_MS;
  // Kept 30 days, well past the 72 hours, so a return visit shows "this price has ended" rather than starting again
  return { started, deadline, open: now < deadline, setCookie: value ? `${clockCookieName(slug)}=${value}; Path=/; Max-Age=${30 * 86400}; HttpOnly; Secure; SameSite=Lax` : '' };
}
