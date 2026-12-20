import OpenSessionPage from '@/components/opensessions/OpenSessionPage';
import { withStatus, standardFaq, JACOB_BIO } from '@/components/opensessions/data';
import lp from './lp';

export const revalidate = 300;
export const metadata = {
  title: 'Beneath the Pose: Guiding Movement Practitioners into the Subtle — Embodied Philosophy',
  description: 'SLBT Workshop I with Jacob Kyle, on demand. How to lead āsana- and fitness-trained practitioners from gross sensation into breath, prāṇa and subtle perception, without bypassing where they are.',
  openGraph: { images: ['/yogi-padmasana.webp'] },
};

const N = 1;

export default function BeneathThePose() {
  const s = withStatus().find(x => x.n === N);
  const past = s.status === 'demand';
  const c = {
    lede: 'A workshop for teachers who lead āsana- and fitness-trained students: how to meet them where they stand, and lead them from gross sensation into breath, prāṇa and subtle perception, without bypassing where they are.',
    stat: ['2.47', 'Posture is perfected by relaxing effort'],
    intro: [
      'Most yoga in the West is taught as a physical practice: alignment, strength, flexibility, a good sweat. That’s a real gift. But for the traditions that gave us āsana, the pose was never the destination. It was a way of becoming steady enough to turn toward the breath, and through the breath, toward something subtler.',
      'So how do you lead someone who trusts their hamstrings more than any talk of “energy” across that threshold? Not by asking them to believe something, and not by skipping over the body they actually live in, but by refining the attention they already have.',
      'This SLBT Workshop is about that threshold, and how to teach it.',
    ],
    verse: { deva: 'स्थिरसुखमासनम्', iast: 'sthira-sukham āsanam', en: 'Posture is steady and at ease.', cite: 'Yogasūtra 2.46' },
    room: 'Your 6pm vinyasa class. Forty mats, and they came to sweat. You have ninety seconds of śavāsana to turn them toward the breath.',
    exploreTitle: 'From the pose, to the breath, to the subtle',
    exploreLede: 'Classical sources read alongside contemporary research, with guided practice and conversation throughout.',
    explore: [
      ['The threshold', 'Where attention shifts from body-as-object to breath-as-felt, what keeps that door closed in a typical class, and the words that invite someone across.', 'The heart of the session'],
      ['Posture as relaxed effort', 'Sthira-sukham āsanam. Posture is perfected by relaxing effort and merging with the boundless. What does that ask of us as teachers of the physical practice?', 'Yoga Sūtra 2.46–2.49'],
      ['The pose was never the destination', 'In the haṭha texts, āsana brings steadiness, health and lightness as a preparation, and breath work follows. A modern class often stops where the tradition begins.', 'Haṭhapradīpikā 1–2'],
      ['The turning points of the breath', 'The opening breath practices of the Vijñāna Bhairava, which rest attention at the turn of the inhale and exhale and in the space between them.', 'Vijñāna Bhairava Tantra 24–27'],
      ['A map into subtle attention', 'Kṣemarāja’s means for the “expansion of the centre”: dissolving thought-constructs, contracting and expanding śakti, and attending to where the breath begins and ends.', 'Pratyabhijñāhṛdaya'],
      ['A bridge vocabulary', 'What the science of interoception, the felt sense of the body from inside, can and can’t say, for students who trust research language more than “energy” talk.', 'Farb et al., 2015'],
    ],
    who: [
      ['Yoga & movement teachers', 'You teach strong, intelligent physical classes, and you sense there is a further threshold your students never quite cross.'],
      ['Practitioners', 'Your own practice has lived mostly in the muscles and joints, and you want to know what the tradition meant by what lies beneath.'],
      ['Somatic guides & facilitators', 'Therapists, coaches and bodyworkers who want a grounded, non-mystified language for subtle experience.'],
    ],
    bio: JACOB_BIO,
    includes: [past ? 'The full 2.5-hour recording in Circle' : '2.5 hours live with Jacob Kyle on Zoom', 'Teaching, guided breath practice and Q&A', 'The reading list from the Sādhana School workbook'],
    faq: standardFaq(s, past),
    closeTitle: 'Beneath every pose, the breath. Beneath the breath, the subtle.',
    closeLine: past ? 'The recording is waiting. Spend a morning learning to lead there.' : 'Spend a Saturday morning learning to lead there.',
  };
  return <OpenSessionPage n={N} lp={lp} c={c} />;
}
