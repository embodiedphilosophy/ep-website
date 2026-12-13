'use client';
import Collage from './Collage';
import { longDate } from '@/lib/dates';
import { countdown, todayETClient } from '@/lib/upnext';
import { useNow, useParam, LEAD_CSS } from './LeadParts';

// The top of /meditation-pass: always this coming Monday's session from the Master Schedule, with a live countdown, moving
// on to the next Monday by itself once a session starts. Ads link to /meditation-pass?offer=trial (the default) or
// ?offer=dropin, and the main button follows whichever the ad promised.
export default function MeditationLead({ events, copy, offers, img = 'rui-fish', serverNow, children }) {
  const now = useNow(serverNow);
  const want = useParam('offer').toLowerCase();
  const e = events.find(x => x.ends > now);
  if (!e) return children || null;
  const o = offers[want] || offers.trial;
  const left = countdown(e.at - now);
  const [, stream] = String(e.title).split(/\s+·\s+/);
  const today = todayETClient(now);
  const daysOff = Math.round((Date.parse(e.date + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z')) / 864e5);
  const when = daysOff <= 0 ? 'today.' : daysOff < 7 ? `this ${weekday(e.date)}.` : `on ${longDate(e.date)}.`;

  return (
    <>
      <style>{LEAD_CSS}</style>
      <div className="lead-strip"><div className="wrap">
        <span className="live"><span className="dot" aria-hidden="true" />{left.text === 'now' ? 'Live now' : `Live in ${left.text}`}</span>
        <span>{stream || 'Meditation Monday'}{e.teachers ? ` with ${e.teachers}` : ''} · {longDate(e.date)}{e.time ? `, ${e.time}` : ''}</span>
        <a href={o.href}>{o.strip} →</a>
      </div></div>

      <section className="hero page-hero lead-hero">
        <div className="wrap hero-inner">
          <div>
            <span className="eyebrow">{copy.eyebrow}</span>
            <h1>{copy.heading} <em>{when}</em></h1>
            <p className="sub">{copy.lede}</p>
            <div className="btns">
              <a className="btn btn-primary" href={o.href}>{o.primary}</a>
              <a className="alt" href={o.alt_href}>{o.secondary}</a>
            </div>
            <p className="fine">{o.fine}</p>
          </div>
          <div className="hero-aside keep">
            <div className="mp-card">
              <Collage img={img} ground="navy" />
              <div className="body">
                <span className="chip">{stream || 'Meditation Monday'}</span>
                <span className="when">{longDate(e.date)}{e.time ? ` · ${e.time}` : ''}</span>
                <div className="ttl">{e.note || e.title}</div>
                {e.teachers && <div className="who">With {e.teachers} · {copy.where}</div>}
                <div className="boxes" aria-label={`Starts in ${left.text}`}>
                  <div className="box"><div className="n">{left.d}</div><div className="l">days</div></div>
                  <div className="box"><div className="n">{left.h}</div><div className="l">hours</div></div>
                  <div className="box"><div className="n">{String(left.m).padStart(2, '0')}</div><div className="l">minutes</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const weekday = d => DAYS[new Date(d + 'T12:00:00Z').getUTCDay()];
