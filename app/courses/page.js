import CatalogBrowser from '@/components/CatalogBrowser';
import { getCatalog, ACCESS, PROGRAMMES, KINDS, FORMATS, DEPTHS, TOPICS, unlockLine } from '@/lib/catalog';
import { getEvents } from '@/lib/events';
import { upcomingPrograms, HAND_HREFS } from './programs';
import { handCardFacts } from '@/lib/programcourse';

// Expires with the rest of the sheet reads, and on demand through POST /api/revalidate-courses.
export const revalidate = 300;
export const metadata = {
  title: 'Course Library — Embodied Philosophy',
  description: 'Every live practice, course, learning pathway and season at Embodied Philosophy, in one place.',
};

export default async function CoursesPage() {
  const items = (await getCatalog().catch(() => [])).map(o => ({ ...o, unlockLine: unlockLine(o) }));
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
  // The Wisdom School lectures as set in Ops, so the keynote card shows the lecture's time once it's set there
  const wisdom = (await getEvents().catch(() => [])).filter(e => e.program === 'wisdom' && e.series !== 'meditation-mondays');
  const programs = upcomingPrograms(today, wisdom, items, await handCardFacts(HAND_HREFS));
  return <CatalogBrowser items={items} programs={programs} today={today} member={null} meta={{ access: ACCESS, programmes: PROGRAMMES, kinds: KINDS, formats: FORMATS, depths: DEPTHS, topics: TOPICS }} />;
}
