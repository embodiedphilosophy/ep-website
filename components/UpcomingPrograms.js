import { SESSIONS } from './opensessions/data';
import { isHeld, unheld } from '../lib/holds';

// Where a catalog card goes: the offering's own page (page_url in the Catalog), an Open Session's landing page, or its Course Library page
const OS_LP = Object.fromEntries(SESSIONS.filter(s => s.course && s.page).map(s => [s.course, `/lp/${s.page}`]));
// A workshop whose page is on hold (data/page-holds.json) links to the whole series
export const linkOf = o => isHeld(o.id) ? unheld(`/courses/${o.id}`) : unheld(o.pageUrl || OS_LP[o.id] || `/courses/${o.id}`);
// The Open Sessions' own card art (public/open-sessions): the session's colour, Kalighat painting, numeral and Sanskrit word
const OS_ART = Object.fromEntries(SESSIONS.filter(s => s.course).map(s => [s.course, { image: `/open-sessions/art-${s.n}.webp`, ground: s.ground }]));
export const artOf = o => OS_ART[o.id]
  ? { backgroundImage: `url("${OS_ART[o.id].image}")`, backgroundColor: OS_ART[o.id].ground }
  : o.cover ? { backgroundImage: `url("${o.cover}")` } : undefined;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = s => { const [, m, d] = s.split('-').map(Number); return { m: MONTHS[m - 1], d }; };
const names = o => (o.teachers || []).map(t => t.name).join(' & ');

// The coming one-off live workshops (kind "Workshop" in the Catalog), soonest first
export const upcomingWorkshops = (items = [], today = '', max = 6) => items
  .filter(o => o.kind === 'Workshop' && o.next && o.next >= today)
  .sort((x, y) => x.next.localeCompare(y.next)).slice(0, max);

// "Upcoming Programs": the programmes from app/courses/programs.js first, then the one-off workshops.
// Heads /events (Dec 20 2026; it used to head the Course Library, which now shows a slim strip linking here).
// Uses the Course Library's styles (app/courses/courses.css), so it must sit inside an element with class "cl".
export default function UpcomingPrograms({ programs = [], workshops = [], heading = <>Upcoming <em>Programs</em></>, headingTag = 'h2' }) {
  if (!programs.length && !workshops.length) return null;
  const H = headingTag;
  return (
    <section className="cl-ws" aria-label="Upcoming programs">
      <div className="cl-wrap">
        <div className="cl-ws-head">
          <div>
            <span className="eyebrow">Live on Zoom · open to everyone</span>
            <H className="cl-ws-h2">{heading}</H>
          </div>
          <p>Special events, Wisdom School, the Sādhana School terms and single workshops you can join on their own. Workshops are included for year-long Sādhana School students.</p>
        </div>
        <div className="cl-ws-row">
          {programs.map(o => {
            const d = day(o.date);
            return (
              <a key={o.id} className="cl-ws-card prog" href={o.href}>
                <span className="cl-ws-art" style={o.cover ? { backgroundImage: `url("${o.cover}")`, ...(o.coverBg ? { backgroundColor: o.coverBg } : {}), ...(o.coverFit ? { backgroundSize: o.coverFit } : {}) } : undefined}>
                  <span className="cl-ws-date"><b>{d.d}</b>{d.m}</span>
                </span>
                <span className="cl-ws-body">
                  <span className="cl-lbl">{o.label}</span>
                  <span className="cl-ws-title">{o.title}</span>
                  <span className="cl-ws-promise">{o.promise}</span>
                  <span className="cl-ws-starts">{o.when}</span>
                  <span className="cl-ws-meta">{o.meta}</span>
                  <span className="cl-ws-foot"><span className="price">{o.price}</span><span className="cl-ws-go">{o.cta} →</span></span>
                </span>
              </a>
            );
          })}
          {workshops.map(o => {
            const d = day(o.next);
            return (
              <a key={o.id} className="cl-ws-card" href={linkOf(o)}>
                <span className="cl-ws-art" style={artOf(o)}>
                  <span className="cl-ws-date"><b>{d.d}</b>{d.m}</span>
                </span>
                <span className="cl-ws-body">
                  <span className="cl-lbl">Workshop · Sādhana School</span>
                  <span className="cl-ws-title">{o.title.split(/:\s/)[0]}</span>
                  {o.promise && <span className="cl-ws-promise">{o.promise}</span>}
                  <span className="cl-ws-meta">with {names(o)}{o.whenLabel ? ` · ${o.whenLabel}` : ''}</span>
                  <span className="cl-ws-foot"><span className="price">{o.priceLabel}</span><span className="cl-ws-go">Sign Up →</span></span>
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// The Course Library's slim "Coming up" strip: the next few programmes and workshops, linking to /events for the rest
export function ComingUpStrip({ programs = [], workshops = [], max = 3 }) {
  const next = [
    ...programs.map(p => ({ key: p.id, date: p.date, title: p.title, href: p.href })),
    ...workshops.map(o => ({ key: o.id, date: o.next, title: o.title.split(/:\s/)[0], href: linkOf(o) })),
  ].sort((a, b) => a.date.localeCompare(b.date)).slice(0, max);
  if (!next.length) return null;
  return (
    <div className="cl-up">
      <div className="cl-wrap cl-up-in">
        <span className="cl-up-lbl">Coming up</span>
        <span className="cl-up-list">
          {next.map(n => { const d = day(n.date); return <a key={n.key} href={n.href}><b>{d.m} {d.d}</b> {n.title}</a>; })}
        </span>
        <a className="cl-up-all" href="/events">All upcoming programs and events →</a>
      </div>
    </div>
  );
}
