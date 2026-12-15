import FunnelLanding from '@/components/FunnelLanding';
import { getSite } from '@/lib/content';
import { funnel, tiersOf } from '@/lib/learn/funnels';
import { usesStripeCheckout } from '@/lib/purchases/stripecourse';
import lp from './lp';

// A course funnel's landing page (lib/learn/funnels.js, components/FunnelLanding.js). After paying, Kit sends buyers to /welcome/embodied-anatomy.
// When STRIPE_COURSE_CHECKOUT names this course, it is paid on this page through our own Stripe checkout instead, with the Toolkit as a tick-box.
export const revalidate = 300;
const f = funnel('embodied-anatomy');
export const metadata = {
  title: "Embodied Anatomy with Dr. Lauren Haythe — Pay What You Can — Embodied Philosophy",
  description: f.lede,
  openGraph: { title: "Embodied Anatomy with Dr. Lauren Haythe", description: f.lede },
};

export default async function Page() {
  const site = await getSite();
  return <FunnelLanding f={f} checkout={site.links?.[lp.checkoutKey] || lp.checkout} tiers={tiersOf(f.suggested)} stripe={usesStripeCheckout(f.slug)} />;
}
