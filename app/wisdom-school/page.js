import PageHero from '@/components/PageHero';
import FromBanner from '@/components/FromBanner';
import WisdomLead from '@/components/WisdomLead';
import { EVG_CSS, WisdomPlansEvg, FinalBand } from '@/components/Evergreen';
import { getThemes, withLectures } from '@/lib/themes';
import { getEvents, getPastWithReplays, loadRows, todayET, withSessionTitles } from '@/lib/events';
import { getSite, getPathways, getTeachers } from '@/lib/content';
import { heroEvent, withNames } from '@/lib/upnext';
import { landingRow, merged } from '@/lib/lp/content';
import DEFAULTS from './content';

// /wisdom-school: an evergreen landing page that takes enrolments all year. It leads with the next live lecture or seminar
// (or the one a monthly ad names: ?event=<title-slug | E### | date>) and moves on by itself; everything below is live from the
// sheets: the next 30 days, this year's twelve months, prices, pathways and faculty.
// The page's words are in content.js and can be edited in Ops (saved to "Site Landing Pages", slug wisdom-school).
export const revalidate = 300;
const SLUG = 'wisdom-school';
async function content() {
  const row = await landingRow(SLUG).catch(() => null);
  return merged(DEFAULTS, row?.content);
}
export async function generateMetadata() {
  const c = await content();
  return { title: c.meta?.title || DEFAULTS.meta.title, description: c.meta?.description || DEFAULTS.meta.description };
}
// {wisdomYear} → today's price, {hours} → the library's hours
const fill = (t, site) => String(t ?? '').replace(/\{(\w+)\}/g, (m, k) => k === 'hours' ? String(site.libraryHours ?? '') : site.prices?.[k] != null ? String(site.prices[k]) : m);
const isMM = e => e.series === 'meditation-mondays';
const isSeminar = e => e.track === 'WSQ' || /workshop|seminar|book club|quarterly/i.test(e.title);
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayParts = d => ({ dow: DOW[new Date(d + 'T12:00:00Z').getUTCDay()], day: `${MON[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}` });

export default async function WisdomSchool() {
  const [site, c0] = await Promise.all([getSite(), content()]);
  // One section's words: the Ops-saved version wins, then content.js; strings and lists get prices filled in
  const sec = name => Object.fromEntries(Object.entries({ ...(DEFAULTS[name] || {}), ...(c0[name] || {}) })
    .map(([k, v]) => [k, Array.isArray(v) ? v.filter(Boolean).map(x => fill(x, site)) : fill(v, site)]));
  const [lead, soon, year, plans, paths, team, faq, final] = ['lead', 'soon', 'year', 'plans', 'paths', 'team', 'faq', 'final'].map(sec);

  const events = await withSessionTitles((await getEvents()).filter(e => e.program === 'wisdom'));
  const [pathways, teachers, th, pastAll] = await Promise.all([
    getPathways(), getTeachers(),
    getThemes().then(async t => withLectures(t, (await loadRows().catch(() => [])).filter(e => e.program === 'wisdom'))),
    getPastWithReplays('wisdom').catch(() => []),
  ]);
  const today = todayET();

  // The hero and the closing band: the next lectures and seminars, plus recent past ones for old ad links
  const leadEvents = events.filter(e => !isMM(e)).slice(0, 12).map(heroEvent);
  const leadPast = pastAll.filter(e => !isMM(e)).slice(0, 12).map(heroEvent);
  const serverNow = Date.now();

  // The next 30 days (at least the next four sessions, so the list is never thin)
  const in30 = new Date(Date.parse(today + 'T12:00:00Z') + 30 * 864e5).toISOString().slice(0, 10);
  const soonList = (events.filter(e => e.date <= in30).length >= 4 ? events.filter(e => e.date <= in30) : events.slice(0, 4)).slice(0, 10);
  const firstLecture = soonList.find(e => !isMM(e));

  // The year: the theme of the next lecture's year (so December already shows next year's journey)
  const yearNum = leadEvents[0] ? Number(leadEvents[0].date.slice(0, 4)) : th.current;
  const theme = th.themes.find(t => t.year === yearNum) || th.themes.find(t => t.year === th.current);
  const nowMonth = Number(today.slice(0, 4)) === yearNum ? Number(today.slice(5, 7)) : (Number(today.slice(0, 4)) < yearNum ? 0 : 13);
  const nextLectureMonth = leadEvents[0] && Number(leadEvents[0].date.slice(0, 4)) === yearNum ? Number(leadEvents[0].date.slice(5, 7)) : nowMonth;
  const monthNo = m => MON.findIndex(x => x.toLowerCase() === String(m).slice(0, 3).toLowerCase()) + 1;

  const core = teachers.filter(t => String(t.wisdom_school).toLowerCase() === 'core');
  const guests = teachers.filter(t => String(t.wisdom_school).toLowerCase() === 'guest');
  const firstTicket = leadEvents[0]?.registration_url;

  return (
    <>
      <style>{EVG_CSS}</style>
      <WisdomLead events={leadEvents} past={leadPast} copy={lead} prices={site.prices} links={site.links} serverNow={serverNow}>
        <PageHero eyebrow="Membership" title="Wisdom School" img="woman-music" ground="slate" lede={DEFAULTS.hero.lede}>
          <div className="btns" style={{ marginTop: 28 }}>
            <a className="btn btn-primary" href="#pricing">{fill(DEFAULTS.hero.cta_label, site)}</a>
            <a className="btn btn-ghost" href="/meditation-pass">{fill(DEFAULTS.hero.cta2_label, site)}</a>
          </div>
        </PageHero>
      </WisdomLead>

      <FromBanner from="medres" until={c0.medres?.until ?? DEFAULTS.medres.until} eyebrow={fill(c0.medres?.eyebrow ?? DEFAULTS.medres.eyebrow, site)} text={fill(c0.medres?.text ?? DEFAULTS.medres.text, site)} cta_label={c0.medres?.cta_label ?? DEFAULTS.medres.cta_label} cta_href={c0.medres?.cta_href ?? DEFAULTS.medres.cta_href} />

      {soonList.length > 0 && (
        <section className="evg-sec"><div className="wrap">
          <div className="evg-head">
            <div><span className="eyebrow">{soon.eyebrow}</span><h2>{soon.heading}</h2></div>
            <a className="aside" href="/events">{soon.link_label}</a>
          </div>
          <div className="evg-rows">
            {soonList.map(e => {
              const p = dayParts(e.date), mm = isMM(e), [, stream] = String(e.title).split(/\s+·\s+/);
              return (
                <div key={e.id || e.date + e.title} className={`evg-row${e === firstLecture ? ' hi' : ''}`}>
                  <div><div className="dow">{p.dow}</div><div className="day">{p.day}</div></div>
                  <div>
                    <div className="type">{mm ? `Meditation Monday${stream ? ` · ${stream}` : ''}` : isSeminar(e) ? 'Weekend seminar' : 'Monthly lecture'}</div>
                    <div className="ttl">{mm ? (e.public_note || e.title) : e.title}</div>
                  </div>
                  <div className="who">{[withNames(e.teachers), e.time].filter(Boolean).join(' · ')}</div>
                  <div className="acc">{mm ? 'Meditation Pass · Wisdom School' : e.registration_url ? <><a href={e.registration_url}>Ticket</a> · Wisdom School</> : 'Wisdom School'}</div>
                </div>
              );
            })}
          </div>
        </div></section>
      )}

      {theme && theme.months.length > 0 && (
        <section className="evg-sec pine"><div className="wrap">
          <div className="evg-head">
            <div><span className="eyebrow">{year.eyebrow}</span><h2>{theme.title} <em>{theme.year}</em></h2></div>
            <p className="aside" style={{ maxWidth: 480, margin: 0, fontSize: 17 }}>{year.text}</p>
          </div>
          <div className="evg-months">
            {theme.months.map(m => {
              const n = monthNo(m.month), now = n === nextLectureMonth, past = n < nextLectureMonth;
              return (
                <div key={m.month} className={`evg-month${now ? ' now' : past ? ' past' : ''}`}>
                  <div className="top"><span className="m">{String(m.month).slice(0, 3)}</span><span className="s">{now ? 'Next up' : past ? 'On demand' : ''}</span></div>
                  <div className="t">{m.title}</div>
                </div>
              );
            })}
          </div>
          {year.past_note && <p className="evg-yearnote">{year.past_note} <a href={site.links.wisdomCatalog || '#pricing'}>{year.past_link}</a></p>}
        </div></section>
      )}

      <section className="evg-sec" id="pricing"><div className="wrap">
        <div className="evg-head evg-center"><div><span className="eyebrow">{plans.eyebrow}</span><h2>{plans.heading}</h2></div></div>
        <WisdomPlansEvg prices={site.prices} links={site.links} copy={plans} />
        <p className="evg-plans-note">{plans.note} <a href="/meditation-pass">{plans.note_link}</a></p>
      </div></section>

      {pathways.length > 0 && (
        <section className="evg-sec cream"><div className="wrap">
          <div className="evg-head">
            <div><span className="eyebrow">{paths.eyebrow}</span><h2>{paths.heading}</h2></div>
            {site.links.wisdomCatalog && <a className="aside" href={site.links.wisdomCatalog}>{paths.link_label}</a>}
          </div>
          <div className="evg-paths">
            {pathways.slice(0, 6).map(p => {
              const body = <><div className="evg-pq">{p.question}</div><div className="evg-pn">{p.title}</div>{Number(p.ce_hours) > 0 && <div className="evg-ce">{p.ce_hours} CE hours</div>}</>;
              return p.link ? <a key={p.title} className="evg-path" href={p.link}>{body}</a> : <div key={p.title} className="evg-path">{body}</div>;
            })}
          </div>
        </div></section>
      )}

      {core.length > 0 && (
        <section className="evg-sec"><div className="wrap">
          <div className="evg-head"><div><span className="eyebrow">{team.eyebrow}</span><h2>{team.heading}</h2></div></div>
          <div className="evg-fac">
            {core.map(t => <div key={t.name}>{t.photo_url ? <img src={t.photo_url} alt="" width="120" height="120" loading="lazy" /> : <span className="ph" aria-hidden="true" />}{t.name}</div>)}
          </div>
          <p className="evg-guests">{guests.length > 0 && <>{team.guests_lead} {withNames(guests.map(g => g.name).join(','))}. </>}<a href="/teachers">{team.more_link}</a></p>
        </div></section>
      )}

      <section className="evg-sec cream"><div className="wrap">
        <div className="evg-faq">
          <h2>{faq.heading}</h2>
          {faq.items.map((x, i) => { const [q, a] = x.split('|'); return <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>; })}
        </div>
      </div></section>

      <FinalBand events={leadEvents} serverNow={serverNow} label={final.label}
        buttons={[[firstTicket ? final.ticket : final.join, firstTicket ? '#two-ways' : '#pricing'], ...(firstTicket ? [[final.join, '#pricing']] : [])]} />
    </>
  );
}
