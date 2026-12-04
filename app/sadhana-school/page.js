import PageHero from '@/components/PageHero';
import Collage from '@/components/Collage';
import Events from '@/components/Events';
import { getEvents } from '@/lib/events';
import { getSeasons } from '@/lib/seasons';
import { getSite, getTestimonials, getTeachers, photoKey } from '@/lib/content';
import { longDate, month, day } from '@/lib/dates';
import RetreatGallery from '@/components/RetreatGallery';
import retreat from '@/data/retreat-taos-2026.json';

export const revalidate = 300;
export const metadata = {
  title: 'Sādhana School — Embodied Philosophy',
  description: 'A year of guided study and daily practice in the non-dual Śākta-Śaiva tradition, in three eight-week seasons and a summer immersion.',
};

// Sahṛdaya Upāya applications close Fri Oct 16, 2026 (end of day ET); the deadline line hides itself after that.
const SU_DEADLINE = new Date('2026-10-17T04:00:00Z');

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
const initials = name => (([f, ...r]) => f[0] + (r.length ? r[r.length - 1][0] : ''))(name.split(' '));

// Seasons with their own landing page. A Seasons-tab "page_url" column, if added, takes precedence.
const SEASON_PAGES = { 'Winter 2027': '/lp/many-faces-of-kali' };
const seasonPage = s => s?.page_url || SEASON_PAGES[s?.key] || null;

const statusLabel = s => s.status === 'live' ? `In session · week ${s.week} of ${s.total}` : s.status === 'done' ? 'Completed · recordings available' : null;

const FAQ = [
  ['Do I have to attend live?', 'No. Each season meets live once a week for two hours, and recordings are posted within one or two business days. Live attendance is only required for those pursuing teacher training.'],
  ['Who is Sādhana School for?', 'Seekers, practitioners, scholars, and new and seasoned yoga teachers who want to study the tradition deeply and commit to a daily practice. No Sanskrit or prior study is needed; the fall season is designed as a starting point.'],
  ['Can I join for just one season?', 'Yes. Each season stands on its own, and you can join any of them. The full year includes all three seasons and the summer immersion, at a saving.'],
  ['Can I earn continuing education credits?', 'If you hold a certification as a yoga teacher, therapist or counselor, Sādhana School hours may count toward continuing education. Check with your certifying body.'],
  ['Is there a teacher training?', 'Yes. Sahṛdaya Upāya is a 100-hour apprenticeship in Sahṛdaya Meditation and Subtle Liberation-Based Teaching, held alongside the full Sādhana School year, with eight weekend immersions and monthly one-on-one mentorship. It is open by application to full-year students. See the Sahṛdaya Upāya page to learn more and apply.'],
  ['What if it isn’t right for me?', 'Refund requests within 30 days of purchase are honored in full. Write to hello@embodiedphilosophy.com.'],
];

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
  const enrollHref = featured?.registration_url || site.links.sadhanaSemester;
  const suOpen = Date.now() < SU_DEADLINE.getTime();

  return (
    <>
      <PageHero eyebrow={`Sādhana School${year ? ` · ${year}` : ''}`} title="Sādhana School" img="holyman-tigers" ground="vermilion" ring="#F2E9D8"
        lede="A year of guided study and daily practice in the non-dual Śākta-Śaiva tradition of Kashmir. Three eight-week seasons and a summer immersion, with a community of serious practitioners walking the path together.">
        {current && <p className="upnext" style={{ marginTop: 18 }}><b>Now in session:</b> {current.key}, {current.title} (week {current.week} of {current.total})</p>}
        {next && <p className="upnext" style={{ marginTop: current ? 6 : 18 }}><b>Now enrolling:</b> {next.key}, {next.title}. Begins {longDate(next.start)}</p>}
        <div className="btns" style={{ marginTop: 22 }}>
          <a className="btn btn-primary" href={site.links.sadhanaYear}>Enroll for the year — {site.prices.sadhanaYear}</a>
          <a className="btn btn-ghost" href={enrollHref}>Join {next ? next.key : 'a season'} — {featured?.price || site.prices.sadhanaSemesterFrom}</a>
        </div>
      </PageHero>

      {featured && (
        <section className="sec" id="season"><div className="wrap season-feature">
          <div className="season-art"><Collage img={featured.image || 'mirror'} ground={featured.ground || 'slate'} className="season-collage" /></div>
          <div>
            <span className="eyebrow">{featured.status === 'live' ? 'Now in session' : 'Next season'} · {featured.key}</span>
            <h2 className="season-title">{seasonPage(featured) ? <a href={seasonPage(featured)}>{featured.title}</a> : featured.title}</h2>
            {featured.texts && <p className="season-texts">{featured.texts}</p>}
            <p className="season-desc">{featured.description}</p>
            <ul className="season-facts">
              <li><b>Dates</b>{longDate(featured.start)} – {longDate(featured.end)}</li>
              {featured.meeting && <li><b>Meets</b>{featured.meeting}</li>}
              {featured.format && <li><b>Format</b>{featured.format}</li>}
              {featured.teachers && <li><b>With</b>{featured.teachers}</li>}
            </ul>
            {featured.sessions.length > 1 && (
              <div className="season-sessions" aria-label="Session dates">
                {featured.sessions.map((d, i) => <span key={d} className={featured.status === 'live' && i < featured.week ? 'past' : ''}><b>{month(d)}</b> {day(d)}</span>)}
              </div>
            )}
            <div className="btns" style={{ marginTop: 24 }}>
              {seasonPage(featured) && <a className="btn btn-primary" href={seasonPage(featured)}>Learn More</a>}
              <a className={`btn ${seasonPage(featured) ? 'btn-ghost' : 'btn-primary'}`} href={enrollHref}>Register Now{featured.price ? ` — ${featured.price}` : ''}</a>
            </div>
            <p style={{ marginTop: 14, fontSize: 14, color: 'var(--ink-soft)' }}>Or <a href={site.links.sadhanaYear}>join for the full year — {site.prices.sadhanaYear}</a></p>
          </div>
        </div></section>
      )}

      <section className="sec path"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">The year at a glance</span><h2>{year ? `${year}: ` : ''}{site.sadhanaTheme}</h2>
          <p>Take the whole arc, or step in wherever you’re called. Every season stands on its own, and past seasons stay available on demand.</p></div>
        <p className="season-grid-note">Enroll in any single season by choosing its card below, or <a href="#enroll">enroll for the full year</a> with the tuition options further down the page.</p>
        <div className="season-grid">
          {seasons.map(s => {
            const page = seasonPage(s);
            const href = page || (s.status !== 'done' ? s.registration_url : null);
            const Card = href ? 'a' : 'article';
            return (
              <Card key={s.key} href={href || undefined} className={`season-card ${s.status}${href ? ' is-link' : ''}`}
                aria-label={href ? `${page ? 'Learn about' : 'Enroll in'} ${s.key}: ${s.title}` : undefined}>
                <div className="season-when">{s.key}</div>
                {statusLabel(s) ? <span className={`season-badge ${s.status}`}>{statusLabel(s)}</span>
                  : s === next ? <span className="season-badge next">Enrolling now</span> : <span className="season-badge">Begins {longDate(s.start)}</span>}
                <h3>{s.title}</h3>
                <p className="season-texts">{s.texts}</p>
                <p className="season-meta">{longDate(s.start)} – {longDate(s.end)}{s.meeting ? ` · ${s.meeting}` : ''}</p>
                {href && <span className="season-cta">{page ? 'Learn more' : `Enroll${s.price ? ` — ${s.price}` : ''}`} →</span>}
              </Card>
            );
          })}
        </div>
      </div></section>

      <section className="sec"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">How it works</span><h2>Study, practice, community</h2></div>
        <div className="path-grid">
          <div className="tier"><h3>Daily practice</h3><p>Sahṛdaya Meditation, with the haṃsa breath-mantra at its heart, is the spine of the year. The practice imperative is simple: sit every day, and let the study feed the sitting.</p></div>
          <div className="tier" style={{ borderTopColor: 'var(--ochre)' }}><h3>Close study</h3><p>Each season is anchored in a primary text, read in fresh translation with its commentaries, in weekly two-hour sessions that move between philosophy, practice and discussion.</p></div>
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

      {retreat.photos.length > 0 && (
        <section className="sec" id="retreat"><div className="wrap">
          <div className="sec-head"><span className="eyebrow">Summer Retreat · Taos, New Mexico · 2026</span><h2>Practicing together in Taos</h2>
            <p>Each summer the year gathers in person for the retreat. A few moments from our week in the high desert of northern New Mexico.</p></div>
          <RetreatGallery photos={retreat.photos} />
        </div></section>
      )}

      {quotes.length > 0 && (
        <section className="sec"><div className="wrap">
          <div className="sec-head"><span className="eyebrow">From students</span><h2>What practitioners say</h2></div>
          <div className="quotes">
            {quotes.map(q => <div className="q" key={q.quote}><div className="mark">“</div><p>{q.quote}</p><div className="who">{q.name}</div><div className="role">{q.role}</div></div>)}
          </div>
        </div></section>
      )}

      <section className="sec path" id="enroll"><div className="wrap">
        <div className="sec-head center"><span className="eyebrow">Enroll</span><h2>Join for a season or the year</h2></div>
        <div className="ss-plans">
          <article className="plan featured">
            <span className="badge-top">Best value</span>
            <h3>The full year</h3>
            <div className="amt">{site.prices.sadhanaYear}</div>
            <ul className="feat">
              {seasons.map(s => <li key={s.key} className="on"><span aria-hidden="true">✓</span>{s.key}: {s.title}</li>)}
              <li className="on"><span aria-hidden="true">✓</span>Live weekend workshops</li>
              <li className="on"><span aria-hidden="true">✓</span>Recordings of every session</li>
            </ul>
            <a className="btn btn-primary" href={site.links.sadhanaYear}>Enroll for the year</a>
            <p style={{ marginTop: 14, fontSize: 14, color: 'var(--ink-soft)' }}>Teaching, or called to? Pair the year with <a href="/sahrdaya-upaya">Sahṛdaya Upāya</a> teacher formation.</p>
          </article>
          <article className="plan">
            <h3>A single season</h3>
            <div className="amt">{featured?.price || site.prices.sadhanaSemesterFrom}</div>
            <ul className="feat">
              <li className="on"><span aria-hidden="true">✓</span>One eight-week season of your choice</li>
              <li className="on"><span aria-hidden="true">✓</span>Weekly live sessions with recordings</li>
              <li className="on"><span aria-hidden="true">✓</span>The season’s practice materials</li>
            </ul>
            <a className="btn btn-ghost" href={enrollHref}>Join {next ? next.key : 'a season'}</a>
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
            <li>Nine monthly one-on-one mentorship sessions with Jacob</li>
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
    </>
  );
}
