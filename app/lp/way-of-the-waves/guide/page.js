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
const PACK = ['Swimwear, and a rash guard if you plan to surf', 'Reef-safe sunscreen and insect repellent', 'Casual quick-dry clothes and a light layer for evenings', 'A headlamp or flashlight: the lodge is off the grid and dark by six', 'Sandals you can walk on trails in', 'A journal, and a book from the reading list', 'Yoga mats and props are at the shala, so leave yours at home'];

// A reading list for before (or during) the retreat. Real books only; if one is swapped, keep the line short and true.
const READING = [
  ['Stillness and attention', [
    ['The Art of Stillness', 'Pico Iyer', 'A short case for going nowhere, from a man who has spent his life travelling.'],
    ['The Miracle of Mindfulness', 'Thich Nhat Hanh', 'A small classic on bringing meditation into walking, eating and washing the dishes.'],
    ['A Field Guide to Getting Lost', 'Rebecca Solnit', 'Essays on wandering, uncertainty and the pleasure of not knowing where you are.'],
    ['Be Here Now', 'Ram Dass', 'The 1971 book that brought a generation of Western seekers to yoga and meditation.'],
  ]],
  ['Travel as pilgrimage', [
    ['The Narrow Road to the Deep North', 'Matsuo Bashō', 'A 17th-century poet’s walking journey through northern Japan, told in prose and haiku.'],
    ['The Snow Leopard', 'Peter Matthiessen', 'A trek through the Himalaya that turns into a Zen pilgrimage and a meditation on grief.'],
    ['The Old Ways', 'Robert Macfarlane', 'Walking ancient paths, and what they do to the mind of the walker.'],
    ['The Art of Travel', 'Alain de Botton', 'Why we go away, and why what we find there so often surprises us.'],
  ]],
  ['The sea and the surf', [
    ['Barbarian Days', 'William Finnegan', 'The Pulitzer Prize–winning memoir of a lifetime spent chasing waves.'],
    ['Saltwater Buddha', 'Jaimal Yogis', 'A young runaway’s search for good surf and a quiet mind, from Hawaii to a Zen monastery.'],
    ['Blue Mind', 'Wallace J. Nichols', 'What science says about why being near water makes us calmer and more open.'],
    ['The Sea Around Us', 'Rachel Carson', 'The ocean’s life and history, written with a naturalist’s wonder.'],
  ]],
  ['Wonder and the living world', [
    ['Braiding Sweetgrass', 'Robin Wall Kimmerer', 'A botanist and member of the Potawatomi Nation on gratitude, reciprocity and the land.'],
    ['Pilgrim at Tinker Creek', 'Annie Dillard', 'A year of paying fierce attention to one small valley, and finding the whole world in it.'],
    ['Devotions', 'Mary Oliver', 'Poems of birds, ponds and morning light: the ideal book for a hammock.'],
  ]],
  ['For Jacob’s sessions', [
    ['The Triadic Heart of Śiva', 'Paul Muller-Ortega', 'A study of Abhinavagupta’s Kashmir Śaivism by the teacher in whose lineage Jacob trained.'],
    ['The Heart of Recognition', 'Kṣemarāja', 'Jacob’s edition of the Pratyabhijñāhṛdayam, a short classic of the philosophy of recognition.'],
  ]],
];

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

          <h2>A reading list</h2>
          <p>Some books for the weeks before you leave, or for the hammock once you’re there. Nothing here is required reading: just good company, from books about stillness, travel and the sea to poems for the hammock.</p>
          {READING.map(([group, books]) => (
            <div key={group} className="ww-gd-books">
              <h3>{group}</h3>
              <ul>{books.map(([t, a, d]) => <li key={t}><b><em>{t}</em></b>, {a}. <span>{d}</span></li>)}</ul>
            </div>
          ))}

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
