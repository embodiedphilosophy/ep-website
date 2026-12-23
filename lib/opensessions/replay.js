// The private replay pages of the SLBT Workshops (Dec 2026): /open-sessions/<slug>/replay?k=… , one per Saturday workshop.
// Jacob's rules (23 Dec 2026):
//   • a single-workshop ticket keeps the recording for `replay_days` days after the workshop (data/slbt-replay.json, the one setting)
//   • the whole series keeps every recording for good
//   • someone who joins the series late gets the earlier replays too (the series link works on every workshop's page, so it
//     opens the replays already given as soon as they sign up, and each new one as it is made)
// Two kinds of link, both signed with the site's existing secret so neither can be guessed from a workshop's name:
//   single  → the key is made from the workshop's slug: good for that workshop only, closes after replay_days
//   series  → one key for the whole series: opens every workshop's page, never closes
// Pure: no network (tested in scripts/lp-test/slbt-replay.mjs). The page is app/open-sessions/[slug]/replay/page.js and the links
// are printed by scripts/slbt-replay-links.mjs. Changing LECTURE_REPLAY_SECRET (else CRON_SECRET) voids every link.
import crypto from 'node:crypto';
import CONFIG from '@/data/slbt-replay.json';
import { SESSIONS } from '@/components/opensessions/data';
import { endsAt } from '@/lib/opensessions/library';

export { CONFIG };
export const SITE = 'https://www.embodiedphilosophy.com';
export const SERIES_PAGE = '/lp/slbt-workshops';

// The workshop a replay slug names: the same slug as its /lp/ page. list: SESSIONS, or as Ops names them (sessionsFromOps).
export const sessionBySlug = (slug, list = SESSIONS) => list.find(s => s.page && s.page === String(slug || '').toLowerCase()) || null;

const secret = (env = process.env) => env.LECTURE_REPLAY_SECRET || env.CRON_SECRET || '';
const sign = (what, env) => { const s = secret(env); return s ? crypto.createHmac('sha256', s).update(`slbt-replay:${what}`).digest('hex').slice(0, 24) : ''; };
// A workshop's own key, and the series key (the same for all eight)
export const singleKey = (slug, env = process.env) => sign(`single:${String(slug).toLowerCase()}`, env);
export const seriesKey = (env = process.env) => sign('series', env);

const same = (want, k) => !!want && typeof k === 'string' && k.length === want.length && crypto.timingSafeEqual(Buffer.from(want), Buffer.from(k));
// Which link is this? 'series' | 'single' | '' (wrong or missing key)
export function keyKind(slug, k, env = process.env) {
  if (same(seriesKey(env), k)) return 'series';
  if (same(singleKey(slug, env), k)) return 'single';
  return '';
}

export const closesAt = (s, cfg = CONFIG) => endsAt(s) + cfg.replay_days * 864e5;
// 'early' (the workshop hasn't ended) | 'open' | 'closed' (a single ticket's days are over). The series never closes.
export function replayState(s, kind, now = Date.now(), cfg = CONFIG) {
  if (now < endsAt(s)) return 'early';
  return kind === 'series' || now <= closesAt(s, cfg) ? 'open' : 'closed';
}

export const singlePath = (s, env = process.env) => `/open-sessions/${s.page}/replay?k=${singleKey(s.page, env)}`;
export const seriesPath = (s, env = process.env) => `/open-sessions/${s.page}/replay?k=${seriesKey(env)}`;

const fmt = (ms, o) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', ...o }).format(new Date(ms));
export const closesText = (s, cfg = CONFIG) => fmt(closesAt(s, cfg), { weekday: 'long', month: 'long', day: 'numeric' });
export const daysLeft = (s, now = Date.now(), cfg = CONFIG) => Math.max(0, Math.ceil((closesAt(s, cfg) - now) / 864e5));
