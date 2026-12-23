import PageHero from '@/components/PageHero';
import FromBanner from '@/components/FromBanner';
import AttentionLead, { Ring, AttentionPlans, AttentionFinal } from '@/components/AttentionLead';
import { getThemes, withLectures } from '@/lib/themes';
import { getEvents, getPastWithReplays, loadRows, todayET, withSessionTitles } from '@/lib/events';
import { getSite, getPathways, getTeachers, photoKey } from '@/lib/content';
import { cardUrl } from '@/lib/wscards';
import { heroEvent, withNames, matchEvent } from '@/lib/upnext';
import { landingRow, merged } from '@/lib/lp/content';
import { ATT_CSS, ATT_FONTS } from './attention-css';
import DEFAULTS from './content';
import themesFallback from '@/data/themes.json';
import hubCfg from '@/data/ws-hub.json';
import { ticketsOn, ticketOffer } from '@/lib/lectures/tickets';

// /wisdom-school: an evergreen landing page that takes enrolments all year, in The Attention Project design (2027), with modest words
// (22 Dec 2026: back to the wording the page had before 19 Dec; sections without such wording are hidden).
// The year's theme leads; the header under it follows the next live lecture or seminar (or the one a monthly ad names:
// ?event=<title-slug | E### | date>) and moves on by itself, so the page always reads as "this month" and joining late
// never feels late. Everything else is live from the sheets: the next 30 days, the year's twelve months (titles and
// questions from the lectures), prices, pathways and faculty.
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
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayParts = d => ({ dow: DOW[new Date(d + 'T12:00:00Z').getUTCDay()], day: `${MON[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}` });
const split = x => String(x).split('|').map(s => s.trim());
const H = html => ({ __html: html });
const IMG = '/img/wisdom-2027/';
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// A name on the hide list (content.js → hide.teachers) is left out of the faculty lists
const hidden = (hide, name) => (hide || []).some(h => String(name).toLowerCase().includes(String(h).toLowerCase()));
// One picture per movement of the year (public domain or CC BY; credits in the captions)
const MV_IMG = [
  { img: IMG + 'galileo.webp', alt: 'Galileo’s drawings of the Moon', cap: 'Galileo’s drawings of the Moon, Sidereus Nuncius (1610)' },
  { img: IMG + 'seurat.webp', alt: 'Seurat, Aman-Jean', cap: 'Georges Seurat, Aman-Jean (1882–83), The Met' },
  { img: IMG + 'kircher.webp', alt: 'Kircher’s listening tubes', cap: 'Athanasius Kircher, Phonurgia Nova (1673), Wellcome Collection, CC BY 4.0' },
  { img: IMG + 'orion.webp', alt: 'Trouvelot, the Great Nebula in Orion', cap: 'Étienne Léopold Trouvelot, The Great Nebula in Orion (1875)', dark: true },
];
const initials = n => { const w = n.replace(/^Dr\.?\s+/, '').split(/\s+/).filter(x => /^[A-ZÀ-Ý]/.test(x)); return (w[0]?.[0] || '') + (w.at(-1)?.[0] || ''); };

export default async function WisdomSchool() {
  const [site, c0] = await Promise.all([getSite(), content()]);
  // One section's words: the Ops-saved version wins, then content.js; strings and lists get prices filled in
  const sec = name => Object.fromEntries(Object.entries({ ...(DEFAULTS[name] || {}), ...(c0[name] || {}) })
    .map(([k, v]) => [k, Array.isArray(v) ? v.filter(Boolean).map(x => fill(x, site)) : fill(v, site)]));
  const NAMES = ['lead', 'soon', 'year', 'plans', 'paths', 'team', 'faq', 'final', 'how', 'movements', 'mm', 'feature'];
  const S = Object.fromEntries(NAMES.map(n => [n, sec(n)]));
  const { lead, soon, year, plans, paths, team, faq, final } = S;

  const events = await withSessionTitles((await getEvents()).filter(e => e.program === 'wisdom'));
  const [pathways, teachers, th, pastAll] = await Promise.all([
    getPathways(), getTeachers(),
    getThemes().then(async t => withLectures(t, (await loadRows().catch(() => [])).filter(e => e.program === 'wisdom'))),
    getPastWithReplays('wisdom').catch(() => []),
  ]);
  const today = todayET();

  // The hero and the closing band: the next lectures and seminars, plus recent past ones for old ad links
  // Lectures that sell single tickets on our own Stripe checkout carry the popup's offer (lib/lectures/tickets.js)
  const sells = ticketsOn();
  const leadEvents = events.filter(e => !isMM(e)).slice(0, 12).map(e => ({ ...heroEvent(e), ticket: sells ? ticketOffer(e) : null }));
  const leadPast = pastAll.filter(e => !isMM(e)).slice(0, 12).map(heroEvent);
  const serverNow = Date.now();

  // The next 30 days (at least the next four sessions, so the list is never thin)
  const in30 = new Date(Date.parse(today + 'T12:00:00Z') + 30 * 864e5).toISOString().slice(0, 10);
  const soonList = (events.filter(e => e.date <= in30).length >= 4 ? events.filter(e => e.date <= in30) : events.slice(0, 4)).slice(0, 10);
  const firstLecture = soonList.find(e => !isMM(e));

  // The year: the theme of the next lecture's year (so December already shows next year's journey)
  const yearNum = leadEvents[0] ? Number(leadEvents[0].date.slice(0, 4)) : th.current;
  // The tab's row for that year; if the tab doesn't have it yet, the repo's copy (data/themes.json), so the header never shows last year's theme
  const fb = themesFallback.find(t => Number(t.year) === yearNum);
  const fbTheme = fb && withLectures({ themes: [{ ...fb, year: yearNum, months: String(fb.months || '').split(';').map(m => m.split('|').map(x => x.trim())).filter(m => m[0] && m[1]).map(([month, title, question]) => ({ month, title, question: question || '' })) }] },
    (await loadRows().catch(() => [])).filter(e => e.program === 'wisdom')).themes[0];
  const theme = th.themes.find(t => t.year === yearNum) || fbTheme || th.themes.find(t => t.year === th.current);
  const nowMonth = Number(today.slice(0, 4)) === yearNum ? Number(today.slice(5, 7)) : (Number(today.slice(0, 4)) < yearNum ? 0 : 13);
  const nextLectureMonth = leadEvents[0] && Number(leadEvents[0].date.slice(0, 4)) === yearNum ? Number(leadEvents[0].date.slice(5, 7)) : nowMonth;
  const monthNo = m => MON.findIndex(x => x.toLowerCase() === String(m).slice(0, 3).toLowerCase()) + 1;

  const hide = [...(DEFAULTS.hide?.teachers || []), ...[].concat(c0.hide?.teachers || [])];
  // Faculty: only people confirmed for the year. The names in content.js → confirmed, plus anyone named on a coming Wisdom School
  // session in the Schedule, so confirming a teacher in Ops puts them here. Nobody else in the Teachers tab is shown.
  const confirmedNames = [...(DEFAULTS.confirmed || []), ...[].concat(c0.confirmed || [])];
  const onSchedule = events.map(e => String(e.teachers || '')).join(' , ').toLowerCase();
  const isConfirmed = t => !hidden(hide, t.name) && (confirmedNames.some(n => String(t.name).toLowerCase().includes(String(n).toLowerCase())) || onSchedule.includes(String(t.name).toLowerCase()));
  const faculty = teachers.filter(t => ['core', 'guest'].includes(String(t.wisdom_school).toLowerCase()) && isConfirmed(t));
  const core = faculty;
  const guests = [];
  const firstTicket = leadEvents[0]?.registration_url;


  // The four movements and each month's note, for the header and "The year"
  const movements = (S.movements.items || []).map((x, i) => { const [num, name, span] = split(x); return { num, name, span, ...MV_IMG[i] }; });
  const months = theme?.months || [];
  const yearInfo = theme ? { year: theme.year, title: theme.title, months } : null;
  // The upcoming lectures row: one card per coming lecture or seminar. Teacher photo from the Teachers tab, else the
  // movement's plate; the lecture's Summary, else the month's note. The words in content.js → feature replace the sheet's
  // for the one session they name.
  const byName = Object.fromEntries(teachers.map(t => [photoKey(t.name), t]));
  const firstTeacher = s => String(s || '').split(/,|&| and /)[0].trim();
  const feat = S.feature;
  const notes = Object.fromEntries((feat.notes || []).map(x => { const [m, ...t] = split(x); return [m.slice(0, 3).toLowerCase(), t.join(' | ')]; }));
  const lectures = leadEvents.map(e => {
    const n = +e.date.slice(5, 7), k = MON[n - 1].toLowerCase(), inY = +e.date.slice(0, 4) === yearNum, sem = isSeminar(e);
    const m = inY && !sem ? months.find(x => monthNo(x.month) === n) : null;
    const mv = MV_IMG[Math.floor((n - 1) / 3)] || {};
    const own = feat.title && matchEvent([e], feat.match);
    const who = own && feat.teacher ? feat.teacher : e.teachers;
    const t = byName[photoKey(firstTeacher(who))];
    const summary = own && feat.summary?.length ? [].concat(feat.summary) : [e.summary || (!sem && notes[k]) || ''].filter(Boolean);
    return {
      key: e.id || e.sched_id || e.date + e.title, date: e.date, time: e.time, ends: e.ends,
      eyebrow: sem ? `Weekend seminar · ${MONTH_NAMES[n - 1]}` : `${MONTH_NAMES[n - 1]}${m ? ` · Lecture ${String(n).padStart(2, '0')} of 12` : ''}`,
      title: own ? feat.title : (m?.title || e.title), question: m?.question || e.note || '',
      teacher: who || '', role: (own && feat.role) || t?.role || '',
      photo: t?.photo_url || (own ? feat.image : '') || '', img: mv.img || '', dark: !!mv.dark, summary,
      // A monthly lecture of a themed year gets its Attention Project card (drawn from the same Ops words)
      card: !sem && inY && yearNum >= 2027 ? cardUrl(yearNum, n, String(m?.title || e.title).replace(/<[^>]+>/g, '')) : '',
    };
  });

  return (
    <div className="att">
      <link rel="stylesheet" href={ATT_FONTS} precedence="default" />
      <style>{ATT_CSS}</style>
      <AttentionLead events={leadEvents} past={leadPast} year={yearInfo} movements={movements} copy={lead} prices={site.prices} links={site.links} serverNow={serverNow} feature={feat} lectures={lectures}>
        <PageHero eyebrow="Membership" title="Wisdom School" img="woman-music" ground="slate" lede={DEFAULTS.hero.lede}>
          <div className="btns" style={{ marginTop: 28 }}>
            <a className="btn btn-primary" href="#join">{fill(DEFAULTS.hero.cta_label, site)}</a>
            <a className="btn btn-ghost" href="/meditation-pass">{fill(DEFAULTS.hero.cta2_label, site)}</a>
          </div>
        </PageHero>
      </AttentionLead>

      <FromBanner from="medres" until={c0.medres?.until ?? DEFAULTS.medres.until} eyebrow={fill(c0.medres?.eyebrow ?? DEFAULTS.medres.eyebrow, site)} text={fill(c0.medres?.text ?? DEFAULTS.medres.text, site)} cta_label={c0.medres?.cta_label ?? DEFAULTS.medres.cta_label} cta_href={c0.medres?.cta_href ?? DEFAULTS.medres.cta_href} />

      <section className="a-sec a-ink att-rhythm">
        <div className="a-bg"><img src={IMG + 'obscura.webp'} alt="" loading="lazy" /></div>
        <div className="wrap">
          <div className="a-head">
            <div className="a-stack"><p className="a-lbl a-red">{S.how.eyebrow}</p><h2 className="a-h2">{S.how.heading}</h2></div>
            <p className="a-p">{S.how.aside}</p>
          </div>
          <div className="a-cards">{S.how.cards.map((x, i) => { const [a, b, c] = split(x); return <div key={b} className={`a-card${i === 1 ? ' a-hi' : ''}`}><p className="a-lbl a-red">{a}</p><p className="a-t">{b}</p><p className="a-p">{c}</p></div>; })}</div>
          <p className="a-fig">FIG. 4 — The camera obscura: light gathered through a single aperture. Engraving, Wellcome Collection, CC BY 4.0</p>
        </div>
      </section>

      {soonList.length > 0 && (
        <section className="a-sec a-p2"><div className="wrap">
          <div className="a-head">
            <div className="a-stack"><p className="a-lbl a-red">{soon.eyebrow}</p><h2 className="a-h2">{soon.heading}</h2></div>
            <a className="a-lbl a-red" href="/events" style={{ justifySelf: 'end' }}>{soon.link_label}</a>
          </div>
          <div className="att-soon">
            {soonList.map(e => {
              const d = dayParts(e.date), mm = isMM(e), [, stream] = String(e.title).split(/\s+·\s+/);
              return (
                <div key={e.id || e.date + e.title} className={`a-r${e === firstLecture ? ' a-hi' : ''}`}>
                  <div><p className="a-lbl a-red">{d.dow}</p><p className="a-day">{d.day}</p></div>
                  <div><p className="a-lbl a-mute">{mm ? `Meditation Monday${stream ? ` · ${stream}` : ''}` : isSeminar(e) ? 'Weekend seminar' : 'Monthly lecture'}</p><p className="a-ttl">{mm ? (e.public_note || e.title) : e.title}</p></div>
                  <div className="a-who">{[withNames(e.teachers), e.time].filter(Boolean).join(' · ')}</div>
                  <div className="a-acc">{mm ? 'Meditation Pass · Wisdom School' : e.registration_url ? <><a href={e.registration_url}>Ticket</a> · Wisdom School</> : 'Wisdom School'}</div>
                </div>
              );
            })}
          </div>
        </div></section>
      )}

      {months.length > 0 && (
        <section className="a-sec" id="year"><div className="wrap">
          <div className="a-head">
            <div className="a-stack"><p className="a-lbl a-red">{year.eyebrow}</p><h2 className="a-h2" style={{ fontSize: 'clamp(48px,6.4vw,84px)' }} dangerouslySetInnerHTML={H(year.heading.replace('{theme}', esc(theme?.title)).replace('{year}', esc(theme?.year)))} /></div>
            <p className="a-p" style={{ fontSize: 21 }}>{year.intro}</p>
          </div>
          {movements.map((mv, i) => {
            const mine = months.filter(m => Math.floor((monthNo(m.month) - 1) / 3) === i);
            if (!mine.length) return null;
            // One quarter open at a time (details with a shared name); the quarter of the next lecture starts open
            const openMv = Math.min(3, Math.max(0, Math.floor((Math.min(12, Math.max(1, nextLectureMonth)) - 1) / 3)));
            return (
              <details key={mv.num} className="att-mv" name="att-movements" open={i === openMv}>
                <summary>
                  <span className="a-num">{mv.num}</span>
                  <span className="a-stack" style={{ gap: 8 }}>
                    <span className="a-lbl a-mute">{mv.span}</span>
                    <span className="a-name">{mv.name}</span>
                    <span className="a-lbl a-sumlist">{mine.map(m => m.title).join(' · ')}</span>
                  </span>
                  <span className="a-tog" aria-hidden="true" />
                </summary>
                <div className="att-mv-body">
                  <div className="a-stack" style={{ gap: 12 }}>
                    <div className={`a-pic${mv.dark ? ' a-dark' : ''}`}><img src={mv.img} alt={mv.alt} loading="lazy" /></div>
                    <p className="a-fig">{mv.cap}</p>
                  </div>
                  <div>
                    {mine.map(m => {
                      const n = monthNo(m.month), now = n === nextLectureMonth, past = n < nextLectureMonth;
                      return (
                        <div key={m.month} className={`att-mo${now ? ' a-now' : past ? ' a-past' : ''}`}>
                          <div className="a-m"><span>{MON[n - 1]}</span>{(now || past) && <span className="a-tag">{now ? year.now_tag : year.past_tag}</span>}</div>
                          <div className="a-stack" style={{ gap: 6 }}>
                            <p className="a-t">{m.title}</p>
                            {m.question && <p className="a-q">“{String(m.question).replace(/^["“”]+|["“”]+$/g, '')}”</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </details>
            );
          })}
          {year.past_note && <p className="a-p" style={{ marginTop: 10, fontSize: 17 }}>{year.past_note}</p>}
        </div></section>
      )}

      <section className="a-sec"><div className="wrap">
        <div className="a-head">
          <div className="a-stack"><p className="a-lbl a-red">{S.mm.eyebrow}</p><h2 className="a-h2">{S.mm.heading}</h2></div>
          <p className="a-p">{S.mm.text} <a href="/meditation-pass" className="a-red">{S.mm.link_label} →</a></p>
        </div>
      </div></section>

      {core.length > 0 && (
        <section className="a-sec a-p2" id="faculty"><div className="wrap">
          <div className="a-stack" style={{ marginBottom: 30 }}><p className="a-lbl a-red">{team.eyebrow}</p><h2 className="a-h2">{team.heading}</h2></div>
          <div className="att-fac">
            {core.map(t => (
              <div key={t.name}>
                <span className="a-ph">{t.photo_url ? <img src={t.photo_url} alt="" width="76" height="76" loading="lazy" /> : initials(t.name)}</span>
                <div className="a-stack" style={{ gap: 4 }}><p className="a-n">{t.name}</p></div>
              </div>
            ))}
          </div>
          <p className="a-p" style={{ marginTop: 34 }}>{guests.length > 0 && <>{team.guests_lead} <span style={{ color: 'var(--ink)' }}>{withNames(guests.map(g => g.name).join(','))}</span>. </>}<a href="/teachers" className="a-red">{team.more_link}</a></p>
        </div></section>
      )}

      {pathways.length > 0 && (() => {
        // Wisdom School Plus: what it adds, six pathways, and a fold-out with the rest and the certificate programmes
        const certs = (hubCfg.circle?.certificates || []).map(c => c.title).filter(Boolean);
        const stat = t => t.replace('{pathways}', pathways.length).replace('{hours}', site.libraryHours ?? '').replace('{certs}', certs.length);
        const card = p => {
          const body = <><p className="a-q">“{String(p.question).replace(/^["“”]+|["“”]+$/g, '')}”</p><p className="a-t">{p.title}</p>{Number(p.ce_hours) > 0 && <p className="a-lbl a-red">{p.ce_hours} CE hours</p>}</>;
          return p.link ? <a key={p.title} href={p.link}>{body}</a> : <div key={p.title}>{body}</div>;
        };
        const plusHref = site.links.wisdomPlusJoin || '#join';
        return (
          <section className="a-sec att-plus" id="plus"><div className="wrap">
            <div className="a-head">
              <div className="a-stack"><p className="a-lbl a-red">{paths.eyebrow}</p><h2 className="a-h2" dangerouslySetInnerHTML={H(paths.heading)} /></div>
              {paths.text && <p className="a-p" style={{ fontSize: 20 }}>{paths.text}</p>}
            </div>
            {paths.stats?.length > 0 && (
              <div className="att-plus-stats">
                {paths.stats.map(x => { const [n, l] = split(stat(x)); return n ? <div key={l}><p className="a-n">{n}</p><p className="a-lbl">{l}</p></div> : null; })}
              </div>
            )}
            <div className="att-paths">{pathways.slice(0, 6).map(card)}</div>
            <details className="att-more">
              <summary><span className="a-b a-ghost"><span className="a-closed">{paths.more_label} ↓</span><span className="a-opened">{paths.less_label} ↑</span></span></summary>
              <div className="att-more-body">
                {pathways.length > 6 && <>
                  <p className="a-lbl a-red">{paths.more_pathways}</p>
                  <div className="att-paths">{pathways.slice(6).map(card)}</div>
                </>}
                {certs.length > 0 && (
                  <div className="att-certs">
                    <div className="a-stack" style={{ gap: 12 }}><p className="a-lbl a-red">{paths.certs_heading}</p>{paths.certs_text && <p className="a-p">{paths.certs_text}</p>}</div>
                    <ul>{certs.map(c => <li key={c}>{c}</li>)}</ul>
                  </div>
                )}
                <div className="att-plus-foot">
                  <p className="a-p">{paths.price_line}</p>
                  <a className="a-b" href={plusHref}>{paths.cta}</a>
                </div>
              </div>
            </details>
          </div></section>
        );
      })()}

      <section className="a-sec" id="join" style={{ borderTop: '1px solid var(--ink)' }}><div className="wrap">
        <div className="a-stack" style={{ alignItems: 'center', textAlign: 'center', marginBottom: 34 }}><p className="a-lbl a-red">{plans.eyebrow}</p><h2 className="a-h2">{plans.heading}</h2></div>
        <AttentionPlans prices={site.prices} links={site.links} copy={plans} />
        <p className="a-p" style={{ textAlign: 'center', marginTop: 30, fontSize: 18 }}>{plans.note} <a className="a-red" href="/meditation-pass">{plans.note_link}</a></p>
      </div></section>

      <section className="a-sec a-p2"><div className="wrap a-split" style={{ gridTemplateColumns: '.7fr 1.3fr' }}>
        <div className="a-stack">{faq.eyebrow && <p className="a-lbl a-red">{faq.eyebrow}</p>}<h2 className="a-h2">{faq.heading}</h2></div>
        <div className="att-faq">
          {faq.items.map((x, i) => { const [q, a] = split(x); return <details key={q} open={i === 0}><summary>{q}</summary><p className="a-p">{a}</p></details>; })}
        </div>
      </div></section>

      <AttentionFinal events={leadEvents} serverNow={serverNow} copy={{ ...final, label: final.label.replace('{theme}', theme?.title || '') }} />
    </div>
  );
}
