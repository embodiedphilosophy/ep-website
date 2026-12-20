// Single tickets for Wisdom School lectures, sold through our own Stripe checkout (Dec 2026).
//
// Someone who isn't a member can buy one lecture: the live lecture on Zoom, then the recording on a private page for
// a week (data/lecture-tickets.json: price, replay_days, the add-ons). Nobody is added to Circle for the ticket itself:
// Circle stays for members, and joining it is what membership buys. What a ticket needs is done by email instead:
//   • at purchase: a Kit tag for that lecture ("Lecture ticket · E053"), from lib/purchases/stripecourse.js fulfil()
//   • an hour before: the Zoom link, to that tag (app/api/lecture-tickets, a Kit broadcast scheduled ahead)
//   • once the recording is found: the private replay page (/lectures/E053/replay?k=…), open for `replay_days` days
//   • the day before it closes: a last reminder, with the way to keep it (Wisdom School)
// Add-ons (order bumps) open in Circle as they do for every other purchase.
//
// On only when the Vercel setting LECTURE_TICKETS is "on" (or STRIPE_COURSE_CHECKOUT names "lectures"). Until then the page keeps the sheet's
// Registration URL (or "Tickets open soon"). A lecture sells tickets once its row has a time.
// Everything here is pure (tested in scripts/lp-test/lecture-tickets.mjs) except nothing: no network.
import crypto from 'node:crypto';
import CONFIG from '@/data/lecture-tickets.json';
import { parseTime, zonedToUtc } from '@/lib/member/schedule';
import { tagNameFor } from '@/lib/kittags/purchases';

export { CONFIG };
const ID = /^E\d{3,}$/i;
export const lectureSlug = id => `lecture-${String(id).toLowerCase()}`;
export const lectureIdOf = slug => { const m = /^lecture-(e\d{3,})$/i.exec(String(slug || '')); return m ? m[1].toUpperCase() : ''; };
export const isLectureSlug = slug => !!lectureIdOf(slug);
export const ticketTag = id => `Lecture ticket · ${String(id).toUpperCase()}`;
// On with LECTURE_TICKETS=on (its own setting, so turning it on never touches the other checkouts), or "lectures" in STRIPE_COURSE_CHECKOUT
export const ticketsOn = (env = process.env) => !!env.STRIPE_SECRET_KEY && (env.LECTURE_TICKETS === 'on' || String(env.STRIPE_COURSE_CHECKOUT || '').split(',').map(s => s.trim()).includes('lectures'));

// Is this calendar row a lecture that sells single tickets? (its track, an ID, not cancelled or left out, a time set)
export function sellsTicket(row, cfg = CONFIG) {
  if (!row) return false;
  const id = String(row.sched_id || '').toUpperCase();
  return ID.test(id) && cfg.tracks.includes(String(row.track || '').toUpperCase()) && !cfg.exclude.map(x => String(x).toUpperCase()).includes(id)
    && !/cancel/i.test(row.status || '') && !!parseTime(row.time);
}
// "$17" in the row's Access column ("Members, or $17 to join live") wins; otherwise the usual price
export function priceOf(row, cfg = CONFIG) {
  const m = /\$\s*(\d+(?:\.\d{1,2})?)/.exec(String(row?.access || ''));
  const n = m ? Number(m[1]) : 0;
  return n > 0 ? n : cfg.price;
}
export function startOf(row) {
  const t = parseTime(row?.time);
  return t ? zonedToUtc(row.date, t.h, t.m, t.zone).getTime() : NaN;
}
export const endOf = row => startOf(row) + (Number(row?.duration_minutes) || 90) * 60000;
// The replay page stays open from the end of the lecture for replay_days days
export const replayClosesAt = (row, cfg = CONFIG) => endOf(row) + cfg.replay_days * 864e5;
export const onSale = (row, now = Date.now()) => sellsTicket(row) && startOf(row) > now;

const title = row => String(row?.public_title || row?.title || 'Wisdom School lecture').trim();
const teachersOf = row => String(row?.teachers || '').trim();
const fmtDay = (ms, opts) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', ...opts }).format(new Date(ms));
export const whenText = row => {
  const s = startOf(row);
  return Number.isNaN(s) ? '' : `${fmtDay(s, { weekday: 'long', month: 'long', day: 'numeric' })}, ${String(row.time).trim()}`;
};
export const closesText = row => fmtDay(replayClosesAt(row), { weekday: 'long', month: 'long', day: 'numeric' });

// What lib/purchases/stripecourse.js sells for a ticket. row: the calendar row, when the caller has it (the checkout, for the
// product name Stripe shows); without it (reading a finished payment back) the item carries only what fulfil() needs.
export function lectureItem(id, row = null, cfg = CONFIG) {
  id = String(id || '').toUpperCase();
  if (!ID.test(id)) return null;
  const price = row ? priceOf(row, cfg) : cfg.price;
  const t = row ? title(row) : `Wisdom School lecture ${id}`;
  const who = row ? teachersOf(row) : '';
  return {
    slug: lectureSlug(id), kind: 'event', lecture: id, credit: false, free: false, min: price, max: price,
    title: `${t} · Wisdom School lecture`, kitName: `Wisdom School lecture ticket: ${t}`,
    description: [row ? whenText(row) : '', who && `with ${who}`, `Live on Zoom, then the recording for ${cfg.replay_days} days.`].filter(Boolean).join(' · '),
    note: `Your Zoom link arrives by email an hour before the lecture, and the recording afterwards for ${cfg.replay_days} days. Anything you add opens in Circle, with an invitation by email. Refund requests within 30 days are fully honored.`,
    tagNames: [ticketTag(id)], page: `/wisdom-school?event=${id}`,
    success: `/lectures/${id}/thanks?s={CHECKOUT_SESSION_ID}`, cancel: `/wisdom-school?event=${id}#two-ways`,
    bumps: cfg.bumps.map(b => ({ key: b.key, name: b.name, cents: Math.round(b.price * 100), usual: `$${b.usual}`, space: b.space,
      ...(b.tag ? { tag: b.tag } : { tagNames: [b.tagName || tagNameFor(b.name)].filter(Boolean) }), text: b.text })),
  };
}

// What the page's ticket popup needs (no secrets): { slug, id, title, when, teachers, price, days, bumps: [{ key, name, text, price, usual }] }
export function ticketOffer(row, cfg = CONFIG) {
  if (!sellsTicket(row, cfg)) return null;
  const id = String(row.sched_id).toUpperCase();
  return { slug: lectureSlug(id), id, title: title(row), when: whenText(row), teachers: teachersOf(row), price: priceOf(row, cfg), days: cfg.replay_days,
    bumps: cfg.bumps.map(b => ({ key: b.key, name: b.name, text: b.text, price: b.price, usual: b.usual })) };
}

// The replay page's key: the same for everyone with a ticket to that lecture (it goes out in one email to the ticket tag),
// signed so it can't be guessed, and only good while the window is open. Changing LECTURE_REPLAY_SECRET voids every link.
const secret = (env = process.env) => env.LECTURE_REPLAY_SECRET || env.CRON_SECRET || '';
export function replayKey(id, env = process.env) {
  const s = secret(env);
  if (!s) return '';
  return crypto.createHmac('sha256', s).update(`lecture-replay:${String(id).toUpperCase()}`).digest('hex').slice(0, 24);
}
export function keyOk(id, k, env = process.env) {
  const want = replayKey(id, env);
  if (!want || typeof k !== 'string' || k.length !== want.length) return false;
  return crypto.timingSafeEqual(Buffer.from(want), Buffer.from(k));
}
export const replayPath = (id, env = process.env) => `/lectures/${String(id).toUpperCase()}/replay?k=${replayKey(id, env)}`;
// 'early' (the lecture hasn't ended) | 'open' | 'closed'
export function replayState(row, now = Date.now(), cfg = CONFIG) {
  if (now < endOf(row)) return 'early';
  return now <= replayClosesAt(row, cfg) ? 'open' : 'closed';
}

// The emails a ticket's lecture needs now, by marker (a broadcast is never made twice: its description carries the marker).
// made: markers already in Kit. hasVideo: the recording has been found. → [{ kind, marker, send_at }]
export function emailsDue({ row, now = Date.now(), made = [], hasVideo = false, cfg = CONFIG }) {
  if (!sellsTicket(row, cfg)) return [];
  const id = String(row.sched_id).toUpperCase(), start = startOf(row), end = endOf(row), closes = replayClosesAt(row, cfg);
  const out = [], seen = new Set(made);
  const due = (kind, send) => { const marker = `[LECTURE-${kind.toUpperCase()} ${id}]`; if (!seen.has(marker)) out.push({ kind, marker, send_at: new Date(send).toISOString() }); };
  // The Zoom link: scheduled during the day before, for one hour before the start (Kit sends to whoever has the tag by then)
  const remind = start - 3600e3;
  if (now >= start - 36 * 3600e3 && now < remind - 5 * 60000) due('reminder', remind);
  // The recording: as soon as it's found, while the window is open (send in 10 minutes, so it can still be stopped in Kit)
  const replaySent = seen.has(`[LECTURE-REPLAY ${id}]`);
  if (hasVideo && now >= end && now < closes - 24 * 3600e3) due('replay', now + 10 * 60000);
  // The day before it closes: only to people who were sent the replay (otherwise the link was never theirs to lose)
  const lastDay = closes - 24 * 3600e3;
  if (replaySent && now >= lastDay - 6 * 3600e3 && now < lastDay) due('lastday', Math.max(now + 10 * 60000, lastDay - 4 * 3600e3));
  return out;
}
