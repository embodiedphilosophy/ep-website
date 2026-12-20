import { getSite } from '@/lib/content';
import { learnCourse, linkFor } from '@/lib/learn/courses';
import Dashboard from '../Dashboard';
import { funnel } from '@/lib/learn/funnels';
import { usesStripeCheckout } from '@/lib/purchases/stripecourse';
import '../learn.css';

export const revalidate = 300;
export const metadata = {
  title: 'Your course: Śiva Sūtras — Embodied Philosophy',
  description: 'Module 1 of Śiva Sūtras: Opening to Absolute Consciousness, free, with Jacob Kyle.',
  robots: { index: false, follow: false },
};

export default async function Page() {
  const c = learnCourse('shiva-sutras');
  const site = await getSite();
  // With 'shiva-sutras' in STRIPE_COURSE_CHECKOUT the unlock section is our own Stripe form; otherwise the Kit checkout link
  const pay = usesStripeCheckout('shiva-sutras') ? { f: funnel('shiva-sutras'), tiers: [19, c.suggested, c.suggested * 2] } : null;
  return <Dashboard c={c} slug="shiva-sutras" checkout={linkFor(site, c.checkoutKey, c.checkout)} pay={pay} />;
}
