import HTML from './content';
import './way-of-the-waves.css';

export const metadata = {
  title: 'Way of the Waves: A Surf, Yoga & Meditation Retreat in Costa Rica — Embodied Philosophy',
  description: 'Seven nights of surf, yoga and meditation at Encanta La Vida on Costa Rica’s Osa Peninsula, March 27 – April 3, 2027. Hosted by Jacob Kyle and Patricia Pinto (Love Surf Yoga).',
  openGraph: { images: ['/lp/way-of-the-waves/encanta-shala.jpg'] },
};

// The page body lives in content.js (static markup from the approved design).
// Our own photos are in public/lp/way-of-the-waves/. The lodge gallery uses Encanta La Vida's own photos,
// loaded from their site for now; to move them onto ep-media (Vercel Blob), replace those five URLs in content.js.
// Before launch: fill [EARLY RATE DEADLINE] and [BALANCE DUE DATE], and point the Reserve buttons at the checkout.
export default function Page() {
  return <div dangerouslySetInnerHTML={{ __html: HTML }} />;
}
