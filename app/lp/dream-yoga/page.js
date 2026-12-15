import FunnelLanding from '@/components/FunnelLanding';
import { getSite } from '@/lib/content';
import { funnel, tiersOf } from '@/lib/learn/funnels';
import lp from './lp';

// A course funnel's landing page (lib/learn/funnels.js, components/FunnelLanding.js). After paying, Kit sends buyers to /welcome/dream-yoga.
export const revalidate = 300;
const f = funnel('dream-yoga');
export const metadata = {
  title: "Dream Yoga: Awakening Through Lucid Dreaming with Andrew Holecek — Pay What You Can — Embodied Philosophy",
  description: f.lede,
  openGraph: { title: "Dream Yoga: Awakening Through Lucid Dreaming with Andrew Holecek", description: f.lede },
};

export default async function Page() {
  const site = await getSite();
  return <FunnelLanding f={f} checkout={site.links?.[lp.checkoutKey] || lp.checkout} tiers={tiersOf(f.suggested)} />;
}
