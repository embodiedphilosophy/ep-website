import { getSite } from '@/lib/content';
import { landingRow, merged } from '@/lib/lp/content';
import SymposiumPage, { withSessions } from '../_kit/SymposiumPage';
import lp from './lp';
import { programSessions } from '@/lib/lp/sessions';
import DEFAULTS from './content';
import { usesStripeCheckout, itemFor } from '@/lib/purchases/stripecourse';

// Every word, picture, price, time and link is edited in Ops (Programs → Meditation Resolution → Landing page) and saved to the
// "Site Landing Pages" tab; until then (or when the tab can't be read) the page shows content.js.
export const revalidate = 300;
const SLUG = 'meditation-resolution';


async function content() {
  const row = await landingRow(SLUG).catch(() => null);
  return merged(DEFAULTS, row?.content);
}

export async function generateMetadata() {
  const c = await content();
  return { title: c.meta?.title || DEFAULTS.meta.title, description: c.meta?.description || '', ...(c.meta?.image ? { openGraph: { images: [c.meta.image] } } : {}) };
}

export default async function MeditationResolution() {
  const [c0, site] = await Promise.all([content(), getSite()]);
  const rows = await programSessions(lp.series).catch(() => null);
  const c = { ...c0, days: { ...(c0.days || {}), list: withSessions(c0.days?.list, rows) } };
  const checkout = (c.checkout?.key && site.links[c.checkout.key]) || c.checkout?.url || site.links[lp.checkoutKey] || lp.checkout;
  // Our own Stripe checkout when STRIPE_COURSE_CHECKOUT names this page (lib/purchases/stripecourse.js); else the Kit checkout as before
  const pay = usesStripeCheckout(SLUG) ? { slug: SLUG, addons: itemFor(SLUG).bumps.map(({ key, name, cents, usual, text }) => ({ key, name, cents, usual, text })) } : null;
  return <SymposiumPage c={c} site={site} checkout={checkout} pay={pay} />;
}
