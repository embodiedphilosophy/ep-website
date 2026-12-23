import '@/components/opensessions/os.css';
import '@/app/library/library.css';
import './series.css';
import { withStatus, longDate, href, nyToday, shown, isHeldSession, teacherPhoto, TEACHER_BIOS, YP_CERT_URL } from '@/components/opensessions/data';
import { getSite } from '@/lib/content';
import { REPLAY_DAYS } from '@/lib/opensessions/library';
import { sessionsFromOps } from '@/lib/opensessions/fromops';
import { Fonts, Strip, Leaf, BreathLine } from '@/components/opensessions/parts';
import Buy from '@/app/library/Buy';
import { FreeInline, FreeSlideIn, FreeLink } from '@/components/opensessions/FreeTeaching';
import { OPEN_SESSIONS, OPEN_SESSIONS_ALL, usesStripeCheckout, seriesAddOn } from '@/lib/purchases/stripecourse';

// The whole series: all eight Open Sessions of 2026–27 for $497 on our own Stripe checkout (the same item as the library's upgrade, so a
// single ticket already bought counts toward the price), with the Yoga Philosophy Certificate as an add-on in the popup.
export const revalidate = 300;
export const metadata = {
  title: 'Subtle Liberation-Based Teaching (SLBT) Workshops 2026–27: All Eight Saturdays — Embodied Philosophy',
  description: 'Eight Saturday workshops in Subtle Liberation-Based Teaching (SLBT), the pedagogy of Sādhana School’s teacher formation. Live on Zoom and in your library for good: $497 for all eight.',
  openGraph: { images: ['/yogi-padmasana.webp'] },
};

const JACOB = 'https://nustrh8agxtgmkrb.public.blob.vercel-storage.com/teachers/jacob-kyle.jpg';
const MARY = 'https://nustrh8agxtgmkrb.public.blob.vercel-storage.com/teachers/mary-reilly-nichols.jpg';
const NATARAJ = 'https://nustrh8agxtgmkrb.public.blob.vercel-storage.com/teachers/nataraj-chaitanya.jpg';
// Photos: the Teachers tab's photo_url when it has one, else the file in public/img/teachers/ (Tias Little, Nikki Vilella), else initials.
// Nataraj Chaitanya and Mary Reilly Nichols keep the pictures this page already used. Bios: components/opensessions/data.js (TEACHER_BIOS).
const MENTORS = [
  { name: 'Jacob Kyle', img: JACOB, role: 'Workshops I, II, VII and VIII', bio: 'Founding director of Embodied Philosophy and Sādhana School, and a doctoral candidate at Oxford researching Utpaladeva and Abhinavagupta. He teaches recognition philosophy, rasa and Tantric meditation, in the lineage of Paul Muller-Ortega, and is lead mentor in Sahṛdaya Upāya.' },
  { name: 'Mary Reilly Nichols', img: MARY, role: 'Workshop III · Two Tongues', bio: TEACHER_BIOS['Mary Reilly Nichols'] },
  { name: 'Nikki Vilella', img: null, role: 'Workshop IV · Shadow Speech', bio: TEACHER_BIOS['Nikki Vilella'] },
  { name: 'Tias Little', img: null, role: 'Workshop V · Dying Before Death', bio: TEACHER_BIOS['Tias Little'] },
  { name: 'Nataraj Chaitanya', img: NATARAJ, role: 'Workshop VI · Grace & Initiation: Śaktipāta, Dīkṣā and the Timing of Transmission', bio: TEACHER_BIOS['Nataraj Chaitanya'] },
];
// The arc, in Jacob's words (docs/slbt-landing-copy-23dec.md). The titles are written out here; Ops is where they live (a hand-made copy to move into Ops).
const ARC = [
  ['November–December', 'The ground', 'Beneath the Pose and Tasting the Real.'],
  ['February', 'The voice', 'Two Tongues: Teaching the Subtle in Secular Rooms, and Shadow Speech: Ferocity, Discomfort and Discernment.'],
  ['March–April', 'The threshold', 'Dying Before Death: Embracing Dissolution on the Path of Sādhana, and Grace & Initiation: Śaktipāta, Dīkṣā and the Timing of Transmission.'],
  ['May', 'The community', 'Cult or Community?: Authority, Consent and Dependency in Spiritual Groups, and The Practice (& Spectre) of Authenticity: Tradition, Imagination and Your Own Teaching Voice.'],
];
const YP_TOPICS = ['Yoga’s history, from ancient to modern', 'The Upaniṣads, the Bhagavad Gītā and the Yoga Sūtras', 'Vedānta, Sāṃkhya, Haṭha, Tantra and the Goddess traditions', 'Meditation, prāṇāyāma, chanting and contemplative inquiry', 'Ethics, Sanskrit basics and contemplative science'];
const YP_FACULTY = 'Vineet Chander · Ramesh Bjonnes · Neil Delal · Mary Reilly Nichols · Marcy Goldstein · Jacob Kyle · Stephanie Corigliano · Isa Gucciardi · Andrea Jain · Jeffrey S. Lidke · Edwin Bryant';

export default async function OpenSessionsSeries() {
  // Titles, subtitles, dates and teachers as Ops names them, once the program is switched over (lib/opensessions/fromops.js)
  const site = await getSite();   // the Teachers tab's photos
  const all = withStatus(nyToday(), await sessionsFromOps());
  const done = all.filter(s => s.status === 'demand').length, left = all.length - done;
  const next = all.find(s => s.status === 'next');
  const O = OPEN_SESSIONS, full = O.seat * all.length, save = full - O.all;
  const on = usesStripeCheckout(OPEN_SESSIONS_ALL);
  const yp = seriesAddOn();
  const nums = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  const status = `${done ? `${nums[done][0].toUpperCase()}${nums[done].slice(1)} ${done === 1 ? 'is' : 'are'} in the library now` : 'The first is still to come'}${left ? `; ${nums[left]} ${left === 1 ? 'is' : 'are'} still to come, live` : ''}.`;
  const Get = ({ className = 'btn btn-primary', children = `Get all eight — $${O.all}` }) => on
    ? <Buy course={OPEN_SESSIONS_ALL} amount={O.all} className={className} title="All eight SLBT Workshops" price={`$${O.all}`} addOn={yp} landing="/lp/slbt-workshops" eyebrow="SLBT Workshops 2026–27"
        line={`Every Saturday of 2026–27: the sessions still to come live on Zoom, and every recording in your library, for good. Already bought a single ticket? It counts toward the price at checkout.`}>{children}</Buy>
    : <a className={className} href={next && href(next) ? href(next) : '/sadhana-school'}>{next ? `Save your seat for ${shown(next)}` : 'Explore Sādhana School'}</a>;

  return (
    <div className="os" style={{ '--g': 'var(--pine)' }}>
      <Fonts />
      <Strip label="SLBT Workshops" />

      <section className="os-hero sr-hero"><div className="wrap">
        <span className="os-eyebrow">Subtle Liberation-Based Teaching (SLBT) Workshops · November 2026 to May 2027</span>
        <div className="os-hero-top">
          <div><h1>Eight Saturdays focused on methods and techniques for teachers passionate about <em>developing subtler skills and deeper knowledge</em> in yoga teaching.</h1>
            <p className="os-lede">Subtle Liberation-Based Teaching treats a class as a form of transmission, not just the transplanting of information: eight deep dives into methods and techniques inspired by ancient teachings for the future of modern teachers. {status}</p>
            <FreeLink source="slbt-workshops" /></div>
          <div className="sr-price">
            <span className="os-eyebrow">All eight workshops</span>
            <div className="amt">${O.all}<s>${full}</s></div>
            <p>Save ${save} on eight single tickets. Every recording so far opens in your library today.</p>
            <Get className="btn btn-light" />
            <a className="more" href="#sessions">See the eight workshops →</a>
          </div>
        </div>
        <Leaf numeral="I–VIII" label="SLBT Workshops" deva="सूत्र" term="sūtra · the thread"
          pics={all.slice(0, 5).map(s => ({ img: s.img, alt: s.alt }))} />
        <div className="os-facts sr-facts">
          <div><div className="v sr-n">8</div><div className="s">Saturday SLBT Workshops</div></div>
          <div><div className="v sr-n">20</div><div className="s">hours of live teaching</div></div>
          <div><div className="v sr-n">{done}</div><div className="s">recorded, in your library today</div></div>
          <div><div className="v sr-n">{left}</div><div className="s">still to come, live on Zoom</div></div>
        </div>
      </div></section>

      <section className="os-sec" id="sessions"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">The eight workshops</span><h2>Eight colours, <em>one thread</em></h2></div>
          <p>Eight different approaches to Subtle Liberation-Based Teaching, with master teachers specializing in diverse areas from philosophy to alignment. Each Saturday is 2.5 hours of teaching, guided practice and conversation, 10:00am–12:30pm ET (3:00–5:30pm UK). Miss one live and its recording is waiting in your library.</p></div>
        <div className="os-else">{all.map(x => {
          const held = isHeldSession(x);   // its page is on hold (data/page-holds.json): a card with no link
          const link = held ? null : href(x);
          const k = x.status === 'demand' ? 'In the library' : x.status === 'next' ? 'Next live' : 'Live';
          const inner = <>
            <div className="top"><span className="rn">{x.rn}</span><img src={`/kalighat/${x.img}.webp`} alt="" /></div>
            <div className="b"><span className="k">{k} · {longDate(x.sat)} · {x.teacher}</span>
              <h3>{shown(x)}</h3><div className="sub">{x.sub}</div><span className="go">{link ? 'About this session →' : held ? 'Details coming soon' : ''}</span></div>
          </>;
          return link ? <a key={x.n} href={link} style={{ '--g': x.ground }}>{inner}</a> : <div key={x.n} style={{ '--g': x.ground }}>{inner}</div>;
        })}</div>
      </div></section>

      <FreeInline source="slbt-workshops" ink />

      <section className="os-sec os-dark"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">Why the whole series</span><h2>One Saturday answers a question. <em>Eight make a teacher’s year.</em></h2></div>
          <p>Each Saturday explores a different set of considerations for the future of subtle yoga teaching. All eight becomes a training in new and innovative teachings and techniques, always anchored to the traditions themselves. Each workshop trains one of the competencies of SLBT. It is subtle because transmission happens beneath the surface of mere anatomical instruction, and liberation-based because the practice still foregrounds yoga’s ancient attention to the cultivation of freedom in this lifetime. Our aim is to give you resources to build on for the rest of your teaching career, as well as for your personal practice.</p></div>
        <div className="sr-arc">{ARC.map(([a, b, c]) => <div key={a}><span>{a}</span><h3>{b}</h3><p>{c}</p></div>)}</div>
        <div style={{ maxWidth: 720, marginTop: 32 }}><BreathLine color="var(--gold)" /></div>
      </div></section>

      <section className="os-sec os-sand" id="enrol"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">Choose your way in</span><h2>One Saturday, <em>all eight,</em> or the whole school</h2></div></div>
        <div className="sr-tiers">
          <article className="os-ticket"><span className="os-eyebrow" style={{ color: 'var(--ink-soft)' }}>A single workshop</span>
            <div className="amt">${O.seat}</div>
            <ul><li>One Saturday, live on Zoom</li><li>Its recording on a replay page for you for {REPLAY_DAYS} days</li><li>Counts toward all eight if you loved one Saturday and decide to upgrade</li></ul>
            {next && href(next) ? <a className="more" href={isHeldSession(next) ? '#sessions' : href(next)}>Next up: {shown(next)}, {longDate(next.sat)} →</a> : null}</article>
          <article className="os-ticket dark sr-best"><div className="sr-row"><span className="os-eyebrow">The whole series</span><span className="sr-badge">Save ${save}</span></div>
            <div className="amt">${O.all}<s>${full}</s></div>
            <ul><li>All eight SLBT Workshops, live and recorded</li><li>{done ? `The ${nums[done]} recorded so far, today` : 'Every recording as it’s made'}</li><li>Every recording in your library, for good</li><li>Add the Yoga Philosophy Certificate Program for ${yp.price}</li><li>Full refund within 30 days</li></ul>
            <Get className="btn btn-light" /></article>
          <article className="os-ticket"><span className="os-eyebrow" style={{ color: 'var(--ink-soft)' }}>Sādhana School · the year</span>
            <div className="amt">{site.prices?.sadhanaYear || '$1,497'}</div>
            <ul><li>All eight workshops</li><li>Three live seasons</li><li>The online summer retreat</li></ul>
            <a className="more" href="/sadhana-school">Explore Sādhana School →</a></article>
          <article className="os-interest sr-su"><span className="os-eyebrow">Next year · Sahṛdaya Upāya 2027–28</span>
            <h3>Teach from the ground of <em>your own practice.</em></h3>
            <p>Each Saturday workshop is the public half of a weekend. On Sunday, the teachers in formation of Sahṛdaya Upāya rehearse what Saturday taught, in front of a mentor and the cohort.</p>
            <p>A 100-hour apprenticeship in Sahṛdaya Meditation and SLBT, held alongside the Sādhana School year. Applications for 2027–28 are open and are read during the enrollment period during the Spring and Summer; nothing is paid unless you’re accepted.</p>
            <a className="btn btn-light" href="/sahrdaya-upaya/apply">Start your application</a>
            <a className="more" href="/sahrdaya-upaya">About Sahṛdaya Upāya →</a></article>
        </div>
      </div></section>

      <section className="os-sec"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">Add the foundations</span><h2>The series teaches you to carry the texts. <em>The certificate teaches you the texts.</em></h2></div>
        </div>
        <div className="sr-found">
          <p>The series teaches you techniques you likely were never privy to in your first yoga teacher training. The certificate teaches you about texts you’ve never heard of, and trains you in practices grounded in what we learn from them. Over 250 students have taken the Yoga Philosophy Certificate Program. It is a helpful ground to begin with, if you are new to yoga philosophy and the Sanskrit textual tradition undergirding it. Start the Yoga Philosophy Certificate Program now as a prerequisite that will support your application, and prepare yourself for next year’s mentorship.</p>
          <a className="btn btn-primary" href={YP_CERT_URL}>See the Yoga Philosophy Certificate Program</a>
        </div>
        <div className="sr-yp">
          <div className="l"><span className="os-eyebrow" style={{ color: 'var(--ink-soft)' }}>Certificate program · on demand</span>
            <h3>Yoga Philosophy: <em>Texts, Traditions &amp; Practices</em></h3>
            <ol>{YP_TOPICS.map((t, i) => <li key={t}><span>{String(i + 1).padStart(2, '0')}</span>{t}</li>)}</ol>
            <p className="fac"><b>Faculty</b> {YP_FACULTY}</p></div>
          <div className="r"><span className="os-eyebrow">Add it to your series</span>
            <div className="amt">${yp.price}<s>${yp.usual}</s></div>
            <ul><li>34 hours of video training, lifetime access</li><li>Bonus: Vedic Philosophy with Edwin Bryant, 16 hours</li><li>PDF guides, syllabi and reading lists</li><li>Eligible for Yoga Alliance non-contact CE hours</li></ul>
            <p className="tot">Series and certificate together: <b>${O.all + yp.price}</b>. Tick it in the checkout.</p>
            <Get className="btn btn-light">Get all eight, add the certificate</Get></div>
        </div>
      </div></section>

      <section className="os-sec os-cream"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">Your mentors</span><h2>Masters of their craft, <em>from philosophy to alignment</em></h2></div></div>
        <div className="sr-teachers">{MENTORS.map(m => (
          <div key={m.name}>{(m.img || teacherPhoto(m.name, site.photos)) ? <img src={m.img || teacherPhoto(m.name, site.photos)} alt={m.name} /> : <span className="sr-ini" aria-hidden="true">{m.name.split(' ').map(w => w[0]).join('')}</span>}
            <div><span className="os-eyebrow">{m.role}</span><h3>{m.name}</h3><p>{m.bio}</p></div></div>
        ))}</div>
      </div></section>

      <section className="os-sec"><div className="wrap">
        <h2 style={{ marginBottom: 28 }}>Questions</h2>
        <div className="os-faq">{[
          ['Do I have to attend live?', `No. Every session is recorded and goes into your library, where it stays. ${done ? `The ${nums[done]} recorded so far are there the moment you buy.` : ''}`],
          ['I’ve already bought a single session.', `It counts. Use the same email at checkout and the $${O.seat} you paid comes off the price of all eight automatically.`],
          ['Where do I watch?', 'In your library at embodiedphilosophy.com/library. The link in any email from us about the workshops signs you in on any device.'],
          ['I’m already in Sādhana School. Do I need this?', 'No. The SLBT Workshops are included in the Sādhana School year: join them from your Today page in Circle.'],
          ['Is the Sunday practicum included?', 'No. Each Sunday the teachers in formation of Sahṛdaya Upāya rehearse what Saturday taught, in front of a mentor. It is for this year’s cohort only; applications for 2027–28 are open at embodiedphilosophy.com/sahrdaya-upaya/apply.'],
          ['What if it isn’t for me?', 'Write to hello@embodiedphilosophy.com within 30 days and we’ll refund you in full.'],
        ].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div></section>

      <section className="os-sec os-close" style={{ '--g': 'var(--terra)' }}><div className="wrap">
        <p className="skt-d" lang="sa">सूत्र</p>
        <h2>Eight Saturdays, strung on one breath.</h2>
        <p>Sūtra: a thread.</p>
        <BreathLine color="var(--gold)" />
        <Get className="btn btn-light" />
      </div></section>
      <FreeSlideIn source="slbt-workshops" />
    </div>
  );
}
