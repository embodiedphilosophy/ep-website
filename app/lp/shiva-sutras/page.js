import CourseLP, { JACOB, tiersFor } from '@/components/CourseLP';
import { learnCourse } from '@/lib/learn/courses';
import { getSite } from '@/lib/content';
import lp from './lp';
import { funnel } from '@/lib/learn/funnels';
import { usesStripeCheckout } from '@/lib/purchases/stripecourse';

export const revalidate = 300;
export const metadata = {
  title: "Śiva Sūtras: Opening to Absolute Consciousness — Pay What You Can — Embodied Philosophy",
  description: "A four-module on-demand course with Jacob Kyle on the Śiva Sūtras, the founding text of Kashmir Śaivism, plus three bonus lectures. Module 1 is free; pay what you can for the rest.",
  openGraph: { title: "Śiva Sūtras: Opening to Absolute Consciousness", description: "A four-module on-demand course with Jacob Kyle on the Śiva Sūtras, the founding text of Kashmir Śaivism, plus three bonus lectures. Pay what you can.", images: ["https://cdn.lugc.link/f82b3fdb-a9b8-4833-8745-e0417944c5ab/-/preview/1200x1200/-/format/png/"] },
};

// Dec 2026: "first module free". The page no longer carries the long Module 1 video: an email opens Module 1 on the course dashboard
// (app/learn/shiva-sutras), where Modules 2–4 wait, locked, until they're unlocked by paying what you can. Modules, prices and the
// dashboard come from lib/learn/courses.js, shared with the dashboard and the welcome page.
const L = learnCourse('shiva-sutras');
const COURSE = {
  "title": "Śiva Sūtras",
  "lede": "Opening to Absolute Consciousness. A four-module course on the founding text of Kashmir Śaivism, and a view of reality that makes contemplative practice make sense.",
  "eyebrow": "On demand · Module 1 free",
  "facts": "Module 1 free · 4 modules · 3 bonus lectures · start any time",
  "hero": "https://cdn.lugc.link/f82b3fdb-a9b8-4833-8745-e0417944c5ab/-/preview/1000x1000/-/format/auto/",
  "heroAlt": "A bronze Śiva Naṭarāja dancing within a ring of flames",
  "frame": "pine",
  "stat": [
    "77",
    "Sūtras revealed to Vasugupta"
  ],
  "intro": [
    "The text broadly considered the founding scripture of Kashmir Śaivism is the <i>Śiva Sūtras</i>. Composed by Vasugupta and regarded by the tradition as a “revealed” text, or <i>āgama</i>, it is one of the great foundational texts of yoga philosophy.",
    "This course is for modern practitioners looking for a context of knowledge that situates the experience of individuality within a larger picture of reality. The <i>Śiva Sūtras</i> offer an inspiring account of how to cultivate meaning in this lifetime, one that resists being reduced either to religious doctrine or to the cosmic meaninglessness of a relativistic worldview."
  ],
  "ask": "From fragmentation to integration: forge a connection between the microcosm and the macrocosm.",
  "outcomesTitle": "A view of reality that makes practice make sense",
  "outcomes": [
    [
      "Study the founding text",
      "Explore the Śiva Sūtras as a foundational text of yoga philosophy, and why it may be the most central text of all."
    ],
    [
      "Learn the cosmology",
      "How Reality organizes itself in the emanationist cosmology of Śaiva Tantra, compared with other accounts of how reality works."
    ],
    [
      "Meet the philosophers",
      "The key non-dual thinkers, where they overlapped and diverged, and how the Tantric traditions relate to the Pratyabhijñā."
    ],
    [
      "Practice the yoga",
      "The central yoga practices of the tradition behind the Sūtras: mantra recitation and meditation."
    ],
    [
      "Bring it home",
      "How non-dual Tantric teaching applies to modern householder life."
    ],
    [
      "Begin memorizing",
      "Recite the Śiva Sūtras over two weeks and begin carrying them with you in practice."
    ]
  ],
  "modulesTitle": "Four modules through the third chapter",
  "modulesLink": "See the four modules",
  "modules": L.modules.map((m, i) => [`Module ${i + 1}`, m.title, m.text]),
  "deep": {
    "eyebrow": "The text",
    "title": "A dream, a rock and seventy-seven sūtras",
    "body": [
      "The tradition tells it this way. In the ninth century, the Kashmiri sage Vasugupta was shown in a dream that a teaching lay hidden on Mahādeva mountain, above the valley of Srinagar. He climbed, found a rock that turned at his touch, and on it the sūtras that would become the foundation of Kashmir Śaivism. Whatever one makes of the story, it says something true about the text: the <i>Śiva Sūtras</i> present themselves not as one teacher’s opinions but as a disclosure, an <i>āgama</i>.",
      "There are seventy-seven sūtras in three sections, and each section is a path, an <i>upāya</i>. The first is the way of Śiva, where recognition happens all at once. The second is the way of śakti, the transformation of thought and mantra. The third, the longest, is the way of the individual: the body, the breath and the mind as they are, worked with patiently. Most of us begin in the third section, and so does this course.",
      "We read it with Kṣemarāja’s commentary, the <i>Vimarśinī</i>, the lens through which the tradition has read the Sūtras for a thousand years. The aim is not to master a doctrine but to see your own experience differently: to find in the ordinary movements of the mind the same Consciousness the text calls Śiva."
    ],
    "verse": "caitanyam ātmā · The Self is Consciousness. (Śiva Sūtras 1.1)"
  },
  "band": "https://cdn.lugc.link/28938c4a-7952-4e2c-9488-b1d8992f2aa7/-/preview/1600x1600/-/format/auto/",
  "bonusTitle": "Three more lectures on Tantra and Śiva",
  "bonus": [
    [
      "The Promise of Tantra",
      "Pandit Rajmani Tigunait",
      "Tantra demolishes the wall between mundane and spiritual experience. On the firm foundation of unitary consciousness, its practices offer both bhoga (pleasure) and mokṣa (liberation), here and now."
    ],
    [
      "The Pathway to Freedom",
      "Swami Khecaranatha",
      "The non-dual understanding of kuṇḍalinī as both the individuated expression of the Divine and the means to liberation, and the dynamic relationship between Consciousness and energy at the heart of Tantric practice."
    ],
    [
      "The Glance of Shiva",
      "Mary Reilly Nichols",
      "Mary’s personal encounters with Śiva over 40 years, woven with myths, poet-saints and scripture, and how Śiva symbolism holds Tantric keys of liberation for seekers of every background."
    ]
  ],
  "teachers": [JACOB],
  "includes": [
    "Module 1, free: The Metaphysics of the Śiva Sūtras",
    "Modules 2–4, pay what you can",
    "Mantra recitation and meditation practice",
    "Bonus: The Promise of Tantra, with Pandit Rajmani Tigunait",
    "Bonus: The Pathway to Freedom, with Swami Khecaranatha",
    "Bonus: The Glance of Shiva, with Mary Reilly Nichols",
    "Lifetime access, at your own pace"
  ],
  "value": "$149",
  "faq": [
    [
      "Do I need to know Sanskrit or Kashmir Śaivism?",
      "No. Every Sanskrit term is translated and explained, and the course builds the philosophy from the ground up. Longtime students will find plenty of depth."
    ],
    [
      "What do I get for free?",
      "The whole of Module 1, The Metaphysics of the Śiva Sūtras, on your own course page. Enter your email and it opens straight away; we send you the link so you can come back to it on any device."
    ],
    [
      "How do I unlock the rest?",
      "From your course page, or from this page, choose what you’d like to pay, from $5. Modules 2–4 and the three bonus lectures open in your Embodied Philosophy dashboard on Circle, and your invitation arrives by email right after you pay. Watch at your own pace; there are no live sessions and access does not expire."
    ]
  ],
  "close": [
    "śivo ’ham",
    "Open to absolute consciousness.",
    "Module 1 is free. Begin with the founding text of Kashmir Śaivism today."
  ],
  // Must match the Kit product: pay what you want, minimum $5, suggested $47 (lib/learn/courses.js holds the same numbers)
  "min": L.min,
  "tiers": tiersFor(L.suggested, L.suggested * 2, L.min),
  "enrollLabel": "Unlock the full course — pay what you can",
  // Kit's checkout asks for the email itself: going straight there saves phone visitors a second email form
  "directCheckout": true,
  "startFree": {
    "lesson": L.lesson,
    "dashboard": "/learn/shiva-sutras",
    "link": "Start Module 1 free",
    "unlockLabel": "Or unlock the full course",
    "heading": "Begin with Module 1, free",
    "text": [
      "The first module, <i>The Metaphysics of the Śiva Sūtras</i>, is yours for an email address. It lays the ground the rest of the course stands on: the thirty-six tattvas through which Consciousness becomes a world, and the mind in its three roles, as the “I-maker,” as the open space of awareness, and as the faculty that meets the world.",
      "When you finish it, the next three modules are waiting on the same page. You unlock them by paying what you think the course is worth."
    ],
    "boxTitle": "How it works",
    "steps": [
      "Enter your email. Module 1 opens on your own course page straight away.",
      "Watch at your own pace. The link comes to your inbox too.",
      "When you’re ready, unlock Modules 2–4 and the three bonus lectures, paying what you think the course is worth, from $5."
    ],
    "button": "Start Module 1 free",
    "note": "We’ll also send you a few notes on the course. Unsubscribe any time."
  }
};

export default async function Page() {
  const site = await getSite();
  const checkout = site.links[lp.checkoutKey] || lp.checkout;
  // With 'shiva-sutras' in STRIPE_COURSE_CHECKOUT the unlock buttons open our own Stripe checkout (amount from $5, the Chakra Sādhanā as a
  // tick-box); otherwise the Kit checkout, as before.
  const pay = usesStripeCheckout('shiva-sutras') ? { f: funnel('shiva-sutras'), tiers: [19, L.suggested, L.suggested * 2], heading: 'Śiva Sūtras',
    text: 'All four modules and three bonus lectures with Jacob Kyle. Pay what you can, from $5. Yours for good, in Circle.', img: COURSE.hero } : null;
  return <CourseLP c={COURSE} checkout={checkout} pay={pay} />;
}
