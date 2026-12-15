import FunnelLanding from '@/components/FunnelLanding';
import { getSite } from '@/lib/content';
import { funnel, tiersOf } from '@/lib/learn/funnels';
import { pwycState } from '@/lib/learn/pwycwindows';
import lp from './lp';

// A course funnel's landing page (lib/learn/funnels.js, components/FunnelLanding.js). After paying, Kit sends buyers to /welcome/dream-yoga.
export const revalidate = 300;
const f = funnel('dream-yoga');
// Pay what you can only inside the course's window (lib/learn/pwycwindows.js); otherwise its regular price and Circle checkout.
const PAGE_TITLE = "Dream Yoga: Awakening Through Lucid Dreaming with Andrew Holecek";
export async function generateMetadata() {
  const { fixed } = await pwycState(f.slug);
  return {
    title: `${PAGE_TITLE} — ${fixed ? 'On Demand' : 'Pay What You Can'} — Embodied Philosophy`,
    description: f.lede,
    openGraph: { title: "Dream Yoga: Awakening Through Lucid Dreaming with Andrew Holecek", description: f.lede },
  };
}

export default async function Page() {
  const [site, { fixed }] = await Promise.all([getSite(), pwycState(f.slug)]);
  return <FunnelLanding f={f} checkout={site.links?.[lp.checkoutKey] || lp.checkout} tiers={tiersOf(f.suggested)} fixed={fixed} />;
}
