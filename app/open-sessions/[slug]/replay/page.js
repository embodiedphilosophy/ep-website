import { notFound } from 'next/navigation';
import { LecturePage } from '@/components/LecturePage';
import { longDate, shown } from '@/components/opensessions/data';
import { sessionsFromOps } from '@/lib/opensessions/fromops';
import { recordingFor } from '@/lib/opensessions/libraryload';
import { CONFIG, SERIES_PAGE, sessionBySlug, keyKind, replayState, closesText, daysLeft } from '@/lib/opensessions/replay';

// The private replay page of an SLBT Workshop (lib/opensessions/replay.js has the rules): /open-sessions/beneath-the-pose/replay?k=… .
// The key comes in the replay email (a single-workshop link, or the series link). Without a good key the page doesn't exist.
// Single ticket: open from the end of the workshop for CONFIG.replay_days days, then it says the recording has closed and how to keep
// watching (the series). Series: never closes. The recording is the Vimeo ID typed on the workshop's event in Ops. Never indexed.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your workshop recording — The SLBT Workshops', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const LABEL = { single: 'The SLBT Workshops · your recording', series: 'The SLBT Workshops · the whole series' };

export default async function WorkshopReplay({ params, searchParams }) {
  const { slug } = await params;
  const k = (await searchParams)?.k;
  const kind = keyKind(String(slug).toLowerCase(), k);
  if (!kind) notFound();
  const s = sessionBySlug(slug, await sessionsFromOps());
  if (!s) notFound();
  const state = replayState(s, kind);
  const video = state === 'open' ? await recordingFor(s).catch(() => '') : '';
  const title = shown(s);
  const days = CONFIG.replay_days;
  const more = ghost => <a className={ghost ? 'ltp-b ghost' : 'ltp-b'} href={SERIES_PAGE}>Learn more about the series</a>;
  return (
    <LecturePage>
      <header className="ltp-head">
        <p className="ltp-lbl"><span className="ltp-red">●</span>&nbsp; {LABEL[kind]}</p>
        <h1><em>{title}</em></h1>
        <p className="ltp-when">{longDate(s.sat)}{s.teacher ? ` · with ${s.teacher}` : ''}</p>
      </header>

      {state === 'early' && <div className="ltp-note"><p>This workshop hasn’t happened yet. The recording appears here once it has finished, and we’ll email you when it’s ready.</p></div>}

      {state === 'open' && (video ? <>
        <div className="ltp-player"><iframe src={video} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen /></div>
        <p className="ltp-lbl">{kind === 'series' ? 'Yours to keep, with no time limit' : `Open until ${closesText(s)} · ${daysLeft(s)} ${daysLeft(s) === 1 ? 'day' : 'days'} left`}</p>
      </> : <div className="ltp-note"><p>The recording is being prepared. It usually takes a few hours after the workshop ends. Come back to this page later, and we’ll email you when it’s ready.</p></div>)}

      {state === 'closed' && <div className="ltp-note"><p>This recording was open for {days} days and has now closed. To keep watching, join the whole series: every recording stays for good, and if you join now you get the earlier replays too.</p></div>}

      {kind === 'single' && state !== 'early' && (
        <section className="ltp-year">
          <p className="ltp-lbl ltp-red">The SLBT Workshops · 2026–27</p>
          <h2>{state === 'closed' ? <>Watch it again, <em>and all eight</em>.</> : <>Keep this recording, <em>and all eight</em>.</>}</h2>
          <p>{state === 'closed' ? 'The whole series keeps every recording for good, this one included.' : `This recording is open for ${days} days. With the whole series it stays, along with every other workshop of the year.`} If you join late, you get the earlier replays too.</p>
          {more(false)}
        </section>
      )}
      {kind === 'series' && <><p className="ltp-fine">All eight recordings stay for you with no time limit.</p>{more(true)}</>}
    </LecturePage>
  );
}
