import { getSite } from '@/lib/content';
import { learnCourse, linkFor } from '@/lib/learn/courses';
import Dashboard from '../Dashboard';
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
  return <Dashboard c={c} slug="shiva-sutras" checkout={linkFor(site, c.checkoutKey, c.checkout)} />;
}
