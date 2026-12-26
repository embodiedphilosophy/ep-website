import { readTab, published } from '../sheet';
import seed from '../../data/pwyc-windows.json';
import { FUNNELS } from './funnels';

// Pay-what-you-can windows (Dec 2026). A course with a row here is pay what you can ONLY inside its window(s), which match its ad
// campaign; the rest of the time its landing page and its Course Library card show the regular price and send people to the
// regular-price Circle checkout. A course with no row here is unchanged (Śiva Sūtras stays pay what you can all year).
//
// The rows live on EP-Programming-Calendar, tab "Site PWYC Windows", edited in Ops › Content › Website (lib/ops/sitetables.js).
// Until that tab exists the seed (data/pwyc-windows.json, Jacob's 2027 schedule) is used. One row per window; a course can have several.
//   slug: the Kit product's address (go.embodiedphilosophy.com/products/<slug>), which is also the landing page's (/lp/<slug>)
//   starts / ends: days as YYYY-MM-DD, New York time, both days included
//   regular_price / regular_checkout: what shows outside a window (the course's own rows: the latest non-empty value wins)
// Pages re-render every five minutes, so a course switches within five minutes of midnight New York time.
export const TZ = 'America/New_York';

const day = s => (/^\d{4}-\d{2}-\d{2}/.test(String(s || '').trim()) ? String(s).trim().slice(0, 10) : '');

// Midnight New York time on a YYYY-MM-DD day, as a timestamp
function nyMidnight(d) {
  const [y, m, dd] = d.split('-').map(Number);
  const guess = Date.UTC(y, m - 1, dd, 5); // 05:00 UTC is midnight EST; corrected below for EDT
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour12: false, hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(guess)).map(p => [p.type, p.value]));
  const h = Number(parts.hour) % 24, min = Number(parts.minute);
  return guess - (h * 60 + min) * 60000;
}
const nextDay = d => new Date(Date.UTC(...d.split('-').map((n, i) => Number(n) - (i === 1 ? 1 : 0))) + 86400000).toISOString().slice(0, 10);

export function toWindows(rows) {
  return (rows || []).filter(r => published(r) && r.slug && day(r.starts) && day(r.ends)).map(r => ({
    slug: String(r.slug).trim().toLowerCase(), course: r.course || '', starts: day(r.starts), ends: day(r.ends),
    from: nyMidnight(day(r.starts)), until: nyMidnight(nextDay(day(r.ends))),
    price: String(r.regular_price || '').trim(), checkout: /^https?:\/\//.test(r.regular_checkout || '') ? r.regular_checkout.trim() : '',
  }));
}

// A course marked `always` in lib/learn/funnels.js (Embodied Anatomy, Dec 26 2026) is pay what you can all year, whatever its rows say
export const withoutAlways = windows => windows.filter(w => !FUNNELS[w.slug]?.always);
export async function getWindows() {
  const rows = await readTab('pwyc').catch(() => null);
  return withoutAlways(toWindows(rows && rows.length ? rows : seed));
}

// Where a course stands right now. scheduled: false for a course with no row (leave it as it is).
export function stateOf(windows, slug, now = Date.now()) {
  const mine = windows.filter(w => w.slug === slug);
  if (!mine.length) return { scheduled: false, open: true };
  const current = mine.find(w => now >= w.from && now < w.until) || null;
  const next = mine.filter(w => w.from > now).sort((a, b) => a.from - b.from)[0] || null;
  const regular = [...mine].reverse();
  return {
    scheduled: true, open: !!current, current, next,
    price: (regular.find(w => w.price) || {}).price || '', checkout: (regular.find(w => w.checkout) || {}).checkout || '',
  };
}

// For a page: is this course pay what you can right now? A course whose rows give no regular checkout stays pay what you can
// (so a half-filled row never leaves a page without a way to enroll).
export async function pwycState(slug, now = Date.now()) {
  const s = stateOf(await getWindows(), slug, now);
  return s.scheduled && !s.open && s.checkout ? { ...s, fixed: { price: s.price, checkout: s.checkout } } : { ...s, fixed: null };
}

// The Kit product slug in a checkout address (go.embodiedphilosophy.com/products/<slug>)
export const kitSlug = url => (String(url || '').match(/\/products\/([^/?#]+)/) || [])[1] || '';
