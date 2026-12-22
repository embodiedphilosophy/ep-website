import OpenSessionPage from '@/components/opensessions/OpenSessionPage';
import { SESSIONS, withStatus, standardFaq } from '@/components/opensessions/data';
import lp from './lp';
import HeldPage, { PreviewBanner } from '@/components/opensessions/HeldPage';
import { holdState, heldMetadata } from '@/lib/holdgate';

export const revalidate = 300;
const meta = {
  title: 'Two Tongues: Teaching the Subtle in Secular Rooms — Embodied Philosophy',
  description: 'SLBT Workshop III with Mary Reilly Nichols, Saturday February 6, 2027, 10am ET. How to carry non-dual depth into clinics, classrooms, offices and studios full of skeptics, without thinning what it carries.',
  openGraph: { images: ['/parrot.webp'] },
};

// On hold (data/page-holds.json): the title only, and never indexed
export const generateMetadata = () => heldMetadata('two-tongues', meta, SESSIONS.find(x => x.n === N).title);

const N = 3;

export default async function TwoTongues({ searchParams }) {
  // On hold (data/page-holds.json): a plain holding page, or the real page under a banner with Jacob's ?preview= link
  const hold = await holdState('two-tongues', searchParams);
  if (hold.held) return <HeldPage slug="two-tongues" />;
  const s = withStatus().find(x => x.n === N);
  const past = s.status === 'demand';
  const c = {
    lede: 'Much of the most meaningful teaching now happens in clinics, classrooms, offices and studios full of skeptics. A workshop on carrying non-dual depth into those rooms without thinning what it carries.',
    stat: ['2', 'tongues: the tradition’s, and the room’s'],
    intro: [
      'Most of us did not learn this teaching in a temple. We learned it in Sanskrit-heavy rooms, from teachers who could assume a shared vocabulary of prāṇa, mantra and Śiva. Then we went out to teach it in a hospital wellness room, a school gym, a corporate offsite, a studio where half the class came for their lower back.',
      'The temptation is to choose. Either keep the vocabulary and lose the room, or keep the room and quietly drop what made the teaching worth carrying. Both are losses. There is a third way: learning to speak the same teaching in two tongues, knowing which words can change and which realities must not.',
      'This SLBT Workshop is about that translation, and its limits.',
    ],
    verse: { deva: 'सकारेण बहिर्याति हकारेण विशेत्पुनः', iast: 'sakāreṇa bahir yāti hakāreṇa viśet punaḥ', en: 'With sa it goes out; with ha it enters again.', cite: 'Vijñānabhairava, cited as v. 155 (not in the KSTS text)' },
    room: 'A hospital wellness room. A skeptical surgeon in the second row. No incense, no Sanskrit, no chanting. The same teaching.',
    exploreTitle: 'One teaching, two vocabularies',
    exploreLede: 'Teaching, guided practice and conversation, with plenty of room for the rooms you actually teach in.',
    explore: [
      ['Where the teaching happens now', 'Why secular settings have become the main place contemplative practice reaches people, and what that asks of teachers trained in traditional rooms.', null],
      ['What survives translation', 'The ever-present ground, savouring, wonder: which of the tradition’s claims can be spoken in plain language and still be true to themselves.', null],
      ['What should never be diluted', 'Where simplifying becomes distortion, and how to tell the difference before you’re in front of the room.', 'Ethical speech & cultural responsibility'],
      ['Translating without weakening', 'Vocabulary that carries transmission rather than replacing it: words, tone and silence as instruments.', null],
      ['The haṃsa without Sanskrit', 'Teaching the breath-mantra, the natural sound of the breath going out and coming in, to people who will never chant.', 'The haṃsa thread'],
      ['Your own rooms', 'Bring the setting you teach in. We’ll work through real situations together.', null],
    ],
    who: [
      ['Teachers in secular settings', 'Clinics, schools, offices and gyms where Sanskrit won’t land, but the teaching still can.'],
      ['Practitioners who share', 'With friends, family and colleagues who don’t share your vocabulary, and whom you’d still like to reach.'],
      ['Anyone translating', 'Between the tradition and the world, and feeling the strain of it.'],
    ],
    bio: [
      'Mary Reilly Nichols is a long-time teacher of yoga and meditation, a guest mentor in Sahṛdaya Upāya and faculty on Embodied Philosophy’s Yoga Philosophy Certificate Program.',
    ],
    includes: [past ? 'The full 2.5-hour recording in Circle' : '2.5 hours live with Mary Reilly Nichols on Zoom', 'Teaching, guided practice and Q&A', ...(past ? [] : ['The full recording, posted on the session page in Circle'])],
    faq: standardFaq(s, past),
    closeTitle: 'The same teaching, in a language the room can hear.',
    closeLine: past ? 'The recording is waiting.' : 'Spend a Saturday morning learning to speak it.',
  };
  return <>{hold.preview && <PreviewBanner />}<OpenSessionPage n={N} lp={lp} c={c} /></>;
}
