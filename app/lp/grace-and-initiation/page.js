import OpenSessionPage from '@/components/opensessions/OpenSessionPage';
import { SESSIONS, withStatus, standardFaq, bioFor } from '@/components/opensessions/data';
import lp from './lp';
import HeldPage, { PreviewBanner } from '@/components/opensessions/HeldPage';
import { holdState, heldMetadata } from '@/lib/holdgate';

export const revalidate = 300;
const meta = {
  title: 'Grace & Initiation: Śaktipāta, Dīkṣā and the Timing of Transmission — Embodied Philosophy',
  description: 'SLBT Workshop VI, Saturday April 10, 2027, 10am ET. What the tradition’s account of grace and initiation means for people who teach today: letting go of performance, waiting for readiness, and courses with real thresholds in them.',
  openGraph: { images: ['/yogi-shiva.webp'] },
};

// On hold (data/page-holds.json): the title only, and never indexed
export const generateMetadata = () => heldMetadata('grace-and-initiation', meta, SESSIONS.find(x => x.n === N).title);

const N = 6;

export default async function GraceAndInitiation({ searchParams }) {
  // On hold (data/page-holds.json): a plain holding page, or the real page under a banner with Jacob's ?preview= link
  const hold = await holdState('grace-and-initiation', searchParams);
  if (hold.held) return <HeldPage slug="grace-and-initiation" />;
  const s = withStatus().find(x => x.n === N);
  const past = s.status === 'demand';
  const c = {
    lede: 'What the tradition’s account of grace and initiation means for people who teach today: letting go of performance, waiting for readiness, and building courses with real thresholds in them.',
    stat: ['3', 'means: the individual, the empowered and the divine'],
    intro: [
      'Modern teaching runs on delivery. A course has modules, the modules have outcomes, and a good teacher is one who gets everyone through on schedule. The tradition we study tells a different story. In it, the decisive turn in a student’s practice is grace, śaktipāta, the descent of power, and it arrives when it arrives.',
      'That can sound like an excuse for doing nothing. It isn’t. The texts on initiation, dīkṣā, are full of careful design: stages, thresholds, ritual and instruction placed so that a student is ready when the moment comes. They describe a teacher who prepares the ground and then knows when to step back.',
      'This SLBT Workshop asks what that looks like in a studio, a training or an online course, with no hierarchy and no secrets.',
    ],
    verse: { deva: 'आणव · शाक्त · शाम्भव', iast: 'āṇava · śākta · śāmbhava', en: 'The individual, the empowered and the divine means.', cite: 'Mahārthamañjarī 56' },
    room: 'A student asks when she will be “ready” for the next practice. You have to decide what readiness means.',
    exploreTitle: 'The timing of transmission',
    exploreLede: 'Teaching, guided practice and conversation.',
    explore: [
      ['Letting go of performance', 'Why teaching that measures itself by delivery misses the moment that matters most, and what to measure instead.', null],
      ['Śaktipāta and dīkṣā', 'Grace and initiation as the Kashmir Śaiva texts describe them, read plainly and without mystification.', 'Thresholds, rituals & curriculum design'],
      ['Waiting for readiness', 'How to recognise readiness in a student, and how not to manufacture it.', null],
      ['The three means', 'The individual, the empowered and the divine: an arc from effort to recognition that can shape a course.', 'Mahārthamañjarī 56'],
      ['Arcs without hierarchy', 'Designing courses that echo initiation, with real thresholds, and no gatekeeping or secrecy.', null],
      ['A template from the Svacchandatantra', 'Its five-stage arc as a model for a season, a training or a single class.', 'Ritual & upadeśa'],
    ],
    who: [
      ['Teachers designing courses', 'Who want their arcs to have real thresholds in them.'],
      ['Practitioners', 'Curious what initiation is, and what it isn’t.'],
      ['Students of Tantra', 'Reading the texts on grace with practical questions.'],
    ],
    bio: bioFor(s.teacher),
    includes: [past ? 'The full 2.5-hour recording in Circle' : `2.5 hours live with ${s.teacher} on Zoom`, 'Teaching, guided practice and Q&A', ...(past ? [] : ['The full recording, posted on the session page in Circle'])],
    faq: standardFaq(s, past, [['Will there be an initiation?', 'No. This is teaching about initiation, what the texts say and what it can mean for how we design courses. Nothing is conferred, and nothing secret is asked of anyone.']]),
    closeTitle: 'Prepare the ground, and wait well.',
    closeLine: past ? 'The recording is waiting.' : 'A Saturday morning on grace and timing.',
  };
  return <>{hold.preview && <PreviewBanner />}<OpenSessionPage n={N} lp={lp} c={c} /></>;
}
