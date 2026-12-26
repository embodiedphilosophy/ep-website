import EmailFirstCheckout from './EmailFirstCheckout';
import StripePayPopup from './StripePayPopup';
import './funnel.css';
import './course-lp.css';

// A course funnel's landing page (app/lp/<slug> for the courses in lib/learn/funnels.js that had no page of their own). Pay what you can, through
// the email step (components/EmailFirstCheckout.js: the purchase can then be matched to the ad that brought it, and the thank-you page's 72 hours
// start from it), then the Kit checkout. Shows the new-student offer that follows, so it's no surprise. Design: "Course funnel landing page" on
// Jake's Claude Design canvas.
const usd = n => `$${n}`;

// stripe: sold through our own Stripe checkout (lib/purchases/stripecourse.js): every enroll button opens it in a popup (components/StripePayPopup.js),
// as on the Śiva Sūtras and Subtle Alignment pages.
// fixed: { price, checkout } outside the course's pay-what-you-can window (lib/learn/pwycwindows.js): one regular price, the Circle
// checkout, and no new-student offer (that offer follows a pay-what-you-can enrolment).
export default function FunnelLanding({ f, checkout, tiers, stripe = false, fixed = null }) {
  if (fixed) return <FixedPrice f={f} fixed={fixed} />;
  const o = f.o, [community, suggested, supporter] = tiers, from = `$${f.min || 1}`, p2 = f.part2;
  const pop = p2 ? { eyebrow: 'Pay what you can', text: `Part 1: ${p2.partOneLength} with ${f.teacher}, yours to keep. Add Part 2 to complete the course.` } : { text: `With ${f.teacher}, yours to keep.` };
  const enroll = (label, className = 'fn-btn fn-btn-p') => stripe ? <StripePayPopup f={f} tiers={tiers} heading={f.title} img={f.art?.hero || f.img} label={label} className={className} {...pop} /> : <EmailFirstCheckout href={checkout} className="fn-btn fn-btn-p">{label}</EmailFirstCheckout>;
  return (
    <div className="fn">
      <section className="fn-wrap fn-hero">
        <div className="fn-text">
          <span className="fn-eb">{p2 ? 'On demand · Part 1 is pay what you can' : 'On demand · Pay what you can'}</span>
          <h1 className="fn-h1">{f.title}</h1>
          <p className="by">With {f.teacher}</p>
          <p className="lede">{f.lede}</p>
          {f.points && <ul className="fn-list fn-points">{f.points.map(x => <li key={x}>{x}</li>)}</ul>}
          <div className="fn-btns">{stripe ? enroll(p2 ? `Start with Part 1, from ${from}` : `Enroll, from ${from}`) : <a className="fn-btn fn-btn-p" href="#join">Enroll, from {from}</a>}<a className="fn-btn fn-btn-g" href="#inside">What’s inside</a></div>
        </div>
        <HeroArt f={f} />
      </section>

      <Inside f={f} />

      <section id="join" className="fn-join">
        <div className="fn-wrap">
          <div className="head">
            <span className="fn-eb">{p2 ? 'One course, two parts' : 'Pay what you can'}</span>
            <h2 className="fn-h2">{p2 ? 'Begin with Part 1. Complete it with Part 2.' : 'Choose the offering that fits your life'}</h2>
            <p>{p2 ? <>Part 1 is by donation, from {from}, so anyone who wants to study it can. Part 2 completes the course for ${p2.price}: add it now, or after you’ve watched Part 1.</>
              : <>We offer this course by donation so anyone who wants to study it can. Offerings start from {from}; everyone receives the same course.</>}</p>
          </div>
          {p2 ? <TwoParts f={f} from={from} /> : (
            <div className="fn-tiers">
              <div className="fn-tier"><h3>Community</h3><div className="amt">{usd(community)}</div><p>A meaningful offering when money is tight.</p></div>
              <div className="fn-tier on"><span className="tag">Suggested</span><h3>Your place</h3><div className="amt">{usd(suggested)}</div><p>What the course costs us to offer.</p></div>
              <div className="fn-tier"><h3>Supporter</h3><div className="amt">{usd(supporter)}</div><p>Covers your place and helps fund a scholarship.</p></div>
            </div>)}
          {enroll('Enroll, choose your amount')}
          <p className="fn-small">You’ll {stripe ? 'choose your amount next' : 'enter your amount at checkout'}. Refund requests within 30 days are fully honored.</p>
        </div>
      </section>

      <section className="fn-wrap" style={{ paddingTop: 72 }}>
        <div className="fn-after">
          <div>
            <span className="fn-eb">{p2 ? 'Go further · Optional' : 'After you enroll'}</span>
            <span className="t">A new-student price on {o.shortCap}</span>
            <span className="s">{o.turn.charAt(0).toUpperCase() + o.turn.slice(1)}. {stripe ? `Add it as you enroll, or within 72 hours after: ${o.price} instead of ${o.usual}.` : `For 72 hours after you enroll, ${o.price} instead of ${o.usual}.`}{f.offerNote ? f.offerNote : o.key === 'toolkit' ? ' It includes this course, plus seven more workshops from our teacher training.' : ''}</span>
          </div>
          {stripe ? enroll('Add it as you enroll', 'fn-btn') : <a className="fn-btn" href="#join">Enroll first</a>}
        </div>
      </section>

      <section className="fn-faq">
        <h2 className="fn-h2" style={{ fontSize: 40 }}>Questions</h2>
        <details open><summary>How does “pay what you can” work?</summary><p>{p2 ? <>Choose the amount that fits your situation for Part 1, from {from}. Everyone receives the same Part 1. Part 2 is a set price of ${p2.price}.</> : <>Choose the amount that fits your situation at checkout, from {from}. Everyone receives the same course.</>}</p></details>
        {p2 && <details><summary>Do I need Part 2?</summary><p>Part 1 is yours to keep on its own. Part 2 continues from where it ends and completes the course. You can add it as you enroll or come back for it later, at the same price.</p></details>}
        {p2 && o.partTwoInside?.includes(f.slug) && <details><summary>How is the Toolkit different from Part 2?</summary><p>Part 2 is the second half of this course. {o.shortCap} is a larger collection: both parts of this course, plus seven more workshops. If you choose the Toolkit, you don’t need to buy Part 2 as well.</p></details>}
        <details><summary>How does the on-demand format work?</summary><p>The course lives in your Embodied Philosophy dashboard on Circle, and your invitation arrives by email right after purchase. Watch at your own pace; access does not expire.</p></details>
        <details><summary>What if it isn’t right for me?</summary><p>Refund requests made within 30 days of purchase are fully honored.</p></details>
      </section>

      {f.guarantee && <Guarantee f={f} />}

      <section className="fn-close">
        <div className="fn-wrap"><h2 className="fn-h2">{f.title}</h2>{enroll(p2 ? `Start with Part 1, from ${from}` : `Enroll, from ${from}`)}</div>
      </section>
    </div>
  );
}

// The same page at the course's regular price
function FixedPrice({ f, fixed }) {
  const price = fixed.price || '';
  const enroll = label => <a className="fn-btn fn-btn-p" href={fixed.checkout}>{label}</a>;
  return (
    <div className="fn">
      <section className="fn-wrap fn-hero">
        <div className="fn-text">
          <span className="fn-eb">On demand</span>
          <h1 className="fn-h1">{f.title}</h1>
          <p className="by">With {f.teacher}</p>
          <p className="lede">{f.lede}</p>
          {f.points && <ul className="fn-list fn-points">{f.points.map(x => <li key={x}>{x}</li>)}</ul>}
          <div className="fn-btns">{enroll(price ? `Enroll, ${price}` : 'Enroll')}<a className="fn-btn fn-btn-g" href="#inside">What’s inside</a></div>
        </div>
        <HeroArt f={f} />
      </section>

      <Inside f={f} />

      <section id="join" className="fn-join">
        <div className="fn-wrap">
          <div className="head">
            <span className="fn-eb">Enroll</span>
            <h2 className="fn-h2">The full course, yours for good</h2>
            <p>One payment gives you the whole course in your Embodied Philosophy dashboard, with lifetime access.</p>
          </div>
          <div className="fn-tiers" style={{ gridTemplateColumns: 'minmax(0, 340px)', justifyContent: 'center' }}>
            <div className="fn-tier on"><h3>{f.title}</h3>{price && <div className="amt">{price}</div>}<p>Every lesson, to keep.</p></div>
          </div>
          {enroll('Enroll now')}
          <p className="fn-small">Refund requests within 30 days are fully honored.</p>
        </div>
      </section>

      <section className="fn-faq">
        <h2 className="fn-h2" style={{ fontSize: 40 }}>Questions</h2>
        <details open><summary>How does the on-demand format work?</summary><p>The course lives in your Embodied Philosophy dashboard on Circle, and your invitation arrives by email right after purchase. Watch at your own pace; access does not expire.</p></details>
        <details><summary>What if it isn’t right for me?</summary><p>Refund requests made within 30 days of purchase are fully honored.</p></details>
      </section>

      {f.guarantee && <Guarantee f={f} />}

      <section className="fn-close">
        <div className="fn-wrap"><h2 className="fn-h2">{f.title}</h2>{enroll(price ? `Enroll, ${price}` : 'Enroll')}</div>
      </section>
    </div>
  );
}

// The hero picture: the course's own art when it has some (f.art), else a Kalighat cut-out on its ground
function HeroArt({ f }) {
  if (f.art?.hero) return <div className="fn-photo"><img src={f.art.hero} alt="" width="751" height="751" /></div>;
  return <div className={`fn-art ${f.ground}`} aria-hidden="true"><img src={f.img} alt="" /></div>;
}

// What the course is. With f.story: its full story, what you'll learn and the teacher, each with a picture. Otherwise the short version.
function Inside({ f }) {
  if (f.story) return (
    <>
      <section id="inside" className="fn-inside">
        <div className="fn-wrap fn-two fn-story">
          <div>
            <h2 className="fn-h2">{f.story}</h2>
            {f.about.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <div className="fn-photo fn-stick"><img src={f.art.story} alt="" width="755" height="755" loading="lazy" /></div>
        </div>
      </section>
      <section className="fn-wrap fn-two fn-learn">
        <div className="fn-photo fn-stick"><img src={f.art.learn} alt="" width="755" height="755" loading="lazy" /></div>
        <div>
          <h2 className="fn-h2">In this workshop, you’ll learn</h2>
          <ul className="fn-list">{f.learn.map(x => <li key={x}>{x}</li>)}</ul>
          <h3>What you receive</h3>
          <ul className="fn-list">{f.included.map(x => <li key={x}>{x}</li>)}</ul>
        </div>
      </section>
      <section className="fn-inside">
        <div className="fn-wrap fn-teacher">
          <img src={f.art.teacher} alt={f.teacher} width="755" height="755" loading="lazy" />
          <div>
            <span className="fn-eb">Your teacher</span>
            <h2 className="fn-h2">{f.teacher}</h2>
            {f.bio.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>
      </section>
    </>
  );
  return (
    <section id="inside" className="fn-inside">
      <div className="fn-wrap fn-two">
        <div>
          <span className="fn-eb">What’s inside</span>
          <h2 className="fn-h2">Yours to keep, at your own pace</h2>
          {f.about.map((p, i) => <p key={i}>{p}</p>)}
          <ul className="fn-list">{f.included.map(x => <li key={x}>{x}</li>)}</ul>
        </div>
        <div>
          <span className="fn-eb">Your teacher</span>
          <h2 className="fn-h2" style={{ fontSize: 38 }}>{f.teacher}</h2>
          <p>{f.bio}</p>
        </div>
      </div>
    </section>
  );
}

// A course sold in two parts: what each is and what it costs
function TwoParts({ f, from }) {
  const p = f.part2;
  return (
    <div className="fn-parts-row">
      <div className="fn-tier"><h3>Part 1</h3><div className="amt">Pay what you can</div><p>{p.partOneLength} of recorded teaching with {f.teacher}, from {from}.</p></div>
      <div className="fn-tier"><h3>Part 2</h3><div className="amt">${p.price}</div><p>A further {p.length}, continuing from Part 1 and completing the course.</p></div>
    </div>
  );
}

function Guarantee({ f }) {
  return (
    <section className="fn-guar">
      <div className="fn-wrap">
        <h2 className="fn-h2">100% satisfaction guarantee</h2>
        <p>{f.guarantee} <a href="mailto:hello@embodiedphilosophy.com">hello@embodiedphilosophy.com</a>.</p>
      </div>
    </section>
  );
}
