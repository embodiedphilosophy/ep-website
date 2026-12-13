'use client';
import Collage from './Collage';
import { longDate, month } from '@/lib/dates';
import { matchEvent, countdown } from '@/lib/upnext';
import { useNow, useParam, LEAD_CSS, Icon } from './LeadParts';

// The top of /wisdom-school: it always leads with the next live lecture or seminar from the Master Schedule, and moves on
// to the following one by itself the moment a session starts. A monthly ad links to /wisdom-school?event=<slug of the title>
// (or the event's ID, e.g. E047, or its date): the hero, the strip and the ticket card then show that session, so the ad and
// the page say the same thing. An ad link to a session that has already happened says so and shows what's next instead.
// Words come from content.js → lead (editable in Ops); {kind} {title} {date} {month} are filled per session.
const isSeminar = e => e.track === 'WSQ' || /workshop|seminar|quarterly|book club/i.test(e.title);

export default function WisdomLead({ events, past, copy, prices, links, img = 'woman-music', serverNow, children }) {
  const now = useNow(serverNow);
  const key = useParam('event');
  const upcoming = events.filter(e => e.ends > now);
  const asked = key ? matchEvent(upcoming, key) : null;
  const passed = key && !asked ? matchEvent([...events, ...past], key) : null;
  const e = asked || upcoming[0];
  if (!e) return children || null; // nothing scheduled: the page's plain hero

  const kind = isSeminar(e) ? 'seminar' : 'lecture';
  const fill = s => String(s || '').replace(/\{(kind|title|date|month)\}/g, (m, k) => ({ kind, title: e.title, date: longDate(e.date), month: monthName(e.date) })[k]);
  const left = countdown(e.at - now);
  const ticket = e.registration_url;
  const dek = e.note || e.summary || copy.dek;
  // The badge agrees with the strip: whole days, then hours on the last day
  const big = left.d >= 1 ? [left.d, left.d === 1 ? 'day' : 'days'] : [left.h, left.h === 1 ? 'hour' : 'hours'];

  return (
    <>
      <style>{LEAD_CSS}</style>
      <div className="lead-strip"><div className="wrap">
        <span className="live"><span className="dot" aria-hidden="true" />{left.text === 'now' ? 'Live now' : `Live in ${left.text}`}</span>
        <span>{e.title} · {longDate(e.date)}{copy.strip_line ? ` · ${copy.strip_line}` : ''}</span>
        <a href={ticket || '#pricing'}>{ticket ? copy.ticket_label : copy.join_label} →</a>
      </div></div>

      {passed && (
        <div className="lead-passed" role="status"><div className="wrap">
          <b>{passed.title}</b> {fill(passed.has_replay ? copy.passed_replay : copy.passed_soon)}{' '}
          <a href="#pricing">{copy.passed_link}</a>
        </div></div>
      )}

      <section className="hero page-hero lead-hero">
        <div className="wrap hero-inner">
          <div>
            <span className="eyebrow">{fill(kind === 'seminar' ? copy.kicker_seminar : copy.kicker_lecture)}</span>
            <h1>{e.title}</h1>
            {dek && <p className="sub">{dek}</p>}
            <div className="lead-meta">
              <span>{Icon.date}{longDate(e.date)}</span>
              {e.time && <span>{Icon.time}{e.time}</span>}
              <span>{Icon.zoom}{copy.where}</span>
              {e.teachers && <span>{Icon.who}{e.teachers}</span>}
            </div>
            <div className="btns">
              <a className="btn btn-primary" href={ticket || '#pricing'}>{ticket ? copy.ticket_label + (/^\$/.test(e.price) ? ` · ${e.price}` : '') : copy.join_label}</a>
              <a className="alt" href="#two-ways">{copy.alt_label}</a>
            </div>
            {copy.trust && <p className="fine">{copy.trust}</p>}
          </div>
          <div className="hero-aside keep lead-aside">
            <Collage img={img} ground="slate" className="hero-collage" />
            <div className="lead-count">
              <div className="n">{big[0]}</div>
              <div><div className="l">{big[1]}</div><div>until we go live</div></div>
            </div>
          </div>
        </div>
      </section>

      {(
        <section className="sec lead-ways" id="two-ways"><div className="wrap">
          <div className="sec-head"><span className="eyebrow">{copy.ways_eyebrow}</span><h2>{copy.ways_heading}</h2></div>
          <div className="grid">
            <div className="card">
              <div className="k">{fill(copy.ticket_kicker)}</div>
              <div className="t">{e.title}</div>
              {/^\$/.test(e.price) && <div className="p">{e.price}<small> one-time</small></div>}
              {ticket ? <ul>{copy.ticket_items.map(x => <li key={x}>{fill(x)}</li>)}</ul> : <p style={{ margin: 0, color: 'var(--ink-soft)' }}>{fill(copy.ticket_soon)}</p>}
              {ticket ? <a className="btn btn-ghost" href={ticket}>{copy.ticket_button}</a> : <span className="btn btn-ghost" aria-disabled="true" style={{ opacity: 0.5, cursor: 'default' }}>{copy.ticket_soon_button}</span>}
            </div>
            <div className="card deep">
              {copy.member_badge && <div className="badge">{copy.member_badge}</div>}
              <div className="k">{fill(copy.member_kicker)}</div>
              <div className="t">Wisdom School</div>
              <div className="p">{prices.wisdomMonthly}<small>/month · or {prices.wisdomYear}/year</small></div>
              <ul>{copy.member_items.map(x => <li key={x}>{fill(x)}</li>)}</ul>
              {copy.credit_note && <div className="note">{copy.credit_note}</div>}
              <a className="btn btn-primary" href={links?.wisdomJoin || '#pricing'}>{copy.member_button}</a>
            </div>
          </div>
        </div></section>
      )}
    </>
  );
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthName = d => MONTHS[Number(d.slice(5, 7)) - 1] || month(d);
