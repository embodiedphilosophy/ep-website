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
          <p className="ww-lede">Six nights at Encanta La Vida, a beachfront jungle lodge at Cabo Matapalo on Costa Rica’s Osa Peninsula, with Patricia Pinto (Love Surf Yoga) and Jacob Kyle (Embodied Philosophy). Here is a little about where we’re going, and everything you need to plan.</p>

          <h2>Why Costa Rica</h2>
          <p>Costa Rica is a small country, about the size of West Virginia, that holds around five percent of all the plant and animal species on Earth. Roughly a quarter of its land is protected as national parks, reserves and wildlife refuges, and almost all of its electricity comes from water, wind and the heat of its volcanoes.</p>
          <p>It is also a country that chose a different path. In 1948, after a short civil war, Costa Rica abolished its army and put the money into schools, health care and, later, its forests. You hear the spirit of that everywhere in two words, <em>pura vida</em>, “pure life”: a greeting, a thank-you and a whole outlook on how to live, said a dozen times a day.</p>
          <p>For a week given to practice, it is hard to think of a better setting: a culture that values ease and kindness, and a landscape that keeps reminding you how much life there is.</p>

          <h2>The Osa Peninsula</h2>
          <figure className="ww-gd-photo">
            <img src="/lp/way-of-the-waves/encanta-shala.jpg" alt="The open-air shala at Encanta La Vida, with the jungle and Pan Dulce Bay beyond" />
          </figure>
          <p>The Osa, in Costa Rica’s far south-west, is wild even by Costa Rican standards. It covers a tiny fraction of the planet’s land yet holds an estimated 2.5 percent of its biodiversity, and National Geographic has called it the most biologically intense place on Earth. About a third of the peninsula is Corcovado National Park, the largest park in the country and one of the largest stretches of lowland rainforest left on the Pacific side of Central America.</p>
          <p>That richness comes right up to the lodge. Expect howler and spider monkeys in the trees around the shala, sloths, toucans, flocks of scarlet macaws, and the electric-blue flash of morpho butterflies on the path to the beach. Cabo Matapalo sits at the very tip of the peninsula, where the rainforest meets the Pacific on one side and the calm waters of the Golfo Dulce on the other.</p>
          <p>There is no town to speak of, no traffic and very little light at night. Days follow the sun and the tide: you wake to the howlers, practise as the light comes up over the bay, and fall asleep to the sound of the forest.</p>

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
            <p><b>Rather talk it through?</b> Book a short discovery call with us: write to Patricia at <a href="mailto:Patricia@lovesurfyoga.com?subject=Way%20of%20the%20Waves%20discovery%20call">Patricia@lovesurfyoga.com</a> with a couple of times that suit you, and we’ll set it up.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
