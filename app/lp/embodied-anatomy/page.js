import FunnelLanding from '@/components/FunnelLanding';
import { getSite } from '@/lib/content';
import { funnel, tiersOf } from '@/lib/learn/funnels';
import lp from './lp';

// A course funnel's landing page (lib/learn/funnels.js, components/FunnelLanding.js). After paying, Kit sends buyers to /welcome/embodied-anatomy.
export const revalidate = 300;
const f = funnel('embodied-anatomy');
export const metadata = {
  title: "Embodied Anatomy with Dr. Lauren Haythe — Pay What You Can — Embodied Philosophy",
  description: f.lede,
  openGraph: { title: "Embodied Anatomy with Dr. Lauren Haythe", description: f.lede },
};

export default async function Page() {
  const site = await getSite();
  return <FunnelLanding f={f} checkout={site.links?.[lp.checkoutKey] || lp.checkout} tiers={tiersOf(f.suggested)} />;
}
