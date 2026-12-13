import PageHero from '@/components/PageHero';
import { WisdomPlans } from '@/components/PricingCards';
import AnnualThemes from '@/components/AnnualThemes';
import { getThemes, withLectures } from '@/lib/themes';
import { getEvents, getPastWithReplays, loadRows, todayET } from '@/lib/events';
import KitForm from '@/components/KitForm';
import FromBanner from '@/components/FromBanner';
import WisdomLead from '@/components/WisdomLead';
import { heroEvent } from '@/lib/upnext';
import { getSeasons } from '@/lib/seasons';
import { getSite, getPathways, getTeachers } from '@/lib/content';
import { longDate, month } from '@/lib/dates';
import { landingRow, merged } from '@/lib/lp/content';
import DEFAULTS from './content';

// The page's words are edited in Ops (any Wisdom School lecture or workshop → Landing page) and saved to the "Site Landing Pages"
// tab (slug wisdom-school); until then, or when the tab can't be read, it shows content.js. Prices, sessions, themes, pathways
// and faculty stay live from the sheets.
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
// {wisdomYear} → today's price, {hours} → the library's hours (see content.js)
const fill = (t, site) => String(t ?? '').replace(/\{(\w+)\}/g, (m, k) => k === 'hours' ? String(site.libraryHours ?? '') : site.prices?.[k] != null ? String(site.prices[k]) : m);

const isMM = e => e.series === 'meditation-mondays';
// Any Wisdom School event that isn't a Meditation Monday or a workshop counts as the monthly lecture,
// whatever its title (e.g. "The Return with Wisdom")
const isLecture = e => e.track === 'WSML' || (!isMM(e) && !isWorkshop(e));
const isWorkshop = e => e.track === 'WSQ' || /workshop|seminar|book club|quarterly/i.test(e.title);
const withNames = t => String(t || '').split(',').map(s => s.trim()).filter(n => n && !/^\[/.test(n)).join(' & ');

// "Up next": the soonest session of each live thread, so a date is visible without scrolling
function UpNext({ heading, note, items }) {
  const shown = items.filter(x => x.e);
  if (shown.length === 0) return null;
  return (
    <section className="sec up-next"><div className="wrap">
      <div className="up-next-head"><span className="eyebrow">{heading}</span>{note && <span className="up-next-note">{note}</span>}</div>
      <div className="up-next-grid">
        {shown.map(({ label, e }) => (
          <div key={label} className="up-next-item">
            <div className="k">{label}</div>
            <div className="d">{longDate(e.date)}{e.time ? ` · ${e.time}` : ''}</div>
            <div className="t">{e.title}</div>
            {withNames(e.teachers) && <div className="w">With {withNames(e.teachers)}</div>}
          </div>
        ))}
      </div>
    </div></section>
  );
}

// "Now on demand": this year's lectures and workshops that have already happened. When the year has fewer than
// three (January), last year's fill in, marked as Plus (past years are a Plus benefit).
function OnDemand({ t, items, sample }) {
  if (items.length === 0) return null;
  return (
    <section className="sec path" id="on-demand"><div className="wrap">
      <div className="sec-head"><span className="eyebrow">{t('ondemand', 'eyebrow')}</span><h2>{t('ondemand', 'heading')}</h2>
        <p>{t('ondemand', 'text')}</p></div>
      <div className="od-grid">
        {items.map(e => (
          <article key={e.id || e.date + e.title} className="od-item">
            <div className="od-meta"><span>{month(e.date)} {e.date.slice(0, 4)}</span>
              <span className={e.plus ? 'od-tag plus' : 'od-tag'}>{e.plus ? t('ondemand', 'plus_tag') : e.has_replay ? t('ondemand', 'ready_tag') : e.recent ? t('ondemand', 'soon_tag') : t('ondemand', 'library_tag')}</span></div>
            <h3>{e.title}</h3>
            {e.public_note && <p className="od-q">{e.public_note}</p>}
            {withNames(e.teachers) && <p className="od-w">With {withNames(e.teachers)}</p>}
          </article>
        ))}
      </div>
      <div className="btns" style={{ marginTop: 26, gap: 12 }}>
        <a className="btn btn-primary" href="#pricing">{t('ondemand', 'cta_label')}</a>
        {sample && <a className="btn btn-ghost" href={sample}>{t('ondemand', 'sample_label')}</a>}
      </div>
    </div></section>
  );
}

// detail: also show each session's subtitle (Public Note) and description (Summary), as set in Ops
function Rhythm({ title, cadence, items, empty, cta, detail = false }) {
  return (
    <div className="rhythm">
      <div className="rhythm-head"><h3>{title}</h3><span>{cadence}</span></div>
      {items.length === 0 ? <p className="ops-empty">{empty}</p> : (
        <ul>
          {items.map(e => (
            <li key={e.id || e.date + e.title}>
              <div className="d">{longDate(e.date)}{e.time ? ` · ${e.time}` : ''}</div>
              <div className="t">{e.title}</div>
              {detail && e.public_note && <div className="s">{e.public_note}</div>}
              {withNames(e.teachers) && <div className="w">With {withNames(e.teachers)}</div>}
              {detail && e.summary && <p className="sum">{e.summary}</p>}
            </li>
          ))}
        </ul>
      )}
      {cta}
    </div>
  );
}

export default async function WisdomSchool() {
  const [site, c0] = await Promise.all([getSite(), content()]);
  const t = (sec, k) => fill(c0[sec]?.[k] ?? DEFAULTS[sec]?.[k], site), L = (sec, k) => (Array.isArray(c0[sec]?.[k]) ? c0[sec][k] : DEFAULTS[sec][k]).filter(Boolean).map(x => fill(x, site));
  const events = (await getEvents()).filter(e => e.program === 'wisdom');
  const [pathways, teachers, ss, th] = await Promise.all([getPathways(), getTeachers(), getSeasons('sadhana'), getThemes().then(async t => withLectures(t, (await loadRows().catch(() => [])).filter(e => e.program === 'wisdom')))]);
  const mm = events.filter(isMM).slice(0, 4);
  const lectures = events.filter(e => isLecture(e) && !isWorkshop(e)).slice(0, 6);
  const workshops = events.filter(isWorkshop).slice(0, 2);
  const today = todayET(), year = today.slice(0, 4);
  const past = (await getPastWithReplays('wisdom').catch(() => [])).filter(e => !isMM(e));
  // A session without a replay link reads "Recording coming soon" for its first week, then "In the library"
  const weekAgo = new Date(Date.parse(today + 'T12:00:00Z') - 7 * 864e5).toISOString().slice(0, 10);
  const thisYear = past.filter(e => e.date.startsWith(year)).map(e => ({ ...e, recent: (e.end_date || e.date) >= weekAgo }));
  const onDemand = (thisYear.length >= 3 ? thisYear : [...thisYear, ...past.filter(e => !e.date.startsWith(year)).slice(0, 6 - thisYear.length).map(e => ({ ...e, plus: true }))]).slice(0, 12);
  const core = teachers.filter(t => String(t.wisdom_school).toLowerCase() === 'core');
  const guests = teachers.filter(t => String(t.wisdom_school).toLowerCase() === 'guest');
  // The event-led hero: the next lectures and seminars (it picks the first one not yet started, or the one an ad names),
  // plus recent past ones so an old ad link can say "that one has happened".
  const lead = Object.fromEntries(Object.entries({ ...DEFAULTS.lead, ...(c0.lead || {}) })
    .map(([k, v]) => [k, Array.isArray(v) ? v.filter(Boolean).map(x => fill(x, site)) : fill(v, site)]));
  const leadEvents = events.filter(e => !isMM(e)).slice(0, 12).map(heroEvent);
  const leadPast = past.slice(0, 12).map(heroEvent);

  return (
    <>
      <WisdomLead events={leadEvents} past={leadPast} copy={lead} prices={site.prices} links={site.links} serverNow={Date.now()}>
        <PageHero eyebrow={t('hero', 'eyebrow')} title={t('hero', 'title')} img="woman-music" ground="slate" lede={t('hero', 'lede')}>
          <div className="btns" style={{ marginTop: 28 }}>
            <a className="btn btn-primary" href="#pricing">{t('hero', 'cta_label')}</a>
            <a className="btn btn-ghost" href="/meditation-pass">{t('hero', 'cta2_label')}</a>
          </div>
        </PageHero>
      </WisdomLead>

      <FromBanner from="medres" until={c0.medres?.until ?? DEFAULTS.medres.until} eyebrow={t('medres', 'eyebrow')} text={t('medres', 'text')} cta_label={t('medres', 'cta_label')} cta_href={t('medres', 'cta_href')} />

      <UpNext heading={t('upnext', 'heading')} note={t('upnext', 'note')} items={[
        { label: t('upnext', 'lecture_label'), e: lectures[0] },
        { label: t('upnext', 'mm_label'), e: mm[0] },
        { label: t('upnext', 'workshop_label'), e: workshops[0] },
      ]} />

      {th.themes.length > 0 && <AnnualThemes themes={th.themes} current={th.current} joinHref="#pricing" plusHref="#pricing" />}

      <section className="sec"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">{t('rhythm', 'eyebrow')}</span><h2>{t('rhythm', 'heading')}</h2>
          <p>{t('rhythm', 'text')}</p></div>
        <div className="rhythm-grid">
          <Rhythm title={t('rhythm', 'mm_title')} cadence={t('rhythm', 'mm_cadence')} items={mm} empty={t('rhythm', 'mm_empty')}
            cta={<a className="go" href="/meditation-pass">{t('rhythm', 'mm_cta')} <span className="arw">→</span></a>} />
          <Rhythm title={t('rhythm', 'lecture_title')} cadence={t('rhythm', 'lecture_cadence')} items={lectures} detail empty={t('rhythm', 'lecture_empty')} />
          <Rhythm title={t('rhythm', 'workshop_title')} cadence={t('rhythm', 'workshop_cadence')} items={workshops} empty={t('rhythm', 'workshop_empty')} />
        </div>
      </div></section>

      <OnDemand t={t} items={onDemand} sample={t('ondemand', 'sample_url')} />

      {t('signup', 'heading') && (
        <section className="sec"><div className="wrap">
          <div className="quiz-cta reading-cta">
            <div><span className="eyebrow">{t('signup', 'eyebrow')}</span><h2>{t('signup', 'heading')}</h2><p>{t('signup', 'text')}</p></div>
            <div className="reading-form"><KitForm formId={t('signup', 'form_id') || process.env.NEXT_PUBLIC_KIT_FORM_LETTER} button={t('signup', 'button')} success={t('signup', 'success')} /></div>
          </div>
        </div></section>
      )}

      <section className="sec path"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">{t('pathways', 'eyebrow')}</span><h2>{t('pathways', 'heading')}</h2>
          <p>{t('pathways', 'text')}</p></div>
        <div className="pathways">
          {pathways.map(p => (
            <article key={p.title} className="pathway">
              {Number(p.ce_hours) > 0 && <div className="ce-badges"><span className="ce-hours">{p.ce_hours} CE hours</span></div>}
              <div className="pq">{p.question}</div>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              {p.courseList.length > 0 && <ol>{p.courseList.map(c => <li key={c}>{c}</li>)}</ol>}
              {p.link && <a className="go" href={p.link}>Open the pathway <span className="arw">→</span></a>}
            </article>
          ))}
        </div>
        <p style={{ marginTop: 26 }}><a className="btn btn-ghost" href={site.links.wisdomCatalog}>{t('pathways', 'catalog_label')}</a></p>
        <p style={{ marginTop: 14 }}><b>{t('pathways', 'ce_lead')}</b> {t('pathways', 'ce_text')} <a href="/continuing-education">{t('pathways', 'ce_link')}</a></p>
      </div></section>

      <section className="sec"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">{t('tiers', 'eyebrow')}</span><h2>{t('tiers', 'heading')}</h2>
          <p>{t('tiers', 'text')}</p></div>
        <div className="tier-compare">
          <div className="tier"><h3>Wisdom School</h3><div className="tc-price">{site.prices.wisdomYear}/year{site.prices.wisdomMonthly ? ` · or ${site.prices.wisdomMonthly}/month` : ''}</div>
            <ul className="plain">{L('tiers', 'ws_items').map(x => <li key={x}>{x}</li>)}</ul></div>
          <div className="tier tier-plus"><h3>Wisdom School Plus</h3><div className="tc-price">{site.prices.wisdomPlusYear}/year{site.prices.wisdomPlusMonthly ? ` · or ${site.prices.wisdomPlusMonthly}/month` : ''}</div>
            <ul className="plain">{L('tiers', 'plus_items').map(x => <li key={x}>{x}</li>)}</ul></div>
        </div>
        {t('tiers', 'note') && <p style={{ marginTop: 18 }}>{t('tiers', 'note')}</p>}
      </div></section>

      {core.length > 0 && (
        <section className="sec path"><div className="wrap">
          <div className="sec-head"><span className="eyebrow">{t('faculty', 'eyebrow')}</span><h2>{t('faculty', 'heading')}</h2></div>
          <h3 className="fac-group">{t('faculty', 'core_label')}</h3>
          <div className="faculty">
            {core.map(t => <div key={t.name} className="fac">{t.photo_url && <img className="fac-photo" src={t.photo_url} alt={t.name} width="160" height="160" loading="lazy" />}<h3>{t.name}</h3><div className="r">{t.role}</div>{t.focus && <p className="fac-focus">{t.focus}</p>}<p>{t.bio}</p></div>)}
          </div>
          {guests.length > 0 && (<>
            <h3 className="fac-group">{t('faculty', 'guest_label')}</h3>
            <div className="faculty guests">
              {guests.map(t => <div key={t.name} className="fac">{t.photo_url && <img className="fac-photo sm" src={t.photo_url} alt={t.name} width="120" height="120" loading="lazy" />}<h3>{t.name}</h3><div className="r">{t.role}</div>{t.focus && <p className="fac-focus">{t.focus}</p>}</div>)}
            </div>
          </>)}
          <p style={{ marginTop: 22 }}><a href="/teachers">{t('faculty', 'more_link')}</a></p>
        </div></section>
      )}

      <section className="sec" id="pricing"><div className="wrap">
        <div className="sec-head center"><span className="eyebrow">{t('pricing', 'eyebrow')}</span><h2>{t('pricing', 'heading')}</h2></div>
        <p className="pricing-note">{t('pricing', 'note')} <a href="#meditation-pass">{t('pricing', 'note_link')}</a></p>
        <WisdomPlans prices={site.prices} links={site.links} hours={site.libraryHours} />
      </div></section>

      <section className="sec" id="meditation-pass"><div className="wrap">
        <div className="ascend">
          <div>
            <span className="eyebrow">{t('pass', 'eyebrow')}</span>
            <h2>{t('pass', 'heading')}</h2>
            <p>{t('pass', 'text')}</p>
          </div>
          <div className="btns" style={{ gap: 12 }}>
            <a className="btn btn-primary" href={site.links.meditationMonthly}>{t('pass', 'cta_label')}</a>
            <a className="btn btn-ghost" href="/meditation-pass">{t('pass', 'cta2_label')}</a>
          </div>
        </div>
      </div></section>

      <section className="sec path"><div className="wrap">
        <div className="ascend">
          <div>
            <span className="eyebrow">{t('deeper', 'eyebrow')}</span>
            <h2>{t('deeper', 'heading')}</h2>
            <p>{t('deeper', 'text').replace(/[.\s]+$/, '')}{ss.next ? `. ${ss.next.key}, ${ss.next.title}, begins ${longDate(ss.next.start)}.` : '.'}</p>
          </div>
          <a className="btn btn-primary" href="/sadhana-school">{t('deeper', 'cta_label')}</a>
        </div>
      </div></section>
    </>
  );
}
