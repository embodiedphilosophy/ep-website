'use client';
import { useState } from 'react';
import { longDate } from '@/lib/dates';
import { matchEvent, countdown } from '@/lib/upnext';
import { useNow, useParam } from './LeadParts';

// The evergreen landing pages' own look (/wisdom-school, /meditation-pass), as designed on the canvas:
// sand / pine / ivory bands, Cormorant headings, terra buttons. Everything below the hero lives here.
export const EVG_CSS = `
.evg-sec{padding:96px 0}
.evg-sec.sand{background:var(--sand)}
.evg-sec.cream{background:var(--cream)}
.evg-sec.pine{background:var(--pine);color:var(--ivory)}
.evg-head{display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;align-items:flex-end;margin-bottom:36px}
.evg-head .eyebrow{display:block;margin-bottom:12px}
.evg-head h2{margin:0;font-family:var(--font-serif),serif;font-weight:600;font-size:52px;line-height:1.05;max-width:760px}
.evg-head h2 em{font-style:italic;color:var(--terra)}
.evg-sec.pine .eyebrow,.evg-sec.pine .evg-head h2 em{color:#D4A95C}
.evg-head .aside{font-size:15px;color:var(--ink-soft)}
.evg-sec.pine .evg-head .aside{color:#E6DCC8}
.evg-head a.aside{font-weight:600;color:var(--terra)}
.evg-center{text-align:center;justify-content:center}
.evg-center h2{margin:0 auto}

/* Coming up: one row per session */
.evg-rows{border-top:1px solid var(--line)}
.evg-row{display:grid;grid-template-columns:110px minmax(0,1fr) 230px 190px;gap:24px;align-items:center;padding:20px 16px;border-bottom:1px solid var(--line)}
.evg-row.hi{background:var(--cream);box-shadow:inset 3px 0 0 var(--terra)}
.evg-row .dow{font-size:12px;font-weight:600;letter-spacing:1.6px;text-transform:uppercase;color:var(--terra)}
.evg-row .day{font-family:var(--font-serif),serif;font-size:32px;font-weight:600;line-height:1}
.evg-row .type{font-size:12px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:1.4px;font-weight:600}
.evg-row .ttl{font-family:var(--font-serif),serif;font-size:25px;font-weight:600;line-height:1.15}
.evg-row .who{font-size:15px;color:var(--ink-soft)}
.evg-row .acc{font-size:13px;font-weight:600;color:var(--pine)}
.evg-row .acc a{color:var(--terra)}

/* The year */
.evg-months{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
.evg-month{border:1px solid #3E5148;padding:18px 16px;min-height:150px;display:flex;flex-direction:column;gap:8px}
.evg-month .top{display:flex;justify-content:space-between;gap:8px;align-items:center}
.evg-month .m{font-size:12px;font-weight:600;letter-spacing:1.8px;text-transform:uppercase;color:#D4A95C}
.evg-month .s{font-size:11px;font-weight:600;color:#B8C4BC}
.evg-month .t{font-family:var(--font-serif),serif;font-size:22px;font-weight:600;line-height:1.15}
.evg-month.now{background:var(--ivory);border-color:var(--ivory);color:var(--ink)}
.evg-month.now .m,.evg-month.now .s{color:var(--terra)}
.evg-month.past{opacity:.78}
.evg-yearnote{margin-top:28px;font-size:15px;color:#E6DCC8}
.evg-yearnote a{color:#D4A95C;font-weight:600}

/* Plans */
.evg-toggle{display:inline-flex;background:var(--sand);border-radius:999px;padding:4px;margin-top:18px}
.evg-toggle button{border:0;cursor:pointer;font:inherit;font-size:15px;font-weight:600;padding:12px 22px;border-radius:999px;background:transparent;color:var(--ink)}
.evg-toggle button[aria-pressed="true"]{background:var(--pine);color:#fff}
.evg-plans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;max-width:960px;margin:40px auto 0}
.evg-plans.three{grid-template-columns:repeat(3,minmax(0,1fr));max-width:none;align-items:stretch}
.evg-plan{background:#fff;border:1px solid var(--line);padding:38px;display:flex;flex-direction:column;gap:18px;position:relative}
.evg-plans.three .evg-plan{background:var(--ivory);border:0;padding:32px}
.evg-plan.ring{border:2px solid var(--pine)}
.evg-plan.deep{background:var(--pine) !important;color:var(--ivory)}
.evg-plan .k{font-size:12px;font-weight:600;letter-spacing:1.8px;text-transform:uppercase;color:var(--ink-soft)}
.evg-plan.deep .k{color:#D4A95C}
.evg-plan h3{margin:0;font-family:var(--font-serif),serif;font-size:36px;font-weight:600}
.evg-plan h3 em{color:var(--terra)}
.evg-plan .amt{font-family:var(--font-sans),sans-serif;font-size:42px;font-weight:600;line-height:1.1}
.evg-plan .amt small{font-family:var(--font-sans),sans-serif}
.evg-plan .amt small{font-size:15px;font-weight:400;color:var(--ink-soft)}
.evg-plan.deep .amt small{color:#E6DCC8}
.evg-plan ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;font-size:15px}
.evg-plan li{display:flex;gap:10px}
.evg-plan li:before{content:'✓';color:var(--terra);flex:none}
.evg-plan.deep li:before{color:#D4A95C}
.evg-plan .btn{margin-top:auto;justify-content:center;border-radius:999px}
.evg-plan .badge{position:absolute;top:-13px;right:24px;background:var(--ochre);color:var(--ink);font-size:11.5px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;padding:6px 12px;border-radius:999px}
.evg-plan .mini{display:inline-flex;align-self:flex-start;background:var(--pine-soft);border-radius:999px;padding:4px}
.evg-plan .mini button{border:0;cursor:pointer;font:inherit;font-size:14px;font-weight:600;padding:9px 15px;border-radius:999px;background:transparent;color:var(--ivory)}
.evg-plan .mini button[aria-pressed="true"]{background:var(--ivory);color:var(--pine)}
.evg-plans-note{text-align:center;margin-top:28px;font-size:15px;color:var(--ink-soft)}
.evg-plans-note a{font-weight:600}

/* Pathways */
.evg-paths{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.evg-path{background:var(--ivory);padding:24px;display:flex;flex-direction:column;gap:8px;color:var(--ink);text-decoration:none}
.evg-path .evg-pq{font-family:var(--font-serif),serif;font-style:italic;font-size:21px;line-height:1.25;color:var(--terra)}
.evg-path .evg-pn{font-weight:600}
.evg-path .evg-ce{font-size:13px;color:var(--ink-soft)}

/* Faculty */
.evg-fac{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:24px}
.evg-fac > div{display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;font-weight:600;font-size:15px}
.evg-fac img,.evg-fac .ph{width:120px;height:120px;border-radius:50%;object-fit:cover;background:var(--sand)}
.evg-guests{margin-top:28px;font-size:15px;color:var(--ink-soft)}
.evg-guests a{font-weight:600}

/* Mondays */
.evg-weeks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.evg-week{background:var(--ivory);padding:24px;display:flex;flex-direction:column;gap:12px;min-height:230px}
.evg-week.now{background:var(--pine);color:var(--ivory)}
.evg-week .top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.evg-week .d{font-family:var(--font-serif),serif;font-size:30px;font-weight:600;line-height:1}
.evg-week .tag{font-size:11px;font-weight:600;letter-spacing:1.4px;text-transform:uppercase;color:#D4A95C}
.evg-week .chip{align-self:flex-start;font-size:11.5px;font-weight:600;letter-spacing:1.4px;text-transform:uppercase;background:var(--sand);color:var(--ink);padding:5px 10px;border-radius:999px}
.evg-week.now .chip{background:var(--terra);color:#fff}
.evg-week .t{font-size:17px;font-weight:600;line-height:1.3}
.evg-week .w{font-size:14px;color:var(--ink-soft)}
.evg-week.now .w{color:#E6DCC8}
.evg-week a{margin-top:auto;font-size:14px;font-weight:600;color:var(--terra);padding:8px 0}
.evg-week.now a{color:#D4A95C}

/* Replays on pine */
.evg-replays{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.evg-replays .meta{font-size:12px;font-weight:600;letter-spacing:1.4px;text-transform:uppercase;color:#D4A95C;margin-top:14px}
.evg-replays h3{margin:4px 0 2px;font-family:var(--font-serif),serif;font-size:24px;font-weight:600;color:var(--ivory)}
.evg-replays .w{font-size:14px;color:#E6DCC8}
.evg-empty{color:#E6DCC8}

/* Benefits */
.evg-benefits{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px 40px}
.evg-benefits h3{margin:0 0 6px;font-family:var(--font-sans),sans-serif;font-size:18px;font-weight:600}
.evg-benefits p{margin:0;color:var(--ink-soft)}

/* FAQ */
.evg-faq{max-width:820px;margin:0 auto}
.evg-faq h2{text-align:center;margin:0 0 28px;font-family:var(--font-serif),serif;font-weight:600;font-size:44px}
.evg-faq details{border-bottom:1px solid var(--line);padding:20px 0}
.evg-faq details:first-of-type{border-top:1px solid var(--line)}
.evg-faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:16px;font-weight:600;font-size:18px}
.evg-faq summary::-webkit-details-marker{display:none}
.evg-faq summary:after{content:'+';color:var(--terra)}
.evg-faq details[open] summary:after{content:'–'}
.evg-faq p{margin:12px 0 0;color:var(--ink-soft)}

/* Final band */
.evg-final{background:var(--terra);color:#fff;padding:72px 0}
.evg-final .wrap{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:32px;align-items:center}
.evg-final .k{font-size:12px;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:#F7D9C8}
.evg-final .t{font-family:var(--font-serif),serif;font-size:48px;font-weight:600;line-height:1.05;margin-top:10px}
.evg-final .t em{font-weight:500}
.evg-final .btns{display:flex;flex-wrap:wrap;gap:12px}
.evg-final .btn{border-radius:999px}
.evg-final .b1{background:#fff;color:var(--terra-deep)}
.evg-final .b2{background:var(--pine);color:#fff}

@media(max-width:900px){
  .evg-sec{padding:64px 0}
  .evg-head h2{font-size:38px}
  .evg-row{grid-template-columns:72px minmax(0,1fr);gap:6px 16px;padding:16px 4px}
  .evg-row .who,.evg-row .acc{grid-column:2}
  .evg-months,.evg-weeks{grid-template-columns:repeat(2,minmax(0,1fr))}
  .evg-plans,.evg-plans.three,.evg-paths,.evg-replays,.evg-benefits{grid-template-columns:1fr}
  .evg-fac{grid-template-columns:repeat(3,minmax(0,1fr))}
  .evg-final .wrap{grid-template-columns:1fr}
  .evg-final .t{font-size:36px}
}
`;

// Wisdom School / Plus, with one Monthly/Annual switch for both cards
export function WisdomPlansEvg({ prices, links, copy }) {
  const [annual, setAnnual] = useState(true);
  const href = (plus) => plus
    ? (annual ? links.wisdomPlusJoin : links.wisdomPlusMonthly) || links.wisdomJoin
    : (annual ? links.wisdomJoin : links.wisdomMonthly) || links.wisdomJoin;
  return (
    <>
      <div className="evg-center" style={{ display: 'flex' }}>
        <div className="evg-toggle" role="group" aria-label="Billing period">
          <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>Monthly</button>
          <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>Annual · best value</button>
        </div>
      </div>
      <div className="evg-plans">
        <div className="evg-plan">
          <h3>Wisdom School</h3>
          <div className="amt">{annual ? prices.wisdomYear : prices.wisdomMonthly}<small>{annual ? '/year' : '/month'}</small></div>
          <ul>{copy.ws_items.map(x => <li key={x}>{x}</li>)}</ul>
          <a className="btn btn-primary" href={href(false)}>Join Wisdom School</a>
        </div>
        <div className="evg-plan ring">
          <h3>Wisdom School <em>Plus</em></h3>
          <div className="amt">{annual ? prices.wisdomPlusYear : prices.wisdomPlusMonthly}<small>{annual ? '/year' : '/month'}</small></div>
          <ul>{copy.plus_items.map(x => <li key={x}>{x}</li>)}</ul>
          <a className="btn btn-primary" style={{ background: 'var(--pine)' }} href={href(true)}>Join Wisdom School Plus</a>
        </div>
      </div>
    </>
  );
}

// Drop-in · Meditation Pass (monthly with a free week, or annual) · Wisdom School
export function PassPlansEvg({ prices, links, next }) {
  const [annual, setAnnual] = useState(false);
  return (
    <div className="evg-plans three">
      <div className="evg-plan">
        <div className="k">Single drop-in</div>
        <div className="amt">{prices.dropin}<small> once</small></div>
        <ul>
          <li>{next ? `${next} live` : 'One live Meditation Monday'}</li>
          <li>The Zoom link by email</li>
        </ul>
        <a className="btn btn-ghost" href={links.dropinMeditation || '#plans'}>Drop in this Monday</a>
      </div>
      <div className="evg-plan deep">
        <div className="badge">Most popular</div>
        <div className="k">The Meditation Pass</div>
        <div className="mini" role="group" aria-label="Billing period">
          <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>Monthly</button>
          <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>Annual</button>
        </div>
        <div className="amt">{annual ? prices.meditationYearly : prices.meditationMonthly}<small>{annual ? '/year' : '/month'}</small></div>
        <ul>
          <li>Every live Meditation Monday</li>
          <li>The full replay library</li>
          <li>{annual ? 'About two months free compared with monthly' : 'Your first week free'}</li>
        </ul>
        <a className="btn btn-primary" href={(annual ? links.meditationYearly : links.meditationMonthly) || links.meditationMonthly}>{annual ? 'Join for the year' : 'Start your free week'}</a>
      </div>
      <div className="evg-plan">
        <div className="k">Wisdom School</div>
        <div className="amt">{prices.wisdomMonthly}<small>/month · {prices.wisdomYear}/year</small></div>
        <ul>
          <li>Everything in the Pass</li>
          <li>Monthly lectures and quarterly seminars</li>
          <li>This year’s recordings and a starter pathway</li>
        </ul>
        <a className="btn btn-ghost" href="/wisdom-school">See Wisdom School</a>
      </div>
    </div>
  );
}

// The terra band at the foot of the page: the same session the hero shows, with its countdown
export function FinalBand({ events, serverNow, label, buttons, param = 'event' }) {
  const now = useNow(serverNow);
  const key = useParam(param);
  const upcoming = events.filter(e => e.ends > now);
  const e = (param === 'event' && key && matchEvent(upcoming, key)) || upcoming[0];
  if (!e) return null;
  const left = countdown(e.at - now);
  return (
    <section className="evg-final"><div className="wrap">
      <div>
        <div className="k">{label} · {left.text === 'now' ? 'live now' : `live in ${left.text}`}</div>
        <div className="t">{e.title} <em>— {longDate(e.date)}</em></div>
      </div>
      <div className="btns">{buttons.map(([text, href], i) => <a key={text} className={`btn ${i ? 'b2' : 'b1'}`} href={href}>{text}</a>)}</div>
    </div></section>
  );
}
