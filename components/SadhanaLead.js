'use client';
import Collage from './Collage';
import { longDate } from '@/lib/dates';
import { countdown } from '@/lib/upnext';
import { useNow, LEAD_CSS, Icon } from './LeadParts';

// The top of /sadhana-school, built like the Wisdom School and Meditation Pass heroes: it leads with the season that is
// coming up next (or the one in session) and counts down to its next session, while the main button sells the year.
// It moves on by itself: before a season starts it says "Begins in …", during it "Week 3 of 8 · live in …", and once
// the season's last session has started the page's own server render has already moved `season` on to the next one.
// sessions: [{ date, at, ends }] for the featured season. Nothing upcoming → the plain hero passed as children.
export default function SadhanaLead({ season, sessions, theme, year, blurb, teachers, img, ground, photo, yearCta, seasonCta, pageHref, serverNow, children }) {
  const now = useNow(serverNow);
  const upcoming = sessions.filter(s => s.ends > now);
  const s = upcoming[0];
  if (!s) return children || null;

  const idx = sessions.indexOf(s);
  const started = idx > 0 || s.at <= now;
  const left = countdown(s.at - now);
  const big = left.d >= 1 ? [left.d, left.d === 1 ? 'day' : 'days'] : [left.h, left.h === 1 ? 'hour' : 'hours'];
  const total = sessions.length;
  const live = left.text === 'now';
  const stripLead = started
    ? (live ? `Week ${idx + 1} of ${total} · live now` : `Week ${idx + 1} of ${total} · live in ${left.text}`)
    : `Begins in ${left.text}`;

  return (
    <>
      <style>{LEAD_CSS}{SS_LEAD_CSS}</style>
      <div className="lead-strip"><div className="wrap">
        <span className="live"><span className="dot" aria-hidden="true" />{stripLead}</span>
        <span>{season.key}: {season.title} · {started ? 'now in session' : longDate(season.start)}</span>
        <a href="#enroll">{yearCta.short} →</a>
      </div></div>

      <section className="hero page-hero lead-hero">
        <div className="wrap hero-inner">
          <div>
            <span className="eyebrow">Sādhana School · {season.key} · {started ? `Week ${idx + 1} of ${total}` : `Begins ${longDate(season.start)}`}</span>
            <h1>{season.title}</h1>
            {season.texts && <p className="ss-lead-texts">{season.texts}</p>}
            {blurb && <p className="sub">{blurb}</p>}
            <div className="lead-meta">
              <span>{Icon.date}{longDate(season.start)} – {longDate(season.end)}</span>
              {season.meeting && <span>{Icon.time}{season.meeting}</span>}
              <span>{Icon.zoom}Live on Zoom · recorded</span>
              {teachers && <span>{Icon.who}{teachers}</span>}
            </div>
            <div className="btns">
              <a className="btn btn-primary" href={yearCta.href}>{yearCta.label}</a>
              <a className="btn btn-ghost" href={seasonCta.href}>{seasonCta.label}</a>
              {pageHref && <a className="alt" href={pageHref}>See the full season</a>}
            </div>
            <p className="fine">{season.key} is part of {theme}{year ? ` ${year}` : ''}, a year of study and daily practice in the non-dual Śākta-Śaiva tradition of Kashmir. Every season stands on its own; the year brings them together, with the summer retreat.</p>
          </div>
          <div className="hero-aside keep lead-aside">
            {photo?.src ? <img className="ss-lead-photo-art" src={photo.src} alt={photo.alt || ''} /> : <Collage img={img} ground={ground} className="hero-collage" />}
            <div className="lead-count">
              {live ? <div className="n">Live</div> : <div className="n">{big[0]}</div>}
              <div>{!live && <div className="l">{big[1]}</div>}<div>{started ? 'until the next session' : `until ${season.key} begins`}</div></div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

const SS_LEAD_CSS = `
.ss-lead-photo-art{width:100%;max-width:440px;display:block;margin:0 auto 60px;box-shadow:0 18px 40px rgba(30,26,20,.2)}
@media(max-width:900px){.lead-hero .hero-aside.keep .ss-lead-photo-art{display:none}}
.ss-lead-texts{font-family:var(--font-serif),serif;font-size:22px;font-style:italic;color:var(--ink-soft);margin:6px 0 0}
`;
