import EmailFirstCheckout from './EmailFirstCheckout';
import StripePay from './StripePay';
import './funnel.css';
import './course-lp.css';

// A course funnel's landing page (app/lp/<slug> for the courses in lib/learn/funnels.js that had no page of their own). Pay what you can, through
// the email step (components/EmailFirstCheckout.js: the purchase can then be matched to the ad that brought it, and the thank-you page's 72 hours
// start from it), then the Kit checkout. Shows the new-student offer that follows, so it's no surprise. Design: "Course funnel landing page" on
// Jake's Claude Design canvas.
const usd = n => `$${n}`;

// stripe: sold through our own Stripe checkout (lib/purchases/stripecourse.js): the amount and the offer are chosen right here.
// fixed: { price, checkout } outside the course's pay-what-you-can window (lib/learn/pwycwindows.js): one regular price, the Circle
// checkout, and no new-student offer (that offer follows a pay-what-you-can enrolment).
export default function FunnelLanding({ f, checkout, tiers, stripe = false, fixed = null }) {
  if (fixed) return <FixedPrice f={f} fixed={fixed} />;
  const o = f.o, [community, suggested, supporter] = tiers, from = `$${f.min || 1}`;
  const enroll = label => stripe ? <a className="fn-btn fn-btn-p" href="#join">{label}</a> : <EmailFirstCheckout href={checkout} className="fn-btn fn-btn-p">{label}</EmailFirstCheckout>;
  return (
    <div className="fn">
      <section className="fn-wrap fn-hero">
        <div className="fn-text">
          <span className="fn-eb">On demand · Pay what you can</span>
          <h1 className="fn-h1">{f.title}</h1>
          <p className="by">With {f.teacher}</p>
          <p className="lede">{f.lede}</p>
          <div className="fn-btns"><a className="fn-btn fn-btn-p" href="#join">Enroll, from {from}</a><a className="fn-btn fn-btn-g" href="#inside">What’s inside</a></div>
        </div>
        <div className={`fn-art ${f.ground}`} aria-hidden="true"><img src={f.img} alt="" /></div>
      </section>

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

      <section id="join" className="fn-join">
        <div className="fn-wrap">
          <div className="head">
            <span className="fn-eb">Pay what you can</span>
            <h2 className="fn-h2">Choose the offering that fits your life</h2>
            <p>We offer this course by donation so anyone who wants to study it can. Offerings start from {from}; everyone receives the same course.</p>
          </div>
          {stripe ? <StripePay f={f} tiers={tiers} /> : <>
          <div className="fn-tiers">
              <div className="fn-tier"><h3>Community</h3><div className="amt">{usd(community)}</div><p>A meaningful offering when money is tight.</p></div>
              <div className="fn-tier on"><span className="tag">Suggested</span><h3>Your place</h3><div className="amt">{usd(suggested)}</div><p>What the course costs us to offer.</p></div>
              <div className="fn-tier"><h3>Supporter</h3><div className="amt">{usd(supporter)}</div><p>Covers your place and helps fund a scholarship.</p></div>
            </div>
            {enroll('Enroll, choose your amount')}
            <p className="fn-small">You’ll enter your amount at checkout. Refund requests within 30 days are fully honored.</p>
          </>}
        </div>
      </section>

      <section className="fn-wrap" style={{ paddingTop: 72 }}>
        <div className="fn-after">
          <div>
            <span className="fn-eb">After you enroll</span>
            <span className="t">A new-student price on {o.shortCap}</span>
            <span className="s">{o.turn.charAt(0).toUpperCase() + o.turn.slice(1)}. {stripe ? `Add it as you enroll, or within 72 hours after: ${o.price} instead of ${o.usual}.` : `For 72 hours after you enroll, ${o.price} instead of ${o.usual}.`}{o.key === 'toolkit' ? ' It includes this course, plus seven more workshops from our teacher training.' : ''}</span>
          </div>
          <a className="fn-btn" href="#join">Enroll first</a>
        </div>
      </section>

      <section className="fn-faq">
        <h2 className="fn-h2" style={{ fontSize: 40 }}>Questions</h2>
        <details open><summary>How does “pay what you can” work?</summary><p>Choose the amount that fits your situation at checkout, from {from}. Everyone receives the same course.</p></details>
        <details><summary>How does the on-demand format work?</summary><p>The course lives in your Embodied Philosophy dashboard on Circle, and your invitation arrives by email right after purchase. Watch at your own pace; access does not expire.</p></details>
        <details><summary>What if it isn’t right for me?</summary><p>Refund requests made within 30 days of purchase are fully honored.</p></details>
      </section>

      <section className="fn-close">
        <div className="fn-wrap"><h2 className="fn-h2">{f.title}</h2>{enroll(`Enroll, from ${from}`)}</div>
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
          <div className="fn-btns">{enroll(price ? `Enroll, ${price}` : 'Enroll')}<a className="fn-btn fn-btn-g" href="#inside">What’s inside</a></div>
        </div>
        <div className={`fn-art ${f.ground}`} aria-hidden="true"><img src={f.img} alt="" /></div>
      </section>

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

      <section className="fn-close">
        <div className="fn-wrap"><h2 className="fn-h2">{f.title}</h2>{enroll(price ? `Enroll, ${price}` : 'Enroll')}</div>
      </section>
    </div>
  );
}
