import Booked from './Booked';
import '../way-of-the-waves.css';

export const metadata = { title: 'Your place is booked — Way of the Waves', robots: { index: false } };

// Kit's deposit checkouts send guests here after they pay (set on each deposit product in Kit). The booking ID
// comes from the browser that reserved (Pricing.js keeps it), or ?b=B-XXXXX; the page then shows the one button
// to start the payment plan they chose, with the other ways to pay underneath.
export default function Page() {
  return <div className="ww-rts"><Booked /></div>;
}
