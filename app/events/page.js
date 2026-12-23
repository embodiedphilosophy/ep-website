import Events from '@/components/Events';
import UpcomingPrograms, { upcomingWorkshops } from '@/components/UpcomingPrograms';
import { getSite } from '@/lib/content';
import { getEvents, withSessionTitles, todayET } from '@/lib/events';
import { getCatalog, unlockLine } from '@/lib/catalog';
import { upcomingPrograms, HAND_HREFS } from '../courses/programs';
import { handCardFacts } from '@/lib/programcourse';
import '../courses/courses.css';
export const revalidate = 300;
export const metadata = { title: 'Upcoming events — Embodied Philosophy' };

// Meditation Mondays show once, as a weekly series (the Meditation Pass filter lists every Monday): see components/Events.js
const MM = 'meditation-mondays';

export default async function EventsPage() {
  const today = todayET();
  const [site, raw, catalog] = await Promise.all([getSite(), getEvents(), getCatalog().catch(() => [])]);
  const events = await withSessionTitles(raw);
  // The programme cards that used to head the Course Library: special events, the next Wisdom School lecture, Sādhana School terms, workshops
  const items = catalog.map(o => ({ ...o, unlockLine: unlockLine(o) }));
  const wisdom = raw.filter(e => e.program === 'wisdom' && e.series !== MM);
  const programs = upcomingPrograms(today, wisdom, items, await handCardFacts(HAND_HREFS));
  const workshops = upcomingWorkshops(items, today);
  return (
    <>
      {/* The page opens on the dark Upcoming Events band (Dec 20 2026); its heading is the page's h1 */}
      <div className="cl ev-up"><UpcomingPrograms programs={programs} workshops={workshops} heading={<>Upcoming <em>Events</em></>} headingTag="h1" /></div>
      <section className="sec ev-list"><div className="wrap">
        <h2 className="ev-list-h">Toggle by Date &amp; Offering</h2>
        <Events events={events} limit={500} weeklySeries={[MM]} links={site.links} photos={site.photos} layout="list" />
      </div></section>
    </>
  );
}
