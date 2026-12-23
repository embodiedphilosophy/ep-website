import lp from './lp';
import DEFAULTS from './content';
import { programSessions } from '@/lib/lp/sessions';
import { landingRow, merged } from '@/lib/lp/content';
import { getSite } from '@/lib/content';
import SeasonPage from '../_kit/SeasonPage';
import { cardsFor } from './sessions';
import { drawLanding } from '@/lib/programcourse';

// The words, pictures, prices and links are edited in Ops (Programs → The Many Faces of Kālī → Landing page), saved to the
// "Site Landing Pages" tab; until then (or when the tab can't be read) the page shows content.js. The session list is read from
// the Ops program itself (lp.series).
export const revalidate = 300;
const SLUG = 'many-faces-of-kali';

async function content() {
  const row = await landingRow(SLUG).catch(() => null);
  const series = row?.series || lp.series;
  // LANDING_FROM_COURSE (lib/programcourse.js): off, the page's words are exactly as merged; on, the facts it states follow the program
  return { c: await drawLanding(merged(DEFAULTS, row?.content), series, SLUG), series };
}

export async function generateMetadata() {
  const { c } = await content();
  return { title: c.meta?.title || DEFAULTS.meta.title, description: c.meta?.description || '', openGraph: { images: c.meta?.image ? [c.meta.image] : [] } };
}

export default async function ManyFacesOfKali() {
  const { c, series } = await content();
  const site = await getSite().catch(() => ({ links: {} }));
  const checkout = (c.checkout?.key && site.links?.[c.checkout.key]) || c.checkout?.url || lp.checkout;
  return <SeasonPage c={c} sessions={cardsFor(await programSessions(series))} checkout={checkout} />;
}
