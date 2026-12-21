// A member's tier, from their Kit tags (the same tags that open their Circle groups: lib/membership.js) together with
// the Circle access groups they are in (Circle paywall buyers never get Kit tags: circleTierGroups in lib/membership.js).
// Highest tier wins. Cached for 10 minutes per email.
import { TAG, circleTierGroups } from '../membership';
import { kitConfigured, findSubscriber, subscriberTagIds } from '../kit';
import { circleConfigured, memberIdFor, memberAccessGroupIds } from '../circle';
import { creditsFromFields, nyToday } from './credits';

export const TIERS = ['none', 'course', 'meditation', 'wisdom', 'wisdom_plus', 'ss_season', 'ss_year', 'mentee'];

export function tierFromTags(tagIds) {
  const t = new Set((tagIds || []).map(Number));
  const seasons = [];
  if (t.has(TAG.ssFall)) seasons.push('fall');
  if (t.has(TAG.ssWinter)) seasons.push('winter');
  if (t.has(TAG.ssSpring)) seasons.push('spring');
  if (t.has(TAG.ssSummer)) seasons.push('summer');
  let tier = 'none';
  if (t.has(TAG.mentorship)) tier = 'mentee';
  else if (t.has(TAG.ssYear)) tier = 'ss_year';
  else if (seasons.length) tier = 'ss_season';
  else if (t.has(TAG.wisdomPlus)) tier = 'wisdom_plus';
  else if (t.has(TAG.wisdom)) tier = 'wisdom';
  else if (t.has(TAG.meditation)) tier = 'meditation';
  return {
    tier,
    seasons,
    wisdom: t.has(TAG.wisdom) || t.has(TAG.wisdomPlus),
    wisdomPlus: t.has(TAG.wisdomPlus),
    meditation: t.has(TAG.meditation),
  };
}

// The Kit tag ids a member's Circle access groups stand for. Never throws: Circle being down just means Kit decides alone.
// One member at a time: their Circle id (kept a week) and the access groups they are in (kept 15 minutes), both shared by every
// server through lib/circlecache.js. (Until Dec 2026 this downloaded the full member list of every tier group, which used up
// Circle's monthly Admin API budget.)
export async function circleTagIds(email) {
  if (!circleConfigured()) return [];
  try {
    const id = await memberIdFor(email);
    if (!id) return [];
    const mine = await memberAccessGroupIds(id), out = [];
    for (const [gid, tag] of Object.entries(circleTierGroups())) if (mine.has(String(gid))) out.push(Number(tag));
    return out;
  } catch (e) { console.error('Circle tier lookup failed', e.message); return []; }
}

const cache = new Map();
export async function tierFor(email) {
  const hit = cache.get(email);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.value;
  let tags = [], credits = {};
  const [sub, fromCircle] = await Promise.all([
    kitConfigured() ? findSubscriber(email).catch(() => null) : null,
    circleTagIds(email),
  ]);
  if (sub) { tags = await subscriberTagIds(sub.id).catch(() => []); credits = creditsFromFields(sub.fields, nyToday()); }
  const value = { ...tierFromTags([...tags, ...fromCircle]), credits };
  cache.set(email, { at: Date.now(), value });
  return value;
}
