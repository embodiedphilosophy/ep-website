import FunnelLanding from '@/components/FunnelLanding';
import { getSite } from '@/lib/content';
import { funnel, tiersOf } from '@/lib/learn/funnels';
import { usesStripeCheckout } from '@/lib/purchases/stripecourse';
import { pwycState } from '@/lib/learn/pwycwindows';
import lp from './lp';

// A course funnel's landing page (lib/learn/funnels.js, components/FunnelLanding.js). After paying, Kit sends buyers to /welcome/embodied-anatomy.
// When STRIPE_COURSE_CHECKOUT names this course, it is paid on this page through our own Stripe checkout instead, with the Toolkit as a tick-box.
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
  const [site, { fixed }] = await Promise.all([getSite(), pwycState(f.slug)]);
  return <FunnelLanding f={f} checkout={site.links?.[lp.checkoutKey] || lp.checkout} tiers={tiersOf(f.suggested)} stripe={!fixed && usesStripeCheckout(f.slug)} fixed={fixed} />;
}
