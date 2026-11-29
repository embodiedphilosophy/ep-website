import Booked from './Booked';
import '../being-with-the-heart.css';

export const metadata = { title: 'Your place is booked — Being With the Heart', robots: { index: false } };

// Kit's deposit checkouts send guests here after they pay (each deposit product's fulfillment is "Go to URL" with this
// page). The booking ID comes from the browser that reserved (Pricing.js keeps it), or ?b=B-XXXXX; the page then shows
// the one button to start the payment plan they chose, with the other ways to pay underneath. Same as Way of the Waves.
export default function Page() {
  return <div className="bh-rts"><Booked /></div>;
}
