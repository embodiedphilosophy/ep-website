// The email step before a Kit checkout (components/EmailFirstCheckout.js). It answers with the checkout address to go to, and, when the
// visitor may be tracked (`track`: consent given, or a region that doesn't ask for it), keeps a checkout intent (lib/attribution/store.js:
// the email's hash, the product, the campaign tags, Meta's browser ids) so the purchase can be matched to the ad that brought them.
// Only Kit product pages are allowed as the destination, so this can never send someone elsewhere. A problem keeping the intent never
// stops the checkout.
import { recordIntent } from '@/lib/attribution/store';
import { isKitCheckout } from '@/lib/attribution/kitcheckout';
import { buyerCookie } from '@/lib/lp/buyer';

export const dynamic = 'force-dynamic';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req) {
  let b = {};
  try { b = await req.json(); } catch {}
  const checkout = String(b.checkout || ''), email = String(b.email || '').trim();
  if (!isKitCheckout(checkout)) return Response.json({ error: 'That checkout isn’t one we recognise.' }, { status: 400 });
  if (!EMAIL.test(email) || email.length > 200) return Response.json({ error: 'Please enter a full email address.' }, { status: 400 });
  const go = new URL(checkout);
  for (const [k, v] of Object.entries(b.utm || {})) if (/^utm_(source|medium|campaign|content)$/.test(k) && typeof v === 'string' && v && !go.searchParams.has(k)) go.searchParams.set(k, v.slice(0, 120));
  if (b.track === true) {
    const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null;
    try {
      await recordIntent({ email, product: new URL(checkout).pathname.split('/').filter(Boolean).pop(), utm: b.utm || {}, landing: typeof b.landing === 'string' ? b.landing : null,
        fbc: typeof b.fbc === 'string' ? b.fbc : null, fbp: typeof b.fbp === 'string' ? b.fbp : null, ua: req.headers.get('user-agent'), ip });
    } catch (e) { console.error('checkout intent not kept', String(e.message || e).slice(0, 160)); }
  }
  // The thank-you page Kit sends them back to can't be told who bought (Kit passes nothing), so keep a signed note of the email for a
  // few days (lib/lp/buyer.js): it lets that page find what they gave. Only this site can read it (httpOnly) and it holds nothing else.
  const cookie = buyerCookie(email);
  return Response.json({ url: go.toString() }, cookie ? { headers: { 'Set-Cookie': cookie } } : undefined);
}
