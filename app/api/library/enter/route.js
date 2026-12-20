import { NextResponse } from 'next/server';
import { getSession, stripeConfigured } from '@/lib/retreat/stripe';
import { isPaid, fulfil } from '@/lib/purchases/stripecourse';
import { getSubscriberById } from '@/lib/kit';
import { libraryCookie, LIBRARY_COOKIE } from '@/lib/opensessions/library';

// The way into the Open Sessions library (/library, lib/opensessions/library.js). Sets the signed library cookie, then opens the page.
//   ?s=cs_…   Stripe sends a buyer here after paying (the Open Session items' success address). The payment is checked with Stripe and,
//             if the webhook hasn't yet, fulfilled now (it never runs twice), so the library shows the purchase straight away.
//   ?sid=123  the link in our emails ({{ subscriber.id }} in Kit): the subscriber's email.
// Anything else (or a check that fails) opens the library without signing in, which says how to get in.
export const dynamic = 'force-dynamic';

export async function GET(req) {
  const url = new URL(req.url);
  const s = url.searchParams.get('s') || '', sid = url.searchParams.get('sid') || '';
  let email = '', welcome = '';
  try {
    if (/^cs_[A-Za-z0-9_]+$/.test(s) && stripeConfigured()) {
      const session = await getSession(s);
      if (isPaid(session)) {
        email = String(session.customer_details?.email || session.customer_email || '').trim().toLowerCase();
        welcome = '1';
        await fulfil(session).catch(e => console.error('library: fulfil from the success page', String(e.message || e).slice(0, 160)));
      }
    } else if (/^\d{1,12}$/.test(sid)) {
      const sub = await getSubscriberById(sid);
      email = String(sub?.email_address || '').trim().toLowerCase();
    }
  } catch (e) { console.error('library enter', String(e.message || e).slice(0, 160)); }
  const to = new URL('/library', url.origin);
  if (welcome) to.searchParams.set('welcome', '1');
  if (!email && (s || sid)) to.searchParams.set('in', 'no');
  const res = NextResponse.redirect(to, 303);
  // No link at all ("Leave the library on this device"): sign this browser out
  const cookie = email ? libraryCookie(email) : (!s && !sid ? `${LIBRARY_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` : '');
  if (cookie) res.headers.set('Set-Cookie', cookie);
  return res;
}
