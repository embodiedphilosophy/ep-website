import FunnelLanding from '@/components/FunnelLanding';
import { funnel, tiersOf } from '@/lib/learn/funnels';
import { pwycState } from '@/lib/learn/pwycwindows';

// A course funnel's landing page (lib/learn/funnels.js, components/FunnelLanding.js), paid on this page. After paying, buyers go to /welcome/embodied-anatomy.
export const revalidate = 300;
const f = funnel('embodied-anatomy');
// Pay what you can only inside the course's window (lib/learn/pwycwindows.js); otherwise its regular price and Circle checkout.
const PAGE_TITLE = "Embodied Anatomy with Dr. Lauren Haythe";
export async function generateMetadata() {
  const { fixed } = await pwycState(f.slug);
  return {
    title: `${PAGE_TITLE} — ${fixed ? 'On Demand' : 'Pay What You Can'} — Embodied Philosophy`,
    description: f.lede,
    openGraph: { title: "Embodied Anatomy with Dr. Lauren Haythe", description: f.lede },
  };
}

export default async function Page() {
  // Sold in two parts, only through our own Stripe checkout (Jacob, Dec 26 2026): the Kit checkout sells the whole course from $1, so this page
  // never links to it, not even where Stripe isn't set up (a Vercel preview shows the form, and says so if someone tries to pay).
  const { fixed } = await pwycState(f.slug);
  return <FunnelLanding f={f} tiers={tiersOf(f.suggested)} stripe fixed={fixed} />;
}
