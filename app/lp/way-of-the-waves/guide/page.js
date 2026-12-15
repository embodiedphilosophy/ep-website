import '../way-of-the-waves.css';

export const metadata = {
  title: 'The Way of the Waves retreat guide — Embodied Philosophy',
  description: 'Getting to Encanta La Vida, what to pack, a day at the lodge, the rooms and the payment plan.',
  robots: { index: false },
};

// The guide people ask for on the retreat page (GuideSignup.js). Plain facts, the same ones the retreat page and its FAQ use:
// if a price, date or rule changes there, change it here too. Linked from the first email of the Kit sequence
// "Way of the Waves · Retreat interest (no booking yet)".
const DAY = [
  ['6:30', 'Sunrise meditation & breathwork', 'On the shala deck, ocean in view'],
  ['7:00', 'Morning practice', 'Movement and breathwork to wake up the body'],
  ['8:30', 'Breakfast', ''],
  ['9:30', 'Free time', 'Surf lessons timed to the tide, a jungle hike, a massage, or a hammock by the pool'],
  ['12:30', 'Lunch', ''],
  ['16:00', 'Afternoon practice', 'Movement, breathwork, meditation and contemplative teachings'],
];
const PACK = ['Swimwear, and a rash guard if you plan to surf', 'Reef-safe sunscreen and insect repellent', 'Casual quick-dry clothes and a light layer for evenings', 'A headlamp or flashlight: the lodge is off the grid and dark by six', 'Sandals you can walk on trails in', 'A journal', 'Yoga mats and props are at the shala, so leave yours at home'];

export default function Guide() {
  return (
    <div className="ww-rts">
      <section className="ww-gd">
        <div className="ww-wrap ww-gd-body">
          <p className="ww-eyebrow">Way of the Waves · March 27 – April 2, 2027</p>
          <h1>The retreat <em>guide</em></h1>
          <p className="ww-lede">Six nights at Encanta La Vida, a beachfront jungle lodge at Cabo Matapalo on Costa Rica’s Osa Peninsula, with Patricia Pinto (Love Surf Yoga) and Jacob Kyle (Embodied Philosophy). Here is everything you need to decide, and to plan.</p>

          <h2>Getting there</h2>
          <ol className="ww-gd-steps">
            <li><b>Fly into San José (SJO).</b> Many guests arrive on Friday, March 26 and stay the night near the airport.</li>
            <li><b>Take the Sansa flight to Puerto Jiménez (PJM)</b> on Saturday morning. It takes about 40 minutes. If you connect on the same day, allow two hours between flights to clear immigration. We can book this flight for you for $320, added to your balance.</li>
            <li><b>The lodge’s transfer</b> meets you in Puerto Jiménez for the last 30 minutes. Check-in is Saturday afternoon, with a welcome circle and dinner.</li>
            <li><b>Going home:</b> check-out is 11am on Friday, April 2, so book a return flight that leaves after that.</li>
          </ol>
          <p className="ww-gd-note"><b>Easter:</b> Easter Sunday is March 28, 2027, and Semana Santa is Costa Rica’s busiest holiday week. Book flights, especially the Sansa connection, as early as you can.</p>

          <h2>A day at the lodge</h2>
          <p>Everything is an invitation, never an obligation.</p>
          <div className="ww-day" style={{ marginTop: 16 }}>
            <ol>{DAY.map(([t, b, s]) => <li key={t}><time>{t}</time><div><b>{b}</b>{s && <small>{s}</small>}</div></li>)}</ol>
          </div>
          <p style={{ marginTop: 14 }}>Evenings close with Patricia’s sunset slow practice or yoga nidra. Jacob’s sessions bring postural yoga, meditation and teachings from the yoga and tantrik traditions of India; no background in philosophy is needed.</p>

          <h2>Never surfed?</h2>
          <p>You’re in the right place. Pan Dulce, the break in front of the lodge, is one of the region’s best beginner-friendly longboard waves, and the lodge’s lessons are tailored to your level. Matapalo’s point breaks are a short walk away for those already paddling out. Plenty of guests come for the yoga and spend surf time in a hammock.</p>

          <h2>The rooms</h2>
          <p>Every room has its own bathroom. Prices are per person and include six nights, three meals a day and all the practices.</p>
          <ul className="ww-gd-list">
            <li><b>Triple shared, from $2,650.</b> Come on your own and share with two fellow guests, or book the room for you and two friends.</li>
            <li><b>Double shared, from $2,950.</b> With a friend or partner, or we’ll match you with a roommate.</li>
            <li><b>Private room, from $3,695.</b> A room and bathroom to yourself, with one queen bed (two rooms, while they last).</li>
            <li><b>Private suite, from $4,395.</b> Olas One, closest to the beach, with a covered patio and hammock.</li>
          </ul>
          <p>Coming alone is common. Choose a shared room and we’ll pair you with someone.</p>

          <h2>Paying for it</h2>
          <ul className="ww-gd-list">
            <li>A <b>$750 deposit</b> holds your place. Deposits are non-refundable.</li>
            <li>Pay the <b>balance</b> in full or in up to three monthly payments, all finished by <b>February 15, 2027</b>.</li>
            <li>Not included: international flights, surf lessons and board rental, excursions, spa treatments, drinks from the bar and gratuities. We strongly recommend travel insurance.</li>
          </ul>

          <h2>What to pack</h2>
          <ul className="ww-gd-list">{PACK.map(p => <li key={p}>{p}</li>)}</ul>

          <div className="ww-gd-cta">
            <a className="ww-btn" href="/lp/way-of-the-waves#pricing">Choose your room</a>
            <p>Questions? Write to Patricia at <a href="mailto:Patricia@lovesurfyoga.com">Patricia@lovesurfyoga.com</a>, or reply to any of our emails.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
