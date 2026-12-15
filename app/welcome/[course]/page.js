import { notFound } from 'next/navigation';
import FunnelThanks from '@/components/FunnelThanks';
import { funnel, funnelSlugs } from '@/lib/learn/funnels';
import '@/components/funnel.css';

// Where Kit sends a course funnel's buyers after paying (each Kit product's "After purchase → redirect": https://www.embodiedphilosophy.com/welcome/<slug>).
// Not indexed; reached only from the checkout. The list of courses and their offers: lib/learn/funnels.js.
export const dynamicParams = false;
export const generateStaticParams = () => funnelSlugs().map(course => ({ course }));

export async function generateMetadata({ params }) {
  const f = funnel((await params).course);
  return f ? { title: `Welcome to ${f.title} — Embodied Philosophy`, robots: { index: false, follow: false } } : {};
}

export default async function Page({ params }) {
  const f = funnel((await params).course);
  if (!f) notFound();
  return <FunnelThanks f={f} circle="https://ss.embodiedphilosophy.com" plusLink="/wisdom-school" />;
}
