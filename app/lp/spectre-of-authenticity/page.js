import OpenSessionPage from '@/components/opensessions/OpenSessionPage';
import { withStatus, standardFaq, JACOB_BIO } from '@/components/opensessions/data';
import lp from './lp';

export const revalidate = 300;
export const metadata = {
  title: 'The Practice (& Spectre) of Authenticity: Tradition, Imagination and Your Own Teaching Voice — Embodied Philosophy',
  description: 'SLBT Workshop VIII, Saturday May 29, 2027, 10am ET. The closing SLBT Workshop: what makes teaching authentic when no guru or institution stands behind you, and how to find a voice rooted in the teachings that is still your own.',
  openGraph: { images: ['/mirror.webp'] },
};

const N = 8;

export default function SpectreOfAuthenticity() {
  const s = withStatus().find(x => x.n === N);
  const past = s.status === 'demand';
  const c = {
    lede: 'The closing SLBT Workshop. What makes teaching authentic when no guru or institution stands behind you, and how to find a voice rooted in the teachings that is still your own.',
    stat: ['VIII', 'The last Saturday of the year’s thread'],
    intro: [
      'Sooner or later every teacher of these traditions asks it: who am I to teach this? You weren’t born into the tradition. You hold no lineage title. No institution has signed off on you. And on Monday morning you still have a class.',
      'Authenticity is usually offered as the answer, and it is a slippery one. Claimed too loudly it becomes costume; doubted too much it becomes paralysis. The Pratyabhijñā has a better word for what we are after: prasiddhi, what is already established and shared, and so can be recognised. A teaching is trustworthy when others can recognise it, not when it carries the right badge.',
      'This SLBT Workshop closes the year by asking how to teach from the tradition in a voice that is yours.',
    ],
    verse: { deva: 'प्रसिद्धि', iast: 'prasiddhi', en: 'The received: what is already established, and so can be recognised.', cite: 'A key term of the Pratyabhijñā' },
    room: 'You weren’t born into the tradition, you hold no lineage title, and no institution stands behind you. You still have to teach on Monday.',
    exploreTitle: 'A voice of your own',
    exploreLede: 'Teaching, guided practice and conversation.',
    explore: [
      ['Authenticity without a title', 'What can make teaching trustworthy when no lineage or institution vouches for it.', null],
      ['Prasiddhi', 'The received and the recognised: the Pratyabhijñā’s account of how shared understanding carries authority.', 'Lineage-informed creativity & teaching integrity'],
      ['Tradition and imagination', 'Where the tradition invites creative freedom, and where it asks for fidelity.', null],
      ['What scholarship has established', 'And what it hasn’t: using history honestly, without hiding behind it.', null],
      ['Inheriting what you weren’t born into', 'Making a tradition your own without costume or theft.', null],
      ['Your teaching voice', 'Drafting the teaching you’ll carry forward from the year: rooted in the texts, and recognisably yours.', 'The haṃsa thread'],
    ],
    who: [
      ['Teachers', 'Who feel the question “who am I to teach this?”'],
      ['Practitioners', 'Making a tradition their own without costume or theft.'],
      ['Scholar-practitioners', 'Holding history and practice in the same hand.'],
    ],
    bio: JACOB_BIO,
    includes: [past ? 'The full 2.5-hour recording in Circle' : '2.5 hours live with Jacob Kyle on Zoom', 'Teaching, guided practice and Q&A', ...(past ? [] : ['The full recording, posted on the session page in Circle'])],
    faq: standardFaq(s, past, [['Do I need to have come to the other sessions?', 'No. It closes the year’s thread, but it stands on its own, like every SLBT Workshop.']]),
    closeTitle: 'Teach in a voice that’s yours.',
    closeLine: past ? 'The recording is waiting.' : 'The last Saturday of the year.',
  };
  return <OpenSessionPage n={N} lp={lp} c={c} />;
}
