import fs from 'fs';
import path from 'path';
import { readRange, googleConfigured, toObjects } from './google';
import { parseCSV } from './sheet';
import { getWindows, stateOf, kitSlug } from './learn/pwycwindows';
import { sessionsFromOps } from './opensessions/fromops';
import { cardsMode, drawCards } from './programcourse';

// The Course Library catalog. ep-ops writes the "catalog" tab of the EP Website sheet; this site only reads it.
// Columns are matched by header name; extra columns are ignored. A missing or empty tab gives an empty library.
// Env: CATALOG_SHEET_ID (defaults to the EP Website sheet; read with the site's Google service account) or
// CATALOG_CSV_URL (the tab published as CSV). In development, an empty result falls back to data/catalog-seed.csv;
// production never shows placeholder data (unless CATALOG_USE_SEED=1).
export const CATALOG_SHEET_ID = '1Ss58wGNPM6mW-ZyB9nMFak-Df4ZEqX-mQxsx2lieYSw';
export const CATALOG_TAB = 'catalog';

export const ACCESS = {
  pwyc: { label: 'Pay what you can', short: 'PWYC' },
  purchase: { label: 'Buy once', short: 'Course' }, // a single on-demand course at a fixed price (price_label + checkout_url)
  meditation_pass: { label: 'Meditation Pass', short: 'Med Pass' },
  wisdom_school: { label: 'Wisdom School', short: 'Wisdom School' },
  ws_plus: { label: 'WS Plus', long: 'Wisdom School Plus', short: 'WS Plus' },
  sadhana_school: { label: 'Sādhana School', short: 'Sādhana School' },
};
// Dec 19 2026 (Jake): the categories, kinds and topics. ep-ops (lib/ops/library.js) writes these; the key stays `programme`.
export const PROGRAMMES = {
  meditation_pass: { label: 'Meditation Pass', color: '#B98A3E' },
  wisdom_school: { label: 'Wisdom School', color: '#A5432A' },
  sadhana_school: { label: 'Sādhana School', color: '#20302A' },
  seasonal: { label: 'Seasonal Sādhanas', color: '#7D3F52' },
  learning_pathways: { label: 'Learning Pathways', color: '#83341F' },
  specialization: { label: 'Specialization', color: '#3F5A6B' },
  special_events: { label: 'Special Events', color: '#6B5B2E' },
  on_demand: { label: 'On Demand Courses', color: '#5A5346' },
};
export const KINDS = ['Live Online', 'Workshop', 'Course', 'Thematic Sādhanas', 'Seasonal Deep Dives', 'Certificate Programs'];
export const FORMATS = ['Live', 'On demand', 'In person'];
export const DEPTHS = ['Start here', 'Deepen', 'Formation'];
export const TOPICS = ['Non-Dual Śākta-Śaiva', 'Tantra', 'Yoga Philosophy', 'Meditation', 'Breathwork', 'Buddhism', 'Western Philosophy', 'Divine Feminine', 'Somatic Approaches', 'Skills for Yoga Teachers', 'Psychology', 'Skills for Therapists & Coaches', 'Sanskrit & Mantra'];
// Names a catalog row may still carry from before Dec 19 2026 (until staff re-sort it in Ops), read as today's
const OLD_PROGRAMMES = { meditation_mondays: 'meditation_pass' };
const OLD_KINDS = { 'seasonal sādhanas': 'Seasonal Deep Dives', 'live practice': 'Live Online', certificate: 'Certificate Programs', season: 'Thematic Sādhanas', 'learning pathway': 'Course', 'immersion / retreat': 'Workshop' };
const OLD_TOPICS = { mantra: 'Sanskrit & Mantra', sanskrit: 'Sanskrit & Mantra' };
// A member's stars in the Library are keyed by an item's heading: rows that came from a category whose heading has since been
// renamed keep the old heading as their key (lib/library/load.js), so no one loses a star
export const STAR_HEADING = { meditation_mondays: 'Meditation Mondays', on_demand: 'On demand' };
export const programmeKey = v => { const k = String(v || '').trim(); return PROGRAMMES[k] ? k : OLD_PROGRAMMES[k] || ''; };
const lc = v => String(v || '').trim().toLowerCase();
const kindOf = v => KINDS.find(k => k.toLowerCase() === lc(v)) || OLD_KINDS[lc(v)] || '';
const topicOf = v => TOPICS.find(t => t.toLowerCase() === lc(v)) || OLD_TOPICS[lc(v)] || '';

const list = s => String(s || '').split(/\n|;|\|/).map(x => x.trim()).filter(Boolean);
const json = s => { try { const v = JSON.parse(s); return Array.isArray(v) ? v : null; } catch { return null; } };
const isoDay = s => (/^\d{4}-\d{2}-\d{2}/.test(String(s || '').trim()) ? String(s).trim().slice(0, 10) : '');
const pick = (v, allowed) => allowed.find(a => a.toLowerCase() === String(v || '').trim().toLowerCase()) || '';

async function readRows() {
  let rows = [];
  const id = process.env.CATALOG_SHEET_ID || CATALOG_SHEET_ID;
  const url = process.env.CATALOG_CSV_URL;
  if (googleConfigured()) {
    // Reads only this one tab (never lists the sheet's tabs). A tab that doesn't exist yet answers 400: not an error.
    try { rows = toObjects(await readRange(id, `'${CATALOG_TAB}'!A1:AZ1000`)); }
    catch (e) { if (!/: 400/.test(e.message)) console.error('Catalog tab read failed', e.message); }
  } else if (url) {
    try {
      const res = await fetch(url, { next: { revalidate: 300, tags: ['sheet'] } });
      const text = res.ok ? await res.text() : '';
      if (!text.trimStart().startsWith('<')) rows = parseCSV(text);
    } catch (e) { console.error('Catalog CSV read failed', e.message); }
  }
  if (!rows.length && (process.env.NODE_ENV !== 'production' || process.env.CATALOG_USE_SEED === '1')) {
    try { rows = parseCSV(fs.readFileSync(path.join(process.cwd(), 'data', 'catalog-seed.csv'), 'utf8')); } catch { /* no seed */ }
  }
  return rows;
}

// One sheet row → the shape the pages use. Returns null for a row that must not show.
export function toOffering(r) {
  const id = String(r.offering_id || '').trim().toLowerCase();
  if (!id || String(r.status || '').trim().toLowerCase() !== 'published' || !r.title) return null;
  if (!ACCESS[r.access]) return null;
  const included = list(r.included);
  if (!included.length) return null; // never show an offering (or a price) without a "what's included" list
  // teachers: a JSON array of {name, role, bio, photo} (older form: "Name | headshot_url; Name")
  const teachers = (json(r.teachers) || String(r.teachers || '').split(/\n|;/).map(t => { const [name, photo] = t.split('|').map(x => x.trim()); return { name, photo }; }))
    .map(t => ({ name: String(t.name || '').trim(), role: t.role || '', bio: t.bio || '', photo: t.photo || '' })).filter(t => t.name);
  // sessions: a JSON array of {date, title, time} (older form: one "date or length | title" per line)
  const sessions = (json(r.sessions) || String(r.sessions || '').split('\n').map(x => x.trim()).filter(Boolean).map(l => {
    const [a, ...b] = l.split('|').map(x => x.trim());
    return b.length ? { date: a, title: b.join(' | ') } : { title: a };
  })).map(x => ({ title: String(x.title || '').trim(), when: [x.date, x.time].filter(Boolean).join(' · ') })).filter(x => x.title);
  const ce = parseFloat(r.ce_hours);
  const next = isoDay(r.next_date) || isoDay(r.next_session);
  return {
    id, title: r.title, promise: r.promise || '', cover: r.cover_url || '',
    priceLabel: r.price_label || '', checkout: /^https?:\/\//.test(r.checkout_url || '') ? r.checkout_url : '',
    circleStatus: r.circle_status || '', access: r.access, requires: r.requires || '', unlockNote: r.unlock_note || '',
    programme: programmeKey(r.programme) || 'on_demand', programmeWas: String(r.programme || '').trim(), label: String(r.card_label || '').replace(/\bopen sessions?\b/gi, 'Workshop'),
    kind: kindOf(r.kind), format: pick(r.format, FORMATS), depth: pick(r.depth, DEPTHS),
    topics: [...new Set(list(r.topics).map(topicOf).filter(Boolean))],
    teachers, length: r.length || '', next, whenLabel: r.when_label || (r.next_session && !isoDay(r.next_session) ? r.next_session : ''), liveLabel: r.live_label || (pick(r.format, FORMATS) === 'Live' ? (/weekly/i.test(r.length || '') ? 'Live weekly' : 'Live') : ''), order: parseFloat(r.sort_order) || 999,
    ceEligible: !!String(r.ce_hours || '').trim(), ce: ce > 0 ? ce : 0,
    description: r.description || '', included, sessions,
    amounts: list(r.pwyc_amounts).map(Number).filter(n => n > 0),
    // "Upcoming Programs" on /courses (Ops, Dec 19 2026): shown there until its next date, its start time, the page its card opens
    upcoming: /^(yes|true|1)$/i.test(String(r.upcoming || '').trim()), startTime: String(r.start_time || '').trim(),
    pageUrl: /^(https:\/\/|\/)/.test(String(r.page_url || '').trim()) ? String(r.page_url).trim() : '',
  };
}

// An entry only for the member Library in Circle (Ops: "In the member Library only") is never a card on /courses
export const libraryOnlyRow = r => String(r.library || '').trim().toLowerCase() === 'only';
export async function getCatalog() {
  const seen = new Set();
  const [rows, windows] = await Promise.all([readRows(), getWindows().catch(() => [])]);
  const os = await sessionsFromOps().catch(() => []);
  const cards = rows.filter(r => !libraryOnlyRow(r)).map(toOffering).filter(o => o && !seen.has(o.id) && seen.add(o.id)).map(o => outsideWindow(o, windows)).map(o => withOpsName(o, os));
  // CARDS_FROM_COURSE (lib/programcourse.js): off, the cards are exactly as above
  return cardsMode() === 'off' ? cards : drawCards(cards);
}
// The SLBT Workshops' cards (Dec 20 2026): once their program in Ops gives each session its own title, a card's title and date
// follow Ops (lib/opensessions/fromops.js), so the Course Library, the schedule and the workshop pages say the same thing.
function withOpsName(o, os) {
  const s = os.find(x => x.fromOps && x.course === o.id);
  if (!s) return o;
  return { ...o, title: s.sub ? `${s.shownTitle}: ${s.sub}` : s.shownTitle, ...(o.next ? { next: s.sat } : {}) };
}

// The member Library's source (Dec 15 2026): the published catalog rows as they are (lib/library/load.js shapes them), and the
// topic order from the "catalog_topics" tab. Both written by ep-ops (Website › Course Library).
export const CATALOG_TOPICS_TAB = 'catalog_topics';
export async function getCatalogRows() { return readRows(); }
export async function getTopicOrder() {
  if (!googleConfigured()) return [];
  try { return toObjects(await readRange(process.env.CATALOG_SHEET_ID || CATALOG_SHEET_ID, `'${CATALOG_TOPICS_TAB}'!A1:A200`)).map(r => String(r.topic || '').trim()).filter(Boolean); }
  catch (e) { if (!/: 400/.test(e.message)) console.error('Catalog topics read failed', e.message); return []; }
}

// A pay-what-you-can course with a schedule (lib/learn/pwycwindows.js) is sold at its regular price outside its window:
// matched by its Kit product (checkout_url …/products/<slug>), shown as "Buy once" with the regular price and Circle checkout.
function outsideWindow(o, windows) {
  if (o.access !== 'pwyc' || !windows.length) return o;
  const s = stateOf(windows, kitSlug(o.checkout));
  if (!s.scheduled || s.open || !s.checkout) return o;
  return { ...o, access: 'purchase', priceLabel: s.price || o.priceLabel, checkout: s.checkout, amounts: [] };
}
export async function getOffering(id) {
  return (await getCatalog()).find(o => o.id === String(id).toLowerCase()) || null;
}

// "Unlock with …" for a locked card
export const unlockLine = o => o.unlockNote || (o.access === 'pwyc' || o.access === 'purchase' ? '' : `Unlock with ${ACCESS[o.access].long || ACCESS[o.access].label}`);
