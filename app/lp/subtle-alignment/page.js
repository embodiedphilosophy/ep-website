import '@/components/opensessions/os.css';
import './sa.css';
import EmailFirstCheckout from '@/components/EmailFirstCheckout';
import { isKitCheckout } from '@/lib/attribution/kitcheckout';
import { tiersFor, JACOB } from '@/components/CourseLP';
import { getSite } from '@/lib/content';
import { pwycState } from '@/lib/learn/pwycwindows';
import { withStatus, longDate, href } from '@/components/opensessions/data';
import { Fonts, Thread } from '@/components/opensessions/parts';
import { usesStripeCheckout } from '@/lib/purchases/stripecourse';
import { funnel, tiersOf } from '@/lib/learn/funnels';
import PayPopup from './PayPopup';
import lp from './lp';

// Subtle Alignment in the look of its Dec 2026 ads (Degas and Rodin dancers, pine, terra, sand, gold italics).
// The page is the first step of Embodied Philosophy's teacher formation: the method (this workshop), then the eight
// SLBT Workshops that put it to work, then Sahṛdaya Upāya. Pay what you can only inside the course's window
// (lib/learn/pwycwindows.js); otherwise the regular price and Circle checkout, exactly as CourseLP does.
export const revalidate = 300;
const DESCRIPTION = { pwyc: 'A 4-hour on-demand workshop for yoga teachers with Jacob Kyle: eight themes for teaching with depth, and the first step into Embodied Philosophy’s teacher formation. Pay what you can.', fixed: 'A 4-hour on-demand workshop for yoga teachers with Jacob Kyle: eight themes for teaching with depth, and the first step into Embodied Philosophy’s teacher formation.' };
const PAGE_TITLE = 'Subtle Alignment: A Methodology for the Philosophy-Informed Yoga Teacher';
export async function generateMetadata() {
  const { fixed } = await pwycState('subtle-alignment');
  const description = fixed ? DESCRIPTION.fixed : DESCRIPTION.pwyc;
  return {
    title: `${PAGE_TITLE} — ${fixed ? 'On Demand' : 'Pay What You Can'} — Embodied Philosophy`,
    description,
    openGraph: { title: PAGE_TITLE, description, images: ['/subtle-alignment/degas-stage.webp'] },
  };
}

const IMG = n => `/subtle-alignment/${n}.webp`;
const TIERS = tiersFor(79, 147);

const THEMES = [
  ['From spiritual bypassing to bypassing spirit', 'Two ways teaching goes wrong: avoiding hard truths under “love and light,” or becoming so psychological or biomechanical that the sacred is edited out. A method that honors depth without dogma.'],
  ['The powers & pitfalls of “trauma-informed”', 'Sensitivity to trauma is vital, but a standardized framework can reduce students to diagnostic categories. How to be trauma-respectful: grounded in presence, discernment and nuance.'],
  ['Philosophy in class without preaching', 'Philosophy as a living inquiry, carried by metaphor, story, language and timing, so the teachings are felt rather than merely heard.'],
  ['From “authentic yoga” to subtle alignment', 'Instead of a romanticized, singular “authentic” yoga, alignment in body, breath, intention and relationship: a model that honors multiplicity and context.'],
  ['A deeper kind of alignment', 'Cues that honor both anatomical function and inner experience. Aesthetic versus functional alignment, and adjustments that empower rather than correct.'],
  ['Observational intelligence', 'Teaching begins with seeing. Read the room, observe diverse bodies in motion, and respond with options that center the student’s agency and awareness.'],
  ['The power of language', 'From minimalist directive cueing to poetic, metaphorical guidance: language that lands, resonates and supports embodiment.'],
  ['Presence & pedagogical flow', 'The subtle artistry of holding space: timing, tone and relational presence. Teaching as meditation in motion.'],
];

const OUTCOMES = [
  ['See the limits', 'Recognize how contemporary teaching trends can quietly narrow yoga’s liberatory potential.'],
  ['Reframe your classes', 'Orient around inner freedom rather than identity reinforcement or therapeutic performance.'],
  ['Refine your cues', 'Cue for energetic coherence and self-inquiry, not aesthetic perfection.'],
  ['Teach philosophy as experience', 'Translate key teachings into direct experience through sequencing, language and presence.'],
  ['Hold space wisely', 'Consent, support and relational teaching without scripts; emotional intensity held without turning practice into therapy.'],
  ['Embody mokṣa', 'Make liberation the felt orientation of your teaching, not just an idea.'],
];

// Where each theme is taken further in this year's SLBT Workshops (n = session number in components/opensessions/data.js).
const FURTHER = [
  [5, 'A deeper kind of alignment', 1],
  [8, 'Presence & pedagogical flow', 2],
  [3, 'Philosophy in class without preaching', 3],
  [2, 'The powers & pitfalls of “trauma-informed”', 4],
  [1, 'From spiritual bypassing to bypassing spirit', 5],
  [4, 'From “authentic yoga” to subtle alignment', 8],
];

const FAQ = [
  ['Is this only for yoga teachers?', 'It’s written for yoga teachers, educators and facilitators, but any serious practitioner interested in how yoga is taught, and what it is for, will get a great deal from it.'],
  ['How does the on-demand format work?', 'You get immediate access to the full recorded workshop. Watch at your own pace; access does not expire.'],
  ['How does it connect to the SLBT Workshops?', 'Subtle Alignment names the method in one sitting. Each of the eight Saturday SLBT Workshops takes one question a teacher meets and works it through, from the texts and from the room. You can join any of them on its own.'],
  ['And to Sahṛdaya Upāya?', 'Sahṛdaya Upāya is our 100-hour teacher formation, by application, held alongside the Sādhana School year. Apprentices rehearse what the SLBT Workshops teach, with a mentor. If that’s where you’re heading, Subtle Alignment is the best place to begin.'],
  ['What happens after I register?', 'You’ll receive an email right away with your access details. If anything goes wrong, reply to that email and our team will help.'],
  ['What if it isn’t right for me?', 'Refund requests made within 30 days of purchase are fully honored. Write to hello@embodiedphilosophy.com and we’ll issue your refund within 5 business days.'],
];

function Enroll({ href: to, children, className = 'btn btn-primary', direct }) {
  return isKitCheckout(to) && !direct ? <EmailFirstCheckout href={to} className={className}>{children}</EmailFirstCheckout> : <a className={className} href={to}>{children}</a>;
}

const Sig = ({ light }) => (
  <div className={`sa-sig${light ? ' light' : ''}`}><span className="ep">Embodied<br />Philosophy</span><span className="r"><b>Subtle Alignment</b><i>For yoga teachers</i></span></div>
);

export default async function SubtleAlignment() {
  const [site, { fixed }] = await Promise.all([getSite(), pwycState('subtle-alignment')]);
  const checkout = fixed ? fixed.checkout : (site.links?.[lp.checkoutKey] || lp.checkout);
  const label = fixed ? (fixed.price ? `Enroll — ${fixed.price}` : 'Enroll') : 'Enroll — pay what you can';
  const mode = fixed ? 'On demand' : 'On demand · Pay what you can';
  // With Subtle Alignment switched on in STRIPE_COURSE_CHECKOUT, every Enroll button opens the Stripe popup (PayPopup.js): pay what you
  // can inside its window, the regular price outside it. Switched off, the page works exactly as before (Kit or the Circle checkout).
  const regular = fixed ? Number(String(fixed.price || '').replace(/[^0-9.]/g, '')) : 0;
  const pay = usesStripeCheckout('subtle-alignment') && (!fixed || regular > 0) ? { f: funnel('subtle-alignment'), tiers: tiersOf(79), fixedPrice: fixed ? regular : null } : null;
  const Buy = ({ className = 'btn btn-primary', children = label, direct = !!fixed }) => pay
    ? <PayPopup f={pay.f} tiers={pay.tiers} fixedPrice={pay.fixedPrice} label={children} className={className} />
    : <Enroll href={checkout} direct={direct} className={className}>{children}</Enroll>;
  const shownTiers = pay ? [['Community', `$${pay.tiers[0]}`, 'A meaningful offering when money is tight.'], ['Your place', `$${pay.tiers[1]}`, 'What the workshop costs us to offer.', true], ['Supporter', `$${pay.tiers[2]}`, 'Covers your place and helps fund a scholarship.']] : TIERS;
  const all = withStatus();
  const next = all.find(s => s.status === 'next');
  const byN = n => all.find(s => s.n === n);

  return (
    <div className="os sa">
      <Fonts />

      <section className="sa-hero" style={{ backgroundImage: `url(${IMG('degas-stage')})` }}>
        <div className="wrap">
          <span className="os-eyebrow">For yoga teachers · {mode}</span>
          <h1>Your method is <em>your message.</em></h1>
          <p className="lede">Subtle Alignment: a methodology for the philosophy-informed yoga teacher, with Jacob Kyle. A four-hour workshop in eight themes, and the first step into our teacher formation.</p>
          <div className="os-btns"><Buy /><a className="btn btn-ghost" href="#themes">See the eight themes</a></div>
          <p className="facts">4-hour workshop · 8 themes · start today · yours for good</p>
          <Sig light />
        </div>
      </section>

      <section className="sa-split ivory">
        <div className="txt">
          <span className="os-eyebrow">Why a method</span>
          <h2 className="sa-h">Teach not just to relieve stress, <em>but to liberate.</em></h2>
          <p>Yoga teaching has learned a great deal about inclusivity, safety and responsiveness to students’ lived experience. Yet many of those approaches have also narrowed the vision of yoga to a secular practice of emotional healing, identity affirmation or social virtue.</p>
          <p>Along the way, yoga’s guiding intention as a path of liberation (<i>mokṣa</i>) was quietly set aside. Many pedagogies teach us to manage symptoms. Few teach us to inquire into the roots of perception or the nature of the Self.</p>
          <p><b>Subtle Liberation-Based Teaching</b> holds inclusivity, discernment and depth together without giving up yoga’s highest purpose. It asks for a refined relationship with language, alignment, presence and inner freedom: what we call subtle alignment.</p>
        </div>
        <div className="art"><img src={IMG('rodin-dancer-red')} alt="Rodin watercolour of a dancer in a red dress" /></div>
      </section>

      <section className="sa-pine" id="themes"><div className="wrap">
        <h2 className="sa-big">Eight themes for teaching <em>with depth.</em></h2>
        <ol className="sa-themes">{THEMES.map(([h, p], i) => <li key={h}><span className="n">{i + 1}</span><div><h3>{h}</h3><p>{p}</p></div></li>)}</ol>
        <Sig light />
      </div></section>

      <section className="sa-split sand">
        <div className="txt">
          <span className="os-eyebrow">What changes in your teaching</span>
          <h2 className="sa-h">Cue for <em>consciousness,</em> not physical perfection.</h2>
          <ul className="sa-out">{OUTCOMES.map(([h, p]) => <li key={h}><b>{h}.</b> {p}</li>)}</ul>
        </div>
        <div className="art"><img src={IMG('degas-pastel')} alt="Degas pastel of a dancer bending to tie her shoe" /></div>
      </section>

      <section className="sa-band dark">
        <img className="top" src={IMG('degas-dance-class')} alt="Degas painting of a dance class beside a spiral staircase" />
        <div className="wrap"><h2 className="sa-mid">Read the room. <em>See every body.</em></h2>
          <p>Teaching begins with seeing, before it ever begins with speaking. The workshop trains the eye as much as the voice.</p></div>
      </section>

      <section className="sa-terra"><div className="wrap">
        <span className="sa-qm" aria-hidden="true">“</span>
        <p className="sa-quote">The more insidious appropriation isn’t what we borrow. <em>It’s what we remove.</em></p>
        <div className="cols">
          <p>Teaching yoga is far more than guiding bodies through shapes or delivering polished instructions. It is a subtle art that draws on philosophical insight, somatic intelligence, intuitive observation and refined language, in service of the awakening of awareness.</p>
          <p>The usual critique of modern postural yoga is cultural appropriation. The workshop reframes it: the deeper loss is not what one wears or says from another culture, but what one removes. Stripped of its liberative depth and reduced to fitness, performance or self-help, yoga stops being a living tradition and becomes a borrowed aesthetic.</p>
        </div>
      </div></section>

      <section className="os-sec sa-path"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">Where this leads</span><h2>One method, <em>eight Saturdays, one year</em></h2></div>
          <p>Subtle Alignment names the method. The rest of our teacher formation puts it to work, one question at a time, and then in front of a mentor.</p></div>
        <div className="sa-steps">
          <div className="step on"><span className="k">Begin here · on demand</span><h3>Subtle Alignment</h3><p>The method, in four hours and eight themes. Start today, at your own pace.</p><Buy /></div>
          <div className="step"><span className="k">Then · eight Saturdays · $79 each</span><h3>The SLBT Workshops</h3><p>Each Saturday takes one question every teacher meets and answers it twice: from the texts, and from the room. Open to everyone, live or on demand.</p>
            {next && href(next) && <a className="go" href={href(next)}>Next live: {next.title}, {longDate(next.sat)} →</a>}</div>
          <div className="step"><span className="k">And · by application</span><h3>Sahṛdaya Upāya</h3><p>A 100-hour teacher formation held alongside the Sādhana School year. Apprentices rehearse each Saturday’s teaching on the Sunday, with a mentor and a cohort.</p><a className="go" href="/sahrdaya-upaya">Show your interest in 2027–28 →</a></div>
        </div>
        <div className="sa-further">
          <span className="os-eyebrow">Each theme, taken further</span>
          <div className="rows">{FURTHER.map(([t, h, n]) => { const s = byN(n); const link = href(s); return (
            <div key={t} className="row"><span className="t"><span className="n">{t}</span>{h}</span><span className="arrow" aria-hidden="true">→</span>
              <span className="s" style={{ '--g': s.ground }}><i className="rn">{s.rn}</i>{link ? <a href={link}>{s.title}</a> : s.title}<small>{longDate(s.sat)}{s.status === 'demand' ? ' · on demand' : ''}</small></span></div>); })}</div>
        </div>
        <div style={{ marginTop: 56 }}><Thread current={0} /></div>
      </div></section>

      <section className="sa-split yellow">
        <div className="txt">
          <span className="os-eyebrow">Your teacher</span>
          <h2 className="sa-h">Bring philosophy into class <em>without becoming a preacher.</em></h2>
          <div className="sa-teacher"><img src={JACOB.photo} alt="Jacob Kyle" /><div><b>Jacob Kyle</b><span>{JACOB.role}</span></div></div>
          {JACOB.bio.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="art"><img src={IMG('rodin-dancer-yellow')} alt="Rodin watercolour of a dancer in a yellow dress" /></div>
      </section>

      <section className="sa-band light" id="join">
        <img className="top" src={IMG('degas-rehearsal')} alt="Degas painting of dancers rehearsing at the barre" />
        <div className="wrap">
          <h2 className="sa-mid">Anchor your teaching <em>in meditative principles.</em></h2>
          {fixed ? (
            <div className="sa-tiers one"><article className="os-ticket dark"><span className="os-eyebrow">Subtle Alignment</span><div className="amt">{fixed.price || ''}</div>
              <ul><li>4-hour lecture and seminar with Jacob Kyle</li><li>Eight themes of Subtle Liberation-Based Teaching</li><li>Lifetime access, at your own pace</li></ul>
              <Buy direct>{label}</Buy><p className="note">Refund requests within 30 days are fully honored.</p></article></div>
          ) : (<>
            <p className="sa-pwyc">A workshop like this would usually be priced at $249. We offer it by donation so that anyone who wants to study these teachings can. If you’re in a more fluid financial position, you help subsidize those who aren’t. No one is turned away for lack of funds.</p>
            <div className="sa-tiers">{shownTiers.map(([name, amt, desc, suggested]) => (
              <article key={name} className={`os-ticket${suggested ? ' dark' : ''}`}><span className="os-eyebrow">{suggested ? 'Suggested · ' : ''}{name}</span><div className="amt">{amt}</div><p className="note" style={{ marginTop: 0 }}>{desc}</p></article>))}</div>
            <div className="sa-cta"><Buy direct={false}>Enroll — choose your amount</Buy><p>You’ll enter your amount at checkout. Every offering receives the full workshop: the 4-hour lecture and seminar, all eight themes, lifetime access. Refund requests within 30 days are fully honored.</p></div>
          </>)}
        </div>
      </section>

      <section className="os-sec"><div className="wrap">
        <h2 style={{ marginBottom: 28 }}>Questions</h2>
        <div className="os-faq">{[...FAQ.slice(0, 4), ...(fixed ? [] : [['How does “pay what you can” work?', 'Choose the amount that fits your situation at checkout. The tiers are a guide: larger offerings help fund scholarships, and no one is turned away for lack of funds. Everyone receives the same workshop.']]), ...FAQ.slice(4)].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div></section>

      <section className="sa-hero sa-close" style={{ backgroundImage: `url(${IMG('degas-barre')})` }}><div className="wrap">
        <p className="skt">mokṣa</p>
        <h2 className="sa-big">Alignment is more than <em>how your limbs are stacked.</em></h2>
        <div className="os-btns" style={{ justifyContent: 'center' }}><Buy /></div>
        <p className="more">Already watched it? <a href={next && href(next) ? href(next) : '/sahrdaya-upaya'}>{next && href(next) ? `Take it further at ${next.title}, ${longDate(next.sat)} →` : 'See Sahṛdaya Upāya →'}</a></p>
      </div></section>
    </div>
  );
}
