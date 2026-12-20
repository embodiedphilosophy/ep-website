import { notFound } from 'next/navigation';
import { LecturePage, YearCard } from '@/components/LecturePage';
import { sessionForThanks, fulfil } from '@/lib/purchases/stripecourse';
import { lectureSlug, startOf, endOf, whenText, CONFIG } from '@/lib/lectures/tickets';
import { lectureRow } from '@/lib/lectures/load';
import { eventRows } from '@/lib/events';
import { joinUrlFor, seriesLinksOf, upcomingMeetings } from '@/lib/ops/joinurl';
import { getSite } from '@/lib/content';

// Where Stripe sends a lecture-ticket buyer (lib/lectures/tickets.js). The Stripe webhook gives the Kit tag and any add-ons; this
// page does the same if the webhook hasn't yet (fulfil() runs each payment once). Close to the start, it shows the Zoom link itself,
// since the hour-before email may already have gone out.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'You’re in — Wisdom School', robots: { index: false, follow: false } };

const gcal = (title, start, end) => {
  const f = ms => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${f(start)}/${f(end)}&details=${encodeURIComponent('Wisdom School lecture, live on Zoom. Your link arrives by email an hour before.')}`;
};

export default async function LectureThanks({ params, searchParams }) {
  const { id } = await params;
  const sid = (await searchParams)?.s;
  const row = await lectureRow(id).catch(() => null);
  if (!row) notFound();
  const paid = await sessionForThanks(lectureSlug(id), sid).catch(() => null);
  if (paid) { try { await fulfil(paid.session); } catch (e) { console.error('lecture thanks fulfil', String(e.message || e).slice(0, 160)); } }
  const site = await getSite();
  const title = String(row.public_title || row.title).trim(), start = startOf(row), end = endOf(row), now = Date.now();
  let join = '';
  if (paid && start - now < 3 * 3600e3 && now < end) {
    try { const rows = await eventRows(); join = await joinUrlFor(row, seriesLinksOf(rows), await upcomingMeetings()); } catch {}
  }
  const added = paid ? paid.bumps.map(k => CONFIG.bumps.find(b => b.key === k)?.name).filter(Boolean) : [];
  return (
    <LecturePage>
      <header className="ltp-head">
        <p className="ltp-lbl"><span className="ltp-red">●</span>&nbsp; {paid ? 'You’re in' : 'Wisdom School lecture'}</p>
        <h1>{paid ? <>See you on <em>{new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long' }).format(new Date(start))}</em>.</> : title}</h1>
        <p className="ltp-when"><b>{title}</b> · {whenText(row)}{row.teachers ? ` · with ${row.teachers}` : ''} · live on Zoom</p>
      </header>

      {join && <div className="ltp-note"><p>We’re nearly live. <a href={join}>Join the lecture on Zoom →</a></p></div>}

      <ol className="ltp-steps">
        <li><span>01</span><p><b>Your receipt is in your inbox now</b>From Stripe, for {paid ? `$${paid.session.amount_total / 100}` : 'your ticket'}.</p></li>
        <li><span>02</span><p><b>Your Zoom link comes an hour before</b>By email, to the address you paid with. Check Promotions or Spam if it isn’t there.</p></li>
        <li><span>03</span><p><b>The recording follows for {CONFIG.replay_days} days</b>Can’t make it live, or want to hear it again? We’ll email a private replay page once it’s ready.</p></li>
        {added.length > 0 && <li><span>04</span><p><b>Your add-{added.length === 1 ? 'on opens' : 'ons open'} in Circle</b>{added.join(', ')}: your invitation to Circle comes by email in a few minutes.</p></li>}
      </ol>
      <div className="ltp-row">
        {Number.isFinite(start) && <a className="ltp-b ghost" href={gcal(`${title} · Wisdom School`, start, end)} target="_blank" rel="noopener noreferrer">Add to Google Calendar</a>}
      </div>

      <YearCard heading={<>One evening, or <em>the whole year</em>.</>}
        body="This lecture opens The Attention Project: twelve months on how attention is lost, trained and given. Members come to every lecture, meditate with us each Monday, and keep every recording."
        items={['A live lecture every month, recorded', 'Every Meditation Monday', 'Quarterly weekend seminars', 'The year’s recordings, with no time limit']}
        joinUrl={site.links?.wisdomJoin || '/wisdom-school#join'} price={site.prices?.wisdomMonthly} />
      <p className="ltp-fine">Questions? Write to hello@embodiedphilosophy.com.</p>
    </LecturePage>
  );
}
