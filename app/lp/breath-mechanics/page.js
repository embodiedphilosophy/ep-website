import FunnelLanding from '@/components/FunnelLanding';
import { getSite } from '@/lib/content';
import { funnel, tiersOf } from '@/lib/learn/funnels';
import lp from './lp';

// A course funnel's landing page (lib/learn/funnels.js, components/FunnelLanding.js). After paying, Kit sends buyers to /welcome/breath-mechanics.
export const revalidate = 300;
const f = funnel('breath-mechanics');
export const metadata = {
  title: "Breath Mechanics with Leslie Kaminoff — Pay What You Can — Embodied Philosophy",
  description: f.lede,
  openGraph: { title: "Breath Mechanics with Leslie Kaminoff", description: f.lede },
};

export default async function Page() {
  const site = await getSite();
  return <FunnelLanding f={f} checkout={site.links?.[lp.checkoutKey] || lp.checkout} tiers={tiersOf(f.suggested)} />;
}
