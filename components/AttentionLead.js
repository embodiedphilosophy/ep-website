'use client';
import { useState, useRef, useEffect } from 'react';
import { longDate } from '@/lib/dates';
import { matchEvent, countdown } from '@/lib/upnext';
import { useNow, useParam } from './LeadParts';
import { TicketButton, TicketDialog } from './LectureTicket';

// The top of /wisdom-school in The Attention Project design (2027 on). The year's theme stays at the centre; underneath
// it, the month block always shows the next live lecture or seminar from the Master Schedule and moves on by itself the
// moment a session starts: its month and number in the year, the month's title and question (from the lecture's Public
// Title and Public Note, or the Annual Themes tab), a dial of the twelve months and a "joining now?" line that names
// what's already on demand, so joining late never feels late. ?event=<slug | E### | date> from a monthly ad shows that
// session instead, as before. Words come from content.js → lead (editable in Ops).
const isSeminar = e => e.track === 'WSQ' || /workshop|seminar|quarterly|book club/i.test(e.title);
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthIndex = m => MON.indexOf(String(m).slice(0, 3).toLowerCase());
const two = n => String(n).padStart(2, '0');

export function Ring({ color = '#E0573A', sw = 1.5, op = 1 }) {
  return (
    <svg viewBox="0 0 220 220" width="100%" height="100%" aria-hidden="true" style={{ opacity: op }}>
      <circle cx="110" cy="110" r="92" fill="none" stroke={color} strokeWidth={sw} />
      <circle cx="110" cy="110" r="62" fill="none" stroke={color} strokeWidth={sw} />
      <path d={`M110 0v34M110 186v34M0 110h34M186 110h34`} stroke={color} strokeWidth={sw} />
      <circle cx="110" cy="110" r="8" fill={color} />
    </svg>
  );
}

function Dial({ cur }) {
  const S = 560, c = S / 2, r = c - 18, pt = (i, rr) => { const a = -Math.PI / 2 + i * Math.PI / 6; return [Math.round((c + rr * Math.cos(a)) * 10) / 10, Math.round((c + rr * Math.sin(a)) * 10) / 10]; };
  const [x0, y0] = pt(0, r), [x1, y1] = pt(cur, r);
  return (
    <svg className="a-d" viewBox={`0 0 ${S} ${S}`} aria-hidden="true">
      <circle cx={c} cy={c} r={r} fill="none" stroke="rgba(28,30,44,.14)" />
      {cur > 0 && <path d={`M${x0} ${y0}A${r} ${r} 0 ${cur > 6 ? 1 : 0} 1 ${x1} ${y1}`} fill="none" stroke="#2D4DB0" strokeWidth="2" />}
      {MON.map((m, i) => {
        const [x, y] = pt(i, r), [lx, ly] = pt(i, r - 34), now = i === cur;
        return (
          <g key={m}>
            <circle cx={x} cy={y} r={now ? 11 : 7} fill={now ? '#E0573A' : i < cur ? '#2D4DB0' : '#ECE5F7'} stroke={now ? '#E0573A' : '#1C1E2C'} strokeWidth="1.5" />
            <text x={lx} y={ly + 4} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="1" fill={now ? '#E0573A' : '#555A6E'}>{m.toUpperCase()}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function AttentionLead({ events, past, year, movements = [], copy, prices, links, serverNow, middle, feature, lectures = [], children }) {
  const now = useNow(serverNow);
  const [annual, setAnnual] = useState(true);
  const key = useParam('event');
  const upcoming = events.filter(e => e.ends > now);
  const asked = key ? matchEvent(upcoming, key) : null;
  const passed = key && !asked ? matchEvent([...events, ...past], key) : null;
  const e = asked || upcoming[0];
  if (!e) return <>{children}{middle}</>;

  const kind = isSeminar(e) ? 'seminar' : 'lecture';
  const inYear = year && Number(e.date.slice(0, 4)) === year.year;
  const cur = Number(e.date.slice(5, 7)) - 1;
  const month = inYear ? year.months.find(m => monthIndex(m.month) === cur) : null;
  const done = inYear ? year.months.filter(m => monthIndex(m.month) < cur) : [];
  const mv = movements[Math.floor(cur / 3)] || {};
  const fill = s => String(s || '').replace(/\{(kind|title|date|month|n|theme|lectures|are)\}/g, (_, k) => ({
    kind, title: e.title, date: longDate(e.date), month: MONTHS[cur], n: done.length, theme: year?.title || '',
    lectures: done.length === 1 ? 'lecture' : 'lectures', are: done.length === 1 ? 'is' : 'are',
  })[k]);
  const left = countdown(e.at - now);
  const big = left.d >= 1 ? [left.d, left.d === 1 ? 'day' : 'days'] : [left.h, left.h === 1 ? 'hour' : 'hours'];
  // A single ticket on our own Stripe checkout (lib/lectures/tickets.js), when that's switched on; else the sheet's Registration URL
  const offer = e.ticket && e.at > now ? e.ticket : null;   // sold until the lecture starts
  const ticket = offer ? '#two-ways' : e.registration_url;
  const showTitle = month ? month.title : e.title;
  const question = month?.question || e.note;
  const last = cur === 11;

  return (
    <>
      <div className="att-strip"><div className="wrap">
        <span className="a-live"><span className="a-dot" aria-hidden="true" />{left.text === 'now' ? 'Live now' : `Live in ${left.text}`}</span>
        <span>{month && kind === 'lecture' ? `Lecture ${two(cur + 1)} of 12 · ` : ''}{e.title} · {longDate(e.date)}</span>
        <a href={ticket || '#join'}>{ticket ? copy.ticket_label : copy.join_label} →</a>
      </div></div>

      {passed && (
        <div className="att-passed" role="status"><div className="wrap">
          <b>{passed.title}</b> {fill(passed.has_replay ? copy.passed_replay : copy.passed_soon)} <a href="#join">{copy.passed_link}</a>
        </div></div>
      )}

      <section className="att-hero"><div className="wrap">
        <div className="a-stack">
          <p className="a-lbl"><span className="a-red">●</span>&nbsp; {year ? (copy.top_label || 'Wisdom School · {year} · {theme}').replace('{year}', year.year).replace('{theme}', year.title) : 'Wisdom School'}</p>
          <h1 dangerouslySetInnerHTML={{ __html: copy.headline || 'Wisdom School' }} />
          {copy.tagline && <p className="a-lede" style={{ maxWidth: 560 }}>{copy.tagline}</p>}
          <div className="att-month">
            <div className="a-stack" style={{ gap: 4 }}>
              <p className="a-lbl a-red">{kind === 'seminar' ? 'Seminar' : 'This month'}</p>
              <p className="a-no">{month ? two(cur + 1) : MONTHS[cur].slice(0, 3)}</p>
              {month && <p className="a-lbl a-mute">of 12</p>}
            </div>
            <div className="a-stack" style={{ gap: 10 }}>
              <p className="a-t">{showTitle}</p>
              {question && <p className="a-q">“{String(question).replace(/^["“”]+|["“”]+$/g, '')}”</p>}
              {month && e.title !== month.title && <p className="a-lbl">{kind === 'seminar' ? 'Weekend seminar' : 'Next live'}: {e.title}</p>}
              <p className="a-lbl a-mute">{[longDate(e.date), e.time, copy.where].filter(Boolean).join(' · ')}{e.teachers ? ` · with ${e.teachers}` : ''}</p>
            </div>
          </div>
          <div className="a-btns">
            <a className="a-b" href={links?.wisdomJoin || '#join'}>{copy.member_cta || 'Join for the year'}</a>
            <a className="a-b a-ghost" href={ticket ? '#two-ways' : '#year'}>{ticket ? fill(copy.ticket_cta || 'Reserve this {kind} only') : copy.see_year || 'See the year'}</a>
          </div>
          {inYear && (done.length === 0 ? copy.catch_first : last ? copy.catch_last : copy.catch_mid) && (
            <p className="att-catch">
              {done.length === 0 ? fill(copy.catch_first)
                : last ? <>{fill(copy.catch_last)} <b>{done.map(m => m.title).join(' · ')}</b></>
                : <>{fill(copy.catch_mid)} <b>{done.map(m => m.title).join(' · ')}</b>.</>}
            </p>
          )}
        </div>
        <div className="att-dial">
          {inYear && <Dial cur={cur} />}
          <div className={`a-img${mv.dark ? ' a-dark' : ''}`}>{mv.img && <img src={mv.img} alt={mv.alt || ''} />}</div>
          <div className="a-ringwrap"><Ring op={0.9} /></div>
          <div className="att-count">
            <p className="a-n">{big[0]}</p>
            <div><p className="a-lbl" style={{ color: '#B9B2A4' }}>{big[1]}</p><p className="a-lbl">{done.length === 0 && inYear ? (copy.count_first || 'until the year begins') : (copy.count_next || 'until we go live')}</p></div>
          </div>
        </div>
      </div></section>

      {middle}

      <LectureRow lectures={lectures} now={now} startDate={e.date} copy={feature} where={copy.where} />

      <section className="a-sec att-ways att-quiet" id="two-ways"><div className="wrap">
        <p className="a-lbl a-mute">{copy.ways_eyebrow}</p>
        <h3 className="a-h3">{copy.ways_heading}</h3>
        <div className="a-grid">
          <div className="a-card">
            <p className="a-lbl a-red">{fill(copy.ticket_kicker)}</p>
            <p className="a-t">{e.title}</p>
            {offer ? <p className="a-pr">${offer.price}<small> one-time</small></p> : /^\$/.test(e.price) && <p className="a-pr">{e.price}<small> one-time</small></p>}
            {ticket ? <ul>{[...copy.ticket_items, ...(offer && copy.ticket_replay_item ? [copy.ticket_replay_item.replace('{days}', offer.days)] : [])].map(x => <li key={x}>{fill(x)}</li>)}</ul> : <p className="a-p">{fill(copy.ticket_soon)}</p>}
            {offer ? <TicketButton className="a-b a-ghost">{copy.ticket_button}</TicketButton>
              : ticket ? <a className="a-b a-ghost" href={ticket}>{copy.ticket_button}</a> : <span className="a-b a-ghost" aria-disabled="true" style={{ opacity: 0.5 }}>{copy.ticket_soon_button}</span>}
          </div>
          <div className="a-card a-deep">
            <p className="a-lbl a-red">{fill(copy.member_kicker)}</p>
            <div className="att-toggle" role="group" aria-label="Billing period">
              <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>{copy.monthly_label || 'Monthly'}</button>
              <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>{copy.annual_label || 'Annual · best value'}</button>
            </div>
            <p className="a-t">Wisdom School</p>
            <p className="a-pr">{annual ? prices.wisdomYear : prices.wisdomMonthly}<small> /{annual ? 'year' : 'month'}</small></p>
            <ul>{copy.member_items.map(x => <li key={x}>{fill(x)}</li>)}</ul>
            {copy.credit_note && <p className="a-p">{copy.credit_note}</p>}
            <a className="a-b" href={(annual ? links?.wisdomJoin : links?.wisdomMonthly || links?.wisdomJoin) || '#join'}>{copy.member_button}</a>
            {prices?.wisdomPlusYear && (
              <>
                <hr style={{ border: 0, borderTop: '1px solid currentColor', opacity: 0.2, margin: '22px 0' }} />
                <p className="a-lbl a-red">{copy.plus_kicker || 'Or add the whole archive'}</p>
                <p className="a-t">Wisdom School Plus</p>
                <p className="a-pr">{annual ? prices.wisdomPlusYear : prices.wisdomPlusMonthly}<small> /{annual ? 'year' : 'month'}</small></p>
                <ul>{(copy.plus_items || []).map(x => <li key={x}>{fill(x)}</li>)}</ul>
                <a className="a-b a-ghost" href={(annual ? links?.wisdomPlusJoin : links?.wisdomPlusMonthly || links?.wisdomPlusJoin) || links?.wisdomJoin || '#join'}>{copy.plus_button || 'Join Wisdom School Plus'}</a>
              </>
            )}
          </div>
        </div>
        {offer && <TicketDialog key={offer.slug} offer={offer} memberUrl={links?.wisdomJoin} memberPrice={prices?.wisdomMonthly ? `${prices.wisdomMonthly} a month` : ''} />}
      </div></section>
    </>
  );
}

// The upcoming lectures and seminars, one card each, scrolling sideways; it opens on the session the header shows
function LectureRow({ lectures, now, startDate, copy = {}, where }) {
  const track = useRef(null);
  const list = lectures.filter(l => l.ends > now);
  const start = Math.max(0, list.findIndex(l => l.date === startDate));
  const [at, setAt] = useState(start);
  useEffect(() => {
    const el = track.current?.children[start];
    if (el && start > 0) track.current.scrollLeft = el.offsetLeft - track.current.offsetLeft;
  }, [start]);
  if (!list.length) return null;
  const onScroll = () => {
    const t = track.current; if (!t) return;
    const w = t.children[0]?.offsetWidth || 1;
    setAt(Math.min(list.length - 1, Math.round(t.scrollLeft / (w + 24))));
  };
  const go = d => {
    const t = track.current, el = t?.children[Math.max(0, Math.min(list.length - 1, at + d))];
    if (el) t.scrollTo({ left: el.offsetLeft - t.offsetLeft, behavior: 'smooth' });
  };
  return (
    <section className="a-sec att-feature" id="lecture"><div className="wrap">
      <div className="att-row-head">
        <div className="a-stack" style={{ gap: 14 }}>
          <p className="a-lbl a-red">{copy.eyebrow || 'Upcoming lectures'}</p>
          {copy.heading && <h2 className="a-h2" dangerouslySetInnerHTML={{ __html: copy.heading }} />}
        </div>
        {list.length > 1 && (
          <div className="att-arrows">
            <span className="a-lbl a-mute">{String(at + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
            <button type="button" aria-label="Previous lecture" onClick={() => go(-1)} disabled={at === 0}>←</button>
            <button type="button" aria-label="Next lecture" onClick={() => go(1)} disabled={at === list.length - 1}>→</button>
          </div>
        )}
      </div>
      <div className="att-row" ref={track} onScroll={onScroll}>
        {list.map(l => (
          <article key={l.key} className={`att-slide${l.card ? ' has-card' : ''}`}>
            {l.card ? (
              <div className="att-card"><img src={l.card} alt={`${l.title.replace(/<[^>]+>/g, '')}${l.question ? `: ${l.question}` : ''}`} width="1200" height="600" loading="lazy" /></div>
            ) : (
            <div className="att-feat-pic">
              <div className={`a-face${l.photo ? '' : ' a-plate'}${l.dark ? ' a-dark' : ''}`}>
                {l.photo ? <img src={l.photo} alt={l.teacher || ''} loading="lazy" /> : l.img ? <img src={l.img} alt="" loading="lazy" /> : null}
              </div>
              <div className="a-ringwrap"><Ring op={0.9} /></div>
            </div>
            )}
            <div className="a-stack" style={{ gap: 16 }}>
              <p className="a-lbl a-red">{l.eyebrow}</p>
              {!l.card && <h3 className="a-st" dangerouslySetInnerHTML={{ __html: l.title }} />}
              {!l.card && l.question && <p className="a-q">“{String(l.question).replace(/^["“”]+|["“”]+$/g, '')}”</p>}
              {l.teacher && (
                <p className="a-lbl att-who">
                  {l.card && l.photo && <img src={l.photo} alt="" width="52" height="52" loading="lazy" />}
                  <span>with {l.teacher}{l.role ? <span className="a-mute"> · {l.role}</span> : null}</span>
                </p>
              )}
              {l.summary.map(t => <p key={t} className="a-p" style={{ fontSize: 18, color: 'var(--ink)' }}>{t}</p>)}
              <p className="a-lbl a-mute">{[longDate(l.date), l.time, where].filter(Boolean).join(' · ')}</p>
            </div>
          </article>
        ))}
      </div>
    </div></section>
  );
}

// Tuition with a monthly / annual switch, in the same look
export function AttentionPlans({ prices, links, copy }) {
  const [annual, setAnnual] = useState(true);
  const href = plus => plus ? (annual ? links.wisdomPlusJoin : links.wisdomPlusMonthly) || links.wisdomJoin
    : (annual ? links.wisdomJoin : links.wisdomMonthly) || links.wisdomJoin;
  return (
    <>
      <div style={{ display: 'flex' }}>
        <div className="att-toggle" role="group" aria-label="Billing period">
          <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>Monthly</button>
          <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>Annual · best value</button>
        </div>
      </div>
      <div className="att-plans">
        <div className="att-plan">
          <p className="a-lbl a-red">Wisdom School</p>
          <p className="a-amt">{annual ? prices.wisdomYear : prices.wisdomMonthly}<small> /{annual ? 'year' : 'month'}</small></p>
          <ul className="a-ticks">{copy.ws_items.map(x => <li key={x}>{x}</li>)}</ul>
          <a className="a-b" href={href(false)}>Join Wisdom School</a>
        </div>
        <div className="att-plan a-deep">
          <p className="a-lbl a-red">Recommended · Wisdom School Plus</p>
          <p className="a-amt">{annual ? prices.wisdomPlusYear : prices.wisdomPlusMonthly}<small> /{annual ? 'year' : 'month'}</small></p>
          <ul className="a-ticks">{copy.plus_items.map(x => <li key={x}>{x}</li>)}</ul>
          <a className="a-b" href={href(true)}>Join Wisdom School Plus</a>
        </div>
      </div>
    </>
  );
}

// The red band at the foot: the same session the header shows
export function AttentionFinal({ events, serverNow, copy }) {
  const now = useNow(serverNow);
  const key = useParam('event');
  const upcoming = events.filter(e => e.ends > now);
  const e = (key && matchEvent(upcoming, key)) || upcoming[0];
  return (
    <section className="att-final"><div className="wrap">
      <div className="a-stack" style={{ gap: 16 }}>
        <p className="a-lbl">{copy.label}</p>
        {copy.heading && <p className="a-t" dangerouslySetInnerHTML={{ __html: copy.heading }} />}
      </div>
      <div className="a-stack" style={{ gap: 14, alignItems: 'flex-start' }}>
        <a className="a-b a-inkb" href="#join">{copy.join}</a>
        {e && <p className="a-lbl">Next live · {e.title} · {longDate(e.date)}</p>}
      </div>
    </div></section>
  );
}
