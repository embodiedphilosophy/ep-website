'use client';
import { useState } from 'react';
import { longDate } from '@/lib/dates';
import { countdown, todayETClient } from '@/lib/upnext';
import { useNow, useParam } from './LeadParts';
import { Tag, streamColour, streamOf } from './PassFaceliftParts';

// /meditation-pass, "A · Quiet facelift" (Dec 2026 design, canvas "New Year meditation campaign"). The hero always shows this
// coming Monday from the Master Schedule with a live countdown, and moves on by itself once a session starts. Ads link to
// ?offer=trial (default) or ?offer=dropin and the main button follows whichever the ad promised.

export function PassHeroA({ events, copy, offers, serverNow, children }) {
  const now = useNow(serverNow);
  const want = useParam('offer').toLowerCase();
  const e = events.find(x => x.ends > now);
  if (!e) return children || null;
  const o = offers[want] || offers.trial;
  const left = countdown(e.at - now);
  const stream = streamOf(e.title);
  const daysOff = Math.round((Date.parse(e.date + 'T12:00:00Z') - Date.parse(todayETClient(now) + 'T12:00:00Z')) / 864e5);
  const when = daysOff <= 0 ? 'today.' : daysOff < 7 ? `this ${weekday(e.date)}.` : `on ${longDate(e.date)}.`;

  return (
    <section className="mpa-hero"><div className="mpa-wrap mpa-hero-in">
      <div className="mpa-hero-copy">
        <Tag>{copy.eyebrow}</Tag>
        <h1>{copy.heading} <em>{when}</em></h1>
        <p className="lede">{copy.lede}</p>
        <div className="mpa-btns">
          <a className="mpa-btn dark" href={o.href}>{o.primary}</a>
          <a className="mpa-alt" href={o.alt_href}>{o.secondary}</a>
        </div>
        <p className="fine">{o.fine}</p>
      </div>
      <div className="mpa-card">
        <div className="art">
          <svg aria-hidden="true" width="100%" height="100%">
            {[90, 135, 180, 225].map(r => <circle key={r} cx="50%" cy="160" r={r} fill="none" stroke="#7E8CC9" strokeWidth="1.5" />)}
          </svg>
          <img src="/img/meditation-pass/sitter.webp" alt="" />
        </div>
        <div className="body">
          <div><Tag small bg={streamColour(stream)} fg="#1B1714">{stream || 'Meditation Monday'}</Tag></div>
          <div className="when">{longDate(e.date)}{e.time ? ` · ${e.time}` : ''}</div>
          <div className="ttl">{e.note || e.title}</div>
          <div className="who">{e.teachers ? `With ${e.teachers} · ` : ''}{copy.where}</div>
          <div className="boxes" aria-label={left.text === 'now' ? 'Live now' : `Starts in ${left.text}`}>
            <div><b>{left.d}</b><span>DAYS</span></div>
            <div><b>{left.h}</b><span>HOURS</span></div>
            <div><b>{String(left.m).padStart(2, '0')}</b><span>MINUTES</span></div>
          </div>
        </div>
      </div>
    </div></section>
  );
}

export function PassPlansA({ prices, links, next }) {
  const [annual, setAnnual] = useState(false);
  const passHref = (annual ? links.meditationYearly : links.meditationMonthly) || links.meditationMonthly;
  return (
    <div className="mpa-plans">
      <div className="mpa-plan">
        <div className="k">Single drop-in</div>
        <div className="amt">{prices.dropin} once</div>
        <ul>
          <li>{next ? `${next} live` : 'One live Meditation Monday'}</li>
          <li>The Zoom link by email</li>
        </ul>
        <div className="go"><a className="mpa-btn line" href={links.dropinMeditation || '#plans'}>Drop in this Monday</a></div>
      </div>
      <div className="mpa-plan deep">
        <div><Tag small bg="#D5A13B" fg="#1B1714">Most popular</Tag></div>
        <div className="k">The Meditation Pass</div>
        <div className="amt">{annual ? `${prices.meditationYearly}/year` : `${prices.meditationMonthly}/month`}</div>
        <ul>
          <li>Every live Meditation Monday</li>
          <li>The full replay library</li>
          <li>{annual ? 'About two months free compared with monthly' : 'Your first week free'}</li>
        </ul>
        <div className="go">
          <a className="mpa-btn gold" href={passHref}>{annual ? 'Join for the year' : 'Start your free week'}</a>
          {links.meditationYearly && (
            <button type="button" className="mpa-switch" onClick={() => setAnnual(!annual)}>
              {annual ? `Or ${prices.meditationMonthly} a month, first week free` : `Or ${prices.meditationYearly} for the year`}
            </button>
          )}
        </div>
      </div>
      <div className="mpa-plan">
        <div className="k">Wisdom School</div>
        <div className="amt">{prices.wisdomMonthly}/month · {prices.wisdomYear}/year</div>
        <ul>
          <li>Everything in the Pass</li>
          <li>Monthly lectures and quarterly seminars</li>
          <li>This year’s recordings and a starter pathway</li>
        </ul>
        <div className="go"><a className="mpa-btn line" href="/wisdom-school">See Wisdom School</a></div>
      </div>
    </div>
  );
}

export function PassFinalA({ events, serverNow, buttons }) {
  const now = useNow(serverNow);
  const e = events.find(x => x.ends > now);
  if (!e) return null;
  const left = countdown(e.at - now);
  return (
    <section className="mpa-final"><div className="mpa-wrap">
      <div className="txt">
        <span className="k">NEXT SIT · {left.text === 'now' ? 'LIVE NOW' : `LIVE IN ${left.text.toUpperCase()}`}</span>
        <span className="t">{e.title}, {longDate(e.date)}</span>
      </div>
      <div className="mpa-btns">
        {buttons.map(([text, href], i) => <a key={text} className={`mpa-btn ${i ? 'ghost' : 'gold'}`} href={href}>{text}</a>)}
      </div>
    </div></section>
  );
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const weekday = d => DAYS[new Date(d + 'T12:00:00Z').getUTCDay()];

