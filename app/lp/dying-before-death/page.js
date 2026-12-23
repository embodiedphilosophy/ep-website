import OpenSessionPage from '@/components/opensessions/OpenSessionPage';
import { SESSIONS, withStatus, standardFaq, bioFor } from '@/components/opensessions/data';
import lp from './lp';
import HeldPage, { PreviewBanner } from '@/components/opensessions/HeldPage';
import { holdState, heldMetadata } from '@/lib/holdgate';

export const revalidate = 300;
const meta = {
  title: 'Dying Before Death: Embracing Dissolution on the Path of Sādhana — Embodied Philosophy',
  description: 'SLBT Workshop V, Saturday March 13, 2027, 10am ET. Every serious path passes through dissolution. On holding intensity, the breath as the measure of time, and knowing where a teacher’s competence ends.',
  openGraph: { images: ['/savitri-yama.webp'] },
};

// On hold (data/page-holds.json): the title only, and never indexed
export const generateMetadata = () => heldMetadata('dying-before-death', meta, SESSIONS.find(x => x.n === N).title);

const N = 5;

export default async function DyingBeforeDeath({ searchParams }) {
  // On hold (data/page-holds.json): a plain holding page, or the real page under a banner with Jacob's ?preview= link
  const hold = await holdState('dying-before-death', searchParams);
  if (hold.held) return <HeldPage slug="dying-before-death" />;
  const s = withStatus().find(x => x.n === N);
  const past = s.status === 'demand';
  const c = {
    lede: 'Every serious path passes through dissolution. A workshop on holding intensity, in yourself and in a room, on the breath as the measure of time, and on knowing where a teacher’s competence ends.',
    stat: ['7.146', 'The breath reckons the world as time'],
    intro: [
      'Contemplative practice is often sold as a way to feel better. Anyone who has practised seriously knows it also takes things apart: a sense of self, a story, the ground you thought you stood on. The traditions knew this, and many of them spoke of learning to die before death.',
      'For a teacher this is not abstract. Sooner or later a student’s practice opens onto fear, grief or a sense of dissolving, on retreat, in a quiet room, sometimes in an ordinary class. What you do next matters: deepen, pause, or refer.',
      'This SLBT Workshop is about meeting that threshold well.',
    ],
    verse: { deva: 'कलयन् जगत्', iast: 'kalayan jagat', en: 'Reckoning the world as time.', cite: 'Svacchandatantra 7.146' },
    room: 'Mid-retreat, a student’s practice opens onto a fear of dissolving. Do you deepen, pause, or refer?',
    exploreTitle: 'Holding intensity',
    exploreLede: 'Teaching, guided practice and conversation.',
    explore: [
      ['Dissolution as a stage of the path', 'Why coming apart is part of practice rather than a malfunction, and what the tradition says it is for.', null],
      ['Holding intensity', 'Staying steady in yourself and in a room when practice brings up more than anyone bargained for.', 'Embodied observation & holding intensity'],
      ['The breath as time', 'The haṃsa in the Svacchandatantra: the breath as the measure by which the world is reckoned, and released.', 'Svacchandatantra 7'],
      ['Dying before death', 'What the tradition means by it, and what it doesn’t.', null],
      ['When to refer, and to whom', 'The signs that a student needs more than a teacher, and how to say so with care.', 'The haṃsa thread'],
      ['Your own practice', 'How a teacher’s relationship to endings shapes what they can hold for others.', null],
    ],
    who: [
      ['Teachers & retreat leaders', 'Whose students sometimes meet more than they bargained for.'],
      ['Practitioners', 'Moving through endings, grief or intense passages in practice.'],
      ['Chaplains & carers', 'Who sit close to death and want the tradition’s view of it.'],
    ],
    bio: bioFor(s.teacher),
    includes: [past ? 'The full 2.5-hour recording in Circle' : `2.5 hours live with ${s.teacher} on Zoom`, 'Teaching, guided practice and Q&A', ...(past ? [] : ['The full recording, posted on the session page in Circle'])],
    faq: standardFaq(s, past, [['Is this safe if I’m grieving?', 'The session is teaching and gentle practice, not therapy, and you can step back or rest at any point. If you’re in acute distress, please reach out to a professional or someone you trust first.']]),
    closeTitle: 'Learn to die a little, and to stay.',
    closeLine: past ? 'The recording is waiting.' : 'Spend a Saturday morning at the threshold.',
  };
  return <>{hold.preview && <PreviewBanner />}<OpenSessionPage n={N} lp={lp} c={c} /></>;
}
