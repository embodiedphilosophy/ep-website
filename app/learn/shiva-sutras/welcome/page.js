import { getSite } from '@/lib/content';
import { learnCourse, linkFor } from '@/lib/learn/courses';
import Welcome from '../../Welcome';
import '../../learn.css';

// Where Kit sends a buyer after paying for the Śiva Sūtras (the product's after-purchase address): the course access, and
// one offer, the 30-Day Chakra Sādhanā. Not indexed; reached only from the checkout.
export const revalidate = 300;
export const metadata = {
  title: 'Welcome to the Śiva Sūtras — Embodied Philosophy',
  robots: { index: false, follow: false },
};

export default async function Page() {
  const c = learnCourse('shiva-sutras');
  const site = await getSite();
  return <Welcome c={c} offerCheckout={linkFor(site, c.offer.checkoutKey, c.offer.checkout)} dashboard="/learn/shiva-sutras" />;
}
