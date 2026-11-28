import Shell, { opsUser } from '../Shell';
import { canEditEvents } from '@/lib/ops/nav';
import Bookings from './Bookings';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Retreats — Embodied Philosophy', robots: { index: false, follow: false } };

// Retreat bookings (lib/retreat/bookings.js): places left per room type, every guest, room assignments and balance links.
// What is sold (places, prices, Kit products) is set in Settings → Retreats.
export default async function RetreatPage() {
  const user = await opsUser(u => canEditEvents(u));
  return (
    <Shell user={user} current="retreat" eyebrow="Bookings" title="Retreats">
      <Bookings />
    </Shell>
  );
}
