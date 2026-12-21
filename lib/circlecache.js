// One shared memory for answers from Circle's Admin API, so the site stops asking Circle the same question over and over.
//
// Why (Dec 2026): the plan allows about 30,000 Admin API requests a month, and the site was making ~3,000–20,000 a day. Each Vercel
// server kept its own 10-minute memory, and Vercel runs many servers, so a member's level was worked out again and again, each time
// by downloading the full member lists of ten access groups. Now an answer is kept in Neon (table circle_cache), shared by every
// server, and also in this server's memory for a minute so a busy page doesn't even ask Neon twice.
//
// Keys never hold an email address: emails are hashed (keyFor). With no database (local tests, DATABASE_URL unset) it falls back to
// this server's memory alone, as before. If Neon fails, it asks Circle directly: a slow database never locks a member out.
import { neon } from '@neondatabase/serverless';
import crypto from 'node:crypto';

const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
let sqlFn = null;
const sql = () => (sqlFn ||= neon(url()));
export const _setSql = fn => { sqlFn = fn; ready = null; mem.clear(); flying.clear(); };   // tests only

export const keyFor = (kind, email) => `${kind}:${crypto.createHash('sha256').update(String(email || '').trim().toLowerCase()).digest('hex').slice(0, 32)}`;

const LOCAL = 60 * 1000;          // this server's own memory
const mem = new Map();            // key → { at, value }
const flying = new Map();         // key → promise, so one server never asks Circle twice at once for the same thing

let ready = null;
function ensure() {
  return (ready ||= sql()`CREATE TABLE IF NOT EXISTS circle_cache (key text PRIMARY KEY, value jsonb, at timestamptz NOT NULL DEFAULT now())`
    .catch(e => { ready = null; throw e; }));
}
const useDb = () => !!(url() || sqlFn);

async function readDb(key) {
  await ensure();
  const rows = await sql()`SELECT value, extract(epoch from at) * 1000 AS at FROM circle_cache WHERE key = ${key}`;
  return rows[0] ? { value: rows[0].value, at: Number(rows[0].at) } : null;
}
async function writeDb(key, value) {
  await ensure();
  await sql()`INSERT INTO circle_cache (key, value, at) VALUES (${key}, ${JSON.stringify(value)}::jsonb, now())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, at = now()`;
}

// The answer for `key` if it is younger than ttl (ms), else load() it from Circle and keep it. load() must return plain JSON
// (no Sets): wrap and unwrap at the caller. ttlFor(value) can give a different lifetime per answer (e.g. shorter for "not found").
export async function shared(key, ttl, load, { ttlFor } = {}) {
  const life = v => (ttlFor ? ttlFor(v) : ttl);
  const hit = mem.get(key);
  if (hit && Date.now() - hit.at < Math.min(LOCAL, life(hit.value))) return hit.value;
  if (flying.has(key)) return flying.get(key);
  const job = (async () => {
    if (useDb()) {
      try {
        const row = await readDb(key);
        if (row && Date.now() - row.at < life(row.value)) { mem.set(key, { at: Date.now(), value: row.value }); return row.value; }
      } catch (e) { console.error('circle cache read', String(e.message || e).slice(0, 160)); }
    }
    const value = await load();
    mem.set(key, { at: Date.now(), value });
    if (mem.size > 2000) for (const [k, v] of mem) if (Date.now() - v.at > LOCAL) mem.delete(k);
    if (useDb()) await writeDb(key, value).catch(e => console.error('circle cache write', String(e.message || e).slice(0, 160)));
    return value;
  })();
  flying.set(key, job);
  try { return await job; } finally { flying.delete(key); }
}

// The kept answer for `key`, however old, without asking Circle; undefined when there is none.
export async function peek(key) {
  if (mem.has(key)) return mem.get(key).value;
  if (!useDb()) return undefined;
  try { const row = await readDb(key); return row ? row.value : undefined; } catch { return undefined; }
}

// Forget one answer everywhere (e.g. right after the site itself adds someone to a group).
export async function forget(key) {
  mem.delete(key);
  if (useDb()) { try { await ensure(); await sql()`DELETE FROM circle_cache WHERE key = ${key}`; } catch { /* the answer just ages out */ } }
}
