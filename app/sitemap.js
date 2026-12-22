import { publishedCourseSlugs } from '@/lib/coursepages';
import landingPages from '@/lib/lp/pages';
import { landingRows, underLp } from '@/lib/lp/content';
import { isHeld } from '@/lib/holds';
const BASE = 'https://www.embodiedphilosophy.com';
export const revalidate = 3600;
export default async function sitemap() {
  const pages = ['', '/wisdom-school', '/sadhana-school', '/events', '/living-room-lectures', '/meditation-pass', '/continuing-education', '/podcast', '/about', '/teachers', '/contribute', '/help', '/contact', '/samyama'];
  // A page on hold (data/page-holds.json) is left out of the sitemap, with its /courses/ address
  const courses = (await publishedCourseSlugs().catch(() => [])).filter(s => !isHeld(s)).map(s => `/courses/${s}`);
  // Every landing page under /lp/ (the same list as /api/landing-pages)
  const made = (await landingRows().catch(() => [])).filter(r => underLp(r) && String(r.status).toLowerCase() === 'live' && !landingPages.some(p => p.slug === r.slug));
  const lps = [...landingPages, ...made].filter(p => !isHeld(p.slug)).map(p => `/lp/${p.slug}`);
  return [...pages, ...lps, ...courses].map(p => ({
    url: BASE + p,
    lastModified: new Date(),
    changeFrequency: ['', '/events', '/podcast'].includes(p) ? 'daily' : 'monthly',
    priority: p === '' ? 1 : 0.7,
  }));
}
