import { notFound } from 'next/navigation';
import { LecturePage, YearCard } from '@/components/LecturePage';
import { keyOk, replayState, replayClosesAt, closesText, whenText, CONFIG } from '@/lib/lectures/tickets';
import { lectureRow, findRecording } from '@/lib/lectures/load';
import { getSite } from '@/lib/content';

// The private replay page of a lecture ticket (lib/lectures/tickets.js): /lectures/E053/replay?k=… . The key comes in the replay
// email to the lecture's ticket tag; without it the page doesn't exist. Open from the end of the lecture for replay_days days, then it
// says the recording has closed and how to keep watching (Wisdom School). Never indexed.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your lecture recording — Wisdom School', robots: { index: false, follow: false } };

export default async function LectureReplay({ params, searchParams }) {
  const { id } = await params;
  const k = (await searchParams)?.k;
  if (!keyOk(id, k)) notFound();
  const row = await lectureRow(id).catch(() => null);
  if (!row) notFound();
  const state = replayState(row);
  const [site, rec] = await Promise.all([getSite(), state === 'open' ? findRecording(row) : { video: '' }]);
  const title = String(row.public_title || row.title).trim();
  const left = Math.max(0, Math.ceil((replayClosesAt(row) - Date.now()) / 864e5));
  const join = site.links?.wisdomJoin || '/wisdom-school#join';
  return (
    <LecturePage>
      <header className="ltp-head">
        <p className="ltp-lbl"><span className="ltp-red">●</span>&nbsp; Wisdom School · your recording</p>
        <h1>{title}</h1>
        <p className="ltp-when">{whenText(row)}{row.teachers ? ` · with ${row.teachers}` : ''}</p>
      </header>

      {state === 'early' && <div className="ltp-note"><p>The lecture hasn’t happened yet. Your Zoom link comes by email an hour before it starts, and the recording appears here afterwards.</p></div>}

      {state === 'open' && (rec.video ? <>
        <div className="ltp-player"><iframe src={rec.video} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen /></div>
        <p className="ltp-lbl">Open until {closesText(row)} · {left} {left === 1 ? 'day' : 'days'} left</p>
      </> : <div className="ltp-note"><p>The recording is being prepared. It usually takes a few hours after the lecture ends; come back to this page later, and we’ll email you when it’s ready.</p></div>)}

      {state === 'closed' && <div className="ltp-note"><p>This recording was open for {CONFIG.replay_days} days and has now closed. Wisdom School members keep every recording of the year in Circle, this one included.</p></div>}

      <YearCard heading={state === 'closed' ? <>Watch it again, <em>and the whole year</em>.</> : <>Keep this lecture, <em>and the whole year</em>.</>}
        body={`This recording closes after ${CONFIG.replay_days} days. In Wisdom School it stays, with every lecture of The Attention Project, Meditation Mondays each week, and the quarterly seminars.`}
        items={['This recording, with no time limit', 'A live lecture every month', 'Every Meditation Monday', 'The year’s recordings on demand']}
        joinUrl={join} price={site.prices?.wisdomMonthly} />
    </LecturePage>
  );
}
