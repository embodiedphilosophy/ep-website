import { SESSIONS, longDate } from '@/components/opensessions/data';

// Where Stripe sends an Open Session buyer after payment (lib/purchases/stripecourse.js openSessionItem). The access and the Kit tags
// are given by the Stripe webhook (app/api/retreat/stripe), so this page only says what happens next.
export const metadata = { title: 'You’re in — Embodied Philosophy', robots: { index: false, follow: false } };

export default async function OpenSessionThanks({ searchParams }) {
  const n = Number((await searchParams)?.n);
  const s = SESSIONS.find(x => x.n === n);
  return (
    <section className="sec"><div className="wrap" style={{ maxWidth: 680, textAlign: 'center' }}>
      {s && <img src={`/kalighat/${s.img}.webp`} alt="" style={{ width: 'min(200px, 50%)', height: 'auto', margin: '0 auto 24px', display: 'block' }} />}
      <span className="eyebrow">Thank you</span>
      <h1 style={{ margin: '10px 0 16px' }}>{s ? `You’re in for ${s.title}` : 'You’re in'}</h1>
      <p style={{ fontSize: 18 }}>
        {s ? `${longDate(s.sat)}, 10:00am–12:30pm ET, live on Zoom. ` : ''}
        Your invitation to Circle is on its way by email: everything you bought opens there, and the recordings are posted there after each session.
        The Zoom link comes by email before the session.
      </p>
      <p style={{ color: 'var(--ink-soft)' }}>Not there in a few minutes? Check your Promotions or Spam folder, or write to hello@embodiedphilosophy.com.</p>
      <p style={{ marginTop: 32 }}><a className="btn btn-primary" href="/sadhana-school">Explore Sādhana School</a></p>
    </div></section>
  );
}
