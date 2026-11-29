import crypto from 'node:crypto';

// Stripe for retreat bookings: one checkout that takes the deposit now and the rest in automatic monthly
// payments (or the whole price now). No Stripe library: the REST API with form-encoded bodies.
// Vercel: STRIPE_SECRET_KEY (a secret or restricted key: Checkout Sessions, Customers, Products, Prices and
// Subscriptions write), STRIPE_WEBHOOK_SECRET (the endpoint https://<site>/api/retreat/stripe, events
// checkout.session.completed, invoice.paid, invoice.payment_failed). Without the key the site uses Kit as before.
export const stripeConfigured = () => !!process.env.STRIPE_SECRET_KEY;
const BASE = () => process.env.STRIPE_API_BASE || 'https://api.stripe.com';

// a[b][0][c]=… form encoding for nested params
function form(obj, prefix = '', out = []) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === 'object') form(v, key, out);
    else out.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return out.join('&');
}

export async function stripe(method, path, params) {
  const res = await fetch(BASE() + path + (method === 'GET' && params ? `?${form(params)}` : ''), {
    method, cache: 'no-store',
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded', 'Stripe-Version': '2024-06-20' },
    body: method === 'GET' ? undefined : form(params || {}),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Stripe ${method} ${path}: ${res.status} ${j?.error?.message || ''}`);
  return j;
}

// Stripe's webhook signature: header "t=…,v1=…", HMAC-SHA256 of "t.body" with the endpoint secret
export function verifySignature(raw, header, secret = process.env.STRIPE_WEBHOOK_SECRET, tolerance = 300) {
  if (!secret || !header) return false;
  const parts = Object.fromEntries(String(header).split(',').map(p => p.split('=')).filter(p => p.length === 2).map(([k, v]) => [k.trim(), v]));
  const sigs = String(header).split(',').filter(p => p.trim().startsWith('v1=')).map(p => p.trim().slice(3));
  const t = Number(parts.t);
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > tolerance) return false;
  const want = crypto.createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex');
  return sigs.some(s => s.length === want.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(want)));
}

const cents = n => Math.round(Number(n) * 100);
const nice = d => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const money = n => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const unix = day => Math.floor(Date.parse(`${day}T15:00:00Z`) / 1000); // 10–11am New York on that day

// One checkout for a booking. plan.n = 0: the whole price now. plan.n ≥ 1: the deposit now, then n monthly
// payments of plan.each on plan.dates (the first a month from today). The subscription is told when to stop
// once the checkout completes (lib/retreat/bookings.js → recordStripeCheckout).
export async function createCheckout({ booking, retreat, title, roomLabel, tier, email, deposit, price, plan, successUrl, cancelUrl }) {
  const meta = { booking, retreat, payments: String(plan.n), each: String(plan.each), dates: plan.dates.join(',') };
  const what = `${title}: ${roomLabel}${tier ? ` (${tier} rate)` : ''}`;
  const common = {
    customer_email: email, client_reference_id: booking, metadata: meta,
    success_url: successUrl, cancel_url: cancelUrl,
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
  };
  const s = plan.n === 0
    ? await stripe('POST', '/v1/checkout/sessions', {
      ...common, mode: 'payment',
      line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: cents(price), product_data: { name: what, description: `Paid in full. ${money(deposit)} of this is a non-refundable deposit.` } } }],
      payment_intent_data: { metadata: meta, description: `${what}, paid in full` },
      custom_text: { submit: { message: `Your place is paid in full. ${money(deposit)} of it is a non-refundable deposit.` } },
    })
    : await stripe('POST', '/v1/checkout/sessions', {
      ...common, mode: 'subscription',
      line_items: [
        { quantity: 1, price_data: { currency: 'usd', unit_amount: cents(deposit), product_data: { name: `${what}: non-refundable deposit` } } },
        { quantity: 1, price_data: { currency: 'usd', unit_amount: cents(plan.each), recurring: { interval: 'month' }, product_data: { name: `${what}: balance, ${plan.n} monthly ${plan.n === 1 ? 'payment' : 'payments'}` } } },
      ],
      subscription_data: { trial_end: unix(plan.dates[0]), metadata: meta, description: `${what}: ${money(deposit)} deposit today, then ${plan.n} × ${money(plan.each)}` },
      custom_text: { submit: { message: `Today: your ${money(deposit)} non-refundable deposit. Then ${plan.n === 1 ? `${money(plan.each)} on ${nice(plan.dates[0])}` : `${plan.n} payments of ${money(plan.each)}, on ${plan.dates.map(nice).join(', ')}`}, taken automatically from this card.` } },
    });
  return s;
}

// After the checkout: stop the subscription after its last payment (a couple of weeks later, so the last
// monthly charge goes through and nothing is prorated)
export async function endPlanAfter(subscriptionId, lastDay) {
  const at = unix(lastDay) + 14 * 86400;
  await stripe('POST', `/v1/subscriptions/${subscriptionId}`, { cancel_at: at, proration_behavior: 'none' });
}

export const getSession = id => stripe('GET', `/v1/checkout/sessions/${encodeURIComponent(id)}`);
