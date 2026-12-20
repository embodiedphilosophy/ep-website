import '@/components/opensessions/os.css';
import '@/app/library/library.css';
import './watch.css';
import { withStatus, longDate, href } from '@/components/opensessions/data';
import { Fonts, Strip, BreathLine } from '@/components/opensessions/parts';
import Buy from '@/app/library/Buy';
import { OPEN_SESSIONS, OPEN_SESSIONS_ALL, usesStripeCheckout, seriesAddOn } from '@/lib/purchases/stripecourse';

// The Subtle Alignment free teaching (the canvas's "Funnel · access page"): unlisted, reached from the confirmation of the form
// on the SLBT Workshop pages (components/opensessions/FreeTeaching.js) and, once they are in Kit, from the follow-up letters.
// The video and the practice sheet are set in Vercel: SA_FREE_VIMEO (the Vimeo id, or id/hash for an unlisted video),
// SA_FREE_MINUTES (its length) and SA_FREE_SHEET (the practice sheet's address). Until the video is set the page says it is coming.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Subtle Alignment · your free teaching — Embodied Philosophy', robots: { index: false, follow: false } };

export default function SubtleAlignmentWatch() {
  const [id, h] = String(process.env.SA_FREE_VIMEO || '').trim().split('/');
  const vimeo = /^\d+$/.test(id || '') ? `https://player.vimeo.com/video/${id}?${h ? `h=${h}&` : ''}title=0&byline=0&portrait=0&dnt=1` : null;
  const minutes = Number(process.env.SA_FREE_MINUTES) || 0;
  const sheet = String(process.env.SA_FREE_SHEET || '').trim();
  const all = withStatus(), next = all.find(s => s.status === 'next'), done = all.filter(s => s.status === 'demand').length;
  const O = OPEN_SESSIONS, full = O.seat * all.length;
  const on = usesStripeCheckout(OPEN_SESSIONS_ALL);
  return (
    <div className="os sw">
      <Fonts />
      <Strip label="SLBT Workshops" />
      <section className="sw-top"><div className="wrap">
        <div>
          <span className="os-eyebrow">Your free teaching · from SLBT Workshop I, Beneath the Pose</span>
          <h1>Subtle <em>Alignment</em></h1>
          <div className="sw-frame">
            {vimeo
              ? <div className="sw-video"><iframe src={vimeo} title="Subtle Alignment, a free teaching" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen /></div>
              : <div className="sw-video sw-soon"><img src="/kalighat/yogi-padmasana.webp" alt="" /><p>The teaching is being prepared. Keep this page: it will play here as soon as it’s ready.</p></div>}
            {vimeo && minutes ? <p className="sw-cap">Video · {minutes} minutes</p> : null}
          </div>
        </div>
        <aside className="sw-steps">
          <span className="os-eyebrow" style={{ color: 'var(--ink-soft)' }}>Three steps</span>
          <ol>
            <li><h3>Watch it on the mat</h3><p>Not at a desk. Pause where Jacob pauses and do what he asks.</p></li>
            <li><h3>Then read the verse</h3><p>Sthira-sukham āsanam: steady and at ease. {sheet ? 'It’s on the practice sheet, with the two registers side by side.' : 'Yogasūtra 2.46, the line the whole teaching turns on.'}</p></li>
            <li><h3>Then teach one cue</h3><p>In Thursday’s class, or whenever your next one is. Notice what changes in the room.</p></li>
          </ol>
          {sheet ? <a className="sw-sheet" href={sheet}><span className="pdf">PDF</span><span><b>The practice sheet</b><u>Download →</u></span></a> : null}
        </aside>
      </div></section>

      <section className="os-sec os-sand"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">If it landed</span><h2>That was one corner <em>of a Saturday</em></h2></div>
          <p>Subtle Liberation-Based Teaching (SLBT) is the pedagogy of Sādhana School’s teacher formation. Each Saturday workshop trains one of its competencies.</p></div>
        <div className="sw-offers">
          <article className="os-ticket"><span className="os-eyebrow" style={{ color: 'var(--ink-soft)' }}>The whole teaching</span>
            <h3>Subtle Alignment</h3><p className="sub">The full half-day workshop, on demand</p>
            <p>The method in eight themes: alignment felt from inside, the breath as the measure, and how to cue a room toward the subtle.</p>
            <a className="btn btn-primary" href="/lp/subtle-alignment#join">See the full workshop</a></article>
          <article className="os-ticket dark sw-best"><div className="sr-row"><span className="os-eyebrow">Or all eight Saturdays</span><span className="sr-badge">Save ${full - O.all}</span></div>
            <h3>The SLBT Workshops</h3><p className="sub">Teaching, ancient and modern</p>
            <div className="amt">${O.all}<s>${full}</s></div>
            <p>{done ? `${done === 1 ? 'Beneath the Pose is' : `Beneath the Pose and ${done - 1 === 1 ? 'Tasting the Real are' : `${done - 1} more are`}`} in your library at once` : 'Every workshop, live'}{next ? `; ${next.title} is live on ${longDate(next.sat)}` : ''}, and the rest follow through May.</p>
            {on
              ? <Buy course={OPEN_SESSIONS_ALL} amount={O.all} className="btn btn-light" title="All eight SLBT Workshops" price={`$${O.all}`} addOn={seriesAddOn()} landing="/lp/subtle-alignment/watch" eyebrow="SLBT Workshops 2026–27"
                  line="Every Saturday of 2026–27: the workshops still to come live on Zoom, and every recording in your library, for good.">Get all eight — ${O.all}</Buy>
              : <a className="btn btn-light" href="/lp/slbt-workshops">About the SLBT Workshops</a>}
            <a className="more" href="/lp/slbt-workshops">About the series →</a></article>
        </div>
        <div style={{ maxWidth: 560, marginTop: 40 }}><BreathLine color="var(--terra)" /></div>
      </div></section>
    </div>
  );
}
