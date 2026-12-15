'use client';
import { useEffect, useState } from 'react';

// The Meditation Resolution 2027 thank-you page (app/lp/meditation-resolution/thanks). Server-drawn with usual prices; in the browser it
// asks /api/lp/medres-gift what this buyer gave and, if it counts, shows the credit and checkout links that already carry it. Kit can tell
// the site about the purchase a few seconds after the redirect, so it asks again a few times before settling on "no gift found".

const DAYS = [
  ['Fri Jan 1', 'Dhāraṇā', 'Binding attention to a place', 'Classical Yoga', '#E790BB', '#2A234F', '2pm'],
  ['Sat Jan 2', 'Dhyāna', 'The unbroken stream', 'Buddhist traditions', '#93BADB', '#2A234F', '5pm'],
  ['Sun Jan 3', 'Samādhi', 'Only the object shines', 'Christian contemplation', '#16151B', '#FBF8F1', '2pm'],
  ['Mon Jan 4', 'Saṃyama', 'The three held as one', 'Meditation and the modern mind', '#78B5B0', '#2A234F', '2pm'],
  ['Tue Jan 5', 'Recognition', 'The supreme meditation', 'Kashmir Śaivism', '#EFB399', '#2A234F', '2pm'],
];
const money = n => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
const saveLine = (mo, yr) => `Save ${money(Math.round((mo * 12 - yr) * 100) / 100)} a year`;

function Tiles({ plans, kind, cycle, setCycle, dark }) {
  const m = plans[`${kind}_month`], y = plans[`${kind}_year`];
  const note = (p, isYear) => p.off > 0
    ? (isYear ? `${money(p.pay)} the first year with your gift` : p.pay === 0 ? 'First month free with your gift' : `First month ${money(p.pay)} with your gift`)
    : isYear ? saveLine(m.price, y.price) : kind === 'mp' ? 'First week free' : 'Cancel any time';
  return (
    <div className="mrt-tiles">
      {[['month', 'Monthly', '/month', m, false], ['year', 'Yearly', '/year', y, true]].map(([c, label, per, p, isYear]) => (
        <button key={c} type="button" aria-pressed={cycle === c} className={`mrt-tile${cycle === c ? ' on' : ''}${dark ? ' dark' : ''}`} onClick={() => setCycle(c)}>
          <span className="k">{label}</span>
          <span className="p">{money(p.price)}<small>{per}</small></span>
          <span className="n">{note(p, isYear)}</span>
        </button>
      ))}
    </div>
  );
}

export default function MedresThanks({ base, lecture, passMonthly = '$9.99', dashboard = '' }) {
  const [d, setD] = useState(base);
  const [mpC, setMpC] = useState('month'), [wsC, setWsC] = useState('month');
  useEffect(() => {
    let tries = 0, stop = false, t;
    const ask = async () => {
      try {
        const sid = new URLSearchParams(window.location.search).get('s');   // after our own Stripe checkout: the payment itself says the gift
        const r = await fetch(`/api/lp/medres-gift${sid ? `?s=${encodeURIComponent(sid)}` : ''}`, { cache: 'no-store' }).then(x => x.json());
        if (stop) return;
        if (r.plans) setD(r);
        if (r.known && !r.found && ++tries < 8) t = setTimeout(ask, 2500);   // Kit may not have told us yet
      } catch { /* keep the usual prices */ }
    };
    ask();
    return () => { stop = true; clearTimeout(t); };
  }, []);

  const gift = d.credit ? d.gift : 0;
  const P = d.plans;
  const mp = P[`mp_${mpC}`], ws = P[`ws_${wsC}`];
  const mpButton = mpC === 'year' ? `Join the Meditation Pass · ${money(mp.pay)} for the year` : 'Start the Meditation Pass · $0 today';
  const mpAfter = mpC === 'year'
    ? (mp.off ? `Your gift takes ${money(mp.off)} off, then ${money(mp.price)} a year.` : 'One payment for the year. Cancel any time.')
    : mp.off ? (mp.pay === 0 ? `Your free week, then your first month is on your gift. Then ${passMonthly} a month.` : `Your free week, then ${money(mp.pay)} for your first month. Then ${passMonthly} a month.`)
      : `Free for seven days, then ${passMonthly} a month.`;
  const wsButton = ws.off && ws.pay === 0 ? 'Join Wisdom School · first month free' : `Join Wisdom School · ${money(ws.pay)} today`;
  const wsAfter = ws.off ? `Your gift takes ${money(ws.off)} off, then ${money(ws.price)} ${wsC === 'year' ? 'a year' : 'a month'}. Until Sunday, January 17.` : `Then ${money(ws.price)} ${wsC === 'year' ? 'a year' : 'a month'}. Cancel any time.`;

  return (
    <div className="mrt">
      <style>{CSS}</style>
      <section className="mrt-hero"><div className="mrt-wrap mrt-split">
        <div className="mrt-col">
          <span className="mrt-pill">You’re in</span>
          <h1 className="mrt-disp">Your year begins in practice.</h1>
          <p className="mrt-disp mrt-sub">Meditation Resolution 2027 · January 1–5</p>
          <p className="mrt-lede">{gift ? `Thank you for your gift of ${money(gift)}${gift > 27 ? ', which helps someone else take part too' : ''}. ` : 'Welcome. '}Your place is saved for all ten sessions. The Zoom links and the full schedule are on their way to your inbox.</p>
          <div className="mrt-btns">
            {dashboard && <a className="mrt-btn gold" href={dashboard}>Go to my dashboard</a>}
            <a className="mrt-btn line" href="/lp/meditation-resolution#days">See the five days</a>
          </div>
        </div>
        <img className="mrt-art" src="/mr27/collage-01.webp" alt="" />
      </div></section>

      <section className="mrt-days">
        {DAYS.map(([date, limb, med, trad, bg, fg, lec]) => (
          <div key={date} style={{ background: bg, color: fg }}>
            <span className="k">{date}</span><span className="mrt-disp l">{limb}</span><span className="m">{med}</span>
            <span className="t">9am meditation · {lec} lecture ET<br />{trad}</span>
          </div>
        ))}
      </section>

      <section className="mrt-sec"><div className="mrt-wrap mrt-after">
        <div className="mrt-col">
          <span className="mrt-pill orange">After January 5</span>
          <h2 className="mrt-disp mrt-h2">A resolution is kept by returning.</h2>
          <p className="mrt-soft">Most resolutions fade in the second week, when the structure falls away. The five days give you a point to return to. What keeps it is a time each week when you do, and a question to carry between.</p>
          <img className="mrt-art mrt-hide" src="/mr27/collage-06.webp" alt="" />
        </div>
        <div className="mrt-steps">
          <div><span className="k">Tuesday, January 5</span><span className="mrt-disp t">The symposium ends</span><span>Day five closes with recognition: the meditation that holds the other three. The replays stay in your dashboard.</span></div>
          <div><span className="k">Monday, January 11</span><span className="mrt-disp t">Meditation Mondays carry on</span><span>Live at 12pm ET every week with Embodied Philosophy faculty, with a different stream each Monday and every replay. This is the Meditation Pass.</span></div>
          <div><span className="k">{lecture ? lecture.when : 'In January'}</span><span className="mrt-disp t">The Attention Project begins</span><span>Wisdom School spends 2027 on the faculty this week trains. January’s lecture is {lecture?.title || 'The Scattered Mind'}: where did my attention go? Monday, January 4’s lecture, Attention, then and now, opens the way.</span></div>
        </div>
      </div></section>

      <section className="mrt-sec mrt-cream" id="keep"><div className="mrt-wrap">
        <div className="mrt-head">
          <span className="mrt-pill">Keep the resolution</span>
          <h2 className="mrt-disp mrt-h2">Two ways to keep sitting together</h2>
          <p className="mrt-soft">Every Monday on its own, or every Monday inside a whole year of study. Start either one now and it is ready when the five days end.</p>
        </div>
        {gift > 0 && <div className="mrt-credit">Your {money(gift)} gift counts toward either one until Sunday, January 17: {P.mp_month.off ? (P.mp_month.pay === 0 ? 'the first month of the Meditation Pass' : 'money off the Meditation Pass') : 'the Meditation Pass'}, or up to $27 off a month or $30 off a year of Wisdom School. It’s already taken off below; there’s no code to type.</div>}
        <div className="mrt-cards">
          <div className="mrt-card">
            <div className="mrt-band mrt-hide" style={{ background: '#93BADB' }}><img src="/mr27/collage-04.webp" alt="" /></div>
            <div className="mrt-in">
              <span className="mrt-pill sky">Every Monday</span>
              <div className="mrt-disp mrt-name">Meditation Pass</div>
              <Tiles plans={P} kind="mp" cycle={mpC} setCycle={setMpC} />
              <ul><li>Meditation Mondays, live at 12pm ET with our faculty</li><li>A different stream each week, from mantra to the body</li><li>Every replay, for whenever Monday doesn’t work</li><li>Your first week free; cancel any time</li></ul>
              <div className="mrt-go"><a className="mrt-btn indigo" href={mp.href}>{mpButton}</a><span>{mpAfter}</span></div>
            </div>
          </div>
          <div className="mrt-card dark">
            <div className="mrt-band mrt-hide" style={{ background: '#78B5B0' }}><img src="/mr27/collage-07.webp" alt="" /></div>
            <div className="mrt-in">
              <span className="mrt-pill">The Attention Project · 2027</span>
              <div className="mrt-disp mrt-name">Wisdom School</div>
              <Tiles plans={P} kind="ws" cycle={wsC} setCycle={setWsC} dark />
              <ul><li><strong>Meditation Mondays included</strong>: the whole Meditation Pass</li><li>A live lecture every month on The Attention Project, starting with The Scattered Mind</li><li>Quarterly weekend seminars and the book club</li><li>Everything recorded, on demand</li></ul>
              <div className="mrt-go"><a className="mrt-btn gold" href={ws.href}>{wsButton}</a><span>{wsAfter}</span></div>
            </div>
          </div>
        </div>
        <p className="mrt-plus">Want the whole library too? <strong>Wisdom School Plus</strong> adds every learning pathway, every course and the certificate programs, from $49 a month. <a href="/wisdom-school#pricing">See Plus</a></p>
      </div></section>

      <section className="mrt-sec mrt-faq"><div className="mrt-wrap mrt-narrow">
        <h2 className="mrt-disp">Questions</h2>
        {[['Can I decide after the five days?', `Yes. The Meditation Pass free week is always there${gift ? ', and your gift counts toward either one until Sunday, January 17' : ''}.`],
          ['Is the Meditation Pass part of Wisdom School?', 'Yes. Every Wisdom School membership includes Meditation Mondays, so you never need both.'],
          ['I can’t make Mondays at noon. Is it still worth it?', 'Every Monday sit and every lecture is recorded and on your dashboard shortly after it ends.'],
          ['Can I cancel?', 'Any time, from your account.']].map(([q, a]) => <div key={q} className="mrt-q"><strong>{q}</strong><span>{a}</span></div>)}
      </div></section>
    </div>
  );
}

const CSS = `
.mrt{--indigo:#2A234F;--black:#16151B;--orange:#E8603A;--cream:#F2ECE0;--paper:#F8F5EE;--gold:#D9A93A;--ivory:#FBF8F1;--soft:#4B4469;background:var(--paper);color:var(--indigo);line-height:1.55}
.mrt-wrap{max-width:1160px;margin:0 auto;padding:0 32px}
.mrt-disp{font-family:var(--font-serif),'Cormorant Garamond',serif;font-style:italic;font-weight:500;letter-spacing:-.3px}
.mrt-pill{display:inline-block;align-self:flex-start;background:var(--gold);color:var(--black);font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;padding:5px 11px}
.mrt-pill.orange{background:var(--orange);color:var(--ivory)}.mrt-pill.sky{background:#93BADB;color:var(--indigo)}
.mrt-col{display:flex;flex-direction:column;gap:18px}
.mrt-hero{background:var(--indigo);color:var(--ivory);padding:72px 0 80px}
.mrt-split{display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:56px;align-items:center}
.mrt-hero h1{margin:0;font-size:clamp(50px,6vw,84px);line-height:.95;color:var(--ivory)}
.mrt-sub{margin:0;font-size:28px;color:var(--gold)}
.mrt-lede{margin:0;font-size:18px;color:rgba(251,248,241,.85);max-width:560px}
.mrt-art{width:100%;aspect-ratio:1;object-fit:cover;display:block}
.mrt-btns{display:flex;flex-wrap:wrap;gap:14px 18px;align-items:center;margin-top:6px}
.mrt-btn{display:inline-block;text-decoration:none;font-weight:600;border-radius:999px;text-align:center;font-size:16px;padding:15px 26px}
.mrt-btn.gold{background:var(--gold);color:var(--black)}.mrt-btn.line{border:1.5px solid rgba(251,248,241,.6);color:var(--ivory)}.mrt-btn.indigo{background:var(--indigo);color:var(--ivory)}
.mrt-days{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));background:var(--black)}
.mrt-days>div{padding:20px 18px 22px;display:flex;flex-direction:column;gap:6px;min-height:170px}
.mrt-days .k{font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;opacity:.85}.mrt-days .l{font-size:30px;line-height:1}
.mrt-days .m{font-size:14px;line-height:1.4}.mrt-days .t{margin-top:auto;font-size:12px;opacity:.85}
.mrt-sec{padding:96px 0 72px}.mrt-cream{background:var(--cream)}
.mrt-h2{margin:0;font-size:clamp(38px,4.4vw,56px);line-height:1}
.mrt-soft{margin:0;font-size:17px;color:var(--soft)}
.mrt-after{display:grid;grid-template-columns:360px minmax(0,1fr);gap:56px;align-items:start}
.mrt-steps{display:flex;flex-direction:column;gap:28px;padding-top:6px}
.mrt-steps>div{display:flex;flex-direction:column;gap:6px;border-top:2px solid var(--indigo);padding-top:14px;font-size:15px;color:var(--soft)}
.mrt-steps .k{font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:var(--orange)}.mrt-steps .t{font-size:26px;line-height:1.1;color:var(--indigo)}
.mrt-head{text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center;margin-bottom:28px}.mrt-head .mrt-pill{align-self:center}.mrt-head .mrt-soft{max-width:640px}
.mrt-credit{background:var(--indigo);color:var(--ivory);padding:18px 26px;margin:0 auto 26px;max-width:880px;text-align:center;font-size:16px}
.mrt-cards{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:stretch}
.mrt-card{background:var(--ivory);border:1px solid rgba(42,35,79,.18);display:flex;flex-direction:column}
.mrt-card.dark{background:var(--indigo);color:var(--ivory);border:none}
.mrt-band{height:170px;overflow:hidden}.mrt-band img{width:100%;height:100%;object-fit:cover;object-position:center 30%}
.mrt-in{padding:28px 30px;display:flex;flex-direction:column;gap:16px;flex:1}
.mrt-name{font-size:40px;line-height:1}
.mrt-tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.mrt-tile{font:inherit;text-align:left;cursor:pointer;background:transparent;color:var(--indigo);border:2px solid rgba(42,35,79,.2);border-radius:6px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}
.mrt-tile.on{background:#EEF4FA;border-color:var(--indigo)}
.mrt-tile.dark{color:var(--ivory);border-color:rgba(251,248,241,.25)}.mrt-tile.dark.on{background:#3A3366;border-color:var(--gold)}
.mrt-tile .k{font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;opacity:.75}.mrt-tile .p{font-size:24px;font-weight:600;line-height:1.2}
.mrt-tile small{font-size:14px;font-weight:400;opacity:.75}.mrt-tile .n{font-size:12px;opacity:.75}
.mrt-card ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:9px;font-size:15px}
.mrt-card li{position:relative;padding-left:22px}.mrt-card li:before{content:'✦';position:absolute;left:0;color:var(--orange)}.mrt-card.dark li:before{color:var(--gold)}
.mrt-go{margin-top:auto;display:flex;flex-direction:column;gap:8px;padding-top:8px}.mrt-go span{font-size:13px;opacity:.75;text-align:center}
.mrt-plus{margin:22px 0 0;text-align:center;font-size:15px;color:var(--soft)}.mrt-plus a{font-weight:600;color:var(--orange)}
.mrt-faq{padding-top:72px}.mrt-narrow{max-width:760px}.mrt-faq h2{margin:0 0 8px;font-size:40px}
.mrt-faq .mrt-q{display:flex;flex-direction:column;gap:6px;padding:16px 0;border-top:1px solid rgba(42,35,79,.2)}.mrt-faq .mrt-q span{color:var(--soft);font-size:15px}
@media (max-width:760px){
  .mrt-wrap{padding:0 20px}.mrt-split,.mrt-after,.mrt-cards{grid-template-columns:1fr}.mrt-hide,.mrt-split .mrt-art{display:none}
  .mrt-days{grid-template-columns:1fr 1fr}.mrt-sec,.mrt-hero{padding:56px 0}.mrt-in{padding:26px 20px}.mrt-btn{display:block}
}`;
