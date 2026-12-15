import crypto from 'crypto';

// "Who just went to a Kit checkout from this browser": a signed, httpOnly cookie set by the email step (app/api/checkout/start)
// and read by thank-you pages that need to know what the buyer gave (Kit's redirect after purchase carries nothing).
// Holds only the email and when; signed with REVALIDATE_SECRET so it can't be forged. Kept 3 days.
const NAME = 'ep_buyer', DAYS = 3;
const key = () => process.env.REVALIDATE_SECRET || process.env.MEMBERS_WEBHOOK_SECRET || '';
const sig = v => crypto.createHmac('sha256', key()).update(`buyer:${v}`).digest('base64url').slice(0, 32);

export function buyerCookie(email, now = Date.now()) {
  if (!key()) return '';
  const v = Buffer.from(JSON.stringify({ e: String(email).trim().toLowerCase(), t: now })).toString('base64url');
  return `${NAME}=${v}.${sig(v)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
}

// The cookie header (or a Next cookies() store) → the email, or '' if missing, tampered with or too old
export function buyerEmail(cookieValue, now = Date.now()) {
  const raw = String(cookieValue || '');
  const [v, s] = raw.split('.');
  if (!v || !s || !key()) return '';
  const a = Buffer.from(sig(v)), b = Buffer.from(s);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return '';
  try {
    const { e, t } = JSON.parse(Buffer.from(v, 'base64url').toString());
    return e && now - Number(t) < DAYS * 86400000 ? String(e) : '';
  } catch { return ''; }
}
export const BUYER_COOKIE = NAME;
