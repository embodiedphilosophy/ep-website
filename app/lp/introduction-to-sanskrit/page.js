import FunnelLanding from '@/components/FunnelLanding';
import { getSite } from '@/lib/content';
import { funnel, tiersOf } from '@/lib/learn/funnels';
import lp from './lp';

// A course funnel's landing page (lib/learn/funnels.js, components/FunnelLanding.js). After paying, Kit sends buyers to /welcome/introduction-to-sanskrit.
export const revalidate = 300;
const f = funnel('introduction-to-sanskrit');
export const metadata = {
  title: "Introduction to Sanskrit with Jacob Kyle — Pay What You Can — Embodied Philosophy",
  description: f.lede,
  openGraph: { title: "Introduction to Sanskrit with Jacob Kyle", description: f.lede },
};

export default async function Page() {
  const site = await getSite();
  return <FunnelLanding f={f} checkout={site.links?.[lp.checkoutKey] || lp.checkout} tiers={tiersOf(f.suggested)} />;
}
