// The eight Sādhana School weekend immersions of 2026–27. Saturday is the public SLBT Workshop,
// Sunday the Sahṛdaya Upāya practicum (current cohort only). One list for every SLBT Workshop page,
// the thread rail and /sahrdaya-upaya, so the pages always agree about what is on demand, next and coming.
// `page`: the /lp/ slug once a landing page exists. `course`: the /courses/ page (with its Circle checkout), used when there is no /lp/ page.
// Dates are New York days.
import { isHeld, GROUP_PAGE } from '../../lib/holds.js';

export const SESSIONS = [
  { n: 1, rn: 'I', title: 'Beneath the Pose', sub: 'Guiding movement practitioners into the subtle', sat: '2026-11-14', sun: '2026-11-15',
    teacher: 'Jacob Kyle', page: 'beneath-the-pose', img: 'yogi-padmasana', alt: 'Kalighat painting of a yogi seated in padmāsana',
    ground: '#20302A', deva: 'आसन', term: 'āsana', competency: 'Subtle attunement & energetic literacy',
    thread: 'Introduces the ajapā-haṃsa: noticing, not commanding.' },
  { n: 2, rn: 'II', title: 'Tasting the Real', sub: 'Rasa, wonder and the fruit of practice', sat: '2026-12-05', sun: '2026-12-06',
    teacher: 'Jacob Kyle', page: 'tasting-the-real', img: 'woman-music', alt: 'Kalighat painting of a woman playing a stringed instrument',
    ground: '#A5432A', deva: 'रस', term: 'rasa', competency: 'Philosophical grounding & transmission',
    thread: 'The fruit is camatkāra and vismaya (Śivasūtra 1.12), not calm.' },
  { n: 3, course: 'two-tongues', rn: 'III', title: 'Two Tongues', sub: 'Teaching the subtle in secular rooms', sat: '2027-02-06', sun: '2027-02-07',
    teacher: 'Mary Reilly Nichols', page: 'two-tongues', img: 'parrot', alt: 'Kalighat painting of a parrot',
    ground: '#6B4E1F', deva: 'हंस', term: 'haṃsa', competency: 'Ethical speech & cultural responsibility',
    thread: 'Teaching the haṃsa without Sanskrit.' },
  { n: 4, course: 'shadow-speech', rn: 'IV', title: 'Shadow Speech', sub: 'Ferocity, discomfort and discernment', sat: '2027-02-20', sun: '2027-02-21',
    teacher: 'Nikki Vilella', page: 'shadow-speech', img: 'shyamakanta-tiger', alt: 'Kalighat painting of a man wrestling a tiger',
    ground: '#1E1A14', deva: 'विवेक', term: 'viveka', competency: 'Relational pedagogy & language ethics',
    thread: 'Transference and longing, savoured not grasped.' },
  { n: 5, course: 'dying-before-death', rn: 'V', title: 'Dying Before Death', sub: 'Embracing dissolution on the path of sādhana', sat: '2027-03-13', sun: '2027-03-14',
    teacher: 'Tias Little', page: 'dying-before-death', img: 'savitri-yama', alt: 'Kalighat painting of Sāvitrī pleading with Yama',
    ground: '#34383A', deva: 'काल', term: 'kāla', competency: 'Embodied observation & holding intensity',
    thread: 'Breath as time, kalayan jagat (Svacchandatantra 7.146); when to refer.' },
  { n: 6, course: 'grace-and-initiation', rn: 'VI', title: 'Grace & Initiation', sub: 'Śaktipāta, dīkṣā and the timing of transmission', sat: '2027-04-10', sun: '2027-04-11',
    teacher: 'Nataraj Chaitanya', page: 'grace-and-initiation', img: 'yogi-shiva', alt: 'Kalighat painting of a yogi',
    ground: '#83341F', deva: 'शक्तिपात', term: 'śaktipāta', competency: 'Thresholds, rituals & curriculum design',
    thread: 'Ritual and upadeśa; the āṇava, śākta, śāmbhava arc.' },
  { n: 7, course: 'cult-or-community', rn: 'VII', title: 'Cult or Community?', sub: 'Authority, consent and dependency in spiritual groups', sat: '2027-05-08', sun: '2027-05-09',
    teacher: 'Jacob Kyle', page: 'cult-or-community', img: 'two-lovers', alt: 'Kalighat painting of two figures',
    ground: '#39432C', deva: 'स्वातन्त्र्य', term: 'svātantrya', competency: 'Institutional structures, consent & community',
    thread: 'Consent and dependency in the room.' },
  { n: 8, course: 'spectre-of-authenticity', rn: 'VIII', title: 'The Practice (& Spectre) of Authenticity', sub: 'Tradition, imagination and your own teaching voice', sat: '2027-05-29', sun: '2027-05-30',
    teacher: 'Jacob Kyle', page: 'spectre-of-authenticity', img: 'mirror', alt: 'Kalighat painting of a woman holding a mirror',
    ground: '#5B2B36', deva: 'प्रसिद्धि', term: 'prasiddhi', competency: 'Lineage-informed creativity & teaching integrity',
    thread: 'A voice of one’s own, rooted in the teachings.' },
];

// The Yoga Philosophy Certificate Program: the public Circle checkout (there is no certificate page on this site). Used by the
// series page's "Add the foundations" block and the Sahṛdaya Upāya application page.
export const YP_CERT_URL = 'https://ss.embodiedphilosophy.com/checkout/yoga-philosophy-certificate';

// Teacher photos kept in the repo (public/img/teachers/), for teachers whose Teachers tab row has no photo_url. Keyed like lib/content.js photoKey
// (lower case, letters only). `teacherPhoto(name, site.photos)`: the Teachers tab's photo first, then these, else nothing (initials show).
const STATIC_PHOTOS = { 'nikki vilella': '/img/teachers/nikki-vilella.jpg', 'tias little': '/img/teachers/tias-little.jpg' };
const key = n => String(n || '').toLowerCase().replace(/^dr\.?\s+/, '').replace(/[^a-z]+/g, ' ').trim();
export const teacherPhoto = (name, sitePhotos = {}) => sitePhotos[key(name)] || STATIC_PHOTOS[key(name)] || null;

// Today as a New York date string, YYYY-MM-DD.
export function nyToday(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

// 'demand' (the Saturday has passed: the recording is on sale), 'next' (the next Saturday to come), or 'coming'.
// list: SESSIONS as written here (the default), or as Ops names them (lib/opensessions/fromops.js, for what a visitor reads)
export function withStatus(today = nyToday(), list = SESSIONS) {
  const next = list.find(s => s.sat >= today);
  return list.map(s => ({ ...s, status: s.sat < today ? 'demand' : s === next ? 'next' : 'coming' }));
}
// The title a visitor reads: Ops's when the program is switched over to its own session titles, else the code's
export const shown = s => s.shownTitle || s.title;

const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const parts = iso => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d, w: new Date(Date.UTC(y, m - 1, d)).getUTCDay() }; };
export const shortDate = iso => { const p = parts(iso); return `${p.d} ${M[p.m - 1]}`; };                 // 14 Nov
export const longDate = iso => { const p = parts(iso); return `${W[p.w]} ${p.d} ${M[p.m - 1]} ${p.y}`; }; // Sat 14 Nov 2026
// A workshop whose page is on hold (data/page-holds.json) is linked to the whole series instead; the series page itself shows 'Details coming soon' (isHeldSession)
export const isHeldSession = s => !!s && isHeld(s.page || s.course);
export const href = s => (isHeldSession(s) ? GROUP_PAGE : s.page ? `/lp/${s.page}` : s.course ? `/courses/${s.course}` : null);

// The questions every SLBT Workshop page answers, in past or future tense. `extra` goes after the first two.
export function standardFaq(s, past, extra = []) {
  return [
    ['Do I need to be a teacher?', 'No. Each SLBT Workshop is a complete, standalone workshop. You don’t need to teach, or intend to, for it to change how you practice.'],
    ['Do I need to know Sanskrit or the texts?', 'No. Every Sanskrit term is translated and explained, and the passages we need are brought into the room.'],
    ...extra,
    past
      ? ['Can I still join?', `Yes. The session was recorded on ${longDate(s.sat)}. Register and the full recording is waiting on the session page in Circle.`]
      : ['When is it, and how long?', `${longDate(s.sat)}, 10:00am–12:30pm ET (3:00–5:30pm in the UK), live on Zoom. You’ll receive the link by email after you register.`],
    ...(past ? [] : [['What if I can’t make it live?', 'Register anyway: the recording goes to everyone who signs up.']]),
    ['I’m already in Sādhana School. Do I need to buy this?', 'No. SLBT Workshops are included for year-long Sādhana School students. Join from your Today page in Circle as usual.'],
    ['Is the Sunday practicum included?', 'No. Sundays are for the apprentices of Sahṛdaya Upāya, this year’s cohort only. Applications for next year’s cohort are open: apply on this page.'],
    ['What if it isn’t right for me?', 'Write to hello@embodiedphilosophy.com within 30 days and we’ll refund you in full.'],
  ];
}

export const JACOB_BIO = [
  'Meditation teacher, writer, philosophy educator and publisher, and founding director of Embodied Philosophy. His work turns on the conviction that the modern divorce between scholarship and spirituality has impoverished both, and that healing it is among the more urgent tasks of our time.',
  'Jacob is a doctoral student at the University of Oxford, researching Pratyabhijñā philosophy and Abhinavagupta’s aesthetics with Diwakar Acharya and Monima Chadha. He holds an MPhil in Classical Indian Religions from Oxford, an MA in Philosophy from the New School for Social Research, and an MSc in Political Theory from the London School of Economics.',
];

// Short bios of the guest teachers, for the series page's mentors and a workshop page's "Your teacher" (Jacob's is JACOB_BIO, below)
export const TEACHER_BIOS = {
  'Mary Reilly Nichols': 'A long-time teacher of yoga and meditation, a guest mentor in Sahṛdaya Upāya and faculty on Embodied Philosophy’s Yoga Philosophy Certificate Program.',
  'Nataraj Chaitanya': 'Nataraj has led retreats, kīrtans and teacher trainings for more than twenty years. A formal initiate and custodian of the meditation tradition of Bhagavan Nityananda of Ganeshpuri, he is based in Melbourne and is a guest mentor in Sahṛdaya Upāya.',
  'Tias Little': 'Trained in B.K.S. Iyengar’s method from 1984 and in Ashtanga Vinyasa in Mysore, Tias directs Prajna Yoga in Santa Fe with his wife Surya. He holds a master’s in Eastern philosophy and is the author of Yoga of the Subtle Body and The Practice Is the Path.',
  'Nikki Vilella': 'Co-director of Kula Yoga Project in New York, where she has taught since 2005 and leads the 200-hour teacher training. Known for her sequencing and hands-on adjustments, she has written for Yoga Journal and was named one of America’s 100 most influential yoga teachers.',
};
// Bio paragraphs for a workshop page: the guest teacher's own, else Jacob's
export const bioFor = teacher => TEACHER_BIOS[teacher] ? [TEACHER_BIOS[teacher]] : JACOB_BIO;
