import { NextResponse } from 'next/server';
import { readRange, writeRange, appendRows, addTab, colLetter } from '@/lib/google';
import { kitConfigured, upsertSubscriber, ensureTag, addTag } from '@/lib/kit';
import { sendEmail, layout, esc } from '@/lib/ops/email';
import { QUESTIONS, PREREQS, visible, missingIn, isEmail, answerText, STEPS, COHORT } from '@/app/sahrdaya-upaya/apply/questions';

// Sahṛdaya Upāya application, 2027–28 cohort (the form at /sahrdaya-upaya/apply).
// Each application becomes one row in the "SU Applications 2027–28" tab (one column per question, plus a Status
// column for review), the applicant is tagged in Kit, and Jacob gets a short notice by email.
// The sheet is SU_APPLY_SHEET_ID if set, otherwise the EP-Programming-Calendar sheet. The tab and its header row
// are created the first time someone applies.
// (The 2026–27 version of this route passed answers on to the Google Form; it is in the git history.)
export const dynamic = 'force-dynamic';

const TAB = `SU Applications ${COHORT}`;
const SHEET = () => process.env.SU_APPLY_SHEET_ID || process.env.CALENDAR_SHEET_ID;
const APPLIED_TAG = `Sahṛdaya Upāya · ${COHORT} applied`;
const NOTIFY = process.env.SU_APPLY_NOTIFY || 'jacob@embodiedphilosophy.com';
const HEAD = ['Submitted (UTC)', 'Status', 'Decision notes', ...QUESTIONS.map(q => (q.type === 'prereqs' ? 'Prerequisites' : q.label))];

const clean = (v, n = 6000) => String(v ?? '').replace(/\r\n/g, '\n').trim().slice(0, n);

export async function POST(req) {
  const raw = await req.json().catch(() => null);
  if (!raw || typeof raw !== 'object') return NextResponse.json({ error: 'We could not read your application. Please try again.' }, { status: 400 });
  // Spam trap: a hidden checkbox only bots tick
  if (raw.hp_trap === true) { console.log('SU application: spam trap ticked, not saved'); return NextResponse.json({ ok: true }); }

  // Keep only the questions we ask, trimmed
  const form = { prereqs: Array.isArray(raw.prereqs) ? raw.prereqs.filter(v => PREREQS.includes(v)) : [] };
  for (const q of QUESTIONS) if (q.type !== 'prereqs') form[q.key] = clean(raw[q.key]);
  form.prereqsOther = clean(raw.prereqsOther, 600);

  const missing = STEPS.flatMap(s => missingIn(s.id, form));
  if (!isEmail(form.email)) missing.push('email');
  if (missing.length) return NextResponse.json({ error: 'Please answer every required question.', missing }, { status: 400 });
  if (!SHEET()) return NextResponse.json({ error: 'Applications can’t be saved just now. Please write to hello@embodiedphilosophy.com.' }, { status: 503 });

  const submitted = new Date().toISOString().slice(0, 16).replace('T', ' ');
  // Written RAW, so no answer is ever read as a formula
  const row = [submitted, 'New', '', ...QUESTIONS.map(q => (visible(q, form) ? answerText(q, form) : ''))];

  // 1. The sheet: this must work, or we tell the applicant it didn't go through
  try {
    await addTab(SHEET(), TAB);
    const first = await readRange(SHEET(), `'${TAB}'!A1:${colLetter(HEAD.length - 1)}1`, { fresh: true });
    if (!(first[0] || []).length) await writeRange(SHEET(), `'${TAB}'!A1:${colLetter(HEAD.length - 1)}1`, [HEAD]);
    await appendRows(SHEET(), `'${TAB}'!A1`, [row]);
  } catch (err) {
    console.error('SU application not saved', String(err.message || err).slice(0, 200));
    return NextResponse.json({ error: 'Your application could not be sent just now. Please try again, or write to hello@embodiedphilosophy.com.' }, { status: 502 });
  }

  // 2. Kit tag and 3. the notice to Jacob: nice to have, never fail the application
  if (kitConfigured()) {
    try {
      await upsertSubscriber(form.email, form.name.split(/\s+/)[0] || undefined);
      await addTag(await ensureTag(APPLIED_TAG), form.email);
    } catch (e) { console.error('SU application: Kit tag failed', String(e.message || e).slice(0, 200)); }
  }
  if (process.env.RESEND_API_KEY) {
    try {
      const short = k => esc(answerText(QUESTIONS.find(q => q.key === k), form)) || '—';
      await sendEmail({
        to: NOTIFY,
        subject: `New Sahṛdaya Upāya application: ${form.name}`,
        html: layout(`New application: ${form.name}`, `
          <p><b>${esc(form.name)}</b> (${esc(form.email)}) · ${esc(form.location)}</p>
          <p><b>Sādhana School:</b> ${short('ssStatus')}<br><b>Teaching:</b> ${short('teachYears')}<br><b>Tuition:</b> ${short('payment')}<br><b>Teaching sample:</b> ${short('sampleLink')}</p>
          <p><b>Why now</b><br>${esc(form.why).replace(/\n/g, '<br>')}</p>
          <p style="color:#7a7062;font-size:13px">The full application is in the “${esc(TAB)}” tab.</p>`),
      });
    } catch (e) { console.error('SU application: notice email failed', String(e.message || e).slice(0, 200)); }
  }

  console.log('SU application saved');
  return NextResponse.json({ ok: true });
}
