// Circle (ss.embodiedphilosophy.com) Admin API v2. Vercel: CIRCLE_API_TOKEN (Admin v2 token from
// Circle → Developers → Tokens), optional CIRCLE_TEACHER_ACCESS_GROUP_ID, CIRCLE_API_BASE.
const BASE = () => (process.env.CIRCLE_API_BASE || 'https://app.circle.so/api/admin/v2').replace(/\/$/, '');
import { shared, keyFor, peek, forget } from './circlecache';
export const circleConfigured = () => !!process.env.CIRCLE_API_TOKEN;

async function circle(path, init = {}) {
  const res = await fetch(BASE() + path, {
    ...init, cache: 'no-store',
    headers: { Authorization: `Bearer ${process.env.CIRCLE_API_TOKEN}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
  const text = await res.text();
  let body = {}; try { body = text ? JSON.parse(text) : {}; } catch { body = { message: text }; }
  if (!res.ok) { const e = new Error(`Circle ${path}: ${res.status} ${body.message || body.error || text}`.slice(0, 300)); e.status = res.status; throw e; }
  return body;
}
// Circle answers 409/422 when someone is already a member; that's fine for us
const already = e => [409, 422].includes(e.status) || /already/i.test(e.message);

export async function findMember(email) {
  try { const m = await circle(`/community_members/search?email=${encodeURIComponent(email)}`); return m?.id ? m : (m?.community_member || null); }
  catch (e) { if (e.status === 404) return null; throw e; }
}

// Circle member ids of everyone in one space (Admin API). Used to tell mentees from other students (the Mentorship Circle's members).
// The record shape is not verified against the real API: the member id is read from the likely spellings.
export async function spaceMemberIds(spaceId) {
  if (!circleConfigured()) throw new Error('CIRCLE_API_TOKEN is not set');
  const out = new Set();
  for (let page = 1; page <= 10; page++) {
    const r = await circle(`/space_members?space_id=${Number(spaceId)}&per_page=100&page=${page}`);
    const list = Array.isArray(r) ? r : r.records || r.data || [];
    for (const m of list) { const id = m.community_member_id ?? m.community_member?.id ?? m.member_id ?? m.user_id; if (id != null) out.add(String(id)); }
    if (!list.length || r.has_next_page === false || (r.has_next_page === undefined && list.length < 100)) break;
  }
  return out;
}

// Delete a post (Admin API). Used when a mentee takes their reflection down from Sādhana School and the member API will not let them delete it.
export async function deletePostAsAdmin(postId) {
  if (!circleConfigured()) throw new Error('CIRCLE_API_TOKEN is not set');
  return circle(`/posts/${encodeURIComponent(postId)}`, { method: 'DELETE' });
}

// Invite (or find) the teacher, add them to the Teachers access group and to their course space.
// Safe to run again: existing memberships are left as they are. Returns one line per step.
export async function giveTeacherAccess({ email, name, spaceId, groupIds = [] }) {
  if (!circleConfigured()) throw new Error('CIRCLE_API_TOKEN is not set');
  const steps = [];
  const member = await findMember(email);
  if (member) steps.push({ step: 'account', ok: true, note: 'Already a member of the Circle community' });
  else {
    try { await circle('/community_members', { method: 'POST', body: JSON.stringify({ email, name, skip_invitation: false }) }); steps.push({ step: 'account', ok: true, note: 'Invitation sent by Circle' }); }
    catch (e) { if (!already(e)) throw e; steps.push({ step: 'account', ok: true, note: 'Already a member of the Circle community' }); }
  }
  const group = process.env.CIRCLE_TEACHER_ACCESS_GROUP_ID;
  if (group) {
    try { await circle(`/access_groups/${group}/community_members`, { method: 'POST', body: JSON.stringify({ email }) }); steps.push({ step: 'teachers', ok: true, note: 'Added to the Teachers access group' }); }
    catch (e) { if (!already(e)) throw e; steps.push({ step: 'teachers', ok: true, note: 'Already in the Teachers access group' }); }
  } else steps.push({ step: 'teachers', ok: false, note: 'No Teachers access group set (CIRCLE_TEACHER_ACCESS_GROUP_ID)' });
  // The course's own access group(s) in Circle (e.g. "SS 26-27 · Fall", which opens its Live Sessions and Recordings spaces)
  for (const id of groupIds) {
    try { await circle(`/access_groups/${id}/community_members`, { method: 'POST', body: JSON.stringify({ email }) }); steps.push({ step: `group-${id}`, ok: true, note: 'Added to your course spaces' }); }
    catch (e) { if (!already(e)) throw e; steps.push({ step: `group-${id}`, ok: true, note: 'Already in your course spaces' }); }
  }
  if (groupIds.length && !spaceId) return steps;
  if (spaceId) {
    try { await circle('/space_members', { method: 'POST', body: JSON.stringify({ email, space_id: Number(spaceId) }) }); steps.push({ step: 'space', ok: true, note: 'Added to the course space' }); }
    catch (e) { if (!already(e)) throw e; steps.push({ step: 'space', ok: true, note: 'Already in the course space' }); }
  } else steps.push({ step: 'space', ok: false, note: 'Course space not assigned yet: the EP team will add you' });
  return steps;
}

// ---- Member sync (Kit tags → Circle groups). Groups are matched by name: access groups first, then space groups.
// Names match without case or diacritics: "Sadhana School" = "Sādhana School"
export const norm = n => String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

async function listAll(path) {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const r = await circle(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    const rows = r.records || r.data || (Array.isArray(r) ? r : []);
    out.push(...rows);
    if (!r.has_next_page || !rows.length) break;
  }
  return out;
}

// Circle member ids in one access group (Admin API, paged). Used by lib/member/tier.js.

// ── One member at a time (Dec 2026). Circle's Admin API has a monthly request budget, so instead of downloading whole member
// lists, ask about the one person, and keep the answer in the shared cache (lib/circlecache.js) for every server to reuse.
async function pages(path, max = 5) {
  const out = [];
  for (let page = 1; page <= max; page++) {
    const r = await circle(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    const rows = r.records || r.data || (Array.isArray(r) ? r : []);
    out.push(...rows);
    if (!r.has_next_page || !rows.length) break;
  }
  return out;
}
const DAY = 24 * 3600 * 1000;
// A member's Circle id from their email, or null. Ids never change, so a found id is kept a week; "not in Circle" only 20 minutes,
// so someone who joins today is seen soon.
export async function memberIdFor(email) {
  if (!circleConfigured() || !email) return null;
  return shared(keyFor('cm', email), 7 * DAY, async () => { const m = await findMember(email); return m?.id != null ? String(m.id) : null; },
    { ttlFor: v => (v ? 7 * DAY : 20 * 60 * 1000) });
}
// The ids of the access groups one member is in (Admin API: community_members/{id}/access_groups). ttl in ms.
export async function memberAccessGroupIds(memberId, ttl = 15 * 60 * 1000) {
  const id = Number(memberId);
  if (!circleConfigured() || !Number.isInteger(id) || id <= 0) return new Set();
  return new Set(await shared(`cmag:${id}`, ttl, async () => (await pages(`/community_members/${id}/access_groups`)).map(g => String(g.id))));
}
// The ids of the spaces one member is in (Admin API: community_member_spaces). ttl in ms.
export async function memberSpaceIds(memberId, ttl = 5 * 60 * 1000) {
  const id = Number(memberId);
  if (!circleConfigured() || !Number.isInteger(id) || id <= 0) return new Set();
  return new Set(await shared(`cmsp:${id}`, ttl, async () => (await pages(`/community_member_spaces?community_member_id=${id}`)).map(s => String(s.id))));
}
// Everyone in one space, shared across servers for `ttl` ms (used for the Mentorship Circle's members).
export async function spaceMemberIdsShared(spaceId, ttl) {
  return new Set(await shared(`sm:${Number(spaceId)}`, ttl, async () => [...await spaceMemberIds(spaceId)]));
}

// After the site itself changes someone's place in Circle, forget what was kept about them so the change shows at once.
export async function freshen(email) {
  try {
    const k = keyFor('cm', email), id = await peek(k);
    if (!id) return await forget(k);
    await Promise.all([forget(`cmag:${id}`), forget(`cmsp:${id}`)]);
  } catch { /* it ages out on its own */ }
}

let groupCache = null;
// { normalised name: { kind: 'access'|'space_group', id, name } }
export async function groupIndex() {
  if (groupCache && Date.now() - groupCache.at < 10 * 60 * 1000) return groupCache.map;
  const map = {};
  for (const g of await listAll('/space_groups').catch(() => [])) map[norm(g.name)] = { kind: 'space_group', id: g.id, name: g.name };
  for (const g of await listAll('/access_groups').catch(() => [])) map[norm(g.name)] = { kind: 'access', id: g.id, name: g.name };
  groupCache = { at: Date.now(), map };
  return map;
}

// Adds the person to Circle if needed. skipInvite=false means Circle emails them an invitation.
export async function ensureMember(email, name, { skipInvite = false } = {}) {
  const found = await findMember(email);
  if (found) return { member: found, created: false };
  try {
    const r = await circle('/community_members', { method: 'POST', body: JSON.stringify({ email, name: name || undefined, skip_invitation: skipInvite }) });
    await freshen(email);
    return { member: r.community_member || r, created: true };
  } catch (e) { if (already(e)) return { member: null, created: false }; throw e; }
}

async function resolveGroup(groupName) {
  const g = (await groupIndex())[norm(groupName)];
  if (!g) throw new Error(`No Circle group named "${groupName}"`);
  return g;
}

export async function grantGroup(groupName, email) {
  const g = await resolveGroup(groupName);
  try {
    if (g.kind === 'access') return await circle(`/access_groups/${g.id}/community_members`, { method: 'POST', body: JSON.stringify({ email }) });
    return await circle('/space_group_members', { method: 'POST', body: JSON.stringify({ email, space_group_id: g.id }) });
  } catch (e) { if (already(e)) return { already: true }; throw e; }
  finally { await freshen(email); }
}

export async function revokeGroup(groupName, email) {
  const g = await resolveGroup(groupName);
  const q = encodeURIComponent(email);
  const ignore404 = e => { if (e.status === 404) return { already: 'not a member' }; throw e; };
  try {
    if (g.kind === 'access') return await circle(`/access_groups/${g.id}/community_members?email=${q}`, { method: 'DELETE' }).catch(ignore404);
    return await circle(`/space_group_members?email=${q}&space_group_id=${g.id}`, { method: 'DELETE' }).catch(ignore404);
  } finally { await freshen(email); }
}

// ---- Events (Ops: Circle event sync, lib/ops/circlesync.js) ----
export async function listSpaces() { return listAll('/spaces'); }
export async function listEvents() { return listAll('/events'); }
// Body shape follows Circle's event records (name, body, starts_at, duration_in_seconds, location_type).
// live_room = Circle's built-in live stream, as on the events made by hand.
export async function createEvent(spaceId, fields) {
  const r = await circle('/events', { method: 'POST', body: JSON.stringify({ space_id: Number(spaceId), event: { location_type: 'live_room', send_email_reminder: true, send_in_app_notification_reminder: true, ...fields } }) });
  return r.event || r;
}
export async function updateEvent(id, fields) {
  const r = await circle(`/events/${id}`, { method: 'PUT', body: JSON.stringify({ event: fields }) });
  return r.event || r;
}

// ---- Purchase pipeline (lib/purchases) ----
// Add someone to one space (course). Already in it is fine.
export async function addToSpace(email, spaceId) {
  try { return await circle('/space_members', { method: 'POST', body: JSON.stringify({ email, space_id: Number(spaceId) }) }); }
  catch (e) { if (already(e)) return { already: true }; throw e; }
  finally { await freshen(email); }
}

// Make a new course space (private but listed, so it shows locked to others) and publish it: Circle creates
// courses as drafts. Returns the space record ({ id, name, url, ... }).
export async function createCourseSpace({ name, slug, spaceGroupId }) {
  const r = await circle('/spaces', { method: 'POST', body: JSON.stringify({ name, slug, space_group_id: Number(spaceGroupId), space_type: 'course', is_private: true, is_hidden_from_non_members: false, is_hidden: false }) });
  const space = r.space || r;
  try { await circle(`/spaces/${space.id}`, { method: 'PUT', body: JSON.stringify({ is_draft: false }) }); }
  catch (e) { console.error('Circle publish course failed', space.id, e.message); }
  return space;
}
