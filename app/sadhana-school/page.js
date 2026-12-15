import PageHero from '@/components/PageHero';
import Collage from '@/components/Collage';
import Events from '@/components/Events';
import SadhanaLead from '@/components/SadhanaLead';
import RetreatGallery from '@/components/RetreatGallery';
import { EVG_CSS, FinalBand } from '@/components/Evergreen';
import { getEvents, todayET } from '@/lib/events';
import { getSeasons } from '@/lib/seasons';
import { getSite, getTestimonials, getTeachers, photoKey } from '@/lib/content';
import { longDate } from '@/lib/dates';
import { startsAt, withNames } from '@/lib/upnext';
import { landingRow, merged } from '@/lib/lp/content';
import { programSessions } from '@/lib/lp/sessions';
import { SUMMER_ONE_OFF } from '@/lib/member/pricing';
import retreatPlaces from '@/data/retreat-places.json';
import retreat from '@/data/retreat-taos-2026.json';
import KALI from '@/app/lp/many-faces-of-kali/content';
import KALI_LP from '@/app/lp/many-faces-of-kali/lp';
import MEDRES_LP from '@/app/lp/meditation-resolution/lp';

// /sadhana-school: the year's sales page, led by the season that's coming up next (like /wisdom-school leads with the
// next lecture). The hero, strip and closing band count down to that season and move on by themselves; the main button
// always sells the year. A season with its own landing page (SEASON_LP) lends this page its words, teachers and prices,
// as edited in Ops, so the two pages never disagree; this page only gives a short taste and links there for the rest.
export const revalidate = 300;
export const metadata = {
  title: 'Sādhana School — Embodied Philosophy',
  description: 'A year of guided study and daily practice in the non-dual Śākta-Śaiva tradition, in three eight-week seasons and a summer retreat. Winter 2027: The Many Faces of Kālī, from January 27.',
};

// Sahṛdaya Upāya applications close Fri Oct 16, 2026 (end of day ET); the deadline line hides itself after that.
const SU_DEADLINE = new Date('2026-10-17T04:00:00Z');

// Seasons with their own landing page. slug: its row in Site Landing Pages (Ops); defaults/lp: the page's own files.
// A season listed here with only `page` just gets the link. A Seasons-tab "page_url" column, if added, takes precedence.
const SEASON_LP = {
  'Winter 2027': { page: '/lp/many-faces-of-kali', slug: 'many-faces-of-kali', defaults: KALI, lp: KALI_LP },
  'Summer 2027': { page: '/lp/being-with-the-heart' },
};
const seasonPage = s => s?.page_url || SEASON_LP[s?.key]?.page || null;
const RETREAT_PAGE = '/lp/being-with-the-heart';

// The faculty section. Bios and headshots come from the Teachers tab (matched by name); the short bios
// below only show for anyone not yet on that tab, so adding a row there replaces them.
const LEAD = 'Jacob Kyle';
const GUESTS = ['Nataraj Chaitanya', 'Tova Olsson', 'Bihani Sarkar', 'Tias Little', 'Mary Reilly Nichols'];
const FACULTY_FALLBACK = {
  'Jacob Kyle': { role: 'Founding Director', bio: 'Doctoral candidate at the University of Oxford researching Utpaladeva and Abhinavagupta, and a scholar-practitioner in the lineage of Paul Muller-Ortega.' },
  'Nataraj Chaitanya': { role: 'Meditation teacher', bio: 'Has led retreats, kīrtans and teacher trainings for more than twenty years.' },
  'Tova Olsson': { role: 'Scholar-practitioner', bio: 'Scholar-practitioner of the Goddess traditions.' },
  'Bihani Sarkar': { role: 'Sanskritist', bio: 'Scholar of Sanskrit literature and Śākta religion, and author of Heroic Shāktism: The Cult of Durgā in Ancient Indian Kingship.' },
  'Tias Little': { role: 'Yoga and meditation teacher', bio: 'Founder of Prajna Yoga in Santa Fe and author of Yoga of the Subtle Body, weaving āsana, meditation and the philosophy of the yoga and Buddhist traditions.' },
  'Mary Reilly Nichols': { role: 'Senior yoga and meditation teacher', bio: 'Yoga teacher and contemplative guide with decades of experience in the Bhagavad Gītā and meditation.' },
};
const initials = name => (([f, ...r]) => f[0] + (r.length ? r[r.length - 1][0] : ''))(String(name).split(' '));

// Akera photos, as on the retreat page
const AKERA = [
  { src: 'https://akera.us/the-land/2026/02/the-dome-5.jpg', alt: 'The Mothership, Akera’s great geodesic dome, and its deck on a summer day in the Catskills' },
  { src: 'https://akera.us/__l5e/assets-v1/6a17678f-455d-412a-a811-4cad92174c64/the-land-hero-sunrise.jpg', alt: 'Sunrise over Akera’s meadow and the Catskill Mountains' },
];
const money = n => '$' + Number(n).toLocaleString('en-US');

// A season's landing page content (Ops version over the page's own), or null
async function seasonLp(season) {
  const cfg = SEASON_LP[season?.key];
  if (!cfg?.defaults) return null;
  const row = await landingRow(cfg.slug).catch(() => null);
  return { cfg, c: merged(cfg.defaults, row?.content), series: row?.series || cfg.lp?.series };
}

export default async function SadhanaSchool() {
  const site = await getSite();
  const { seasons, current, next, featured } = await getSeasons('sadhana');
  const events = (await getEvents()).filter(e => e.program === 'sadhana');
  const quotes = (await getTestimonials('sadhana')).slice(0, 3);
  const onTab = Object.fromEntries((await getTeachers().catch(() => [])).map(t => [photoKey(t.name), t]));
  const person = name => ({ name, ...FACULTY_FALLBACK[name], ...onTab[photoKey(name)] });
  const lead = person(LEAD);
  const guests = GUESTS.map(person);
  const year = featured?.school_year || '';
  const theme = site.sadhanaTheme;
  const suOpen = Date.now() < SU_DEADLINE.getTime();
  const today = todayET();
  const serverNow = Date.now();

  // The featured season, with its landing page's words, teachers, dates and prices when it has one
  const lp = await seasonLp(featured);
  const lpSessions = lp?.series ? await programSessions(lp.series) : null;
  const dates = (lpSessions?.length ? lpSessions.map(s => s.date) : featured?.sessions?.length ? featured.sessions : [featured?.start]).filter(Boolean).sort();
  const season = featured && { ...featured, start: dates[0] || featured.start, end: dates[dates.length - 1] || featured.end };
  const time = (String(featured?.meeting || '').match(/\d{1,2}(:\d{2})?\s*[ap]m/i) || ['9am'])[0] + ' ET';
  const sessions = dates.map(d => { const at = startsAt(d, time); return { date: d, at, ends: at + 150 * 60000, title: `${featured.key}: ${featured.title}` }; });

  const plans = lp?.c?.join?.plans || [];
  const seasonPlan = plans.find(p => !p.badge) || null;
  const yearPlan = plans.find(p => p.badge) || null;
  const lpCheckout = lp ? ((lp.c.checkout?.key && site.links?.[lp.c.checkout.key]) || lp.c.checkout?.url || lp.cfg.lp?.checkout) : null;
  const seasonHref = seasonPlan?.cta_url || lpCheckout || featured?.registration_url || site.links.sadhanaSemester;
  const seasonPrice = seasonPlan?.price || featured?.price || site.prices.sadhanaSemesterFrom;
  // Once the featured season isn't the year's first, the year is sold as "the rest of the year" at the season page's price;
  // the seasons before it come on demand
  const before = s => !!featured && (s.start || '') < (featured.start || '');
  const restOfYear = !!yearPlan && seasons.some(before);
  const yearName = restOfYear ? yearPlan.name : 'The full year';
  const yearPrice = restOfYear ? yearPlan.price : site.prices.sadhanaYear;
  const yearHref = restOfYear ? (yearPlan.cta_url || site.links.sadhanaYear) : site.links.sadhanaYear;
  const seasonTeachers = lp?.c?.teachers?.list?.map(t => t.name) || [];
  const teacherLine = seasonTeachers.length ? withNames(seasonTeachers.join(',')) : featured?.teachers;
  const page = seasonPage(featured);
  const isSummer = /^summer/i.test(featured?.key || '');

  // The summer retreat (the Summer season row; prices from the retreat's seed)
  const summer = seasons.find(s => /^summer/i.test(s.key));
  const inPersonFrom = Math.min(...retreatPlaces.filter(r => r.retreat === 'being-with-the-heart' && String(r.publish).toUpperCase() === 'TRUE').map(r => Number(r.price_standard)).filter(Boolean));

  const statusLabel = s => s.status === 'live' ? `In session · week ${s.week} of ${s.total}` : s.status === 'done' ? 'On demand with the year' : s.key === featured?.key ? 'Next up · enrolling now' : `Begins ${longDate(s.start)}`;

  const FAQ = [
    ['Do I have to attend live?', 'No. Each season meets live once a week, and recordings are posted within one or two business days. Live attendance is only required for those pursuing teacher training.'],
    ['Who is Sādhana School for?', 'Seekers, practitioners, scholars, and new and seasoned yoga teachers who want to study the tradition deeply and commit to a daily practice. No Sanskrit or prior study is needed, and every season is a place to start.'],
    ['Can I join partway through the year?', `Yes. Join for a single season, or for the rest of the year: every season still to come, the summer retreat online, and the seasons you missed on demand.`],
    ['Is the summer retreat included?', `Joining online is included for full-year students. Being there in person at Akera in the Catskills is an add-on${Number.isFinite(inPersonFrom) ? `, from ${money(inPersonFrom)} with lodging and all meals` : ''}. Details on the retreat page.`],
    ['Can I earn continuing education credits?', 'If you hold a certification as a yoga teacher, therapist or counselor, Sādhana School hours may count toward continuing education. Check with your certifying body.'],
    ['Is there a teacher training?', 'Yes. Sahṛdaya Upāya is a 100-hour apprenticeship in Sahṛdaya Meditation and Subtle Liberation-Based Teaching, held alongside the full Sādhana School year, with eight weekend immersions and monthly one-on-one mentorship. It is open by application to full-year students. See the Sahṛdaya Upāya page to learn more and apply.'],
    ['What if it isn’t right for me?', 'Refund requests within 30 days of purchase are honored in full. Write to hello@embodiedphilosophy.com.'],
  ];

  const plainHero = (
    <PageHero eyebrow={`Sādhana School${year ? ` · ${year}` : ''}`} title="Sādhana School" img="holyman-tigers" ground="vermilion" ring="#F2E9D8"
      lede="A year of guided study and daily practice in the non-dual Śākta-Śaiva tradition of Kashmir. Three eight-week seasons and a summer retreat, with a community of serious practitioners walking the path together.">
      {current && <p className="upnext" style={{ marginTop: 18 }}><b>Now in session:</b> {current.key}, {current.title} (week {current.week} of {current.total})</p>}
      {next && <p className="upnext" style={{ marginTop: current ? 6 : 18 }}><b>Now enrolling:</b> {next.key}, {next.title}. Begins {longDate(next.start)}</p>}
      <div className="btns" style={{ marginTop: 22 }}>
        <a className="btn btn-primary" href={yearHref}>Enroll for the year — {yearPrice}</a>
      </div>
    </PageHero>
  );

  const intro = lp?.c?.intro;
  const introText = intro?.body ? String(intro.body).split(/\n\s*\n/)[0] : featured?.description;
  const medresOn = featured?.status === 'upcoming' && today <= MEDRES_LP.endsAt;

  return (
    <>
      <style>{EVG_CSS}{SS_CSS}</style>

      {season ? (
        <SadhanaLead season={season} sessions={sessions} theme={theme} year={year}
          blurb={lp?.c?.hero?.subtitle || featured.description} teachers={teacherLine}
          img={featured.image || 'mirror'} ground={featured.ground || 'slate'}
          yearCta={{ label: `${restOfYear ? 'Join for the rest of the year' : 'Enroll for the year'} — ${yearPrice}`, short: restOfYear ? 'Join for the year' : 'Enroll for the year', href: yearHref }}
          seasonCta={isSummer ? { label: 'Explore the retreat', href: RETREAT_PAGE } : { label: `${featured.key.split(' ')[0]} only — ${seasonPrice}`, href: seasonHref }}
          pageHref={page} serverNow={serverNow}>
          {plainHero}
        </SadhanaLead>
      ) : plainHero}

      {featured && (
        <section className="sec" id="season"><div className="wrap season-feature">
          <div className="season-art">
            {lp?.c?.hero?.image
              ? <img className="ss-season-img" src={lp.c.hero.image} alt={lp.c.hero.image_alt || ''} loading="lazy" />
              : <Collage img={featured.image || 'mirror'} ground={featured.ground || 'slate'} className="season-collage" />}
          </div>
          <div>
            <span className="eyebrow">{featured.status === 'live' ? 'Now in session' : 'The next season'} · {featured.key}</span>
            <h2 className="season-title">{intro?.heading || featured.title}</h2>
            {introText && <p className="season-desc">{introText}</p>}
            {seasonTeachers.length > 0 ? (
              <div className="ss-faces" aria-label="The season’s teachers">
                {seasonTeachers.map(n => {
                  const photo = site.photos?.[photoKey(n)];
                  return <div key={n}>{photo ? <img src={photo} alt="" width="64" height="64" loading="lazy" /> : <span className="mono-avatar" aria-hidden="true">{initials(n)}</span>}<span>{n}</span></div>;
                })}
              </div>
            ) : (
              <ul className="season-facts">
                <li><b>Dates</b>{longDate(season.start)} – {longDate(season.end)}</li>
                {featured.meeting && <li><b>Meets</b>{featured.meeting}</li>}
                {featured.teachers && <li><b>With</b>{featured.teachers}</li>}
              </ul>
            )}
            <div className="btns" style={{ marginTop: 24 }}>
              {page && <a className="btn btn-primary" href={page}>{lpSessions?.length ? `See all ${lpSessions.length} sessions` : 'See the full season'}</a>}
              <a className={`btn ${page ? 'btn-ghost' : 'btn-primary'}`} href={seasonHref}>Join {featured.key.split(' ')[0]} — {seasonPrice}</a>
            </div>
            <p style={{ marginTop: 14, fontSize: 14, color: 'var(--ink-soft)' }}>Or <a href="#enroll">join for the {restOfYear ? 'rest of the' : 'full'} year — {yearPrice}</a>, with the summer retreat online included.</p>
          </div>
        </div></section>
      )}

      {medresOn && (
        <section className="sec ss-before"><div className="wrap">
          <div className="ss-before-card">
            <div>
              <span className="eyebrow">Before {featured.key.split(' ')[0]} begins</span>
              <h3>Start the year sitting with us</h3>
              <p>Meditation Resolution 2027 is our New Year symposium: five meditations and five lectures on saṃyama, {longDate(MEDRES_LP.startsAt)} – {longDate(MEDRES_LP.endsAt)}. Pay what you can.</p>
            </div>
            <div className="btns">
              <a className="btn btn-primary" href="/lp/meditation-resolution">Reserve your place</a>
              <a className="btn btn-ghost" href={site.links.quiz}>Take the free Practice Report</a>
            </div>
          </div>
        </div></section>
      )}

      <section className="sec path"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">The year at a glance</span><h2>{year ? `${year}: ` : ''}{theme}</h2>
          <p>Take the whole arc, or step in wherever you’re called. Every season stands on its own, and the seasons you missed wait for you on demand.</p></div>
        <div className="season-grid">
          {seasons.map(s => {
            const sp = seasonPage(s);
            const href = sp || (s.status !== 'done' ? s.registration_url : null);
            const Card = href ? 'a' : 'article';
            const isNext = s.key === featured?.key;
            return (
              <Card key={s.key} href={href || undefined} className={`season-card ${s.status}${isNext ? ' ss-next' : ''}${href ? ' is-link' : ''}`}
                aria-label={href ? `${sp ? 'Learn about' : 'Enroll in'} ${s.key}: ${s.title}` : undefined}>
                <div className="season-when">{s.key}</div>
                <span className={`season-badge ${isNext ? 'next' : s.status}`}>{statusLabel(s)}</span>
                <h3>{s.title}</h3>
                <p className="season-texts">{s.texts}</p>
                <p className="season-meta">{longDate(s.start)} – {longDate(s.end)}{s.meeting ? ` · ${s.meeting}` : ''}</p>
                {href && <span className="season-cta">{sp ? 'Learn more' : `Enroll${s.price ? ` — ${s.price}` : ''}`} →</span>}
              </Card>
            );
          })}
        </div>
      </div></section>

      <section className="sec"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">How it works</span><h2>Study, practice, community</h2></div>
        <div className="path-grid">
          <div className="tier"><h3>Daily practice</h3><p>Sahṛdaya Meditation, with the haṃsa breath-mantra at its heart, is the spine of the year. The practice imperative is simple: sit every day, and let the study feed the sitting.</p></div>
          <div className="tier" style={{ borderTopColor: 'var(--ochre)' }}><h3>Close study</h3><p>Each season is anchored in primary texts, read in fresh translation with their commentaries, in weekly live sessions that move between philosophy, practice and discussion.</p></div>
          <div className="tier" style={{ borderTopColor: 'var(--pine)' }}><h3>Community</h3><p>Live weekend workshops, recordings of every session, and a member community in Circle where questions, insights and friendships continue between classes.</p></div>
        </div>
        <div className="resources">
          <h3>Your companions for the year</h3>
          <ul className="plain">
            <li><b>The Practice Portfolio</b>: a simple record of your daily practice, so you can see your sādhana take shape.</li>
            <li><b>The Inner Travelogue</b>: reflection prompts for each week, to turn experience into understanding.</li>
            <li><b>The Sādhaka’s Sourcebook</b>: the companion volume of texts, translations and practices for the year.</li>
          </ul>
        </div>
      </div></section>

      <section className="sec path" id="faculty"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">Faculty</span><h2>Who you’ll study with</h2>
          <p>The year is led by Jacob Kyle, with guest teachers who bring their own depth of scholarship and practice to the seasons and weekend workshops.</p></div>
        <article className="ss-lead">
          {lead.photo_url ? <img className="ss-lead-photo" src={lead.photo_url} alt={lead.name} width="140" height="140" /> : <div className="mono-avatar ss-lead-photo" aria-hidden="true">{initials(lead.name)}</div>}
          <div>
            <span className="eyebrow">Lead teacher</span>
            <h3>{lead.name}</h3>
            {lead.role && <div className="role">{lead.role}</div>}
            <p>{lead.bio}</p>
          </div>
        </article>
        <div className="teacher-grid ss-guests">
          {guests.map(t => (
            <article className="teacher" key={t.name}>
              {t.photo_url ? <img className="teacher-photo" src={t.photo_url} alt={t.name} width="64" height="64" /> : <div className="mono-avatar" aria-hidden="true">{initials(t.name)}</div>}
              <span className="ss-guest-label">Guest teacher</span>
              <h3>{t.name}</h3>
              {t.role && <div className="role">{t.role}</div>}
              <p>{t.bio}</p>
            </article>
          ))}
        </div>
      </div></section>

      <section className="sec path"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">Coming up</span><h2>Sessions and workshops</h2></div>
        <Events events={events} limit={8} links={site.links} photos={site.photos} hideFilters allSessions />
      </div></section>

      <section className="sec ss-retreat" id="retreat"><div className="wrap">
        <div className="ss-retreat-grid">
          <div className="ss-retreat-photos">
            {AKERA.map(p => <img key={p.src} src={p.src} alt={p.alt} loading="lazy" />)}
          </div>
          <div>
            <span className="eyebrow">The summer retreat{summer ? ` · ${longDate(summer.start)} – ${longDate(summer.end)}, ${summer.start.slice(0, 4)}` : ''}</span>
            <h2>Being With the Heart</h2>
            <p className="theme">The Sahṛdaya Summer Immersion</p>
            <p style={{ marginTop: 16 }}>The year gathers in person for seven days of Sahṛdaya Meditation, chant and close study with Jacob Kyle and Nataraj Chaitanya, at Akera, a 123-acre retreat sanctuary in the Catskill Mountains of New York, or online from wherever you are. It is where the year’s study of recognition, the fierce goddess and devotional poetry comes home.</p>
            <ul className="ss-retreat-facts">
              <li><b>Full-year students</b>Join online as part of the year</li>
              {Number.isFinite(inPersonFrom) && <li><b>In person at Akera</b>Add it on, from {money(inPersonFrom)} with six nights’ lodging and all meals</li>}
              <li><b>On its own</b>Online {money(SUMMER_ONE_OFF)}; newcomers are warmly welcome</li>
            </ul>
            <div className="btns" style={{ marginTop: 24 }}>
              <a className="btn btn-primary" href={RETREAT_PAGE}>Explore the retreat</a>
              <a className="btn btn-ghost" href="#enroll">Join for the year</a>
            </div>
          </div>
        </div>
        {retreat.photos.length > 0 && (
          <div className="ss-lastsummer">
            <span className="eyebrow">Last summer in Taos, New Mexico</span>
            <RetreatGallery photos={retreat.photos.slice(0, 8)} />
          </div>
        )}
      </div></section>

      {quotes.length > 0 && (
        <section className="sec"><div className="wrap">
          <div className="sec-head"><span className="eyebrow">From students</span><h2>What practitioners say</h2></div>
          <div className="quotes">
            {quotes.map(q => <div className="q" key={q.quote}><div className="mark">“</div><p>{q.quote}</p><div className="who">{q.name}</div><div className="role">{q.role}</div></div>)}
          </div>
        </div></section>
      )}

      <section className="sec path" id="enroll"><div className="wrap">
        <div className="sec-head center"><span className="eyebrow">Enroll</span><h2>Join for the year, or a season</h2></div>
        <div className="ss-plans">
          <article className="plan featured">
            <span className="badge-top">Best value</span>
            <h3>{yearName}</h3>
            <div className="amt">{yearPrice}</div>
            <ul className="feat">
              {seasons.filter(s => !before(s)).map(s => <li key={s.key} className="on"><span aria-hidden="true">✓</span>{s.key}: {s.title}{/^summer/i.test(s.key) ? ' (online; in person is an add-on)' : ''}</li>)}
              {seasons.filter(before).map(s => <li key={s.key} className="on"><span aria-hidden="true">✓</span>{s.key}: {s.title}, on demand</li>)}
              <li className="on"><span aria-hidden="true">✓</span>Live weekend workshops</li>
              <li className="on"><span aria-hidden="true">✓</span>Recordings of every session</li>
            </ul>
            <a className="btn btn-primary" href={yearHref}>{restOfYear ? `Join for the year from ${featured?.key.split(' ')[0]}` : 'Enroll for the year'}</a>
            <p style={{ marginTop: 14, fontSize: 14, color: 'var(--ink-soft)' }}>Teaching, or called to? Pair the year with <a href="/sahrdaya-upaya">Sahṛdaya Upāya</a> teacher formation.</p>
          </article>
          <article className="plan">
            <h3>{featured ? `${featured.key} only` : 'A single season'}</h3>
            <div className="amt">{seasonPrice}</div>
            <ul className="feat">
              {(seasonPlan?.features?.length ? seasonPlan.features : ['One eight-week season', 'Weekly live sessions with recordings', 'The season’s practice materials'])
                .map(f => <li key={f} className="on"><span aria-hidden="true">✓</span>{f}</li>)}
            </ul>
            <a className="btn btn-ghost" href={seasonHref}>Join {featured ? featured.key.split(' ')[0] : 'a season'}</a>
            {page && <p style={{ marginTop: 14, fontSize: 14, color: 'var(--ink-soft)' }}><a href={page}>More about {featured.title}</a></p>}
          </article>
        </div>
      </div></section>

      <section className="sec su-band" id="teacher-formation"><div className="wrap feature rev">
        <Collage img="woman-music" ground="slate" ring="#EBA329" className="art" alt="Kalighat painting of a woman playing a stringed instrument" />
        <div>
          <span className="eyebrow light">Teacher Formation · By application</span>
          <h2>Sahṛdaya Upāya</h2>
          <p className="theme">Teach from the ground of your own practice</p>
          <p style={{ marginTop: 18 }}>A 100-hour apprenticeship in Sahṛdaya Meditation and Subtle Liberation-Based Teaching, held alongside the Sādhana School year. For yoga teachers, facilitators, therapists and scholar-practitioners who want to carry this practice into their own teaching.</p>
          <ul>
            <li>Eight weekend immersions, November to May</li>
            <li>Monthly one-on-one mentorship sessions with Jacob</li>
            <li>A certificate in SLBT and Sahṛdaya Meditation (200 hours with the Sādhana School year)</li>
          </ul>
          {suOpen && <p className="upnext" style={{ marginBottom: 18 }}><b>Applications close:</b> Fri, Oct 16 · <b>The year begins:</b> Wed, Oct 21</p>}
          <div className="btns">
            <a className="btn btn-primary" href="/sahrdaya-upaya">Explore Sahṛdaya Upāya</a>
            <a className="btn btn-ghost" href="/sahrdaya-upaya/apply">Apply now</a>
          </div>
        </div>
      </div></section>

      <section className="sec"><div className="wrap prose">
        <h2>Questions</h2>
        {FAQ.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
        <p style={{ marginTop: 28 }}>Not ready for a year of study? Start with <a href="/wisdom-school">Wisdom School</a> or the free <a href={site.links.quiz}>Practice Report</a>.</p>
      </div></section>

      {season && (
        <FinalBand events={sessions} serverNow={serverNow} param="none" label={`Sādhana School · ${featured.key}`}
          buttons={[[restOfYear ? 'Join for the year' : 'Enroll for the year', '#enroll'], [`${featured.key.split(' ')[0]} only — ${seasonPrice}`, seasonHref]]} />
      )}
    </>
  );
}

const SS_CSS = `
.ss-season-img{width:100%;max-width:460px;display:block;margin:0 auto;box-shadow:0 18px 40px rgba(30,26,20,.18)}
.ss-faces{display:flex;flex-wrap:wrap;gap:16px 22px;margin-top:22px}
.ss-faces > div{display:flex;flex-direction:column;align-items:center;gap:8px;width:84px;text-align:center;font-size:13px;line-height:1.25}
.ss-faces img,.ss-faces .mono-avatar{width:64px;height:64px;border-radius:50%;object-fit:cover}
.season-card.ss-next{border-top-color:var(--terra);box-shadow:0 10px 28px rgba(40,20,10,.08)}
.ss-before{padding-top:0}
.ss-before-card{display:flex;flex-wrap:wrap;gap:22px 40px;align-items:center;justify-content:space-between;background:var(--sand);border:1px solid var(--line);padding:30px 34px}
.ss-before-card h3{font-family:var(--font-serif),serif;font-size:28px;margin:6px 0 8px}
.ss-before-card p{margin:0;max-width:620px;color:var(--ink-soft)}
.ss-before-card .btns{display:flex;flex-wrap:wrap;gap:12px}
.ss-retreat{background:var(--cream)}
.ss-retreat h2{font-family:var(--font-serif),serif;font-size:clamp(34px,4vw,48px);line-height:1.05;margin:8px 0 0}
#season .btns,.ss-retreat .btns{display:flex;flex-wrap:wrap;gap:12px}
.ss-retreat-grid{display:grid;grid-template-columns:1fr 1.1fr;gap:56px;align-items:center}
.ss-retreat-photos{display:grid;grid-template-columns:1.4fr 1fr;gap:12px}
.ss-retreat-photos img{width:100%;height:340px;object-fit:cover;display:block}
.ss-retreat .theme{font-family:var(--font-serif),serif;font-size:22px;font-style:italic;color:var(--ink-soft);margin:4px 0 0}
.ss-retreat-facts{list-style:none;padding:0;margin:20px 0 0;display:grid;gap:10px;font-size:15px}
.ss-retreat-facts li{display:grid;grid-template-columns:170px 1fr;gap:12px;border-top:1px solid var(--line);padding-top:10px}
.ss-retreat-facts b{font-weight:600}
.ss-lastsummer{margin-top:56px}
.ss-lastsummer .eyebrow{display:block;margin-bottom:14px}
@media(max-width:900px){
  .ss-retreat-grid{grid-template-columns:1fr;gap:32px}
  .ss-retreat-photos img{height:220px}
  .ss-retreat-facts li{grid-template-columns:1fr;gap:2px}
}
`;
