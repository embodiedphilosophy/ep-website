import OpenSessionPage from '@/components/opensessions/OpenSessionPage';
import { withStatus, standardFaq, JACOB_BIO } from '@/components/opensessions/data';
import lp from './lp';

export const revalidate = 300;
export const metadata = {
  title: 'Tasting the Real: Rasa, Wonder & the Fruit of Practice — Embodied Philosophy',
  description: 'SLBT Workshop II with Jacob Kyle. Rasa theory as a map for meditation: how a feeling becomes something you taste rather than suffer, and why the fruit of practice is wonder, not calm.',
  openGraph: { images: ['/woman-music.webp'] },
};

const N = 2;

// The rasa-sūtra's four terms, in the theatre and in a sit (from the immersion handout).
const MAP = [
  ['vibhāva', 'The cause', 'What sets a feeling going: in the theatre, a garden, a loss, a tiger.', 'A memory, a sound, a sensation, the teacher’s voice.'],
  ['anubhāva', 'The expression', 'How the feeling shows: tears, trembling, a change in the voice.', 'The breath, a tight jaw, tears, a softening face.'],
  ['vyabhicāribhāva', 'The passing mood', 'The weather that moves through it: anxiety, dejection, a flash of joy.', 'Restlessness, doubt, irritation, relief.'],
  ['sthāyibhāva', 'The lasting emotion', 'The deeper feeling underneath: grief, love, fear, wonder.', 'What the weather is passing through.'],
];
const THREE = [
  ['Drowning', '“It’s mine.” The feeling becomes my story, here and now, and sets off clinging, guarding and pushing away.', 'Feels like suffering'],
  ['Bypassing', '“It’s just a thought.” The feeling is held at a distance, or covered over with a quick return to peace that is really indifference.', 'Feels like flatness'],
  ['Tasting', 'Neither mine nor theirs. The feeling is held whole, savored to completion, and comes to rest in the ground it arose from.', 'Feels like wonder'],
];

const Extra = () => (
  <section className="os-sec os-dark"><div className="wrap">
    <div className="os-head"><div><span className="os-eyebrow">The map</span><h2>One line, four terms, <em>any feeling</em></h2></div>
      <p><i>vibhāvānubhāva-vyabhicāri-saṃyogād rasa-niṣpattiḥ</i> · Rasa ripens from the coming-together of the causes, the expressions and the passing moods. (Nāṭyaśāstra 6)</p></div>
    <div className="os-cards" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
      {MAP.map(([skt, h, p, sit]) => <div key={skt} className="os-card"><span className="os-eyebrow" style={{ color: 'var(--terra)', textTransform: 'none', letterSpacing: '.04em', fontSize: 14 }}>{skt}</span><h3>{h}</h3><p>{p}</p><p style={{ marginTop: 10, color: 'var(--ink)' }}><b>In a sit:</b> {sit}</p></div>)}
    </div>
    <div style={{ marginTop: 56 }}><span className="os-eyebrow">Three ways to meet a feeling</span>
      <div className="os-cards">{THREE.map(([h, p, f]) => <div key={h} className="os-card" style={{ background: 'transparent', borderColor: 'rgba(250,245,235,.25)' }}><h3 style={{ color: 'var(--ivory)' }}>{h}</h3><p style={{ color: 'rgba(250,245,235,.8)' }}>{p}</p><p style={{ marginTop: 12, fontSize: 11.5, letterSpacing: '.16em', textTransform: 'uppercase', fontWeight: 700, color: 'var(--gold)' }}>{f}</p></div>)}</div></div>
  </div></section>
);

export default function TastingTheReal() {
  const s = withStatus().find(x => x.n === N);
  const past = s.status === 'demand';
  const c = {
    lede: 'Most meditation sold today promises calm. The Non-Dual Tantrik tradition promised something stranger: the capacity to be moved. A workshop on rasa theory as a map for meditation, and on how a feeling becomes something you taste rather than suffer.',
    stat: ['1.12', 'The stages of yoga are wonder'],
    intro: [
      'We were taught to think of meditation as a way to quiet the mind: to get past our feelings and arrive somewhere calm. A good sit is a peaceful one. A hard feeling is a problem to be breathed away.',
      'India’s philosophers of theatre asked a different question: why do we love to watch a tragedy? Their answer, refined by Abhinavagupta a thousand years ago, is that a feeling held whole, neither clung to nor pushed away, stops being something that happens to you and becomes something you taste. That taste is rasa. Its flavor is wonder. And the peace that follows is not the absence of feeling but its fullness.',
      'This SLBT Workshop brings that theory off the stage and into the seat of practice.',
    ],
    verse: { deva: 'विस्मयो योगभूमिकाः', iast: 'vismayo yoga-bhūmikāḥ', en: 'Wonder marks the stages of yoga.', cite: 'Śivasūtra 1.12' },
    room: 'A student tells you after class: “I meditated and felt nothing. Just calm.” What do you say next?',
    extra: <Extra />,
    exploreTitle: 'From the stage, to the seat, to the Self',
    exploreLede: 'Passages from the Nāṭyaśāstra and Abhinavagupta’s commentary, the Abhinavabhāratī, with a guided rasa-based meditation culminating in haṃsa practice, then conversation and Q&A.',
    explore: [
      ['A map of feeling', 'The rasa-sūtra’s teaching as a working map for what arises in meditation: an emotion’s cause, its expression, passing moods associated with it, and the lasting rasa being relished beneath it.', 'Nāṭyaśāstra 6'],
      ['Savoring a dynamic emotion', 'For Abhinavagupta, rasa is not a state you reach and keep. It is an act of savoring that lasts only as long as the savoring does. Why that changes how we meditate.', 'Abhinavabhāratī'],
      ['Wonder as the ground of yoga', 'Abhinavagupta’s list of words for awareness freed of obstacles (wonder, absorption, savoring, rest), set beside the Śiva Sūtra’s claim that the stages of yoga are wonder.', 'Śiva Sūtra 1.12'],
      ['Neither mine nor theirs', 'Bhaṭṭa Nāyaka’s dilemma (if a feeling is mine I suffer it, if it is theirs I am left cold) and Abhinavagupta’s answer, in the image of a frightened fawn.', 'Bhaṭṭa Nāyaka · Śakuntalā'],
      ['Why sorrow can be a joy', 'Suffering lies not in the emotion itself but in not coming to rest. Peace (śānta) is not more feeling but the dynamic ground every emotion returns to once it has been tasted.', 'Abhinavabhāratī on śānta'],
      ['The seven obstacles', 'Abhinavagupta’s list of what blocks tasting, and how the theatre removes each one. A practical checklist for anyone who meditates, or who teaches others to meditate.', 'Abhinavabhāratī, p. 658'],
    ],
    who: [
      ['Meditators', 'Your practice has been taught as a way to calm down, and you suspect it was meant to do something richer with the feelings that arise when you sit.'],
      ['Yoga & meditation teachers', 'You want a precise, non-psychologizing way to guide students through emotion in practice, and to hear what they tell you afterward.'],
      ['Lovers of art & ideas', 'You’ve been undone by a piece of music or a play and wondered why a sad story can be a joy to witness. India’s great aesthetic philosophy has an answer.'],
    ],
    bio: JACOB_BIO,
    includes: [past ? 'The full 2.5-hour recording in Circle' : '2.5 hours live with Jacob Kyle on Zoom', 'Teaching, a guided rasa meditation and Q&A', 'A 14-page handout: every passage in Jacob’s translation, with reflection exercises'],
    faq: standardFaq(s, past, [['Is this therapy, or will it stir up difficult emotions?', 'It isn’t therapy. The guided practice invites a feeling that is already present and gentle, never a painful memory, and you can open your eyes and rest at any point. Nothing needs forcing.']]),
    closeTitle: 'Not calm. Wonder.',
    closeLine: past ? 'The recording is waiting. Learn to taste what’s already here.' : 'Spend a Saturday morning learning to taste what’s already here.',
  };
  return <OpenSessionPage n={N} lp={lp} c={c} />;
}
