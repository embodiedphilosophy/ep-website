import FunnelLanding from '@/components/FunnelLanding';
import { getSite } from '@/lib/content';
import { funnel, tiersOf } from '@/lib/learn/funnels';
import lp from './lp';

// A course funnel's landing page (lib/learn/funnels.js, components/FunnelLanding.js). After paying, Kit sends buyers to /welcome/samkhya-karika-yoga-sutras.
export const revalidate = 300;
const f = funnel('samkhya-karika-yoga-sutras');
export const metadata = {
  title: "Sāṁkhyakārikā & the Yoga Sūtras with Edwin Bryant — Pay What You Can — Embodied Philosophy",
  description: f.lede,
  openGraph: { title: "Sāṁkhyakārikā & the Yoga Sūtras with Edwin Bryant", description: f.lede },
};

export default async function Page() {
  const site = await getSite();
  return <FunnelLanding f={f} checkout={site.links?.[lp.checkoutKey] || lp.checkout} tiers={tiersOf(f.suggested)} />;
}
