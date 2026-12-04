import PageHero from '@/components/PageHero';
import { WisdomPlans } from '@/components/PricingCards';
import AnnualThemes from '@/components/AnnualThemes';
import { getThemes, withLectures } from '@/lib/themes';
import { getEvents, loadRows } from '@/lib/events';
import { getSeasons } from '@/lib/seasons';
import { getSite, getPathways, getTeachers } from '@/lib/content';
import { longDate } from '@/lib/dates';

export const revalidate = 300;
export const metadata = {
  title: 'Wisdom School — Embodied Philosophy',
  description: 'A weekly live meditation, a monthly lecture, seasonal workshops and, with Wisdom School Plus, the archive of every learning pathway and our certificate programs.',
};

const isMM = e => e.series === 'meditation-mondays';
// Any Wisdom School event that isn't a Meditation Monday or a workshop counts as the monthly lecture,
// whatever its title (e.g. "The Return with Wisdom")
const isLecture = e => e.track === 'WSML' || (!isMM(e) && !isWorkshop(e));
const isWorkshop = e => e.track === 'WSQ' || /workshop|seminar|book club|quarterly/i.test(e.title);
const withNames = t => String(t || '').split(',').map(s => s.trim()).filter(n => n && !/^\[/.test(n)).join(' & ');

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
  const site = await getSite();
  const events = (await getEvents()).filter(e => e.program === 'wisdom');
  const [pathways, teachers, ss, th] = await Promise.all([getPathways(), getTeachers(), getSeasons('sadhana'), getThemes().then(async t => withLectures(t, (await loadRows().catch(() => [])).filter(e => e.program === 'wisdom')))]);
  const mm = events.filter(isMM).slice(0, 4);
  const lectures = events.filter(e => isLecture(e) && !isWorkshop(e)).slice(0, 3);
  const workshops = events.filter(isWorkshop).slice(0, 2);
  const core = teachers.filter(t => String(t.wisdom_school).toLowerCase() === 'core');
  const guests = teachers.filter(t => String(t.wisdom_school).toLowerCase() === 'guest');

  return (
    <>
      <PageHero eyebrow="Membership" title="Wisdom School" img="woman-music" ground="slate"
        lede="Contemplative study for modern life. A live meditation every week, a lecture every month, and seasonal workshops. With Wisdom School Plus, add every learning pathway, our certificate programs and continuing-education certificates.">
        <div className="btns" style={{ marginTop: 28 }}>
          <a className="btn btn-primary" href="#pricing">Join Wisdom School — from {site.prices.wisdomYear}/yr</a>
          <a className="btn btn-ghost" href="/meditation-pass">Just the meditations — {site.prices.meditationMonthly}/mo</a>
        </div>
      </PageHero>

      {th.themes.length > 0 && <AnnualThemes themes={th.themes} current={th.current} joinHref="#pricing" plusHref="#pricing" />}

      <section className="sec"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">The live rhythm</span><h2>What’s happening in Wisdom School</h2>
          <p>Three live threads run through the year. Every session is recorded, so you can join live or catch up when it suits you.</p></div>
        <div className="rhythm-grid">
          <Rhythm title="Meditation Mondays" cadence="Every week" items={mm} empty="New sessions are posted soon."
            cta={<a className="go" href="/meditation-pass">Drop in or get the Meditation Pass <span className="arw">→</span></a>} />
          <Rhythm title="Monthly lecture" cadence="Once a month" items={lectures} detail empty="The next lecture will be announced soon." />
          <Rhythm title="Workshops & book club" cadence="Each season" items={workshops} empty="The next workshop will be announced soon." />
        </div>
      </div></section>

      <section className="sec path"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">Learning pathways</span><h2>Start with your question</h2>
          <p>Wisdom School Plus opens the archive of every learning pathway we’ve developed: {site.libraryHours} hours of teaching gathered over a decade. Pathways turn it into a guided route: pick the question you’re living with, and follow a sequence of courses chosen to answer it.</p></div>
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
        <p style={{ marginTop: 26 }}><a className="btn btn-ghost" href={site.links.wisdomCatalog}>Browse the catalog</a></p>
        <p style={{ marginTop: 14 }}><b>Yoga teachers:</b> pathways earn continuing education hours. <a href="/continuing-education">How CE works →</a></p>
      </div></section>

      <section className="sec"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">Two ways to join</span><h2>Wisdom School and Wisdom School Plus</h2>
          <p>Both include the full live rhythm of the year. Plus adds the archive: every learning pathway we’ve developed, plus our certificate programs.</p></div>
        <div className="tier-compare">
          <div className="tier"><h3>Wisdom School</h3><div className="tc-price">{site.prices.wisdomYear}/year{site.prices.wisdomMonthly ? ` · or ${site.prices.wisdomMonthly}/month` : ''}</div>
            <ul className="plain">
              <li>Meditation Mondays, live every week, with replays</li>
              <li>The monthly lecture and seasonal workshops</li>
              <li>This year’s programming, on demand</li>
              <li>A starter learning pathway</li>
            </ul></div>
          <div className="tier tier-plus"><h3>Wisdom School Plus</h3><div className="tc-price">{site.prices.wisdomPlusYear}/year{site.prices.wisdomPlusMonthly ? ` · or ${site.prices.wisdomPlusMonthly}/month` : ''}</div>
            <ul className="plain">
              <li>Everything in Wisdom School</li>
              <li>Every learning pathway ({site.libraryHours} hours)</li>
              <li>Certificate programs: Yoga Philosophy, Embodied Therapy, Buddhist Psychology and more</li>
              <li>Past years of programming</li>
              <li>Continuing-education certificates for yoga teachers</li>
            </ul></div>
        </div>
        <p style={{ marginTop: 18 }}>You can upgrade from Wisdom School to Plus at any time.</p>
      </div></section>

      {core.length > 0 && (
        <section className="sec path"><div className="wrap">
          <div className="sec-head"><span className="eyebrow">Faculty</span><h2>Who you’ll learn with</h2></div>
          <h3 className="fac-group">Core Faculty</h3>
          <div className="faculty">
            {core.map(t => <div key={t.name} className="fac">{t.photo_url && <img className="fac-photo" src={t.photo_url} alt={t.name} width="160" height="160" loading="lazy" />}<h3>{t.name}</h3><div className="r">{t.role}</div>{t.focus && <p className="fac-focus">{t.focus}</p>}<p>{t.bio}</p></div>)}
          </div>
          {guests.length > 0 && (<>
            <h3 className="fac-group">Guest Faculty</h3>
            <div className="faculty guests">
              {guests.map(t => <div key={t.name} className="fac">{t.photo_url && <img className="fac-photo sm" src={t.photo_url} alt={t.name} width="120" height="120" loading="lazy" />}<h3>{t.name}</h3><div className="r">{t.role}</div>{t.focus && <p className="fac-focus">{t.focus}</p>}</div>)}
            </div>
          </>)}
          <p style={{ marginTop: 22 }}><a href="/teachers">Meet all our teachers →</a></p>
        </div></section>
      )}

      <section className="sec" id="pricing"><div className="wrap">
        <div className="sec-head center"><span className="eyebrow">Choose your way in</span><h2>Plans and pricing</h2></div>
        <p className="pricing-note">Just interested in weekly meditations with our faculty? <a href="#meditation-pass">Scroll down to the Meditation Pass ↓</a></p>
        <WisdomPlans prices={site.prices} links={site.links} hours={site.libraryHours} />
      </div></section>

      <section className="sec" id="meditation-pass"><div className="wrap">
        <div className="ascend">
          <div>
            <span className="eyebrow">Just the meditations</span>
            <h2>Meditation Pass</h2>
            <p>Every Meditation Monday, live with our faculty, plus replays of every session. {site.prices.meditationMonthly}/month with a free first week, or {site.prices.meditationYearly}/year. Prefer a single session? Drop in for {site.prices.dropin}.</p>
          </div>
          <div className="btns" style={{ gap: 12 }}>
            <a className="btn btn-primary" href={site.links.meditationMonthly}>Start your free week</a>
            <a className="btn btn-ghost" href="/meditation-pass">Meditation Pass details</a>
          </div>
        </div>
      </div></section>

      <section className="sec path"><div className="wrap">
        <div className="ascend">
          <div>
            <span className="eyebrow">Ready to go deeper?</span>
            <h2>Sādhana School</h2>
            <p>When study becomes a path, Sādhana School offers a year of close reading and daily practice in the non-dual Śākta-Śaiva tradition{ss.next ? `. ${ss.next.key}, ${ss.next.title}, begins ${longDate(ss.next.start)}.` : '.'}</p>
          </div>
          <a className="btn btn-primary" href="/sadhana-school">Explore Sādhana School</a>
        </div>
      </div></section>
    </>
  );
}
