// The member Library by department (public/circle/library.js). Staff write one row per item in the "Library Items" tab
// (ep-ops → Settings → Library): department | level | label | title | teachers | url | access | publish.
// A member sees the rows their membership opens; stars are theirs alone (lib/library/store.js).
import crypto from 'crypto';
import { readTab } from '../mentee/content';
import { getCatalog, getCatalogRows, getTopicOrder, toOffering, PROGRAMMES, programmeKey, STAR_HEADING } from '../catalog';
import { headlessConfigured, memberSpaces, isJoined } from '../school/circle';
import { getWindows, kitSlug } from '../learn/pwycwindows';

export const TAB = 'Library Items';
// Topics overlay: how the Library is organised for members (by topic, with a format badge). One row per Circle space,
// matched by circle_space_id, then by title. See docs/library-departments.md.
export const TOPICS_TAB = 'Library Topics';
export const LEVELS = ['Foundations', 'Deepening', 'Advanced'];

const plain = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const shown = r => !/^(false|no|hide)$/i.test(r.publish || '');

// "foundation", "Foundations", "Start here" all land in Foundations; anything unrecognised does too
export const levelOf = s => { const p = plain(s); return p.startsWith('deep') ? 'Deepening' : p.startsWith('adv') ? 'Advanced' : 'Foundations'; };

// Who sees a row. Memberships build on each other: a Sādhana School student also sees Wisdom School rows, and so on.
const RANK = { none: 0, meditation: 1, wisdom: 2, wisdom_plus: 3, ss_season: 4, ss_year: 5, mentee: 6 };
const NEED = { '': 0, all: 0, everyone: 0, meditation: 1, 'meditation pass': 1, wisdom: 2, 'wisdom school': 2, 'wisdom plus': 3, 'ws plus': 3, sadhana: 4, 'sadhana school': 4, mentee: 6, mentees: 6, 'sahrdaya upaya': 6 };
// `plan` on an item: it comes with a membership (so a member who has it may simply be on that plan, not have bought it).
// A word we don't recognise hides the row from everyone but admins, so a typo never opens something up by accident
export const canSee = (tier, admin, access) => !!admin || (RANK[tier] ?? 0) >= (NEED[plain(access)] ?? 99);

// Which shelf of "My Course Library" an item sits on: a Learning Pathway, a Certificate Program, or a Course (workshops,
// seasons and one-off courses). Read from what the row says it is (its kind, its format badge, its Circle space group),
// never from the topic it is filed under.
export const KINDS = [{ key: 'course', label: 'Courses' }, { key: 'pathway', label: 'Learning Pathways' }, { key: 'certificate', label: 'Certificate Programs' }];
export const kindOf = r => {
  const t = plain([r.kind, r.label, r.group, r.id_department || r.department].join(' '));
  return /certific/.test(t) ? 'certificate' : /pathway/.test(t) ? 'pathway' : 'course';
};

export const itemId = (dept, title) => 'l' + crypto.createHash('sha1').update(plain(dept) + '|' + plain(title)).digest('hex').slice(0, 12);

// Pure: rows → what a member of this tier sees
// An item can sit under a second topic (topic_2); `order` (from the Library Topics tab) puts the topics in the tab's order.
// The id stays tied to the item's original department so members' stars survive a re-filing.
// `owned`: the Circle spaces this member has joined (ownedIndex below). A row tied to one of them, by its Circle space id or its title,
// is theirs whatever their plan says (a one-off purchase, a Cyber Monday bundle, a grandfathered student): it is never shown locked,
// and its card opens the Circle space. Dec 20 2026: members were seeing courses they had bought marked "Locked · See how to join",
// because the lock came from their membership tier and the browser's own space check could miss (or fail) for them.
export function shapeLibrary(rows, tier, admin, order = [], owned = null) {
  // Rows the member's plan doesn't open stay in, marked locked, so members can see what there is (and where to get it).
  // An access word we don't recognise still hides the row from everyone but admins.
  const items = rows.filter(shown).filter(r => r.department && r.title && (admin || NEED[plain(r.access)] !== undefined))
    .map(r => {
      const department = r.department.trim();
      const topics = [...new Set([department, String(r.topic_2 || '').trim()].filter(Boolean))];
      const https = u => /^https?:\/\//.test(u || '') ? u : '';
      const sid = String(r.space_id || r.circle_space_id || '').trim();
      const own = !admin && !!owned && ((!!sid && owned.ids.has(sid)) || owned.titles.has(plain(r.title)));
      const ownUrl = own ? (owned.urls.get(sid) || owned.urls.get(plain(r.title)) || '') : '';
      const url = own && ownUrl && !/\/c\//.test(r.url || '') ? https(ownUrl) : https(r.url);
      return { id: itemId(r.id_department || r.department, r.title), department, topics, level: levelOf(r.level), label: r.label || '', note: r.note || '', title: r.title, feature: !!r.feature, event: !!r.event, teachers: r.teachers || '', url, checkout: https(r.checkout), kind: kindOf(r), locked: own ? false : !canSee(tier, admin, r.access), owned: own, bought: own && !canSee(tier, admin, r.access), plan: (NEED[plain(r.access)] ?? 99) > 0 };
    });
  const seen = [...new Set(items.flatMap(i => i.topics))]; // staff order = the order of the rows
  const rank = n => { const k = order.indexOf(plain(n)); return k < 0 ? order.length + seen.indexOf(n) : k; };
  const names = seen.sort((a, b) => rank(a) - rank(b));
  return { departments: names.map(n => ({ name: n, count: items.filter(i => i.topics.includes(n)).length })), items };
}

// Library Topics rows → a lookup by Circle space id and by title, plus the topic order (first appearance in the tab)
export function topicIndex(rows) {
  const byId = new Map(), byTitle = new Map(), order = [];
  for (const r of rows || []) {
    const id = String(r.circle_space_id || '').trim(), title = plain(r.title);
    if (!id && !title) continue;
    if (id) byId.set(id, r);
    if (title) byTitle.set(title, r);
    const t = plain(r.topic);
    if (t && shown({ publish: r.show }) && !order.includes(t)) order.push(t);
  }
  return { byId, byTitle, order };
}

// Re-file one row by its topic entry: topic becomes the department (the heading), format the badge, note the small print.
// A topic entry with show = FALSE keeps the item out of the Library.
export function applyTopic(row, idx, spaceId) {
  if (!idx) return row;
  const t = (spaceId && idx.byId.get(String(spaceId))) || idx.byTitle.get(plain(row.title));
  if (!t) return row;
  if (/^(false|no|hide)$/i.test(t.show || '')) return { ...row, publish: 'FALSE' };
  return {
    ...row,
    id_department: row.id_department || row.department,
    department: t.topic || row.department,
    topic_2: t.topic_2 || '',
    label: t.format || row.label,
    note: t.note || row.note || '',
    level: t.level || row.level,
    checkout: t.checkout_url || row.checkout || '', // where a member without access goes instead of Circle's lock screen
  };
}

// Published Course Library offerings (Ops → Course Library) become rows too, so the library fills itself:
// department = programme, level from depth, access from the offering's access level.
const CATALOG_ACCESS = { pwyc: '', purchase: '', meditation_pass: 'meditation', wisdom_school: 'wisdom', ws_plus: 'wisdom plus', sadhana_school: 'sadhana' };
const CATALOG_LEVEL = { 'Start here': 'Foundations', Deepen: 'Deepening', Formation: 'Advanced' };
export const catalogRows = offerings => offerings.map(o => ({
  ...(STAR_HEADING[o.programmeWas] ? { id_department: STAR_HEADING[o.programmeWas] } : {}),
  department: PROGRAMMES[o.programme]?.label || 'Courses', level: CATALOG_LEVEL[o.depth] || 'Foundations', label: o.label || o.kind || '', kind: o.kind || '',
  group: PROGRAMMES[o.programme]?.label || '',
  title: o.title, teachers: o.teachers.map(t => t.name).join(', '), url: `https://www.embodiedphilosophy.com/courses/${o.id}`,
  access: CATALOG_ACCESS[o.access] ?? 'wisdom plus', publish: '',
}));

// Circle is where the courses live: the courses this member can open in Circle are the library. Circle's own space
// group is the department; the Course Library (catalog) adds level and teachers when a title matches.
const first = (o, keys) => { for (const k of keys) { const v = k.split('.').reduce((x, p) => x?.[p], o); if (v !== undefined && v !== null && v !== '') return v; } return ''; };
const isCourse = sp => /course/i.test(String(first(sp, ['space_type', 'type', 'kind'])));
// `listed(sp)`: a space that isn't a course still joins the Library when the Library Topics tab files it (seasons, Navarātri)
export const circleRows = (spaces, offerings = [], listed = () => false) => {
  const byTitle = new Map(offerings.map(o => [plain(o.title), o]));
  return spaces.filter(sp => isCourse(sp) || listed(sp)).map(sp => {
    const title = String(first(sp, ['name', 'title']));
    const o = byTitle.get(plain(title));
    return {
      space_id: String(first(sp, ['id', 'space_id']) || ''),
      group: String(first(sp, ['space_group_name', 'space_group.name', 'group_name']) || ''),
      department: String(first(sp, ['space_group_name', 'space_group.name', 'group_name']) || (o && PROGRAMMES[programmeKey(o.programme)]?.label) || 'Courses'),
      level: o ? CATALOG_LEVEL[o.depth] || 'Foundations' : 'Foundations', label: o?.label || o?.kind || 'Course', title,
      teachers: o ? o.teachers.map(t => t.name).join(', ') : '', url: String(first(sp, ['url', 'space_url', 'public_url'])), access: '', publish: '',
    };
  }).filter(r => r.title);
};

// ---- One source (Dec 15 2026): the Course Library catalog ----
// Once ep-ops has moved the old sheets onto the catalog, every entry says whether it shows here and how. Until then (no entry has any
// Library field yet) the Library keeps reading the old sheets, so the two changes can go live in either order.
const field = (r, k) => String(r[k] ?? '').trim();
export const catalogMoved = rows => rows.some(r => field(r, 'library_topic') || /^(only|hide)$/i.test(field(r, 'library')));
const ACCESS_WORD = w => (plain(w) === 'everyone' ? '' : w);
// One-time events and pay-what-you-can courses lead "My Courses" on a highlighted card (Dec 19 2026), so someone who signed up
// for one finds it first: a format badge naming an event (Special Event, Live Event, Symposium), an offering sold pay what you can,
// or a course whose checkout (Kit product or /lp/ page) has a pay-what-you-can window in the 2027 funnel schedule.
const lpSlug = url => kitSlug(url) || (String(url || '').match(/\/lp\/([^/?#]+)/) || [])[1] || '';
export const featured = (r, pwycSlugs = new Set()) =>
  /event|symposium/i.test(field(r, 'library_label') || field(r, 'kind')) || field(r, 'access') === 'pwyc' || pwycSlugs.has(lpSlug(field(r, 'checkout_url')).toLowerCase());
export function libraryFromCatalog(rows, pwycSlugs = new Set()) {
  const seen = new Set(), out = [];
  for (const r of rows) {
    if (field(r, 'status').toLowerCase() !== 'published' || !field(r, 'title')) continue;
    const show = field(r, 'library').toLowerCase();
    if (show === 'hide') continue;
    const only = show === 'only';
    // A website listing must be one the site would show (lib/catalog.js toOffering); a Library-only item needs just a title and a link
    const o = only ? null : toOffering(r);
    if (!only && !o) continue;
    const id = field(r, 'offering_id').toLowerCase();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const prog = PROGRAMMES[programmeKey(r.programme)]?.label;
    const department = field(r, 'library_topic') || prog || 'Courses';
    // the star key: staff's library_key, else the heading the item had before the Dec 19 2026 renames (STAR_HEADING), else the heading
    const starKey = field(r, 'library_key') || (!field(r, 'library_topic') && STAR_HEADING[String(r.programme || '').trim()]) || department;
    const teachers = (() => { try { const v = JSON.parse(r.teachers || '[]'); return Array.isArray(v) ? v.map(t => t.name).filter(Boolean).join(', ') : ''; } catch { return ''; } })();
    const url = field(r, 'library_url') || (only ? '' : `https://www.embodiedphilosophy.com/courses/${id}`);
    if (!url) continue;
    out.push({
      department, id_department: starKey, topic_2: field(r, 'library_topic_2'),
      level: field(r, 'library_level') || CATALOG_LEVEL[field(r, 'depth')] || 'Foundations', label: field(r, 'library_label') || field(r, 'kind') || '',
      note: field(r, 'library_note'), title: field(r, 'title'), teachers, url, checkout: field(r, 'checkout_url'), space_id: field(r, 'circle_space_id'),
      kind: field(r, 'kind'), group: prog || '', feature: featured(r, pwycSlugs), event: programmeKey(r.programme) === 'special_events', // a one-time event leads My Courses
      // which shelf: Courses, Learning Pathways or Certificate Programs
      access: field(r, 'library_access') ? ACCESS_WORD(field(r, 'library_access')) : (CATALOG_ACCESS[field(r, 'access')] ?? 'wisdom plus'), publish: '',
    });
  }
  return out;
}

// The Circle spaces a member has joined → { ids, titles, urls } for shapeLibrary. Read on the server with Circle's Headless API, so it
// doesn't depend on the member's browser. Never throws: without it the Library falls back to the plan and the browser's check.
export function ownedFrom(spaces) {
  const ids = new Set(), titles = new Set(), urls = new Map();
  // Where Circle flags the spaces they're in, only those count: it can leave the flag out (rather than say false) on the others
  const flagged = sp => ['is_space_member', 'is_member', 'is_joined', 'joined'].some(k => sp?.[k] === true), some = (spaces || []).some(flagged);
  for (const sp of (spaces || []).filter(sp => isJoined(sp) && sp?.is_space_member !== false && (!some || flagged(sp)))) {
    const id = String(first(sp, ['id', 'space_id']) || ''), name = plain(first(sp, ['name', 'title']));
    const slug = String(first(sp, ['slug']) || ''), url = String(first(sp, ['url', 'space_url'])) || (slug ? `https://ss.embodiedphilosophy.com/c/${slug}` : '');
    if (id) { ids.add(id); if (url) urls.set(id, url); }
    if (name) { titles.add(name); if (url) urls.set(name, url); }
  }
  return { ids, titles, urls };
}
const ownedIndex = session => (!session.admin && headlessConfigured() && session.email
  ? memberSpaces(session.email).then(ownedFrom).catch(e => { console.error('library owned', e.message); return null; }) : Promise.resolve(null));

export async function loadLibrary(session, stars) {
  // One source: the catalog alone, once the old sheets have been moved onto it
  const catRows = await getCatalogRows().catch(e => { console.error('library catalog rows', e.message); return null; });
  if (catRows && catalogMoved(catRows)) {
    const [order, windows, owned] = await Promise.all([getTopicOrder().catch(() => []), getWindows().catch(() => []), ownedIndex(session)]);
    const rows = libraryFromCatalog(catRows, new Set(windows.map(w => w.slug)));
    return { ok: true, admin: !!session.admin, ...shapeLibrary(rows, session.tier, session.admin, order.map(plain), owned), stars: [...(stars || [])], unavailable: [], source: { catalog: rows.length, topics: order.length } };
  }
  const unavailable = [];
  const [rows, topicRows, offerings, spaces] = await Promise.all([
    readTab(TAB).catch(e => { console.error('library tab', e.message); unavailable.push('library'); return []; }),
    // The topics tab decides how the Library is organised, so a refused read (Google's per-minute limit) is tried once more
    readTab(TOPICS_TAB).catch(() => new Promise(r => setTimeout(r, 1200)).then(() => readTab(TOPICS_TAB)))
      .catch(e => { console.error('library topics tab', e.message); unavailable.push('topics'); return []; }),
    getCatalog().catch(e => { console.error('library catalog', e.message); unavailable.push('courses'); return []; }),
    headlessConfigured() && session.email ? memberSpaces(session.email).catch(e => { console.error('library circle', e.message); unavailable.push('circle'); return []; }) : Promise.resolve([]),
  ]);
  // Staff rows win, then Circle's courses, then published Course Library offerings Circle didn't list
  const idx = topicIndex(topicRows);
  const listed = sp => { const t = idx.byId.get(String(first(sp, ['id', 'space_id']))); return !!(t && t.topic && shown({ publish: t.show })); };
  const out = [...rows], have = new Set(rows.map(r => itemId(r.department || '', r.title || '')));
  const seenTitle = new Set(rows.map(r => plain(r.title)));
  for (const r of [...circleRows(spaces, offerings, listed), ...catalogRows(offerings)]) {
    const t = plain(r.title);
    if (seenTitle.has(t) || have.has(itemId(r.department, r.title))) continue;
    seenTitle.add(t); out.push(r);
  }
  // Without the topics tab, Circle's group names (Programmes, Courses, Learning Pathways) would show as if they were topics:
  // file everything under one "All courses" heading instead, each card keeping its format badge
  const noTopics = unavailable.includes('topics');
  const filed = noTopics ? out.map(r => ({ ...r, id_department: r.id_department || r.department, department: 'All courses', label: r.label || r.department }))
    : out.map(r => applyTopic(r, idx, r.space_id));
  return { ok: true, admin: !!session.admin, ...shapeLibrary(filed, session.tier, session.admin, idx.order, session.admin ? null : ownedFrom(spaces)), stars: [...(stars || [])], unavailable, source: { sheet: rows.length, topics: topicRows.length, circle: spaces.length, courses: spaces.filter(isCourse).length, catalog: offerings.length } };
}
