import PageHero from '@/components/PageHero';
import Collage from '@/components/Collage';
import SadhanaSplit from '@/components/SadhanaSplit';
import RetreatGallery from '@/components/RetreatGallery';
import { EVG_CSS } from '@/components/Evergreen';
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
import { cardsFor as kaliCards } from '@/app/lp/many-faces-of-kali/sessions';

// /sadhana-school: the year's sales page. The top is split: the left half says what the school is and sells the year,
// the right half is the season enrolling now (or in session), counting down and moving on by itself. Further down, the
// page runs school and season together: how the school works, the season in depth (all its sessions), the year, the
// retreat, the teachers and the plans. A season with its own landing page (SEASON_LP) lends this page its words, teachers and prices,
// as edited in Ops, so the two pages never disagree; this page only gives a short taste and links there for the rest.
export const revalidate = 300;
export const metadata = {
  title: 'Sādhana School — Embodied Philosophy',
  description: 'A year of guided study and daily practice in the non-dual Śākta-Śaiva tradition, in three eight-week seasons and a summer retreat. Winter 2027: The Many Faces of Kālī, from January 27.',
};

// Sahṛdaya Upāya applications close Fri Oct 16, 2026 (end of day ET); the deadline line hides itself after that.
const SU_DEADLINE = new Date('2026-10-17T04:00:00Z');

// Seasons with their own landing page. slug: its row in Site Landing Pages (Ops); defaults/lp: the page's own files.
// cards: the season page's sessions.js cardsFor, to list every session here. A season listed with only `page` gets the link. A Seasons-tab "page_url" column, if added, takes precedence.
const SEASON_LP = {
  'Winter 2027': { page: '/lp/many-faces-of-kali', slug: 'many-faces-of-kali', defaults: KALI, lp: KALI_LP, cards: kaliCards },
  'Summer 2027': { page: '/lp/being-with-the-heart' },
};
const seasonPage = s => s?.page_url || SEASON_LP[s?.key]?.page || null;
const RETREAT_PAGE = '/lp/being-with-the-heart';

// The faculty section: who teaches this year's sessions in Ops (the featured season's program, then the Sādhana School
// events on the calendar), so adding or changing a teacher in Ops changes the page. GUESTS is only the backup for when
// the calendar can't be read. Bios and headshots come from the Teachers tab (matched by name), then the season page's
// own teacher list, then the short bios below.
const LEAD = 'Jacob Kyle';
const GUESTS = ['Tova Olsson', 'Nataraj Chaitanya', 'Bihani Sarkar', 'Mary Reilly Nichols'];
const FACULTY_FALLBACK = {
  'Jacob Kyle': { role: 'Founding Director', bio: 'Doctoral candidate at the University of Oxford researching Utpaladeva and Abhinavagupta, and a scholar-practitioner in the lineage of Paul Muller-Ortega.' },
  'Nataraj Chaitanya': { role: 'Meditation teacher', bio: 'Has led retreats, kīrtans and teacher trainings for more than twenty years.' },
  'Tova Olsson': { role: 'Scholar-practitioner', bio: 'Scholar-practitioner of the Goddess traditions.' },
  'Bihani Sarkar': { role: 'Sanskritist', bio: 'Scholar of Sanskrit literature and Śākta religion, and author of Heroic Shāktism: The Cult of Durgā in Ancient Indian Kingship.' },
  'Mary Reilly Nichols': { role: 'Senior yoga and meditation teacher', bio: 'Yoga teacher and contemplative guide with decades of experience in the Bhagavad Gītā and meditation.' },
};
const initials = name => (([f, ...r]) => f[0] + (r.length ? r[r.length - 1][0] : ''))(String(name).split(' '));

// Akera photos, as on the retreat page
const AKERA = [
  { src: 'https://akera.us/the-land/2026/02/the-dome-5.jpg', alt: 'The Mothership, Akera’s great geodesic dome, and its deck on a summer day in the Catskills' },
  { src: 'https://akera.us/__l5e/assets-v1/6a17678f-455d-412a-a811-4cad92174c64/the-land-hero-sunrise.jpg', alt: 'Sunrise over Akera’s meadow and the Catskill Mountains' },
];
const splitNames = t => String(t || '').split(/\s*(?:,|&|\band\b)\s*/).map(n => n.trim()).filter(n => n && !/^\[/.test(n));
const uniqueNames = list => { const seen = new Set(); return list.filter(n => { const k = photoKey(n); if (!k || seen.has(k)) return false; seen.add(k); return true; }); };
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
  // The season's teachers, in session order, from Ops; the season page's own list if Ops can't be read
  const fromOps = uniqueNames((lpSessions || []).flatMap(x => splitNames(x.teachers)));
  const seasonTeachers = fromOps.length ? fromOps : (lp?.c?.teachers?.list?.map(t => t.name) || []);
  const lpBios = Object.fromEntries((lp?.c?.teachers?.list || []).map(t => [photoKey(t.name), { role: t.role, bio: t.bio }]));
  const person = name => ({ name, ...FACULTY_FALLBACK[name], ...lpBios[photoKey(name)], ...onTab[photoKey(name)] });
  const lead = person(LEAD);
  const yearTeachers = uniqueNames([...seasonTeachers, ...events.flatMap(e => splitNames(e.teachers))]).filter(n => photoKey(n) !== photoKey(LEAD));
  const guests = (yearTeachers.length ? yearTeachers : GUESTS).map(person);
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
  const introParas = intro?.body ? String(intro.body).split(/\n\s*\n/).filter(Boolean) : (featured?.description ? [featured.description] : []);
  // The season's sessions, every one, as its own landing page draws them: [n, day, title, lead, desc]
  const cards = lp?.cfg?.cards ? lp.cfg.cards(lpSessions) : [];
  const gallery = (intro?.gallery || []).filter(g => g.src && g.src !== lp?.c?.hero?.image).slice(0, 3);
  const seasonWord = featured ? featured.key.split(' ')[0] : 'Season';
  const closing = lp?.c?.closing;


  return (
    <>
      <style>{EVG_CSS}{SS_CSS}</style>

      {season ? (
        <SadhanaSplit sessions={sessions} serverNow={serverNow}
          school={{
            eyebrow: `Sādhana School${year ? ` · ${year}` : ''}${theme ? ` · ${theme}` : ''}`,
            title: 'A year of daily practice and guided study in the tradition of Kashmir.',
            lede: 'Three eight-week seasons and a summer retreat in the non-dual Śākta-Śaiva tradition, with primary texts in fresh translation, a meditation practice you keep every day, and a community of serious practitioners walking the path together.',
            facts: [['3', 'eight-week seasons, each with its own theme'], ['1', 'summer retreat at Akera, in person or online'], ['Daily', 'Sahṛdaya Meditation, the spine of the year']],
            yearCta: { label: `${restOfYear ? `Join for the year from ${seasonWord}` : 'Enroll for the year'} · ${yearPrice}`, href: yearHref },
            howHref: '#how',
          }}
          season={{
            key: featured.key, title: featured.title, start: season.start,
            blurb: lp?.c?.hero?.subtitle || featured.description,
            schedule: lp?.c?.hero?.schedule || `${longDate(season.start)} – ${longDate(season.end)}${featured.meeting ? ` · ${featured.meeting}` : ''}`,
            photo: lp?.c?.hero?.image ? { src: lp.c.hero.image, alt: lp.c.hero.image_alt } : null,
            cta: isSummer ? { label: 'Explore the retreat', short: 'Explore the retreat', href: RETREAT_PAGE } : { label: `Join the ${seasonWord} sādhana · ${seasonPrice}`, short: `Join ${seasonWord}`, href: seasonHref },
            sessionsHref: cards.length ? '#season' : page,
            sessionsLabel: cards.length ? `See the ${cards.length} sessions` : 'See the full season',
          }}>
          {plainHero}
        </SadhanaSplit>
      ) : plainHero}

      <section className="sec" id="how"><div className="wrap">
        <div className="ss-head">
          <div><span className="eyebrow">How the school works</span><h2>Sit every day, and let the study feed the sitting.</h2></div>
          <p>Each season takes up a different part of the tradition. What stays the same all year is the practice underneath it, and the people you practice with.</p>
        </div>
        <div className="ss-pillars">
          <div><span className="k">Practice</span><h3>A daily sitting</h3><p>Sahṛdaya Meditation, with the haṃsa breath-mantra at its heart, is the spine of the year. You learn it at the start and keep it through every season.</p></div>
          <div><span className="k">Study</span><h3>Primary texts</h3><p>Each season is anchored in primary texts, read in fresh translation with their commentaries, in weekly live sessions that move between philosophy, practice and discussion.</p></div>
          <div><span className="k">Community</span><h3>Practitioners together</h3><p>Live weekend workshops, recordings of every session, and a member community in Circle where questions, insights and friendships continue between classes.</p></div>
        </div>
        <div className="ss-books">
          <div><b>The Practice Portfolio</b><span>A simple record of your daily practice, so you can see your sādhana take shape.</span></div>
          <div><b>The Inner Travelogue</b><span>Reflection prompts for each week, to turn experience into understanding.</span></div>
          <div><b>The Sādhaka’s Sourcebook</b><span>The companion volume of texts, translations and practices for the year.</span></div>
        </div>
      </div></section>

      {featured && (
        <section className="sec ss-dark" id="season"><div className="wrap">
          <div className="ss-season-top">
            <div>
              <span className="eyebrow">{featured.status === 'live' ? 'Now in session' : 'This season'} · {featured.key}</span>
              <h2>{intro?.heading || featured.title}</h2>
              {introParas.map(p => <p key={p.slice(0, 40)}>{p}</p>)}
            </div>
            {gallery.length > 0 ? (
              <div className="ss-gallery">{gallery.map(g => <img key={g.src} src={g.src} alt={g.alt || ''} loading="lazy" />)}</div>
            ) : (
              <Collage img={featured.image || 'mirror'} ground={featured.ground || 'slate'} className="season-collage" />
            )}
          </div>

          {cards.length > 0 ? (
            <div className="ss-sessions">
              <div className="ss-sessions-head">
                <h3>{lp?.c?.sessions?.heading || `The ${cards.length} sessions`}</h3>
                <p>{[time, 'live on Zoom', 'recorded'].join(' · ')}</p>
              </div>
              {lp?.c?.sessions?.intro && <p className="ss-sessions-intro">{lp.c.sessions.intro}</p>}
              <ol className="ss-session-grid">
                {cards.map(([n, day, title, lead, desc]) => (
                  <li key={n}><span className="when">{n} · {day}</span><b>{title}</b><span className="who">{lead}</span>{desc && <p>{desc}</p>}</li>
                ))}
              </ol>
            </div>
          ) : seasonTeachers.length > 0 && (
            <div className="ss-faces" aria-label="The season’s teachers">
              {seasonTeachers.map(n => {
                const photo = site.photos?.[photoKey(n)];
                return <div key={n}>{photo ? <img src={photo} alt="" width="64" height="64" loading="lazy" /> : <span className="mono-avatar" aria-hidden="true">{initials(n)}</span>}<span>{n}</span></div>;
              })}
            </div>
          )}

          <div className="ss-season-foot">
            <p>{featured.key} stands on its own: no Sanskrit or earlier season needed.{lp?.c?.included?.body ? ` ${String(lp.c.included.body).split(/(?<=\.)\s/)[0]}` : ''}</p>
            <div className="ss-btns">
              {!isSummer && <a className="btn btn-gold" href={seasonHref}>Join the {seasonWord} sādhana · {seasonPrice}</a>}
              {page && <a className="ss-alt" href={page}>More about {featured.title} →</a>}
            </div>
          </div>
        </div></section>
      )}

      <section className="sec" id="year"><div className="wrap">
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

      <section className="sec ss-retreat" id="retreat"><div className="wrap">
        <div className="ss-retreat-grid">
          <div className="ss-retreat-photos">
            {AKERA.map(p => <img key={p.src} src={p.src} alt={p.alt} loading="lazy" />)}
          </div>
          <div>
            <span className="eyebrow">Where the year gathers{summer ? ` · ${longDate(summer.start)} – ${longDate(summer.end)}, ${summer.start.slice(0, 4)}` : ''}</span>
            <h2>Being With the Heart</h2>
            <p className="theme">The Sahṛdaya Summer Immersion</p>
            <p style={{ marginTop: 16 }}>The year gathers in person for seven days of Sahṛdaya Meditation, chant and close study with Jacob Kyle and Nataraj Chaitanya, at Akera, a 123-acre retreat sanctuary in the Catskill Mountains of New York, or online from wherever you are. It is where the year’s study of recognition, the fierce goddess and devotional poetry comes home.</p>
            <ul className="ss-retreat-facts">
              <li><b>Full-year students</b>Join online as part of the year</li>
              {Number.isFinite(inPersonFrom) && <li><b>In person at Akera</b>Add it on, from {money(inPersonFrom)} with six nights’ lodging and all meals</li>}
              <li><b>On its own</b>Online {money(SUMMER_ONE_OFF)}; newcomers are warmly welcome</li>
            </ul>
            <div className="ss-btns">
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

      <section className="sec" id="faculty"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">Teachers</span><h2>Scholars, practitioners and devotees</h2>
          <p>The year is led by Jacob Kyle, with guest teachers who bring their own depth of scholarship and practice to the seasons and weekend workshops.</p></div>
        <article className="ss-lead">
          {lead.photo_url ? <img className="ss-lead-photo" src={lead.photo_url} alt={lead.name} width="140" height="140" /> : <div className="mono-avatar ss-lead-photo" aria-hidden="true">{initials(lead.name)}</div>}
          <div>
            <span className="eyebrow">Leads the year</span>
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
        {quotes.length > 0 && (
          <div className="quotes" style={{ marginTop: 56 }}>
            {quotes.map(q => <div className="q" key={q.quote}><div className="mark">“</div><p>{q.quote}</p><div className="who">{q.name}</div><div className="role">{q.role}</div></div>)}
          </div>
        )}
      </div></section>

      <section className="sec ss-dark" id="enroll"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">Enroll</span><h2>Join for {featured && !isSummer ? seasonWord : 'a season'}, or for the {restOfYear ? 'rest of the' : 'whole'} year</h2></div>
        <div className="ss-plans3">
          {featured && !isSummer && (
            <article className="ss-plan">
              <span className="k">One season</span>
              <h3>{featured.key} only</h3>
              <div className="amt">{seasonPrice}</div>
              <ul>{(seasonPlan?.features?.length ? seasonPlan.features : ['One eight-week season', 'Weekly live sessions with recordings', 'The season’s practice materials']).map(f => <li key={f}>{f}</li>)}</ul>
              <a className="btn btn-light" href={seasonHref}>Join the {seasonWord} sādhana</a>
            </article>
          )}
          <article className="ss-plan best">
            <span className="k">Best value · the whole path</span>
            <h3>{yearName}</h3>
            <div className="amt">{yearPrice}</div>
            <ul>
              {seasons.filter(s => !before(s)).map(s => <li key={s.key}>{s.key}: {s.title}{/^summer/i.test(s.key) ? ', online' : ''}</li>)}
              {seasons.filter(before).map(s => <li key={s.key}>{s.key}: {s.title}, on demand</li>)}
              <li>Live weekend workshops and recordings of every session</li>
            </ul>
            <a className="btn btn-light" href={yearHref}>{restOfYear ? `Join for the year from ${seasonWord}` : 'Enroll for the year'}</a>
          </article>
          {Number.isFinite(inPersonFrom) && (
            <article className="ss-plan">
              <span className="k">Add-on</span>
              <h3>In person at Akera</h3>
              <div className="amt">from {money(inPersonFrom)}</div>
              <ul><li>The summer retreat in the Catskills</li><li>Six nights’ lodging and all meals</li></ul>
              <a className="btn btn-outline-light" href={RETREAT_PAGE}>See the retreat</a>
            </article>
          )}
        </div>
        <p className="ss-fine">Refund requests within 30 days are honored in full. Teaching, or called to? Pair the year with <a href="/sahrdaya-upaya">Sahṛdaya Upāya</a> teacher formation.</p>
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

      {featured && (
        <section className="ss-dark ss-closing"><div className="wrap">
          {closing?.mantra && <p className="mantra">{closing.mantra}</p>}
          <h2>{closing?.heading || featured.title} <span>Inside a year of practice.</span></h2>
          <div className="ss-btns">
            {!isSummer && <a className="btn btn-gold" href={seasonHref}>Join the {seasonWord} sādhana · {seasonPrice}</a>}
            <a className="btn btn-outline-light" href={yearHref}>Join for the year · {yearPrice}</a>
          </div>
          {closing?.credits && <p className="credits">{closing.credits}</p>}
        </div></section>
      )}
    </>
  );
}

const SS_CSS = `
.ss-btns{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:28px}
.btn-gold{background:#D9A43A;color:#16120F;font-weight:700}
.btn-gold:hover{background:#E8B54B}
.btn-light{background:#FAF5EB;color:#16120F}
.btn-light:hover{background:#fff}
.btn-outline-light{background:transparent;color:#F3E6CF;border-color:#F3E6CF}
.btn-outline-light:hover{background:#F3E6CF;color:#16120F}
.ss-alt{color:inherit;font-weight:600;font-size:15px;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#D9A43A}
.ss-head{display:flex;flex-wrap:wrap;gap:20px 64px;align-items:flex-end;justify-content:space-between}
.ss-head > div{flex:1 1 520px}
.ss-head h2{font-size:clamp(38px,4.2vw,58px);line-height:1.02;margin:12px 0 0}
.ss-head p{flex:1 1 360px;margin:0;color:var(--ink-soft);font-size:17px;line-height:1.6}
.ss-pillars{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:44px}
.ss-pillars > div{background:#fff;border-top:4px solid var(--ink);padding:28px}
.ss-pillars .k{font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:var(--terra)}
.ss-pillars h3{font-size:30px;margin:10px 0 0}
.ss-pillars p{margin:10px 0 0;line-height:1.6;color:var(--ink)}
.ss-books{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:32px;border:1px solid var(--line)}
.ss-books > div{padding:22px;display:flex;flex-direction:column;gap:6px}
.ss-books > div + div{border-left:1px solid var(--line)}
.ss-books b{font-family:var(--font-serif),serif;font-size:24px;font-weight:600}
.ss-books span{font-size:15px;line-height:1.5;color:var(--ink-soft)}
.ss-dark{background:#16120F;color:#F3E6CF}
.ss-dark .eyebrow{color:#D9A43A}
.ss-dark h2,.ss-dark h3{color:#fff}
.ss-dark .sec-head p{color:#D8CAB2}
.ss-season-top{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:56px;align-items:start}
.ss-season-top h2{font-size:clamp(40px,4.4vw,64px);line-height:1;margin:12px 0 8px}
.ss-season-top p{line-height:1.65;margin:16px 0 0}
.ss-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.ss-gallery img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block}
.ss-gallery img:nth-child(2){margin-top:36px}
.ss-sessions{margin-top:56px;border-top:1px solid #3E352C}
.ss-sessions-head{display:flex;flex-wrap:wrap;gap:8px 24px;align-items:baseline;justify-content:space-between;padding:20px 0 6px}
.ss-sessions-head h3{font-size:34px;margin:0}
.ss-sessions-head p{margin:0;font-size:14px;color:#B9AA92}
.ss-sessions-intro{margin:0 0 18px;color:#D8CAB2;max-width:760px}
.ss-session-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1px;background:#3E352C;border:1px solid #3E352C}
.ss-session-grid li{background:#16120F;padding:20px;display:flex;flex-direction:column;gap:4px}
.ss-session-grid .when{font-size:13px;font-weight:600;color:#D9A43A;text-transform:uppercase;letter-spacing:.5px}
.ss-session-grid b{font-family:var(--font-serif),serif;font-size:24px;font-weight:600;color:#fff;line-height:1.15;margin-top:2px}
.ss-session-grid .who{font-size:14px;color:#B9AA92}
.ss-session-grid p{margin:6px 0 0;font-size:15px;line-height:1.5}
.ss-season-foot{display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center;justify-content:space-between;margin-top:36px}
.ss-season-foot p{flex:1 1 520px;margin:0;color:#D8CAB2;line-height:1.6}
.ss-season-foot .ss-btns{margin-top:0}
.ss-faces{display:flex;flex-wrap:wrap;gap:16px 22px;margin-top:32px}
.ss-faces > div{display:flex;flex-direction:column;align-items:center;gap:8px;width:84px;text-align:center;font-size:13px;line-height:1.25}
.ss-faces img,.ss-faces .mono-avatar{width:64px;height:64px;border-radius:50%;object-fit:cover}
.season-card.ss-next{border-top-color:#B8261B;box-shadow:0 0 0 2px #B8261B,0 10px 28px rgba(40,20,10,.08)}
.ss-retreat{background:var(--cream)}
.ss-retreat h2{font-family:var(--font-serif),serif;font-size:clamp(34px,4vw,48px);line-height:1.05;margin:8px 0 0}
.ss-retreat-grid{display:grid;grid-template-columns:1fr 1.1fr;gap:56px;align-items:center}
.ss-retreat-photos{display:grid;grid-template-columns:1.4fr 1fr;gap:12px}
.ss-retreat-photos img{width:100%;height:340px;object-fit:cover;display:block}
.ss-retreat .theme{font-family:var(--font-serif),serif;font-size:22px;font-style:italic;color:var(--ink-soft);margin:4px 0 0}
.ss-retreat-facts{list-style:none;padding:0;margin:20px 0 0;display:grid;gap:10px;font-size:15px}
.ss-retreat-facts li{display:grid;grid-template-columns:170px 1fr;gap:12px;border-top:1px solid var(--line);padding-top:10px}
.ss-retreat-facts b{font-weight:600}
.ss-lastsummer{margin-top:56px}
.ss-lastsummer .eyebrow{display:block;margin-bottom:14px}
.ss-plans3{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;margin-top:36px}
.ss-plan{border:1px solid #4A4239;padding:32px;display:flex;flex-direction:column}
.ss-plan.best{background:#B8261B;border-color:#B8261B;color:#fff}
.ss-plan .k{font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#D9A43A}
.ss-plan.best .k{color:#fff}
.ss-plan h3{font-size:32px;margin:10px 0 0}
.ss-plan .amt{font-size:56px;margin-top:4px;color:#fff}
.ss-plan ul{margin:20px 0 0;padding-left:18px;line-height:1.75;font-size:15px;flex:1}
.ss-plan .btn{margin-top:24px;align-self:flex-start}
.ss-plan.best .btn-light{color:#B8261B}
.ss-fine{margin-top:20px;font-size:15px;color:#B9AE9C}
.ss-fine a{color:#F3E6CF}
.ss-closing{padding:88px 0;text-align:center}
.ss-closing .mantra{font-family:var(--font-serif),serif;font-style:italic;font-size:24px;color:#D9A43A;margin:0}
.ss-closing h2{font-size:clamp(40px,5vw,68px);line-height:1.02;margin:14px auto 0;max-width:920px}
.ss-closing h2 span{display:block}
.ss-closing .ss-btns{justify-content:center}
.ss-closing .credits{margin-top:28px;font-size:13px;color:#9C8F7B}
@media(max-width:900px){
  .ss-pillars,.ss-books,.ss-season-top{grid-template-columns:1fr}
  .ss-books > div + div{border-left:0;border-top:1px solid var(--line)}
  .ss-retreat-grid{grid-template-columns:1fr;gap:32px}
  .ss-retreat-photos img{height:220px}
  .ss-retreat-facts li{grid-template-columns:1fr;gap:2px}
}
`;
