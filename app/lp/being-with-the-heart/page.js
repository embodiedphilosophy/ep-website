import { TOP, BOTTOM } from './content';
import Pricing from './Pricing';
import { publicAvailability, availability } from '@/lib/retreat/bookings';
import { SUMMER_ONE_OFF } from '@/lib/member/pricing';
import seed from '@/data/retreat-places.json';
import './being-with-the-heart.css';

export const revalidate = 60;
export const metadata = {
  title: 'Being With the Heart: The Sādhana School Summer Retreat at Akera — Embodied Philosophy',
  description: 'Seven days of Sahṛdaya Meditation, haṃsa practice and study with Jacob Kyle and Nataraj Chaitanya at Akera in the Catskills, New York, or online. August 20–26, 2027.',
  openGraph: { images: ['https://akera.us/the-land/2026/02/the-dome-5.jpg'] },
};

// Same shape as the Way of the Waves page: static markup (content.js) around one live section, Pricing.js, which
// shows the places left per room type and takes deposits (lib/retreat/bookings.js; set up in Settings → Retreats,
// bookings on Ops → Retreats). The retreat moved from Hollyhock to Akera (Catskills, NY) in Dec 2026; the room types kept
// their keys (dorm = glamping tent, shared, private, ensuite = private room with its own bath) so the checkouts still work.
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
