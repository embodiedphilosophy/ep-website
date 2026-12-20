import Events from '@/components/Events';
import UpcomingPrograms, { upcomingWorkshops } from '@/components/UpcomingPrograms';
import { getSite } from '@/lib/content';
import { getEvents, withSessionTitles, todayET } from '@/lib/events';
import { getCatalog, unlockLine } from '@/lib/catalog';
import { upcomingPrograms } from '../courses/programs';
import '../courses/courses.css';
export const revalidate = 300;
export const metadata = { title: 'Upcoming events — Embodied Philosophy' };

// Meditation Mondays show once, as a weekly series, rather than one line per Monday (Dec 20 2026):
// the next session's date on the left, "Every Monday" with the next stream and teacher underneath the title.
const MM = 'meditation-mondays';
const asWeekly = e => {
  if (e.series !== MM) return e;
  const stream = String(e.title || '').split('·')[1]?.trim();
  const next = [stream, e.teachers ? `with ${String(e.teachers).split(',')[0].trim()}` : ''].filter(Boolean).join(' ');
  return { ...e, title: 'Meditation Mondays', host: [`Every Monday${e.time ? ` · ${e.time}` : ''}`, next ? `Next: ${next}` : ''].filter(Boolean).join(' · ') };
};

export default async function EventsPage() {
  const today = todayET();
  const [site, raw, catalog] = await Promise.all([getSite(), getEvents(), getCatalog().catch(() => [])]);
  const events = (await withSessionTitles(raw)).map(asWeekly);
  // The programme cards that used to head the Course Library: special events, the next Wisdom School lecture, Sādhana School terms, workshops
  const items = catalog.map(o => ({ ...o, unlockLine: unlockLine(o) }));
  const wisdom = raw.filter(e => e.program === 'wisdom' && e.series !== MM);
  const programs = upcomingPrograms(today, wisdom, items);
  const workshops = upcomingWorkshops(items, today);
  return (
    <>
      <section className="page-head"><div className="wrap">
        <h1>Upcoming events</h1>
        <p>Free lectures, seasonal immersions, and live sessions inside Wisdom School and Sādhana School.</p>
      </div></section>
      <div className="cl ev-up"><UpcomingPrograms programs={programs} workshops={workshops} /></div>
      <section className="sec" style={{ paddingTop: 56 }}><div className="wrap">
        <h2 style={{ font: "600 36px/1.1 'Cormorant Garamond', serif", margin: "0 0 18px", textAlign: "center" }}>Every date</h2>
        <Events events={events} limit={500} links={site.links} photos={site.photos} layout="list" />
      </div></section>
    </>
  );
}
