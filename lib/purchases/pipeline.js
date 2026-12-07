// Carries out lib/purchases/rules.js for Kit purchases, in place of the Make scenarios (no Make credits).
//
// Two ways in, both safe to overlap (lib/purchases/runs.js stops a purchase being done twice):
//   • the Kit purchase webhook, which already reaches /api/members/kit-purchase: handled right after the reply
//   • the catch-up cron /api/kit/purchase-pipeline (vercel.json): anything the webhook missed, plus the backlog
//     left in Make while it was paused, from PURCHASE_PIPELINE_SINCE (default 6 Dec 2026, 12:00 UTC).
//
// Nothing is written anywhere until PURCHASE_PIPELINE=live is set in Vercel. Until then every run is a dry run
// that lists what it would do.
import { plan, needsTags, normalise } from './rules';
import { claim, finish, settled } from './runs';
import { findSubscriber, subscriberTagIds, listTags, upsertSubscriber, setFields, addTag, addToSequence, getPurchase, listPurchasesPage, kitConfigured } from '@/lib/kit';
import { ensureMember, addToSpace, createCourseSpace, listSpaces, circleConfigured } from '@/lib/circle';
import { appendRows } from '@/lib/google';

export const isLive = () => process.env.PURCHASE_PIPELINE === 'live';
const SINCE = () => process.env.PURCHASE_PIPELINE_SINCE || '2026-12-06T12:00:00Z';
const MEMBERS_SHEET = '1gK_02Szjd76AYEUCNcUHAXZtJZh5PYIwSpzrek4OSYs';
const META_DATASET = () => process.env.META_PURCHASE_DATASET_ID || '387189332006065';
const META_TOKEN = () => process.env.META_PURCHASE_CAPI_TOKEN || process.env.META_CAPI_TOKEN || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Cached for 10 minutes: tag id → lower-cased name, and Circle spaces
let tagCache = null, spaceCache = null;
async function tagNameMap() {
  if (tagCache && Date.now() - tagCache.at < 6e5) return tagCache.map;
  const map = new Map((await listTags()).map(t => [t.id, String(t.name).trim().toLowerCase()]));
  tagCache = { at: Date.now(), map };
  return map;
}
async function spaces() {
  if (spaceCache && Date.now() - spaceCache.at < 6e5) return spaceCache.list;
  const list = (await listSpaces()).map(s => ({ id: s.id, name: s.name, slug: s.slug }));
  spaceCache = { at: Date.now(), list };
  return list;
}

async function buyerTagNames(email) {
  const sub = await findSubscriber(email);
  if (!sub) return [];
  const names = await tagNameMap();
  return (await subscriberTagIds(sub.id)).map(id => names.get(id)).filter(Boolean);
}

async function sha256(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function sendMeta(step, email) {
  const token = META_TOKEN();
  if (!token) return { skipped: 'no Meta token' };
  const hashed = await sha256(email);
  const custom_data = { value: step.value, currency: step.currency, order_id: step.order_id, content_type: 'product', ...(step.content_name ? { content_name: step.content_name } : {}) };
  const payload = { data: [{ event_name: 'Purchase', event_time: Math.floor(Date.parse(step.time) / 1000), event_id: step.event_id, action_source: 'website', event_source_url: step.source_url, user_data: { em: [hashed], external_id: [hashed] }, custom_data }] };
  if (process.env.META_CAPI_TEST_CODE) payload.test_event_code = process.env.META_CAPI_TEST_CODE;
  const res = await fetch(`${process.env.META_GRAPH_BASE || 'https://graph.facebook.com'}/v21.0/${META_DATASET()}/events?access_token=${encodeURIComponent(token)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error(`Meta ${res.status} ${(await res.text()).slice(0, 200)}`);
  return { sent: true };
}

async function logNewCourse(name, email, space) {
  try {
    await appendRows(MEMBERS_SHEET, 'Members!A:G', [[new Date().toISOString().slice(0, 16).replace('T', ' '), 'Kit → Circle course (site)', `NEW COURSE CREATED (empty — add lessons, cover, paywall): ${name}`, 'course_created', email, String(space?.id || ''), String(space?.url || '')]]);
  } catch (e) { console.error('log new course failed', e.message); }
}

// Plan one purchase (reads only). Returns { pu, steps, skipped? }
export async function planOne(raw) {
  const pu = normalise(raw);
  const tagNames = needsTags(raw) && pu.email ? await buyerTagNames(pu.email) : [];
  const hasCourse = pu.products.length > 0;
  return plan(raw, { tagNames, spaces: hasCourse && circleConfigured() ? await spaces() : [] });
}

// Carry out one purchase's steps. Each step is tried on its own; the purchase counts as failed if any step failed.
async function execute({ pu, steps }) {
  const done = [], failed = [], warnings = [];
  let inCircle = false, inKit = false;
  const toKit = async () => { if (!inKit) { await upsertSubscriber(pu.email); inKit = true; } };
  const toCircle = async () => { if (!inCircle) { await ensureMember(pu.email); inCircle = true; } };
  for (const s of steps) {
    try {
      if (s.kind === 'pwyc') {
        await setFields(pu.email, s.fields); inKit = true;
        await addTag(s.tag, pu.email);
        await addToSequence(s.sequence, pu.email);
      } else if (s.kind === 'tag') { await toKit(); await addTag(s.tag, pu.email); }
      else if (s.kind === 'sequence') { await toKit(); await addToSequence(s.sequence, pu.email); }
      else if (s.kind === 'space') { await toCircle(); await addToSpace(pu.email, s.space); }
      else if (s.kind === 'newCourse') {
        // Check again: another purchase may have just made it
        spaceCache = null;
        const again = (await spaces()).find(x => x.slug === s.slug || String(x.name).trim() === s.name);
        const space = again || await createCourseSpace({ name: s.name, slug: s.slug, spaceGroupId: 1221045 });
        spaceCache = null;
        await toCircle(); await addToSpace(pu.email, space.id);
        if (!again) await logNewCourse(s.name, pu.email, space);
      } else if (s.kind === 'meta') await sendMeta(s, pu.email);
      done.push(s.kind);
    } catch (e) {
      const err = { kind: s.kind, product: s.product, error: String(e.message).slice(0, 200) };
      // A Meta problem (e.g. a token for the wrong dataset) is logged but doesn't make the buyer's own steps run again
      if (s.kind === 'meta') { warnings.push(err); console.error('Meta Purchase event failed', pu.id, err.error); }
      else failed.push(err);
    }
  }
  return { done, failed, warnings };
}

const brief = ({ pu, steps, skipped }) => ({ id: pu.id, at: pu.time, skipped, steps: steps.map(s => s.kind === 'pwyc' ? `pwyc ${s.amount >= 79 ? 'study' : 'practice'}` : s.kind === 'space' ? `space ${s.space}` : s.kind === 'newCourse' ? `new course "${s.name}"` : s.kind) });

// One purchase, from the webhook or the catch-up. dry: plan only.
export async function handlePurchase(raw, { dry = !isLive() } = {}) {
  let p = raw;
  const id = normalise(raw).id;
  if (!id) return { skipped: 'no purchase id' };
  // The webhook body leaves out the source; the API record has it
  if (!raw?.source && !raw?.purchase?.source) { try { p = (await getPurchase(id)) || raw; } catch (e) { console.error('Kit get purchase', id, e.message); } }
  if (dry) return { dry: true, ...brief(await planOne(p)) };
  if (!(await claim(id, normalise(p).time))) return { id, skipped: 'already handled' };
  try {
    const planned = await planOne(p);
    const r = await execute(planned);
    await finish(id, !r.failed.length, { ...brief(planned), ...r });
    if (r.failed.length) console.error('Purchase pipeline step failed', id, JSON.stringify(r.failed));
    return { id, ...r };
  } catch (e) {
    await finish(id, false, { error: e.message }).catch(() => {});
    throw e;
  }
}

// From Kit's webhook body: one or several purchases
export function purchasesFromWebhook(b) {
  if (Array.isArray(b?.events)) return b.events.map(e => e?.data?.purchase || e?.purchase).filter(Boolean);
  const one = b?.purchase || b;
  return one?.id ? [one] : [];
}

// Catch-up: every purchase since PURCHASE_PIPELINE_SINCE (or the last 7 days, whichever is later) not yet done,
// oldest first, until the time budget runs out. Paced to stay under Kit's 120 requests a minute.
export async function catchUp({ dry = !isLive(), budgetMs = 240_000, limit = 500, since } = {}) {
  if (!kitConfigured()) return { skipped: 'KIT_API_KEY not set' };
  const start = Date.now();
  const from = Math.max(Date.parse(since || SINCE()), Date.now() - 7 * 864e5);
  const found = [];
  let after = '';
  for (let page = 0; page < 60; page++) {
    const r = await listPurchasesPage(after);
    const rows = r.purchases || [];
    found.push(...rows.filter(p => Date.parse(p.transaction_time) >= from));
    if (!rows.length || Date.parse(rows[rows.length - 1].transaction_time) < from || !r.pagination?.has_next_page) break;
    after = r.pagination.end_cursor;
  }
  const done = dry ? new Set() : await settled(found.map(p => p.id));
  const todo = found.filter(p => !done.has(Number(p.id))).sort((a, b) => Date.parse(a.transaction_time) - Date.parse(b.transaction_time)).slice(0, limit);
  const out = { dry, since: new Date(from).toISOString(), found: found.length, todo: todo.length, handled: 0, failed: 0, left: 0, results: [] };
  for (const p of todo) {
    if (Date.now() - start > budgetMs) break;
    try {
      const r = await handlePurchase(p, { dry });
      out.handled++;
      if (r.failed?.length) out.failed++;
      if (dry || r.failed?.length) out.results.push(r);
    } catch (e) { out.failed++; out.results.push({ id: p.id, error: e.message.slice(0, 200) }); }
    if (!dry) await sleep(2500);
  }
  out.left = todo.length - out.handled;
  if (dry) out.results = out.results.slice(0, 50);
  return out;
}
