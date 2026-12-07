// Which Kit purchases the pipeline has handled (Neon, table made on first use). Lets the webhook and the catch-up
// cron both run without doing a purchase twice, and retries a failed one up to 5 times.
import { neon } from '@neondatabase/serverless';

const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
let sqlFn = null;
const sql = () => { if (sqlFn) return sqlFn; if (!url()) throw new Error('DATABASE_URL is not set'); return (sqlFn = neon(url())); };
// Tests only (scripts/ops-test/purchase-pipeline.mjs): an in-memory database
export const _setSql = fn => { sqlFn = fn; ready = null; };

let ready = null;
function ensure() {
  return (ready ||= (async () => {
    await sql()`CREATE TABLE IF NOT EXISTS kit_purchase_runs (
      id bigint PRIMARY KEY,
      status text NOT NULL,
      attempts int NOT NULL DEFAULT 1,
      result jsonb,
      purchased_at timestamptz,
      updated_at timestamptz NOT NULL DEFAULT now()
    )`;
  })().catch(e => { ready = null; throw e; }));
}

// true if this call may handle the purchase: new, or failed earlier (under 5 tries), or stuck "running" 15+ minutes
export async function claim(id, purchasedAt) {
  await ensure();
  const rows = await sql()`INSERT INTO kit_purchase_runs (id, status, purchased_at) VALUES (${Number(id)}, 'running', ${purchasedAt || null})
    ON CONFLICT (id) DO UPDATE SET status = 'running', attempts = kit_purchase_runs.attempts + 1, updated_at = now()
    WHERE (kit_purchase_runs.status = 'failed' AND kit_purchase_runs.attempts < 5)
       OR (kit_purchase_runs.status = 'running' AND kit_purchase_runs.updated_at < now() - interval '15 minutes')
    RETURNING id`;
  return rows.length > 0;
}

export async function finish(id, ok, result) {
  await ensure();
  await sql()`UPDATE kit_purchase_runs SET status = ${ok ? 'done' : 'failed'}, result = ${JSON.stringify(result || {})}::jsonb, updated_at = now() WHERE id = ${Number(id)}`;
}

// Of these ids, the ones that are finished (done, or failed 5 times)
export async function settled(ids) {
  if (!ids.length) return new Set();
  await ensure();
  const rows = await sql()`SELECT id FROM kit_purchase_runs WHERE id = ANY(${ids.map(Number)}) AND (status = 'done' OR (status = 'failed' AND attempts >= 5))`;
  return new Set(rows.map(r => Number(r.id)));
}

export async function summary() {
  await ensure();
  return sql()`SELECT status, count(*)::int AS n FROM kit_purchase_runs GROUP BY status`;
}
