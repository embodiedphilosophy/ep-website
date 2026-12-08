// Ad attribution for Kit checkouts (Dec 2026). Kit's checkout can't carry an ad's campaign tag through to a purchase, so the course
// landing pages ask for an email before sending people to Kit (components/EmailFirstCheckout.js → /api/checkout/start). When the visitor
// may be tracked (consent given, or a region that doesn't ask for it), that step keeps a "checkout intent": a SHA-256 hash of the email,
// the product, the campaign tags the visitor arrived with and Meta's browser ids. When the Kit purchase arrives (lib/purchases/pipeline.js)
// the buyer's email is hashed the same way and matched: the purchase gets the campaign tag, and Meta's Purchase event gets the browser ids.
//
// Nothing here stores an email address: only its hash. Intents older than 30 days are deleted. What Ops reads (purchaseTagTotals) is
// anonymous totals per day, product and campaign tag.
import { neon } from '@neondatabase/serverless';
import crypto from 'node:crypto';

const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
let sqlFn = null;
const sql = () => { if (sqlFn) return sqlFn; if (!url()) throw new Error('DATABASE_URL is not set'); return (sqlFn = neon(url())); };
export const _setSql = fn => { sqlFn = fn; ready = null; };   // tests only

export const hashEmail = e => crypto.createHash('sha256').update(String(e || '').trim().toLowerCase()).digest('hex');
const clip = (v, n = 160) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);
const KEEP_DAYS = 30, MATCH_DAYS = 7;
const nyDay = iso => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });

let ready = null;
function ensure() {
  return (ready ||= (async () => {
    await sql()`CREATE TABLE IF NOT EXISTS checkout_intents (
      id bigserial PRIMARY KEY, email_hash text NOT NULL, product text, utm_source text, utm_medium text, utm_campaign text, utm_content text,
      landing text, fbc text, fbp text, ua text, ip text, created_at timestamptz NOT NULL DEFAULT now())`;
    await sql()`CREATE INDEX IF NOT EXISTS checkout_intents_hash ON checkout_intents (email_hash, created_at DESC)`;
    await sql()`CREATE TABLE IF NOT EXISTS purchase_tags (
      purchase_id bigint PRIMARY KEY, day text NOT NULL, product text, utm_source text, utm_medium text, utm_campaign text, utm_content text,
      cents int NOT NULL DEFAULT 0, purchased_at timestamptz, matched_at timestamptz NOT NULL DEFAULT now())`;
  })().catch(e => { ready = null; throw e; }));
}

// One checkout intent (only called when the visitor may be tracked). Never throws to the caller's page: the route catches.
export async function recordIntent({ email, product, utm = {}, landing, fbc, fbp, ua, ip }) {
  await ensure();
  await sql()`INSERT INTO checkout_intents (email_hash, product, utm_source, utm_medium, utm_campaign, utm_content, landing, fbc, fbp, ua, ip)
    VALUES (${hashEmail(email)}, ${clip(product)}, ${clip(utm.utm_source, 120)}, ${clip(utm.utm_medium, 120)}, ${clip(utm.utm_campaign, 120)?.toLowerCase() ?? null}, ${clip(utm.utm_content, 120)},
      ${clip(landing, 200)}, ${clip(fbc, 300)}, ${clip(fbp, 300)}, ${clip(ua, 400)}, ${clip(ip, 64)})`;
  await sql()`DELETE FROM checkout_intents WHERE created_at < now() - make_interval(days => ${KEEP_DAYS})`;
}

// The latest intent for this buyer in the week before the purchase (a few minutes' slack after it, for clocks). → row or null
export async function findIntent(email, purchasedAt) {
  if (!email) return null;
  await ensure();
  const at = new Date(purchasedAt || Date.now()).toISOString();
  const rows = await sql()`SELECT product, utm_source, utm_medium, utm_campaign, utm_content, fbc, fbp, ua, ip, created_at FROM checkout_intents
    WHERE email_hash = ${hashEmail(email)} AND created_at <= ${at}::timestamptz + interval '10 minutes' AND created_at >= ${at}::timestamptz - make_interval(days => ${MATCH_DAYS})
    ORDER BY created_at DESC LIMIT 1`;
  return rows[0] || null;
}

// Keep a matched purchase's tag (anonymous: no email, no buyer id). Safe to call twice.
export async function tagPurchase({ id, time, product, cents, intent }) {
  if (!intent) return false;
  await ensure();
  await sql()`INSERT INTO purchase_tags (purchase_id, day, product, utm_source, utm_medium, utm_campaign, utm_content, cents, purchased_at)
    VALUES (${Number(id)}, ${nyDay(time)}, ${clip(product)}, ${intent.utm_source}, ${intent.utm_medium}, ${intent.utm_campaign}, ${intent.utm_content}, ${Math.round(cents) || 0}, ${time})
    ON CONFLICT (purchase_id) DO NOTHING`;
  return true;
}

// For Ops (/api/ads/purchase-tags): totals per New York day, product and campaign tag, between two days (inclusive).
export async function purchaseTagTotals({ from, to }) {
  await ensure();
  const rows = await sql()`SELECT day, COALESCE(product, 'Other') AS product, COALESCE(utm_campaign, '') AS utm_campaign, COUNT(*)::int AS count, COALESCE(SUM(cents), 0)::int AS cents
    FROM purchase_tags WHERE day >= ${from} AND day <= ${to} GROUP BY 1, 2, 3 ORDER BY 1, 2, 3`;
  return rows.map(r => ({ day: String(r.day), product: String(r.product), utm_campaign: String(r.utm_campaign), count: Number(r.count), cents: Number(r.cents) }));
}
