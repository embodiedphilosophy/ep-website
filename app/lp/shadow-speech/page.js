import OpenSessionPage from '@/components/opensessions/OpenSessionPage';
import { SESSIONS, withStatus, standardFaq, bioFor } from '@/components/opensessions/data';
import lp from './lp';
import HeldPage, { PreviewBanner } from '@/components/opensessions/HeldPage';
import { holdState, heldMetadata } from '@/lib/holdgate';

export const revalidate = 300;
const meta = {
  title: 'Shadow Speech: Ferocity, Discomfort & Discernment — Embodied Philosophy',
  description: 'SLBT Workshop IV with Nikki Vilella, Saturday February 20, 2027, 10am ET. On speaking with clarity, and staying silent, when the teaching room turns charged: grief, conflict, longing, and a student’s devotion turning toward the teacher.',
  openGraph: { images: ['/shyamakanta-tiger.webp'] },
};

// On hold (data/page-holds.json): the title only, and never indexed
export const generateMetadata = () => heldMetadata('shadow-speech', meta, SESSIONS.find(x => x.n === N).title);

const N = 4;

export default async function ShadowSpeech({ searchParams }) {
  // On hold (data/page-holds.json): a plain holding page, or the real page under a banner with Jacob's ?preview= link
  const hold = await holdState('shadow-speech', searchParams);
  if (hold.held) return <HeldPage slug="shadow-speech" />;
  const s = withStatus().find(x => x.n === N);
  const past = s.status === 'demand';
  const c = {
    lede: 'Teachers are rarely trained for the charged moments: grief, conflict, spiritual longing, a student’s devotion turning toward the teacher. A workshop on speaking with clarity, and staying silent, when the terrain turns.',
    stat: ['viveka', 'Discernment: what the charged moments ask of a teacher'],
    intro: [
      'Most teacher trainings prepare you for the class that goes to plan. Very few prepare you for the moment after class when a student’s grief spills over, when a disagreement turns personal, or when gratitude toward you begins to turn into something else.',
      'The tradition has a word for the capacity those moments ask of a teacher: viveka, discernment. It also has an unexpected resource for it. Rasa theory, which treats feeling as something to be savoured rather than grasped, gives a teacher a way to hold desire, longing and transference without being drawn into them, and without shaming them away.',
      'This SLBT Workshop is about speaking well when it matters most, and knowing when not to speak.',
    ],
    verse: { deva: 'विभावानुभावव्यभिचारिसंयोगाद्रसनिष्पत्तिः', iast: 'vibhāvānubhāva-vyabhicāri-saṃyogād rasa-niṣpattiḥ', en: 'Rasa ripens from the coming-together of the causes, the expressions and the passing moods.', cite: 'Nāṭyaśāstra 6, the rasa-sūtra' },
    room: 'After class a student lingers. Her grief is raw, and her gratitude toward you is turning into something else.',
    exploreTitle: 'Clarity without domination',
    exploreLede: 'Teaching, guided practice and conversation, with case situations drawn from real teaching rooms.',
    explore: [
      ['The moments no training prepared you for', 'Grief, conflict, spiritual longing and dependency: naming the charged situations teachers actually meet.', null],
      ['An ethical ferocity', 'A way of speaking that clarifies without dominating, and holds a boundary without contempt.', 'Ethical speech & relational pedagogy'],
      ['Savoured, not grasped', 'Desire and transference read as feeling to be savoured rather than acted on, in the language of rasa theory.', 'The haṃsa thread'],
      ['Discernment as a discipline', 'Rasa theory’s map of cause, expression and passing mood as a way of seeing what is happening in a student, and in yourself.', 'Nāṭyaśāstra 6'],
      ['When to speak, and when to stay silent', 'The discipline of not intervening, and how to tell when silence is care and when it is avoidance.', null],
      ['Knowing your edge', 'Where a teacher’s competence ends, and how to say so.', null],
    ],
    who: [
      ['Teachers', 'Who hold rooms where real feeling arrives, and want to meet it well.'],
      ['Mentors & facilitators', 'Navigating projection, devotion and dependency in the people they guide.'],
      ['Practitioners', 'Learning to stay with what is difficult without fleeing or flooding.'],
    ],
    bio: bioFor(s.teacher),
    includes: [past ? 'The full 2.5-hour recording in Circle' : `2.5 hours live with ${s.teacher} on Zoom`, 'Teaching, guided practice and Q&A', ...(past ? [] : ['The full recording, posted on the session page in Circle'])],
    faq: standardFaq(s, past, [['Is this therapy?', 'No. It’s teacher education: how to speak and hold a room well, and how to recognise when a student needs a professional rather than a teacher.']]),
    closeTitle: 'Speak clearly. Stay present. Know your edge.',
    closeLine: past ? 'The recording is waiting.' : 'Spend a Saturday morning on the conversations that matter most.',
  };
  return <>{hold.preview && <PreviewBanner />}<OpenSessionPage n={N} lp={lp} c={c} /></>;
}
