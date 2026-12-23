import { NextResponse } from 'next/server';
import pages from '@/lib/lp/pages';
import { getSite } from '@/lib/content';
import { landingRows, underLp } from '@/lib/lp/content';
import { calendarConfigured, loadCalendar } from '@/lib/calendar';
import { isHeld } from '@/lib/holds';

// Every landing page under /lp/, for the ops dashboard's Landing Pages screen (ops.embodiedphilosophy.com/ops/landing).
// The list is built from the app/lp/ folders at build time (scripts/lp-index.mjs), so a new page shows up on its
// own. Checkout links come from the same place the pages take them: the Site Links & Prices row, else the default.
// Shape: { pages: [{ slug, title, teacher, url, checkoutUrl, publishedAt, startsAt, endsAt, series }] }
// series: the Ops program the page belongs to (its program key without "P-"), when the page names one.
// startsAt/endsAt are New York days (YYYY-MM-DD); neither means evergreen. The dashboard works out the state.
const BASE = 'https://www.embodiedphilosophy.com';
const OPS_ORIGINS = ['https://ops.embodiedphilosophy.com'];
export const revalidate = 300;

const cors = req => {
  const o = req?.headers.get('origin') || '';
  return OPS_ORIGINS.includes(o) ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET, OPTIONS', Vary: 'Origin' } : {};
};

export async function GET(req) {
  const site = await getSite().catch(() => ({ links: {} }));
  // Pages on hold (data/page-holds.json) are left out of the list
  const out = pages.filter(p => !isHeld(p.slug)).map(p => ({
    slug: p.slug,
    title: p.title || p.slug,
    teacher: p.teacher || '',
    url: `${BASE}/lp/${p.slug}`,
    checkoutUrl: (p.checkoutKey && site.links?.[p.checkoutKey]) || p.checkout || '',
    publishedAt: p.publishedAt || '',
    startsAt: p.startsAt || '',
    endsAt: p.endsAt || '',
    series: p.series || '',
    editable: !!p.editable,
  }));
  // Pages made in Ops ("Site Landing Pages", live): title from the page, dates from the program's sessions
  const rows = (await landingRows().catch(() => [])).filter(r => r.content && underLp(r) && String(r.status).toLowerCase() === 'live' && !pages.some(p => p.slug === r.slug));
  const cal = rows.length && calendarConfigured() ? await loadCalendar().catch(() => []) : [];
  for (const r of rows) {
    const days = cal.filter(e => e.series === r.series).map(e => e.date).sort();
    out.push({ slug: r.slug, title: r.content.hero?.title || r.slug, teacher: (r.content.teachers?.list || []).map(t => t.name).filter(Boolean).join(', '),
      url: `${BASE}/lp/${r.slug}`, checkoutUrl: (r.content.checkout?.key && site.links?.[r.content.checkout.key]) || r.content.checkout?.url || '',
      publishedAt: r.published_at || '', startsAt: days[0] || '', endsAt: days.at(-1) || '', series: r.series || '', editable: true });
  }
  return NextResponse.json({ pages: out }, { headers: { ...cors(req), 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
}

export function OPTIONS(req) {
  return new NextResponse(null, { status: 204, headers: { ...cors(req), 'Access-Control-Allow-Headers': 'Accept, Content-Type', 'Access-Control-Max-Age': '86400' } });
}
