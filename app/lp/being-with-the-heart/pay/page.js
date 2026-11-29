import Pay from './Pay';
import '../being-with-the-heart.css';

export const metadata = { title: 'Claim your place — Being With the Heart', robots: { index: false } };

// The link in a friend's invitation (and for anyone whose checkout didn't finish): choose how to pay, then one
// Stripe checkout for the place already held for them. ?b=B-XXXXX
export default function Page() {
  return <div className="bh-rts"><Pay /></div>;
}
