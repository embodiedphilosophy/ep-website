import OpenSessionPage from '@/components/opensessions/OpenSessionPage';
import { SESSIONS, withStatus, standardFaq, JACOB_BIO } from '@/components/opensessions/data';
import lp from './lp';
import HeldPage, { PreviewBanner } from '@/components/opensessions/HeldPage';
import { holdState, heldMetadata } from '@/lib/holdgate';

export const revalidate = 300;
const meta = {
  title: 'Cult or Community? Authority, Consent and Dependency in Spiritual Groups — Embodied Philosophy',
  description: 'SLBT Workshop VII, Saturday May 8, 2027, 10am ET. Spiritual autonomy, consent, and how to tell when a community has tipped, rooted in svātantrya, the freedom the tradition puts at the heart of consciousness.',
  openGraph: { images: ['/two-lovers.webp'] },
};

// On hold (data/page-holds.json): the title only, and never indexed
export const generateMetadata = () => heldMetadata('cult-or-community', meta, SESSIONS.find(x => x.n === N).title);

const N = 7;

export default async function CultOrCommunity({ searchParams }) {
  // On hold (data/page-holds.json): a plain holding page, or the real page under a banner with Jacob's ?preview= link
  const hold = await holdState('cult-or-community', searchParams);
  if (hold.held) return <HeldPage slug="cult-or-community" />;
  const s = withStatus().find(x => x.n === N);
  const past = s.status === 'demand';
  const c = {
    lede: 'Spiritual autonomy, consent, and how to tell when a community has tipped. A workshop rooted in svātantrya, the freedom the tradition puts at the heart of consciousness.',
    stat: ['1', 'Awareness, free, is the cause of the world'],
    intro: [
      'Most teachers want community, and most students come looking for it. Belonging is part of what makes a practice last. It is also where things go wrong: the group that starts to need its teacher too much, the teacher who starts to need the group, the quiet shift from shared practice to control.',
      'The tradition has something unexpected to offer here. Its first principle is freedom. Kṣemarāja opens the Pratyabhijñāhṛdaya with awareness that is svatantra, its own, depending on nothing. A community built on that can’t ask anyone to hand their freedom over.',
      'This SLBT Workshop is about building groups that stay free, and noticing early when one isn’t.',
    ],
    verse: { deva: 'चितिः स्वतन्त्रा विश्वसिद्धिहेतुः', iast: 'citiḥ svatantrā viśvasiddhihetuḥ', en: 'Awareness, free, is the cause of the world’s coming to be.', cite: 'Pratyabhijñāhṛdaya 1' },
    room: 'Your community is growing. People quote you. Someone asks your permission to change jobs. When did belonging tip?',
    exploreTitle: 'Belonging without control',
    exploreLede: 'Teaching, guided practice and conversation.',
    explore: [
      ['Svātantrya', 'Freedom at the heart of consciousness, and why it makes a poor foundation for obedience.', 'Pratyabhijñāhṛdaya 1'],
      ['A non-dogmatic orientation', 'Teaching with conviction while leaving every student free to disagree, leave or find another teacher.', null],
      ['The sahṛdaya community', 'The tradition’s fellowship of peers, “those of like heart”, as a model for a group that shares a practice.', 'Institutional structures, consent & community'],
      ['Consent and authority', 'What a teacher may ask of students, what they may not, and how to say so out loud.', null],
      ['When belonging tips', 'The early signs that a group has moved from shared practice into control, in its members and in its teacher.', null],
      ['Your own community', 'Practical structures that keep a studio, sangha or online circle free as it grows.', null],
    ],
    who: [
      ['Teachers & studio owners', 'Building communities that stay free.'],
      ['Practitioners', 'Who have belonged to groups that went wrong, or worry one might.'],
      ['Organisers', 'Of sanghas, kulas and circles of any size.'],
    ],
    bio: JACOB_BIO,
    includes: [past ? 'The full 2.5-hour recording in Circle' : '2.5 hours live with Jacob Kyle on Zoom', 'Teaching, guided practice and Q&A', ...(past ? [] : ['The full recording, posted on the session page in Circle'])],
    faq: standardFaq(s, past, [['I’ve been hurt by a spiritual group. Is this for me?', 'It may be. The session is teaching and conversation, not therapy, and you can listen without speaking. If the subject is raw for you, please have support in place, and step out whenever you need to.']]),
    closeTitle: 'Belong, and stay free.',
    closeLine: past ? 'The recording is waiting.' : 'A Saturday morning on freedom and fellowship.',
  };
  return <>{hold.preview && <PreviewBanner />}<OpenSessionPage n={N} lp={lp} c={c} /></>;
}
