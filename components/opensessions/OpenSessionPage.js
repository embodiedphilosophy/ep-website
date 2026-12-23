import './os.css';
import { getSite } from '@/lib/content';
import { SESSIONS, withStatus, longDate, shortDate, href, isHeldSession, teacherPhoto } from './data';
import { Fonts, Strip, Leaf, Thread, Chip, BreathLine, Padlock } from './parts';
import InterestForm from './InterestForm';
import { SeatButton, SeatDialog } from './OpenSessionPay';
import { FreeInline, FreeSlideIn, FreeLink } from './FreeTeaching';
import { REPLAY_DAYS } from '@/lib/opensessions/library';
import { openSessionOffer, OPEN_SESSIONS, OPEN_SESSIONS_ALL, usesStripeCheckout } from '@/lib/purchases/stripecourse';
import Buy from '@/app/library/Buy';
import '@/app/library/library.css';

// One SLBT Workshop landing page in "The Leaf & the Room" design. Each /lp/<slug>/page.js passes its own words (`c`)
// and its lp.js (checkout key and fallback, price). The session's date, teacher, colour and status come from data.js.
const JACOB = 'https://nustrh8agxtgmkrb.public.blob.vercel-storage.com/teachers/jacob-kyle.jpg';
const MARY = 'https://nustrh8agxtgmkrb.public.blob.vercel-storage.com/teachers/mary-reilly-nichols.jpg';
const NATARAJ = 'https://nustrh8agxtgmkrb.public.blob.vercel-storage.com/teachers/nataraj-chaitanya.jpg';
const PHOTOS = { 'Jacob Kyle': JACOB, 'Mary Reilly Nichols': MARY, 'Nataraj Chaitanya': NATARAJ };

export default async function OpenSessionPage({ n, lp, c }) {
  const site = await getSite();
  const all = withStatus();
  const s = all.find(x => x.n === n);
  const past = s.status === 'demand';
  const checkout = site.links?.[lp.checkoutKey] || lp.checkout;
  const price = site.prices?.[lp.priceKey] || lp.price;
  const subject = encodeURIComponent(s.title);
  // Sold through our own Stripe checkout (a popup with add-ons) when STRIPE_COURSE_CHECKOUT names this session; otherwise the Circle paywall
  const offer = !past && s.course ? openSessionOffer(s.course) : null;
  // A session already given, once the SLBT Workshops are on our Stripe checkout: its recording comes with all eight (Dec 20 2026: single
  // recordings are no longer sold; a single ticket's recording is in the buyer's library for REPLAY_DAYS days)
  const pastAll = past && usesStripeCheckout(OPEN_SESSIONS_ALL);
  const Cta = ({ children, className = 'btn btn-primary' }) => pastAll
    ? <Buy course={OPEN_SESSIONS_ALL} amount={OPEN_SESSIONS.all} className={className} title="All eight SLBT Workshops" price={`$${OPEN_SESSIONS.all}`}
        line={`${s.title} and every other Saturday of 2026–27: the recordings in your library for good, and the sessions still to come live on Zoom. Already bought a single ticket? It counts toward the price at checkout.`}>{children}</Buy>
    : offer ? <SeatButton className={className}>{children}</SeatButton> : checkout
    ? <a className={className} href={checkout}>{children}</a>
    : <a className={className} href={`mailto:hello@embodiedphilosophy.com?subject=${subject}`}>Registration opening soon: email us</a>;
  const buy = pastAll ? `Get all eight — $${OPEN_SESSIONS.all}` : past ? `Watch on demand — ${price}` : `Save your seat — ${price}`;
  // On our Stripe checkout a single ticket's recording is in the buyer's library for REPLAY_DAYS days, and past recordings come with all eight:
  // the shared lines that still speak of Circle say so instead
  const stripe = !!(offer || pastAll);
  const SWAP = { 'The full recording, posted on the session page in Circle': `The recording in your library for ${REPLAY_DAYS} days afterwards`,
    'The full 2.5-hour recording in Circle': 'The recording in your library for good, with all eight SLBT Workshops' };
  const includes = stripe ? c.includes.map(x => SWAP[x] || x) : c.includes;
  const FAQ = {
    'What if I can’t make it live?': `Book anyway. After the session its recording opens in your library for ${REPLAY_DAYS} days. Upgrade to all eight and it stays for good.`,
    'Can I still join?': `Yes. It was recorded on ${longDate(s.sat)}, and its recording now comes with all eight SLBT Workshops: get all eight and it’s in your library at once, with every session still to come.`,
  };
  const faq = stripe ? c.faq.map(([q, a]) => [q, FAQ[q] || a]) : c.faq;
  const photo = PHOTOS[s.teacher] || teacherPhoto(s.teacher, site.photos);   // Teachers tab photo first, then public/img/teachers/
  const when = past ? `${longDate(s.sat)} (recorded)` : longDate(s.sat);

  return (
    <div className="os" style={{ '--g': s.ground }}>
      <Fonts />
      <Strip />

      <section className="os-hero"><div className="wrap">
        <span className="os-eyebrow">SLBT Workshop {s.rn} of VIII · {past ? `Recorded ${longDate(s.sat)} · On demand` : `${longDate(s.sat)} · Live on Zoom`}</span>
        <div className="os-hero-top">
          <div><h1>{s.title}</h1><p className="os-subt">{c.subtitle || s.sub}</p></div>
          <div>
            <p className="os-lede">{c.lede}</p>
            <div className="os-btns"><Cta className="btn btn-light">{buy}</Cta><a className="btn btn-ghost" href="#explore">What we’ll explore</a></div>
            <FreeLink source={lp.slug || s.page} />
          </div>
        </div>
        <Leaf numeral={s.rn} label="SLBT Workshop" deva={s.deva} term={s.term} pics={[{ img: s.img, alt: s.alt }]} />
        <div className="os-facts">
          <div><div className="k">When</div><div className="v">{when}</div><div className="s">10:00am–12:30pm ET · 3:00–5:30pm UK</div></div>
          <div><div className="k">Where</div><div className="v">{pastAll ? 'In your library' : past ? 'On demand in Circle' : 'Live on Zoom'}</div><div className="s">{pastAll ? 'With all eight SLBT Workshops, for good' : past ? 'The full recording, for everyone who registers' : offer ? `Then the recording in your library for ${REPLAY_DAYS} days` : 'Recording for everyone who registers'}</div></div>
          <div><div className="k">Teacher</div><div className="v">{s.teacher}</div><div className="s">With guided practice and Q&amp;A</div></div>
          <div><div className="k">SLBT Workshop</div><div className="v">{s.rn} of VIII</div><div className="s">Practicum for apprentices {shortDate(s.sun)}</div></div>
        </div>
      </div></section>

      <section className="os-sec"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">The haṃsa thread · 2026–27</span><h2>One breath, eight questions <em>a teacher has to answer</em></h2></div>
          <p>Each SLBT Workshop takes one question every teacher meets, and answers it twice: once from the texts, once from the room. Past sessions stay on demand.</p></div>
        <Thread current={n} />
      </div></section>

      {/* The Subtle Alignment free teaching: between the haṃsa thread and the page's own teaching */}
      <FreeInline source={lp.slug || s.page} />

      <section className="os-sec os-cream"><div className="wrap os-intro">
        <div><div className="stat">{c.stat[0]}</div><div className="stat-l">{c.stat[1]}</div></div>
        <div className="prose">{c.intro.map((p, i) => <p key={i} className={i === c.intro.length - 1 ? 'ask' : undefined}>{p}</p>)}</div>
      </div></section>

      <section className="os-sec"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">Two registers</span><h2>The same teaching, <em>heard in the text and in the room</em></h2></div></div>
        <div className="os-reg">
          <div className="text"><div className="k">The text · ancient</div>
            <p className="v-d skt-d" lang="sa">{c.verse.deva}</p><p className="v-i">{c.verse.iast}</p><p className="v-e">“{c.verse.en}”</p><cite>— {c.verse.cite}</cite></div>
          <div className="room"><div className="k">The room · modern</div><p className="big">{c.room}</p><p>This session holds both. The texts give the teaching its depth; the room is where it has to land.</p></div>
        </div>
      </div></section>

      {c.extra}

      <section className="os-sec os-sand" id="explore"><div className="wrap">
        <div className="os-two">
          <div><span className="os-eyebrow">What we’ll explore</span><h2>{c.exploreTitle}</h2><p className="lede">{c.exploreLede}</p><BreathLine color="var(--terra)" /></div>
          <ol className="os-explore">{c.explore.map(([h, p, src], i) => <li key={h}><span className="n">{String(i + 1).padStart(2, '0')}</span><div><h3>{h}</h3><p>{p}</p>{src && <span className="src">{src}</span>}</div></li>)}</ol>
        </div>
        <div style={{ marginTop: 56 }}><span className="os-eyebrow">Who it’s for</span>
          <div className="os-cards">{c.who.map(([h, p]) => <div key={h} className="os-card"><h3>{h}</h3><p>{p}</p></div>)}</div></div>
      </div></section>

      <section className="os-sec"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">What we’re building</span><h2>Saturday is open. <em>Sunday is the practicum.</em></h2></div>
          <p>Every SLBT Workshop is half of a weekend in Sahṛdaya Upāya, our 100-hour teacher formation. Saturday is for everyone. Sunday belongs to this year’s apprentices, and next year’s cohort is forming now.</p></div>
        <div className="os-week">
          <div className="os-sat"><span className="os-eyebrow">Saturday · SLBT Workshop · this page</span><h3>{s.title}</h3>
            <p>{longDate(s.sat)} · 2.5 hours · open to everyone, {price} or included in the Sādhana School year.</p></div>
          <div className="os-sun"><div className="top"><span className="os-eyebrow">Sunday · Practicum · apprentices only</span><span className="os-lock"><Padlock /> Locked</span></div>
            <h3>The teachers in formation teach it back</h3>
            <p>{longDate(s.sun).replace(/ \d{4}$/, '')} · 2.5 hours · rehearsal in front of a mentor, with affirming and critical feedback. Open only to the 2026–27 cohort.</p>
            <p className="thr"><b>Haṃsa thread</b>{s.thread}</p></div>
          <div className="os-interest"><span className="os-eyebrow">Sahṛdaya Upāya · 2027–28</span>
            <h3>Teach it back next year. <em>Applications are open.</em></h3>
            <p>Join the 2027–28 cohort and take the Sunday Practicum yourself. Applications are read as they arrive; nothing is paid unless you’re accepted.</p>
            <a className="btn btn-primary" href="/sahrdaya-upaya/apply">Apply for 2027–28</a>
            <p style={{ marginTop: 14, fontSize: 14 }}>Not ready to apply? Leave your email for updates.</p>
            <InterestForm source={lp.slug || s.page} cta="Keep me posted" />
            <a className="more" href="/sahrdaya-upaya">About the formation →</a></div>
        </div>
      </div></section>

      <section className="os-sec os-cream"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">The thread · all eight SLBT Workshops</span><h2>Every session of the year, <em>live or on demand</em></h2></div>
          <p>Past sessions are on demand now, and every upcoming one is open for registration.</p></div>
        <div className="os-else">{all.map(x => {
          const here = x.n === n;
          const held = isHeldSession(x);   // on hold (data/page-holds.json): no link, no selling
          const link = !here && !held && href(x);
          const k = here ? 'You’re here' : x.status === 'demand' ? 'On demand now' : x.status === 'next' ? 'Next live' : 'Coming';
          const go = here ? 'This session' : held ? 'Details coming soon' : !link ? 'Registration opens soon' : x.status === 'demand' ? 'Watch the recording →' : 'Save your seat →';
          const inner = <>
            <div className="top"><span className="rn">{x.rn}</span><img src={`/kalighat/${x.img}.webp`} alt="" /></div>
            <div className="b"><span className="k">{k} · {longDate(x.sat)}</span>
              <h3>{x.title}</h3><div className="sub">{x.sub}</div><span className="go">{go}</span></div>
          </>;
          return link
            ? <a key={x.n} href={link} style={{ '--g': x.ground }}>{inner}</a>
            : <div key={x.n} className={here ? 'here' : 'soon'} style={{ '--g': x.ground }}>{inner}</div>;
        })}</div>
        {offer && <div className="os-allbar"><p><b>All {all.length} SLBT Workshops for {`$${OPEN_SESSIONS.all}`}</b> instead of {`$${OPEN_SESSIONS.seat}`} each: this one, every recording so far and every session still to come.</p>
          <div className="os-btns"><SeatButton className="btn btn-primary" all>Get all {all.length}</SeatButton><a className="btn btn-ghost" href="/lp/slbt-workshops">About the series</a></div></div>}
      </div></section>

      <section className="os-sec"><div className="wrap os-teacher">
        {photo ? <img src={photo} alt={s.teacher} /> : <div className="ph" aria-hidden="true" />}
        <div><span className="os-eyebrow">Your teacher</span><h3>{s.teacher}</h3>{c.bio.map((p, i) => <p key={i}>{p}</p>)}</div>
      </div></section>

      <section className="os-sec os-sand" id="join"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">Join</span><h2>One Saturday, <em>or the whole year</em></h2></div></div>
        <div className="os-tickets">
          <article className="os-ticket"><span className="os-eyebrow" style={{ color: 'var(--ink-soft)' }}>{pastAll ? 'All eight, with this recording' : past ? 'This recording' : 'This Saturday'}</span>
            <div className="amt">{pastAll ? `$${OPEN_SESSIONS.all}` : price}</div>
            <ul>{includes.map(x => <li key={x}>{x}</li>)}<li>Full refund within 30 days</li></ul>
            <Cta className="btn btn-ghost" >{buy}</Cta></article>
          <article className="os-ticket dark"><span className="os-eyebrow">Sādhana School · the year</span>
            <div className="amt">$1,797</div>
            <ul><li>All eight SLBT Workshops, live and on demand</li><li>Three live seasons of study and practice</li><li>The online summer retreat</li><li>Teachers may add <a href="/sahrdaya-upaya">Sahṛdaya Upāya</a> (+$1,300)</li></ul>
            <a className="btn btn-primary" href="/sadhana-school">Explore Sādhana School</a>
            <p className="note">Already a year-long student? SLBT Workshops are included: join from your Today page in Circle.</p></article>
        </div>
      </div></section>

      <section className="os-sec"><div className="wrap">
        <h2 style={{ marginBottom: 28 }}>Questions</h2>
        <div className="os-faq">{faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div></section>

      <section className="os-sec os-close"><div className="wrap">
        <p className="skt-d" lang="sa">{s.deva}</p>
        <h2>{c.closeTitle || s.title}</h2>
        <p>{c.closeLine}</p>
        <BreathLine color="var(--gold)" />
        <Cta className="btn btn-light">{buy}</Cta>
      </div></section>
      {offer && <SeatDialog offer={offer} />}
      <FreeSlideIn source={lp.slug || s.page} />
    </div>
  );
}

export { SESSIONS };
