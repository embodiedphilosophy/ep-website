// Evergreen landing pages (/wisdom-school, /meditation-pass): small helpers shared by the server pages and their
// client heroes. Nothing here reads a sheet, so it is safe in the browser.
import { to24h, TZ } from './when';

// "The Scattered Mind" → "the-scattered-mind" (what a monthly ad links to: /wisdom-school?event=the-scattered-mind)
export const slugify = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// The session's start as a real moment (ms since 1970), from its Eastern date and display time ("12pm ET").
// Eastern's offset is worked out for that date, so the countdown is right either side of daylight saving.
export function startsAt(date, time) {
  const [h, m] = to24h(time).split(':').map(Number);
  const guess = Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10), h, m);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(guess)).map(x => [x.type, x.value]));
  const asIfUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
  return guess + (guess - asIfUtc);
}

const names = t => String(t || '').split(',').map(s => s.trim()).filter(n => n && !/^\[/.test(n));
export const withNames = t => { const n = names(t); return n.length > 1 ? n.slice(0, -1).join(', ') + ' & ' + n.at(-1) : n[0] || ''; };

// Only what the hero needs reaches the browser (no private columns: the event lists are already public-only).
export function heroEvent(e) {
  const minutes = Number(e.duration_minutes) || 90;
  const at = startsAt(e.date, e.time);
  return {
    id: e.id || '', sched_id: e.sched_id || '', slug: slugify(e.title), date: e.date, time: e.time || '',
    at, ends: at + minutes * 60000, title: e.title, teachers: withNames(e.teachers),
    // note: the row's own Public Note only (the track's default note is generic)
    note: e.public_note || '', summary: e.summary || '', registration_url: e.registration_url || '',
    price: e.price || '', track: e.track || '', has_replay: !!e.has_replay,
  };
}

// Which event an ad's ?event= means: the slug of its title, its ID (E047), the website's row id, or its date.
export function matchEvent(list, key) {
  const k = String(key || '').trim().toLowerCase();
  if (!k) return null;
  return list.find(e => e.slug === k || e.sched_id.toLowerCase() === k || e.id.toLowerCase() === k || e.date === k) || null;
}

// "23 days" / "1 day 4 hrs" / "3 hrs 12 min" / "now"
export function countdown(ms) {
  if (ms <= 0) return { text: 'now', d: 0, h: 0, m: 0 };
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
  const text = d >= 2 ? `${d} days` : d === 1 ? `1 day ${h} hr${h === 1 ? '' : 's'}` : h ? `${h} hr${h === 1 ? '' : 's'} ${m} min` : `${m} min`;
  return { text, d, h, m };
}

// Today's date in New York (YYYY-MM-DD) at a given moment, for "today" / "this Monday" wording in the browser
export const todayETClient = (ms = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(ms));
