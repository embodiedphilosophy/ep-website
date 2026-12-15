import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { stripe, stripeConfigured, getSession } from '@/lib/retreat/stripe';
import { FUNNELS, funnel } from '@/lib/learn/funnels';
import { ensureMember, addToSpace } from '@/lib/circle';
import { setFields, addTag, addToSequence } from '@/lib/kit';
import { planOne, sendMeta } from './pipeline';
import { findIntent, tagPurchase } from '@/lib/attribution/store';

// A pay-what-you-can course sold through our own Stripe checkout instead of Kit's (Jan 2027 test; lib/learn/funnels.js says which
// courses can be). The buyer chooses the amount on the landing page and may tick the course's offer (an order bump: the new-student
// price) into the same payment. One Stripe Checkout Session, one payment, one receipt from Stripe.
//
// After payment (the Stripe webhook, app/api/retreat/stripe, which already receives checkout.session.completed; or, as a back-up, the
// thank-you page asking /api/offer/clock), fulfil() does what the Kit purchase pipeline does for a Kit sale:
//   • Circle: the buyer joins (Circle emails the invitation) and is added to the course's space, and the offer's space if they ticked it
//   • Kit: the same pay-what-you-can follow-up as a Kit sale (tag by amount, pwyc_* fields, Study or Practice sequence), via the rules
//   • Meta: one Purchase event for the whole payment (course + offer), with the browser ids from the checkout step when allowed
//   • Ads: the campaign tag kept against the purchase (anonymous), and one anonymous row for Ops' Course funnels (course_checkouts)
// Each session is fulfilled once (stripe_course_runs); a failed one is tried again by Stripe's retries or the thank-you page.
export const stripeCourses = () => String(process.env.STRIPE_COURSE_CHECKOUT || '').split(',').map(s => s.trim()).filter(Boolean);
export const usesStripeCheckout = (slug, env = process.env) => !!env.STRIPE_SECRET_KEY && String(env.STRIPE_COURSE_CHECKOUT || '').split(',').map(s => s.trim()).includes(slug)
  && !!FUNNELS[slug]?.space && !!FUNNELS[slug]?.kitName;
const SITE = () => (process.env.SITE_URL || 'https://www.embodiedphilosophy.com').replace(/\/$/, '');
const dollars = s => Number(String(s).replace(/[^0-9.]/g, ''));
const TAG = /^[a-z0-9][a-z0-9._~+-]{0,79}$/i;
const tagOf = v => (typeof v === 'string' && TAG.test(v.trim()) ? v.trim().toLowerCase() : '');
export const MAX_AMOUNT = 2000;

// The amount someone typed or chose → whole cents, or an error the page can show
export function checkAmount(f, amount) {
  const n = Number(String(amount ?? '').replace(/[$,\s]/g, ''));
  const min = f.min || 1;
  if (!Number.isFinite(n) || n <= 0) return { error: 'Please choose an amount.' };
  if (n < min) return { error: `The lowest amount is $${min}.` };
  if (n > MAX_AMOUNT) return { error: `For more than $${MAX_AMOUNT}, please write to hello@embodiedphilosophy.com.` };
  return { cents: Math.round(n * 100) };
}

// The Checkout Session we ask Stripe for (pure: tested in scripts/lp-test/stripe-course.mjs)
export function sessionBody({ f, cents, bump, email, utm = {}, origin = SITE() }) {
  const o = f.o, bumpCents = Math.round(dollars(o.price) * 100);
  const metadata = { kind: 'course', course: f.slug, amount: (cents / 100).toFixed(2), bump: bump ? '1' : '0', bump_cents: bump ? String(bumpCents) : '0',
    ...Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, tagOf(utm[k])]).filter(([, v]) => v)) };
  const line_items = [{ quantity: 1, price_data: { currency: 'usd', unit_amount: cents, product_data: { name: `${f.title} (on demand)`, description: `With ${f.teacher}. Pay what you can: lifetime access in Circle.` } } }];
  if (bump) line_items.push({ quantity: 1, price_data: { currency: 'usd', unit_amount: bumpCents, product_data: { name: `${o.shortCap}, new-student price`, description: `Usually ${o.usual}. Lifetime access in Circle.` } } });
  return {
    mode: 'payment', customer_email: email, customer_creation: 'always', client_reference_id: f.slug, metadata,
    success_url: `${origin}/welcome/${f.slug}?s={CHECKOUT_SESSION_ID}`, cancel_url: `${origin}/lp/${f.slug}#join`,
    expires_at: Math.floor(Date.now() / 1000) + 60 * 60, line_items,
    payment_intent_data: { metadata, description: `${f.title} (pay what you can)${bump ? ` + ${o.shortCap}` : ''}` },
    custom_text: { submit: { message: 'Your invitation to the course in Circle arrives by email right after payment. Refund requests within 30 days are fully honored.' } },
  };
}

const BRANDED = '2025-09-30.clover';
const BRANDING = { display_name: 'Embodied Philosophy', font_family: 'inter', border_style: 'rounded', background_color: '#FAF5EB', button_color: '#A5432A', logo: { type: 'url', url: `${SITE()}/brand/ep-wordmark-black.png` } };
export async function createCourseCheckout(args) {
  if (!stripeConfigured()) throw new Error('Stripe is not set up');
  const body = sessionBody(args);
  try { return await stripe('POST', '/v1/checkout/sessions', { ...body, branding_settings: BRANDING }, { version: BRANDED }); }
  catch (e) { console.error('Stripe branded course checkout refused, using the plain one:', e.message); return stripe('POST', '/v1/checkout/sessions', body); }
}

// ---- After payment
const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
let sqlFn = null;
const sql = () => { if (sqlFn) return sqlFn; if (!url()) throw new Error('DATABASE_URL is not set'); return (sqlFn = neon(url())); };
export const _setSql = fn => { sqlFn = fn; ready = null; };   // tests only
let ready = null;
function ensure() {
  return (ready ||= (async () => {
    await sql()`CREATE TABLE IF NOT EXISTS stripe_course_runs (id text PRIMARY KEY, status text NOT NULL, attempts int NOT NULL DEFAULT 1, result jsonb, updated_at timestamptz NOT NULL DEFAULT now())`;
    // For Ops' Course funnels: one anonymous row per paid checkout (no email, no buyer id)
    await sql()`CREATE TABLE IF NOT EXISTS course_checkouts (session_key text PRIMARY KEY, day text NOT NULL, course text NOT NULL, course_cents int NOT NULL, bump boolean NOT NULL, bump_cents int NOT NULL DEFAULT 0,
      utm_campaign text, utm_source text, utm_medium text, created_at timestamptz NOT NULL DEFAULT now())`;
  })().catch(e => { ready = null; throw e; }));
}
async function claim(id) {
  await ensure();
  const rows = await sql()`INSERT INTO stripe_course_runs (id, status) VALUES (${id}, 'running')
    ON CONFLICT (id) DO UPDATE SET status = 'running', attempts = stripe_course_runs.attempts + 1, updated_at = now()
    WHERE (stripe_course_runs.status = 'failed' AND stripe_course_runs.attempts < 8) OR (stripe_course_runs.status = 'running' AND stripe_course_runs.updated_at < now() - interval '15 minutes')
    RETURNING id`;
  return rows.length > 0;
}
const finish = (id, ok, result) => sql()`UPDATE stripe_course_runs SET status = ${ok ? 'done' : 'failed'}, result = ${JSON.stringify(result)}, updated_at = now() WHERE id = ${id}`;
// purchase_tags keys purchases by a number; a Stripe session id becomes a stable one (not a Kit id: those are far smaller)
export const numericKey = id => Number(BigInt('0x' + crypto.createHash('sha256').update(`stripe:${id}`).digest('hex').slice(0, 13)) + 10n ** 15n);
const nyDay = iso => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });

export const isPaid = s => s?.status === 'complete' && ['paid', 'no_payment_required'].includes(s?.payment_status);
// The parts of a session fulfil() needs → { course, f, email, name, cents, bump, bumpCents, total, time, utm } or null
export function readSession(s) {
  const m = s?.metadata || {}, f = m.kind === 'course' ? funnel(m.course) : null;
  if (!f) return null;
  const email = String(s.customer_details?.email || s.customer_email || '').trim().toLowerCase();
  return { f, email, name: s.customer_details?.name || '', cents: Math.round(Number(m.amount) * 100), bump: m.bump === '1', bumpCents: Number(m.bump_cents) || 0,
    total: (s.amount_total || 0) / 100, time: new Date((s.created || Date.now() / 1000) * 1000).toISOString(),
    utm: { utm_campaign: m.utm_campaign || null, utm_source: m.utm_source || null, utm_medium: m.utm_medium || null, utm_content: m.utm_content || null } };
}

// → { skipped } or { id, done, failed, warnings }. Never charges or refunds anything.
export async function fulfil(session) {
  const r = readSession(session);
  if (!r) return { skipped: 'not a course checkout' };
  if (!isPaid(session)) return { skipped: 'not paid' };
  if (!r.email.includes('@')) return { skipped: 'no email' };
  const id = session.id;
  if (!(await claim(id))) return { id, skipped: 'already handled' };
  const done = [], failed = [], warnings = [];
  const step = async (kind, fn, soft = false) => { try { await fn(); done.push(kind); } catch (e) { (soft ? warnings : failed).push({ kind, error: String(e.message).slice(0, 200) }); } };
  await step('circle', async () => { await ensureMember(r.email, r.name || undefined); await addToSpace(r.email, r.f.space); });
  if (r.bump) await step('offer', () => addToSpace(r.email, r.f.o.space));
  // The same follow-up a Kit sale of this course gets (amount → tag, fields, sequence; skipped for members and students)
  await step('pwyc', async () => {
    const { steps } = await planOne({ id, transaction_id: id, status: 'paid', email_address: r.email, total: r.cents / 100, transaction_time: r.time, products: [{ name: r.f.kitName, unit_price: r.cents / 100 }] });
    for (const s of steps.filter(x => x.kind === 'pwyc')) { await setFields(r.email, s.fields); await addTag(s.tag, r.email); await addToSequence(s.sequence, r.email); }
  });
  let intent = null;
  try { intent = await findIntent(r.email, r.time); } catch (e) { warnings.push({ kind: 'attribution', error: String(e.message).slice(0, 200) }); }
  if (r.total > 0) await step('meta', () => sendMeta({ value: r.total, currency: 'USD', order_id: id, event_id: `stripe-${id}`, source_url: `${SITE()}/lp/${r.f.slug}`, time: r.time,
    content_name: [r.f.title, r.bump ? r.f.o.shortCap : ''].filter(Boolean).join(', ') }, r.email, intent), true);
  const utm = intent ? { utm_campaign: intent.utm_campaign, utm_source: intent.utm_source, utm_medium: intent.utm_medium, utm_content: intent.utm_content } : r.utm;
  if (intent) await step('attributed', () => tagPurchase({ id: numericKey(id), time: r.time, product: r.f.title, cents: Math.round(r.total * 100), intent }), true);
  await step('funnel', () => sql()`INSERT INTO course_checkouts (session_key, day, course, course_cents, bump, bump_cents, utm_campaign, utm_source, utm_medium)
    VALUES (${crypto.createHash('sha256').update(id).digest('hex').slice(0, 24)}, ${nyDay(r.time)}, ${r.f.slug}, ${r.cents}, ${r.bump}, ${r.bump ? r.bumpCents : 0}, ${utm.utm_campaign || null}, ${utm.utm_source || null}, ${utm.utm_medium || null})
    ON CONFLICT (session_key) DO NOTHING`, true);
  await finish(id, !failed.length, { done, failed, warnings });
  if (failed.length) console.error('Stripe course checkout step failed', id, JSON.stringify(failed));
  return { id, done, failed, warnings };
}

// The thank-you page's back-up: a session id from the success redirect → what the page may show (and fulfil, if the webhook hasn't)
export async function sessionForThanks(slug, sessionId) {
  if (!stripeConfigured() || !/^cs_[A-Za-z0-9_]+$/.test(String(sessionId || ''))) return null;
  const s = await getSession(sessionId).catch(() => null);
  const r = readSession(s);
  if (!r || r.f.slug !== slug || !isPaid(s)) return null;
  return { session: s, bump: r.bump, startedAt: (s.created || 0) * 1000 };
}

// For Ops (/api/ads/course-checkouts): one anonymous row per paid checkout between two New York days
export async function courseCheckoutRows({ from, to }) {
  await ensure();
  const rows = await sql()`SELECT day, course, course_cents, bump, bump_cents, COALESCE(utm_campaign, '') AS utm_campaign FROM course_checkouts WHERE day >= ${from} AND day <= ${to} ORDER BY day`;
  return rows.map(r => ({ day: String(r.day), course: String(r.course), course_cents: Number(r.course_cents), bump: !!r.bump, bump_cents: Number(r.bump_cents), utm_campaign: String(r.utm_campaign) }));
}
