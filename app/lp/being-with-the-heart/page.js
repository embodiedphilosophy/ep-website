import { TOP, BOTTOM } from './content';
import Pricing from './Pricing';
import { publicAvailability, availability } from '@/lib/retreat/bookings';
import { SUMMER_ONE_OFF } from '@/lib/member/pricing';
import seed from '@/data/retreat-places.json';
import './being-with-the-heart.css';

export const revalidate = 60;
export const metadata = {
  title: 'Being With the Heart: The Sādhana School Summer Retreat at Hollyhock — Embodied Philosophy',
  description: 'Seven days of Sahṛdaya Meditation, haṃsa practice and study with Jacob Kyle and Nataraj Chaitanya at Hollyhock on Cortes Island, BC, or online. July 10–16, 2027.',
  openGraph: { images: ['/yogi-shiva.webp'] },
};

// Same shape as the Way of the Waves page: static markup (content.js) around one live section, Pricing.js, which
// shows the places left per room type and takes deposits (lib/retreat/bookings.js; set up in Settings → Retreats,
// bookings on Ops → Retreats). Room prices are Hollyhock's published 2026 rates for 6 nights (meals included),
// plus their 10% campus fee and taxes, in US dollars, plus about $500 for the retreat itself.
const RETREAT = 'being-with-the-heart';
const ONLINE_CHECKOUT = 'https://ss.embodiedphilosophy.com/checkout/sadhana-school-summer';

export default async function Page() {
  let rooms = [];
  if (process.env.CALENDAR_SHEET_ID) {
    try { rooms = await publicAvailability(RETREAT); } catch (e) { console.error('retreat availability', e.message); }
  }
  // Before the Retreat tabs have this retreat's rows (or if the sheet can't be read): prices from the seed, reservations not yet open
  if (!rooms.length) rooms = availability(RETREAT, seed, []);
  return (
    <div className="bh-rts">
      <div dangerouslySetInnerHTML={{ __html: TOP }} />
      <Pricing initial={rooms} online={{ price: SUMMER_ONE_OFF, url: ONLINE_CHECKOUT }} />
      <div dangerouslySetInnerHTML={{ __html: BOTTOM }} />
    </div>
  );
}
