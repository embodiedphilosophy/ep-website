import { NextResponse } from 'next/server';
import { kitConfigured, upsertSubscriber, ensureTag, addTag } from '@/lib/kit';

// "Show your interest" in the next Sahṛdaya Upāya cohort, from /sahrdaya-upaya and every Open Session page.
// Adds (or keeps) the person in Kit and tags them, so Jacob can write to them before applications open.
// The tag is created in Kit the first time someone signs up. Nothing else is sent from here.
export const dynamic = 'force-dynamic';

const INTEREST_TAG = 'Sahṛdaya Upāya · 2027–28 interest';
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());

export async function POST(req) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'We could not read that. Please try again.' }, { status: 400 });
  if (body.hp_trap === true) return NextResponse.json({ ok: true }); // spam trap: only bots tick the hidden box
  const email = String(body.email || '').trim();
  if (!isEmail(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  const first = String(body.first_name || '').trim().slice(0, 60);
  if (!kitConfigured()) return NextResponse.json({ error: 'Sign-ups are not open just now. Please write to hello@embodiedphilosophy.com.' }, { status: 503 });
  try {
    await upsertSubscriber(email, first || undefined);
    await addTag(await ensureTag(INTEREST_TAG), email);
    console.log('Sahrdaya interest saved', String(body.source || '').slice(0, 40));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('Sahrdaya interest failed', e.message);
    return NextResponse.json({ error: 'We couldn’t save that just now. Please try again, or write to hello@embodiedphilosophy.com.' }, { status: 500 });
  }
}
