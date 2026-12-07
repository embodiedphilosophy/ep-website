// Kit (ConvertKit) API v4. Vercel: KIT_API_KEY (Kit > Settings > Developer > API v4 key)
const BASE = () => process.env.KIT_BASE || 'https://api.kit.com/v4';

export const kitConfigured = () => !!process.env.KIT_API_KEY;

async function kit(path, { method = 'GET', body } = {}) {
  if (!process.env.KIT_API_KEY) throw new Error('KIT_API_KEY is not set');
  const res = await fetch(BASE() + path, {
    method, cache: 'no-store',
    headers: { 'X-Kit-Api-Key': process.env.KIT_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Kit ${method} ${path} failed: ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}

export const draftUrl = id => `https://app.kit.com/campaigns/${id}/draft`;

export async function getBroadcast(id) {
  return (await kit(`/broadcasts/${id}`)).broadcast;
}

// Always a draft: send_at stays null, so nothing is scheduled or sent from here.
export async function createDraft(fields) {
  return (await kit('/broadcasts', { method: 'POST', body: { public: false, ...fields, send_at: null } })).broadcast;
}

export async function updateDraft(id, fields) {
  return (await kit(`/broadcasts/${id}`, { method: 'PUT', body: { public: false, ...fields, send_at: null } })).broadcast;
}

// A draft we may overwrite: not sent, not scheduled
export const isEditableDraft = b => b && !b.send_at && !b.published_at && (!b.status || b.status === 'draft');

// ---- Subscribers and tags (member sync) ----
export async function findSubscriber(email) {
  const q = new URLSearchParams({ email_address: String(email).trim().toLowerCase(), status: 'all' });
  return (await kit(`/subscribers?${q}`)).subscribers?.[0] || null;
}

// Set custom fields on a subscriber (creates them if new). fields: { kit_field_key: value }
export async function setFields(email, fields, first_name) {
  return (await kit('/subscribers', { method: 'POST', body: { email_address: String(email).trim().toLowerCase(), ...(first_name ? { first_name } : {}), fields } })).subscriber;
}

// Upsert by email (Kit keeps the existing record if there is one)
export async function upsertSubscriber(email, first_name) {
  return (await kit('/subscribers', { method: 'POST', body: { email_address: String(email).trim().toLowerCase(), ...(first_name ? { first_name } : {}) } })).subscriber;
}

export async function addTag(tagId, email) {
  return kit(`/tags/${tagId}/subscribers`, { method: 'POST', body: { email_address: String(email).trim().toLowerCase() } });
}

export async function removeTag(tagId, subscriberId) {
  return kit(`/tags/${tagId}/subscribers/${subscriberId}`, { method: 'DELETE' });
}

export async function subscriberTagIds(subscriberId) {
  const ids = [];
  let after = '';
  for (let i = 0; i < 10; i++) {
    const r = await kit(`/subscribers/${subscriberId}/tags?per_page=100${after ? `&after=${after}` : ''}`);
    ids.push(...(r.tags || []).map(t => t.id));
    if (!r.pagination?.has_next_page) break;
    after = r.pagination.end_cursor;
  }
  return ids;
}

// ---- Read-only signals for the ops dashboard (readiness checks, auto-complete). Never writes to Kit. ----
async function listAllKit(path, key) {
  const out = [];
  let after = '';
  for (let i = 0; i < 20; i++) {
    const r = await kit(`${path}?per_page=500${after ? `&after=${after}` : ''}`);
    out.push(...(r[key] || []));
    if (!r.pagination?.has_next_page) break;
    after = r.pagination.end_cursor;
  }
  return out;
}
export const listTags = () => listAllKit('/tags', 'tags');
// Everyone with a tag (read-only): [{ id, first_name, email_address, ... }]
export const tagSubscribers = tagId => listAllKit(`/tags/${tagId}/subscribers`, 'subscribers');

// Subscribers tagged since an ISO date (Kit's tagged_after filter), or null if the tag isn't in Kit. Read-only.
export async function tagCountSince(name, sinceIso) {
  const n = String(name).trim().toLowerCase();
  const t = (await listTags()).find(x => String(x.name).trim().toLowerCase() === n);
  if (!t) return null;
  const r = await kit(`/tags/${t.id}/subscribers?per_page=1&include_total_count=true&tagged_after=${encodeURIComponent(sinceIso)}`);
  return Number(r.pagination?.total_count) || 0;
}

// How many subscribers carry each tag, by lower-cased tag name → { name: count }. Read-only; cached 10 minutes.
// Only the tags asked for are counted (one small request each).
const countCache = new Map();
export async function tagCounts(names) {
  const want = [...new Set(names.map(n => String(n).trim().toLowerCase()).filter(Boolean))];
  const stale = want.filter(n => !countCache.has(n) || Date.now() - countCache.get(n).at > 10 * 60 * 1000);
  if (stale.length) {
    const tags = await listTags();
    await Promise.all(stale.map(async n => {
      const t = tags.find(x => String(x.name).trim().toLowerCase() === n);
      if (!t) return;
      try {
        const r = await kit(`/tags/${t.id}/subscribers?per_page=1&include_total_count=true`);
        countCache.set(n, { at: Date.now(), n: Number(r.pagination?.total_count) || 0 });
      } catch {}
    }));
  }
  return Object.fromEntries(want.filter(n => countCache.has(n)).map(n => [n, countCache.get(n).n]));
}
export const listBroadcasts = () => listAllKit('/broadcasts', 'broadcasts');

// Event IDs a broadcast carries, by the naming rule "[E047] Promo #2" (subject or internal description)
export const eventIdsOf = b => [...new Set(`${b.subject || ''} ${b.description || ''}`.match(/\[E\d{3,}\]/gi) || [])].map(x => x.slice(1, -1).toUpperCase());

let signalCache = null;
// { tags: Set of lower-cased tag names, broadcasts: [{ id, subject, ids, at, sent }] }. at: when it was or will be
// sent (ISO), '' for a draft. Cached for 10 minutes.
export async function kitSignals({ fresh = false } = {}) {
  if (!fresh && signalCache && Date.now() - signalCache.at < 10 * 60 * 1000) return signalCache.data;
  const [tags, bs] = await Promise.all([listTags(), listBroadcasts()]);
  const data = {
    tags: new Set(tags.map(t => String(t.name).trim().toLowerCase())),
    broadcasts: bs.map(b => ({ id: b.id, subject: b.subject || '', ids: eventIdsOf(b), at: b.published_at || b.send_at || '', sent: !!b.published_at })),
  };
  signalCache = { at: Date.now(), data };
  return data;
}

// ---- Tag writers used by the click and purchase taggers (they only ever add tags) ----

// Find a tag by name (case-insensitive), creating it in Kit if it doesn't exist yet. Returns its id.
export async function ensureTag(name) {
  const n = String(name).trim().toLowerCase();
  const found = (await listTags()).find(t => String(t.name).trim().toLowerCase() === n);
  if (found) return found.id;
  return (await kit('/tags', { method: 'POST', body: { name: String(name).trim() } })).tag.id;
}

// ---- Purchases. Kit's v4 purchases endpoints only accept OAuth, not the v4 API key (they answer 401
// "OAuth authentication required"), so with KIT_API_SECRET set (Kit > Settings > Developer > API Secret)
// purchases are read through v3, as the Make scenarios did. Same shapes either way. ----
const V3 = () => process.env.KIT_V3_BASE || 'https://api.convertkit.com/v3';
const useV3 = () => !!process.env.KIT_API_SECRET;

async function kitV3(path, params = {}) {
  const qs = new URLSearchParams({ ...params, api_secret: process.env.KIT_API_SECRET });
  const res = await fetch(`${V3()}${path}?${qs}`, { cache: 'no-store', headers: { Accept: 'application/json' } });
  const text = await res.text();
  if (!res.ok) throw new Error(`Kit v3 GET ${path} failed: ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}

const newestFirst = rows => [...rows].sort((a, b) => (Date.parse(b.transaction_time) || 0) - (Date.parse(a.transaction_time) || 0) || Number(b.id) - Number(a.id));

// v3 pages (50 a page) in an order its docs don't state, so the first call checks which end is newest and walks
// from there. The cursor is "page:step" (step -1 when the newest purchases are on the last page).
async function listPurchasesPageV3(after) {
  let page, step;
  if (after) [page, step] = String(after).split(':').map(Number);
  else {
    const first = await kitV3('/purchases', { page: 1 });
    const rows = first.purchases || [];
    const total = Number(first.total_pages) || 1;
    const t = r => Date.parse(r?.transaction_time) || Number(r?.id) || 0;
    const ascending = rows.length > 1 && t(rows[0]) < t(rows[rows.length - 1]);
    if (!ascending || total === 1) {
      return { purchases: newestFirst(rows), pagination: { has_next_page: total > 1, end_cursor: '2:1' } };
    }
    page = total; step = -1;
  }
  const r = await kitV3('/purchases', { page });
  const total = Number(r.total_pages) || 1;
  const next = page + step;
  return { purchases: newestFirst(r.purchases || []), pagination: { has_next_page: next >= 1 && next <= total, end_cursor: `${next}:${step}` } };
}

// One page of Kit purchases, newest first (read-only). { purchases, pagination: { has_next_page, end_cursor } }
export const listPurchasesPage = after => useV3() ? listPurchasesPageV3(after) : kit(`/purchases?per_page=100${after ? `&after=${after}` : ''}`);

export async function getSubscriberById(id) {
  try { return (await kit(`/subscribers/${Number(id)}`)).subscriber || null; } catch { return null; }
}

// Tag by subscriber id (Kit keeps the existing association if already tagged)
export async function addTagById(tagId, subscriberId) {
  return kit(`/tags/${tagId}/subscribers/${Number(subscriberId)}`, { method: 'POST', body: {} });
}

// ---- Purchase pipeline (lib/purchases) ----
// Kit's v4 API only lists purchases with OAuth (an API key gets 401), so purchases are read through the v3 API with
// the account's API secret. Vercel: KIT_API_SECRET (Kit > Settings > Developer > API Secret). Read-only.
export const kitPurchasesConfigured = () => !!process.env.KIT_API_SECRET;
export async function listPurchasesV3(page = 1) {
  if (!process.env.KIT_API_SECRET) throw new Error('KIT_API_SECRET is not set');
  const base = process.env.KIT_V3_BASE || 'https://api.convertkit.com/v3';
  const res = await fetch(`${base}/purchases?page=${Number(page)}&api_secret=${encodeURIComponent(process.env.KIT_API_SECRET)}`, { cache: 'no-store', headers: { Accept: 'application/json' } });
  const text = await res.text();
  if (!res.ok) throw new Error(`Kit v3 purchases page ${page} failed: ${res.status} ${text.slice(0, 200)}`);
  const r = JSON.parse(text || '{}');
  return { purchases: r.purchases || [], page: Number(r.page) || page, totalPages: Number(r.total_pages) || 1 };
}

// Start a subscriber on a sequence (Kit leaves someone already on it where they are)
export async function addToSequence(sequenceId, email) {
  return kit(`/sequences/${Number(sequenceId)}/subscribers`, { method: 'POST', body: { email_address: String(email).trim().toLowerCase() } });
}
