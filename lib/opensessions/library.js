// "My library" for the Open Sessions (/library, Dec 2026). A single ticket is the live session on Zoom, then its recording here for
// thirty days; the whole series is every recording, here, for good. Nobody is added to Circle for a single ticket: the library is the
// page, and Kit tags say what someone has (the tags lib/purchases/stripecourse.js fulfil() and lib/kittags/purchases.js give).
//
// Who is looking: a signed cookie (ep_library, 120 days) set by /api/library/enter from a paid Stripe checkout (?s=) or from the
// link in our emails (?sid={{ subscriber.id }}). Like the Śiva Sūtras course page, the lock is an invitation, not a vault: the
// recordings themselves are Vimeo videos limited to our site.
// Everything above the network section is pure (tested in scripts/lp-test/library.mjs).
import crypto from 'node:crypto';
import { SESSIONS } from '@/components/opensessions/data';
import { tagNameFor } from '@/lib/kittags/purchases';
import { zonedToUtc } from '@/lib/member/schedule';

export const SEAT = 79, ALL = 497, REPLAY_DAYS = 30;   // Jacob, 23 Dec 2026: a single ticket's recording is open 30 days (it was 7)
export const SERIES_TAG = 'Open Sessions · All eight 2026–27';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const osDay = iso => { const [y, m, d] = iso.split('-').map(Number); return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${MON[m - 1]} ${d}`; };
// The Circle paywall's product name, and so its Kit tag (the same names stripecourse.js uses)
export const osProductName = s => `${s.title} · Open Session (${osDay(s.sat)})`;
export const sessionTag = s => tagNameFor(osProductName(s));

// Saturday 10:00am–12:30pm ET; the replay is open for REPLAY_DAYS (30) days from the end
export const startsAt = s => zonedToUtc(s.sat, 10, 0, 'America/New_York').getTime();
export const endsAt = s => zonedToUtc(s.sat, 12, 30, 'America/New_York').getTime();
export const replayClosesAt = s => endsAt(s) + REPLAY_DAYS * 864e5;

// Does this tag name mean "has this session"? Our own tag, or any "Purchased: …" tag naming the session (older Circle paywalls)
const norm = t => String(t || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();
export function ownsSession(tagNames, s) {
  const want = norm(sessionTag(s)), title = norm(s.title);
  return tagNames.some(t => { const n = norm(t); return n === want || (n.startsWith('purchased') && n.includes(title) && n.includes('open session')); });
}

// Everything the page shows, from the person's Kit tag names. → { series, owned: [n], credit, upgrade, sessions: [{ ...s, have, state, closesAt }] }
// state: 'booked' (theirs, not yet given) · 'live' (theirs, happening now) · 'replay' (theirs, inside the 30 days) · 'closed' (theirs, replay over)
//        'library' (theirs for good) · 'coming' (not theirs, still to come) · 'recorded' (not theirs, already given)
export function libraryState(tagNames = [], now = Date.now()) {
  const owned = SESSIONS.filter(s => ownsSession(tagNames, s)).map(s => s.n);
  const series = tagNames.some(t => norm(t) === norm(SERIES_TAG)) || owned.length === SESSIONS.length;
  const sessions = SESSIONS.map(s => {
    const have = series || owned.includes(s.n);
    const start = startsAt(s), end = endsAt(s), closes = replayClosesAt(s);
    let state;
    if (!have) state = now < start ? 'coming' : 'recorded';
    else if (now < start) state = 'booked';
    else if (now < end) state = 'live';
    else if (series) state = 'library';
    else state = now < closes ? 'replay' : 'closed';
    return { ...s, have, state, startsAt: start, endsAt: end, closesAt: closes };
  });
  // The whole series, less what they've already paid for single tickets (never below one seat)
  const credit = series ? 0 : Math.min(owned.length * SEAT, ALL - SEAT);
  return { series, owned, credit, upgrade: series ? 0 : ALL - credit, sessions };
}

// What the series costs this person (the checkout route uses the same rule): null if they have it already
export const upgradePrice = (tagNames, now) => { const st = libraryState(tagNames, now); return st.series ? null : st.upgrade; };

// ---- The library cookie: who is looking (the email), signed so it can't be made up. 120 days.
const NAME = 'ep_library', DAYS = 120;
const key = () => process.env.REVALIDATE_SECRET || process.env.MEMBERS_WEBHOOK_SECRET || '';
const sig = v => crypto.createHmac('sha256', key()).update(`library:${v}`).digest('base64url').slice(0, 32);
export const LIBRARY_COOKIE = NAME;
export function libraryCookie(email, now = Date.now()) {
  if (!key()) return '';
  const v = Buffer.from(JSON.stringify({ e: String(email).trim().toLowerCase(), t: now })).toString('base64url');
  return `${NAME}=${v}.${sig(v)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
}
export function libraryEmail(value, now = Date.now()) {
  const [v, s] = String(value || '').split('.');
  if (!v || !s || !key()) return '';
  const a = Buffer.from(sig(v)), b = Buffer.from(s);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return '';
  try { const { e, t } = JSON.parse(Buffer.from(v, 'base64url').toString()); return e && now - Number(t) < DAYS * 864e5 ? String(e) : ''; } catch { return ''; }
}

// ---- Time words for the page and the emails (New York)
const fmt = (ms, o) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', ...o }).format(new Date(ms));
export const closesText = ms => `${fmt(ms, { weekday: 'short', month: 'short', day: 'numeric' })}, ${fmt(ms, { hour: 'numeric', minute: '2-digit' }).replace(' ', '').toLowerCase()} ET`;
export function left(ms, now = Date.now()) {
  const d = Math.max(0, ms - now), days = Math.floor(d / 864e5), hrs = Math.floor((d % 864e5) / 3600e3), min = Math.floor((d % 3600e3) / 60000);
  return { days, hrs, min };
}
