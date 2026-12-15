import { TOP, BOTTOM } from './content';
import Pricing from './Pricing';
import GuideSignup from './GuideSignup';
import { publicAvailability, availability } from '@/lib/retreat/bookings';
import seed from '@/data/retreat-places.json';
import './way-of-the-waves.css';

export const revalidate = 60;
export const metadata = {
  title: 'Way of the Waves: A Surf, Yoga & Meditation Retreat in Costa Rica — Embodied Philosophy',
  description: 'Six nights of surf, yoga and meditation at Encanta La Vida on Costa Rica’s Osa Peninsula, March 27 – April 2, 2027. Hosted by Jacob Kyle and Patricia Pinto (Love Surf Yoga).',
  openGraph: { images: ['/lp/way-of-the-waves/encanta-shala.jpg'] },
};

// The page is static markup (content.js) around two live sections: GuideSignup.js (an email for the retreat guide at
// /lp/way-of-the-waves/guide) and Pricing.js, which shows the places left per
// room type and takes reservations (lib/retreat/bookings.js; set up in Settings → Retreats, bookings on Ops → Retreats).
// Our own photos are in public/lp/way-of-the-waves/. The lodge gallery uses Encanta La Vida's own photos,
// loaded from their site for now; to move them onto ep-media (Vercel Blob), replace those five URLs in content.js.
export default async function Page() {
  let rooms = [];
  if (process.env.CALENDAR_SHEET_ID) {
    try { rooms = await publicAvailability('way-of-the-waves'); } catch (e) { console.error('retreat availability', e.message); }
  }
  // Before the Retreat tabs exist (or if the sheet can't be read): the prices from the seed, reservations not yet open
  if (!rooms.length) rooms = availability('way-of-the-waves', seed, []);
  return (
    <div className="ww-rts">
      <div dangerouslySetInnerHTML={{ __html: TOP }} />
      <Pricing initial={rooms} />
      <GuideSignup />
      <div dangerouslySetInnerHTML={{ __html: BOTTOM }} />
    </div>
  );
}
