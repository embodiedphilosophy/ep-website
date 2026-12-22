import { cookies } from 'next/headers';
import '@/components/opensessions/os.css';
import './library.css';
import { libraryState, libraryEmail, LIBRARY_COOKIE, closesText, left, SEAT, ALL, REPLAY_DAYS } from '@/lib/opensessions/library';
import { tagsOf, recordingFor } from '@/lib/opensessions/libraryload';
import { usesStripeCheckout, OPEN_SESSIONS_ALL } from '@/lib/purchases/stripecourse';
import { longDate } from '@/components/opensessions/data';
import { isHeld } from '@/lib/holds';
import Buy from './Buy';

// "My library" for the SLBT Workshops (lib/opensessions/library.js): what someone has, open; everything else visible, locked, with what it
// would add. Single tickets: the live session, then the recording for seven days. All eight: every recording, for good.
// Reached through /api/library/enter (after paying, or from our emails). Never indexed.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'My library · The SLBT Workshops — Embodied Philosophy', robots: { index: false, follow: false } };

const LockI = () => <svg width="15" height="16" viewBox="0 0 11 12" aria-hidden="true"><rect x="1" y="5" width="9" height="6.5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M3 5V3.5a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>;
const Tick = () => <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" /></svg>;
const Count = ({ ms, dark }) => { const l = left(ms); return (
  <div className={`lib-count${dark ? ' dark' : ''}`} aria-label={`${l.days} days ${l.hrs} hours ${l.min} minutes left`}>
    <div><b>{l.days}</b><span>days</span></div><div><b>{String(l.hrs).padStart(2, '0')}</b><span>hrs</span></div><div><b>{String(l.min).padStart(2, '0')}</b><span>min</span></div>
  </div>); };
const short = iso => longDate(iso).replace(/^\w+ /, '').replace(/ \d{4}$/, '');   // "6 Feb"
const STATE_LINE = { booked: s => `Live ${short(s.sat)}`, live: () => 'Live now', replay: () => 'Replay open', closed: () => 'Replay ended', library: () => 'In your library',
  coming: s => `Live ${short(s.sat)}`, recorded: () => 'Recording ready' };

export default async function Library({ searchParams }) {
  const q = await searchParams;
  const email = libraryEmail((await cookies()).get(LIBRARY_COOKIE)?.value);
  const t = email ? await tagsOf(email).catch(() => null) : null;
  const st = libraryState(t?.names || []);
  const signedIn = !!email;
  const allOn = usesStripeCheckout(OPEN_SESSIONS_ALL);
  const seatOn = s => s.state === 'coming' && !!s.course && !isHeld(s.course) && usesStripeCheckout(s.course);   // a workshop on hold (data/page-holds.json) isn't sold on its own
  const mine = st.sessions.filter(s => s.have);
  // Which session is open in the middle: ?n=, else the one most worth seeing now
  const pick = Number(q?.n) || (mine.find(s => s.state === 'live') || mine.find(s => s.state === 'replay') || mine.find(s => s.state === 'booked')
    || [...mine].reverse().find(s => s.state === 'library') || mine[0] || st.sessions.find(s => s.state === 'coming') || st.sessions[0]).n;
  const cur = st.sessions.find(s => s.n === pick) || st.sessions[0];
  const video = cur.have && ['replay', 'library', 'live'].includes(cur.state) ? await recordingFor(cur).catch(() => '') : '';
  const missing = st.sessions.filter(s => !s.have);
  const next = st.sessions.find(s => s.state === 'coming' || s.state === 'booked');
  const name = t?.first ? t.first : '';
  const upgradeNote = st.credit ? `$${ALL}, less the $${st.credit} you’ve paid` : 'Every Saturday of the year, for good';
  const allBuy = (cls, label) => allOn && !st.series
    ? <Buy course={OPEN_SESSIONS_ALL} amount={st.upgrade} email={email} className={cls} title="All eight SLBT Workshops" price={`$${st.upgrade}`}
        line={`Every Saturday of 2026–27: the ones still to come, live on Zoom, and every recording in your library, for good.${st.credit ? ` Your $${st.credit} counts toward it.` : ''}`}>{label}</Buy>
    : null;

  return (
    <div className="os lib">
      <header className="lib-head"><div className="wrap lib-head-in">
        <div>
          <span className="os-eyebrow">My library · The SLBT Workshops 2026–27</span>
          <h1>{!signedIn ? <>Your <em>library</em></> : q?.welcome ? <>You’re in{name ? <>, <em>{name}.</em></> : <em>.</em>}</> : <>Welcome back{name ? <>, <em>{name}.</em></> : <em>.</em>}</>}</h1>
        </div>
        {signedIn && <div className="lib-pips"><div>{st.sessions.map(s => <span key={s.n} className={s.have ? 'on' : ''} />)}</div><p>{st.series ? 'All eight, for good' : `${mine.length} of 8 open`}</p></div>}
      </div></header>

      {!signedIn ? (
        <section className="wrap lib-out">
          <p className="lib-lede">This is where your SLBT Workshops live: the Saturdays you’ve booked, their recordings, and the rest of the year’s thread.
            {q?.in === 'no' ? ' That link didn’t open your library, so here is how to get in.' : ''}</p>
          <ol className="lib-how"><li><b>Bought a ticket?</b> Open the link in any email from us about your SLBT Workshop. It brings you straight here, on any device.</li>
            <li><b>Just paid?</b> You’ll have been brought here automatically. If not, the email from Stripe and ours both have the way in.</li>
            <li><b>In Sādhana School?</b> Your SLBT Workshops are in Circle. <a href="https://ss.embodiedphilosophy.com">Open Circle →</a></li></ol>
          <div className="lib-grid lib-grid-out">{st.sessions.map(s => <Card key={s.n} s={s} seat={seatOn(s)} email="" />)}</div>
          <div className="lib-row">{allBuy('lib-btn lib-btn-p', `Get all eight — $${ALL}`)}<a className="lib-link" href="/lp/slbt-workshops">About the series →</a></div>
        </section>
      ) : (
        <div className="wrap lib-body">
          <aside className="lib-nav">
            <nav aria-label="The eight Saturdays"><p>The eight Saturdays</p>
              {st.sessions.map(s => (
                <a key={s.n} href={`/library?n=${s.n}`} className={`${s.n === cur.n ? 'on' : ''}${s.have ? ' have' : ''}`} aria-current={s.n === cur.n ? 'page' : undefined}>
                  <span className="rn">{s.rn}</span><span className="t"><b>{s.title}</b><small>{STATE_LINE[s.state](s)}</small></span>{s.have ? <Tick /> : <LockI />}
                </a>))}
            </nav>
            <p className="lib-small">In Sādhana School? Your recordings are in Circle. <a href="https://ss.embodiedphilosophy.com">Open Circle →</a></p>
          </aside>

          <main className="lib-main">
            <span className="os-eyebrow">SLBT Workshop {cur.rn} · {cur.have ? STATE_LINE[cur.state](cur) : 'Not in your library yet'}</span>
            <h2>{cur.title}</h2>
            <p className="lib-sub">{cur.sub} · with {cur.teacher}</p>
            <Stage s={cur} video={video} allBuy={allBuy} seat={seatOn(cur)} email={email} st={st} />

            {missing.length > 0 && <section className="lib-missing">
              <span className="os-eyebrow" style={{ color: 'var(--ink-soft)' }}>Missing from your library</span>
              <h3>{missing.length === 1 ? 'One more Saturday' : `${['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'][missing.length] || missing.length} more Saturdays`}, <em>one thread</em></h3>
              <div className="lib-grid">{missing.map(s => <Card key={s.n} s={s} seat={seatOn(s)} email={email} />)}</div>
            </section>}
            <section className="lib-extras">
              {!st.series && <div className="lib-extra"><LockI /><div><b>Session handouts and reading lists</b><p>The passages and translations from every Saturday, to keep.</p></div><span>In all eight</span></div>}
              <a className="lib-extra" href="/sahrdaya-upaya"><LockI /><div><b>The Sunday practicum</b><p>Teachers in formation teach each Saturday back to a mentor. That’s Sahṛdaya Upāya, and 2027–28 is forming now.</p></div><span>Apply →</span></a>
            </section>
          </main>

          <aside className="lib-side">
            {!st.series ? <div className="lib-up">
              <span className="os-eyebrow">Complete your library</span>
              <h3>All eight Saturdays</h3>
              <p className="amt">${st.upgrade}{st.credit ? <s>${ALL}</s> : null}</p>
              <p className="note">{upgradeNote}.</p>
              <ul><li>All eight recordings, yours to keep</li><li>The Saturdays still to come, live on Zoom</li><li>Every handout and reading list</li>{mine.some(s => s.state === 'replay' || s.state === 'closed') && <li>No more replay deadlines</li>}</ul>
              {allBuy('lib-btn lib-btn-g', `Unlock all eight — $${st.upgrade}`)}
            </div> : <div className="lib-up"><span className="os-eyebrow">The whole series</span><h3>All eight are yours</h3><p className="note">Every recording stays here, for good, and the Saturdays still to come are live on Zoom.</p></div>}
            {next && <div className="lib-next"><span className="os-eyebrow" style={{ color: 'var(--ink-soft)' }}>Next live</span><h4>{next.title}</h4>
              <p>{longDate(next.sat)} · 10am ET · {next.teacher}</p>
              {next.have ? <p className="lib-ok"><Tick /> You’re booked. The Zoom link comes by email.</p> : seatOn(next) && <Buy course={next.course} amount={SEAT} email={email} className="lib-link" title={next.title} price={`$${SEAT}`}
                line={`${longDate(next.sat)}, 10:00am–12:30pm ET, live on Zoom. Then the recording here for ${REPLAY_DAYS} days.`}>Add this Saturday · ${SEAT} →</Buy>}
            </div>}
            <p className="lib-small">Not you? <a href="/api/library/enter">Leave the library on this device</a>.</p>
          </aside>
        </div>
      )}
    </div>
  );
}

function Stage({ s, video, allBuy, seat, email, st }) {
  if (!s.have) return (
    <div className="lib-stage lib-locked" style={{ '--g': s.ground }}>
      <img src={`/kalighat/${s.img}.webp`} alt="" />
      <div className="lib-locked-in"><span className="lib-lockbig"><LockI /></span>
        <b>{s.state === 'coming' ? `Live ${longDate(s.sat)}` : 'The recording is ready'}</b>
        <p>{s.state === 'coming' ? `Join it live on Zoom, then keep the recording here for ${REPLAY_DAYS} days. Or take all eight and keep everything.` : 'This Saturday has been given. Its recording comes with all eight, for good.'}</p>
        <div className="lib-row">{seat && <Buy course={s.course} amount={SEAT} email={email} className="lib-btn lib-btn-light" title={s.title} price={`$${SEAT}`}
          line={`${longDate(s.sat)}, 10:00am–12:30pm ET, live on Zoom. Then the recording here for ${REPLAY_DAYS} days.`}>Add this one · ${SEAT}</Buy>}
          {allBuy('lib-btn lib-btn-g', `All eight · $${st.upgrade}`)}</div>
      </div>
    </div>);
  if (s.state === 'booked') return (<>
    <div className="lib-stage lib-wait" style={{ '--g': s.ground }}><img src={`/kalighat/${s.img}.webp`} alt="" />
      <div className="lib-wait-in"><span>Live {longDate(s.sat)} · 10am ET · in</span><Count ms={s.startsAt} dark /></div></div>
    <p className="lib-under">Your Zoom link comes by email before the session. Can’t make it live? The recording opens here afterwards, for {REPLAY_DAYS} days{st.series ? ' (for good, with all eight)' : ''}.</p>
  </>);
  if (s.state === 'live') return (<div className="lib-stage lib-wait" style={{ '--g': s.ground }}><img src={`/kalighat/${s.img}.webp`} alt="" />
    <div className="lib-wait-in"><span>Happening now</span><p>Your Zoom link is in your email. The recording opens here afterwards.</p></div></div>);
  if (s.state === 'closed') return (
    <div className="lib-stage lib-ended"><LockI /><b>Your replay week has ended</b>
      <p>{s.title} closed on {closesText(s.closesAt)}. It’s in all eight, for good.</p>
      {allBuy('lib-btn lib-btn-g', `Unlock all eight — $${st.upgrade}`)}
      {st.credit ? <p className="lib-small">${ALL}, less the ${st.credit} you paid. This price doesn’t expire.</p> : null}</div>);
  // replay or library
  return (<>
    <div className="lib-stage lib-player" style={{ '--g': s.ground }}>
      {video ? <iframe src={video} title={s.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        : <div className="lib-wait-in"><span>The recording is being prepared</span><p>It usually appears within a day of the session. We’ll email you when it’s ready.</p></div>}
    </div>
    {s.state === 'replay' && <div className="lib-week"><div><span>Your replay week</span><b>Open until {closesText(s.closesAt)}</b></div><Count ms={s.closesAt} /></div>}
    {s.state === 'replay' && <div className="lib-keep"><b>Keep this one, and the other seven.</b> All eight for ${st.upgrade}{st.credit ? ` (your $${st.credit} counts)` : ''}. {allBuy('lib-link', 'Unlock →')}</div>}
  </>);
}

function Card({ s, seat, email }) {
  return (
    <div className="lib-card">
      <div className="top" style={{ background: s.ground }}><span className="rn">{s.rn}</span><img src={`/kalighat/${s.img}.webp`} alt="" />{!s.have && <span className="lk"><LockI /></span>}</div>
      <div className="b"><span className="k">{s.state === 'coming' || s.state === 'booked' ? `Live ${longDate(s.sat)}` : 'Recording ready'} · {s.teacher}</span>
        <h4><a href={`/library?n=${s.n}`}>{s.title}</a></h4><p>{s.sub}</p>
        <div className="f">{seat ? <Buy course={s.course} amount={SEAT} email={email} className="lib-link" title={s.title} price={`$${SEAT}`}
          line={`${longDate(s.sat)}, 10:00am–12:30pm ET, live on Zoom. Then the recording in your library for ${REPLAY_DAYS} days.`}>Add this one · ${SEAT}</Buy> : <span className="m">With all eight</span>}
          {s.page && !isHeld(s.page) && <a href={`/lp/${s.page}`}>About →</a>}</div></div>
    </div>);
}
