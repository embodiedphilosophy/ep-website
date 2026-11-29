import Pay from './Pay';
import '../way-of-the-waves.css';

export const metadata = { title: 'Claim your place — Way of the Waves', robots: { index: false } };

// The link in a friend's invitation (and for anyone whose checkout didn't finish): choose how to pay, then one
// Stripe checkout for the place already held for them. ?b=B-XXXXX
export default function Page() {
  return <div className="ww-rts"><Pay /></div>;
}
