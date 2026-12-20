'use client';
import { longDate } from '@/lib/dates';
import { countdown } from '@/lib/upnext';
import { useNow, LEAD_CSS } from './LeadParts';

// The top of /sadhana-school: two halves side by side. The left half says what Sādhana School is and sells the year; the
// right half is the season that's enrolling now (or in session), with its own button and a live countdown. It moves on by
// itself like SadhanaLead did: "Begins in …" before the season, "Week 3 of 8 · live in …" during it, and once the season's
// last session has started the page's server render has already moved `season` on. No upcoming session → `children`.
// school: { eyebrow, title, lede, facts: [[n, label]], yearCta: { label, href }, howHref }
// season: { key, title, blurb, schedule, photo: { src, alt }, cta: { label, href }, sessionsHref, sessionsLabel }
export default function SadhanaSplit({ school, season, sessions, serverNow, children }) {
  const now = useNow(serverNow);
  const upcoming = sessions.filter(s => s.ends > now);
  const s = upcoming[0];
  if (!s) return children || null;

  const idx = sessions.indexOf(s);
  const started = idx > 0 || s.at <= now;
  const left = countdown(s.at - now);
  const live = left.text === 'now';
  const total = sessions.length;
  const chip = started ? `Now in session · ${season.key}` : `Now enrolling · ${season.key}`;
  const when = started
    ? (live ? `Week ${idx + 1} of ${total} · live now` : `Week ${idx + 1} of ${total} · next session in ${left.text}`)
    : `Begins ${longDate(season.start)} · in ${left.text}`;

  return (
    <>
      <style>{LEAD_CSS}{SPLIT_CSS}</style>
      <div className="lead-strip"><div className="wrap">
        <span className="live"><span className="dot" aria-hidden="true" />{when}</span>
        <span>{season.key}: {season.title}</span>
        <a href={season.cta.href}>{season.cta.short || 'Join'} →</a>
      </div></div>

      <section className="ss-split">
        <div className="ss-school">
          <span className="eyebrow">{school.eyebrow}</span>
          <h1>{school.title}</h1>
          <p className="ss-lede">{school.lede}</p>
          <div className="ss-facts">
            {school.facts.map(([n, l]) => <div key={l}><div className="n">{n}</div><div className="l">{l}</div></div>)}
          </div>
          <div className="ss-btns">
            <a className="btn btn-dark" href={school.yearCta.href}>{school.yearCta.label}</a>
            <a className="btn btn-ghost" href={school.howHref}>How the school works</a>
          </div>
        </div>
        <aside className="ss-season" aria-label={`${season.key}: ${season.title}`}>
          <span className="ss-chip">{chip}</span>
          {season.photo?.src && <img src={season.photo.src} alt={season.photo.alt || ''} />}
          <div>
            <h2>{season.title}</h2>
            {season.blurb && <p className="ss-blurb">{season.blurb}</p>}
            {season.schedule && <p className="ss-when">{season.schedule}</p>}
          </div>
          <div className="ss-btns">
            <a className="btn btn-gold" href={season.cta.href}>{season.cta.label}</a>
            {season.sessionsHref && <a className="ss-alt" href={season.sessionsHref}>{season.sessionsLabel || 'See the sessions'} →</a>}
          </div>
        </aside>
      </section>
    </>
  );
}

const SPLIT_CSS = `
.ss-split{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);background:var(--ivory)}
.ss-school{padding:clamp(48px,6vw,88px) clamp(20px,4vw,64px);display:flex;flex-direction:column;justify-content:center}
.ss-school .eyebrow{display:block}
.ss-school h1{font-size:clamp(44px,5.4vw,80px);line-height:1;letter-spacing:-.5px;margin:18px 0 0;max-width:760px}
.ss-lede{font-size:19px;line-height:1.6;color:var(--ink-soft);max-width:620px;margin:24px 0 0}
.ss-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));max-width:640px;margin-top:32px;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.ss-facts > div{padding:16px 16px 16px 0}
.ss-facts > div + div{padding-left:16px;border-left:1px solid var(--line)}
.ss-facts .n{font-family:var(--font-serif),serif;font-size:38px;font-weight:600;line-height:1}
.ss-facts .l{font-size:14px;color:var(--ink-soft);margin-top:6px;line-height:1.4}
.ss-btns{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:30px}
.ss-split .btn-dark{background:var(--ink);color:var(--ivory)}
.ss-split .btn-dark:hover{background:#000}
.ss-season{background:#16120F;color:#F3E6CF;padding:clamp(32px,4vw,56px);display:flex;flex-direction:column;gap:20px;justify-content:center}
.ss-chip{align-self:flex-start;background:#B8261B;color:#fff;font-size:12.5px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:7px 12px}
.ss-season img{width:100%;aspect-ratio:5/4;object-fit:cover;object-position:center 20%;display:block}
.ss-season h2{font-size:clamp(38px,3.8vw,56px);line-height:.98;color:#fff;margin:0}
.ss-blurb{font-size:16px;line-height:1.55;margin:12px 0 0}
.ss-when{font-size:14px;font-weight:600;color:#D9A43A;margin:14px 0 0}
.ss-season .ss-btns{margin-top:0}
.ss-split .btn-gold{background:#D9A43A;color:#16120F;font-weight:700}
.ss-split .btn-gold:hover{background:#E8B54B}
.ss-alt{color:#F3E6CF;font-weight:600;font-size:15px;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#D9A43A}
@media(max-width:960px){.ss-split{grid-template-columns:1fr}.ss-season img{aspect-ratio:16/10}}
@media(max-width:520px){.ss-facts{grid-template-columns:1fr}.ss-facts > div + div{padding-left:0;border-left:0;border-top:1px solid var(--line)}}
`;
