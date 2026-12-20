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

export async function stripe(method, path, params, { version = '2024-06-20', idem } = {}) {
  const res = await fetch(BASE() + path + (method === 'GET' && params ? `?${form(params)}` : ''), {
    method, cache: 'no-store',
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded', 'Stripe-Version': version, ...(idem ? { 'Idempotency-Key': idem } : {}) },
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
const nice = d => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const money = n => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const unix = day => Math.floor(Date.parse(`${day}T15:00:00Z`) / 1000); // 10–11am New York on that day

// How the checkout looks: the retreat page's sand background, terracotta button, Inter and the EP wordmark.
// branding_settings needs Stripe API 2025-09-30.clover or later; if Stripe refuses it, the checkout is made again
// without it (Stripe's default look) so a booking never fails over looks.
const SITE_ORIGIN = () => (process.env.SITE_URL || 'https://www.embodiedphilosophy.com').replace(/\/$/, '');
const BRANDING = (background = '#F1E8DA') => ({
  display_name: 'Embodied Philosophy', font_family: 'inter', border_style: 'rounded',
  background_color: background, button_color: '#A5432A',
  logo: { type: 'url', url: `${SITE_ORIGIN()}/brand/ep-wordmark-black.png` },
});
const BRANDED_VERSION = '2025-09-30.clover';

// One checkout for a booking, always a plain payment, so the page reads "Book · $750" with no subscription or
// trial wording. plan.n = 0: the whole price now. plan.n ≥ 1: the deposit now, and the card is saved (with the
// guest's consent, shown by Checkout) for n monthly payments of plan.each on plan.dates, which startPlan sets up
// as soon as the checkout completes.
export async function createCheckout({ booking, retreat, title, roomLabel, tier, email, deposit, price, plan, successUrl, cancelUrl, image, when = '', place = '', background, addon = null, discount = 0 }) {
  const meta = { booking, retreat, payments: String(plan.n), each: String(plan.each), dates: plan.dates.join(','), ...(addon ? { addons: `flight:${addon.amount}` } : {}) };
  const withAddon = addon ? `, including your ${money(addon.amount)} ${addon.label.replace(/^Domestic/, 'domestic')}` : '';
  const room = `${roomLabel}${tier === 'early' ? ', early rate' : ''}${discount ? `, ${money(discount)} off` : ''}`;
  const withDiscount = discount ? ` (with your ${money(discount)} discount)` : '';
  // The left of the checkout: a short name, the price, two calm lines. The payment schedule is in the note above
  // the Book button (custom_text), so it isn't repeated here.
  const roomPhrase = `${/^[aeiou]/i.test(roomLabel) ? 'an' : 'a'} ${roomLabel.toLowerCase()}${/room|bunk|bath/i.test(roomLabel) ? '' : ' room'}${tier === 'early' ? ' (early rate)' : ''}`;
  const images = image ? [image] : undefined;
  const full = plan.n === 0;
  const schedule = full ? '' : plan.n === 1 ? `${money(plan.each)} on ${nice(plan.dates[0])}` : `${plan.n} payments of ${money(plan.each)}, on ${plan.dates.map(nice).join(', ')}`;
  const body = {
    mode: 'payment', customer_email: email, customer_creation: 'always', client_reference_id: booking, metadata: meta,
    success_url: successUrl, cancel_url: cancelUrl, submit_type: 'book',
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: cents(full ? price : deposit), product_data: {
      name: place ? `${title} · ${place}` : title, images,
      description: `${full ? 'Your place' : 'Deposit for your place'} in ${roomPhrase}${withDiscount}${full ? `, paid in full${withAddon}` : ''}${when ? `. ${when}` : ''}`,
    } } }],
    payment_intent_data: { metadata: meta, description: `${title}: ${room}, ${full ? 'paid in full' : 'deposit'}`, ...(full ? {} : { setup_future_usage: 'off_session' }) },
    custom_text: { submit: { message: full
      ? `Your place is paid in full. ${money(deposit)} of it is a non-refundable deposit.`
      : `Today: your ${money(deposit)} non-refundable deposit. Then ${schedule}${withAddon}, taken automatically from this card. Nothing after that.` } },
  };
  try {
    return await stripe('POST', '/v1/checkout/sessions', { ...body, branding_settings: BRANDING(background) }, { version: BRANDED_VERSION });
  } catch (e) {
    console.error('Stripe branded checkout refused, using the plain one:', e.message);
    return stripe('POST', '/v1/checkout/sessions', body);
  }
}

// After a deposit checkout with a plan: the monthly payments, on the card the guest just used. A subscription that
// waits until the first date (trial_end), charges each month, and ends after the last (cancel_at). Safe to
// call twice for the same checkout (idempotency keys).
export async function startPlan(session) {
  const m = session.metadata || {};
  const n = Number(m.payments) || 0, each = Number(m.each) || 0, dates = String(m.dates || '').split(',').filter(Boolean);
  if (!n || !dates.length) return null;
  const pi = await stripe('GET', `/v1/payment_intents/${encodeURIComponent(session.payment_intent)}`);
  const customer = session.customer || pi.customer, pm = pi.payment_method;
  if (!customer || !pm) throw new Error('no saved card on the deposit payment');
  const product = await stripe('POST', '/v1/products', { name: `Retreat balance (${m.retreat}, ${m.booking})`, metadata: { booking: m.booking } }, { idem: `wotw-product-${session.id}` });
  return stripe('POST', '/v1/subscriptions', {
    customer, default_payment_method: pm, off_session: 'true',
    items: [{ price_data: { currency: 'usd', product: product.id, unit_amount: cents(each), recurring: { interval: 'month' } } }],
    trial_end: unix(dates[0]), cancel_at: unix(dates[dates.length - 1]) + 14 * 86400, proration_behavior: 'none',
    metadata: m, description: `${m.booking}: ${n} monthly ${n === 1 ? 'payment' : 'payments'} of ${money(each)} (${dates.join(', ')})`,
  }, { idem: `wotw-plan-${session.id}` });
}

// After the checkout: stop the subscription after its last payment (a couple of weeks later, so the last
// monthly charge goes through and nothing is prorated)
export async function endPlanAfter(subscriptionId, lastDay) {
  const at = unix(lastDay) + 14 * 86400;
  await stripe('POST', `/v1/subscriptions/${subscriptionId}`, { cancel_at: at, proration_behavior: 'none' });
}

export const getSession = id => stripe('GET', `/v1/checkout/sessions/${encodeURIComponent(id)}`);
