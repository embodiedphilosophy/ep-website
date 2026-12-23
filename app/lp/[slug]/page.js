import { notFound } from 'next/navigation';
import { programSessions } from '@/lib/lp/sessions';
import { landingRow, previewToken, underLp } from '@/lib/lp/content';
import { getSite } from '@/lib/content';
import SeasonPage from '../_kit/SeasonPage';
import SymposiumPage, { withSessions } from '../_kit/SymposiumPage';
import { drawLanding } from '@/lib/programcourse';

// A landing page made in Ops (Programs → a program → Build a landing page): one row of the "Site Landing Pages" tab, drawn with
// its layout (the season design, or Meditation Resolution's for a pay-what-you-can page). Live pages show to everyone; a draft only with its preview link from Ops.
// A folder in app/lp/ with the same name wins over this page.
export const revalidate = 300;

async function load(slug, preview) {
  const row = await landingRow(slug).catch(() => null);
  if (!row?.content || !underLp(row)) return null;
  const live = String(row.status || '').toLowerCase() === 'live';
  if (!live && !(preview && preview === previewToken(slug))) return null;
  return { row, live };
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params, sp = (await searchParams) || {};
  const got = await load(slug, sp.preview);
  if (!got) return {};
  const m = (await drawLanding(got.row.content, got.row.series, slug)).meta || {};
  return { title: m.title || `${got.row.content.hero?.title || slug} — Embodied Philosophy`, description: m.description || '',
    openGraph: { images: m.image ? [m.image] : [] }, ...(got.live ? {} : { robots: { index: false, follow: false } }) };
}

export default async function LandingPage({ params, searchParams }) {
  const { slug } = await params, sp = (await searchParams) || {};
  const got = await load(slug, sp.preview);
  if (!got) notFound();
  const c = await drawLanding(got.row.content, got.row.series, slug); // LANDING_FROM_COURSE: off, the row's own words
  const site = await getSite().catch(() => ({ links: {} }));
  const checkout = (c.checkout?.key && site.links?.[c.checkout.key]) || c.checkout?.url || '';
  const list = ((await programSessions(got.row.series)) || []).filter(s => !s.whole);
  const sessions = list.map((s, i) => [String(i + 1), s.day, s.title || (i === list.length - 1 && list.length > 2 ? 'Closing' : `Session ${i + 1}`), s.teachers, s.summary]);
  const draft = !got.live && <p style={{ background: '#FFF4D6', padding: '10px 16px', textAlign: 'center', fontSize: 14, margin: 0 }}>Preview: this page is a draft and isn’t public yet.</p>;
  // Meditation Resolution's design (a pay-what-you-can page made in Ops), else the season design
  if (c.layout === 'symposium') return <>{draft}<SymposiumPage c={{ ...c, days: { ...(c.days || {}), list: withSessions(c.days?.list, list) } }} site={site} checkout={checkout} /></>;
  return (<>
    {draft}
    <SeasonPage c={c} sessions={sessions} checkout={checkout} />
  </>);
}
