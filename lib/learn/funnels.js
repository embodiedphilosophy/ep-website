// Pay-what-you-can course funnels (Dec 2026). Each course has a landing page (app/lp/<slug>), a Kit checkout (pay what you can), and a thank-you
// page Kit sends buyers to after paying (app/welcome/<slug>: the Kit product's after-purchase address). The thank-you page offers ONE upgrade at a
// new-student price for 72 hours from that buyer's purchase, then plainly at its usual price (lib/lp/offerclock.js keeps each buyer's 72 hours).
//
// The upgrades are Circle paywalls. Each has two: the usual one (public) and a NEW STUDENT one (secret: linked from nowhere but /offer/<slug>, which
// only sends someone there inside their 72 hours). Circle grants the access, sends the receipt, pays out through Stripe, fires the Meta purchase event
// (Circle's tracking is on for every paywall), and its "Any checkout" workflow tells Make, as for every other Circle sale. Ops › Ads › Customer value ›
// Course funnels counts who took the offer (ep-ops lib/ops/adsfunnels.js, matched by product name: keep "New-Student" in the secret paywalls' names).
// Pricing rule (Jacob, Dec 2026): usual up to $199 → $79; $200–349 → $127; $350–599 → $147; $600+ → $197. Never below $79.
// Exception: all eight SLBT Workshops, $397 (usual $497), set by Jacob on Dec 20 2026.
//
// A course's `slug` is its Kit product's address (go.embodiedphilosophy.com/products/<slug>) and the thank-you page's.
//
// OUR OWN CHECKOUT (Jan 2027 test, lib/purchases/stripecourse.js). A course with `space` (its Circle space) and `kitName` (its Kit
// product's name, for the follow-up emails), whose offer has `space`, can be sold through Stripe instead of Kit: the amount is chosen on
// the landing page and the offer is a tick-box (an order bump) in the same payment. It is on only for the courses named in the Vercel
// setting STRIPE_COURSE_CHECKOUT (comma-separated slugs); every other course keeps the Kit checkout.
const CIRCLE = 'https://ss.embodiedphilosophy.com';
const checkout = path => `${CIRCLE}/checkout/${path}`;

export const OFFERS = {
  // The 30-Day Chakra Sādhanā ("the Matsyendra course"), offered with the Śiva Sūtras (Dec 2026): $79, as on the Śiva Sūtras welcome page.
  // No "usually" price: bumpText is what the checkout tick-box says under it.
  chakra: {
    title: '30-Day Chakra Sādhanā:', turn: 'thirty days of practice from the Matsyendrasaṃhitā', short: 'the 30-Day Chakra Sādhanā', shortCap: 'The 30-Day Chakra Sādhanā',
    img: '/yogi-padmasana.webp', ground: 'grain-vermilion', price: '$79', space: 2956161, bumpOnly: true, // only a tick-box at checkout: no Circle paywalls, no 72-hour page
    bumpText: 'Thirty days of guided practice with Jacob Kyle, drawn from the Matsyendrasaṃhitā. Lifetime access in Circle.',
    included: ['30 daily recorded sessions with Jacob Kyle, 30 to 60 minutes each', 'The seven yoginīs, their chakras and their mantras', 'Lifetime access, at your own pace'],
  },
  // All eight Sādhana School SLBT Workshops (Dec 20 2026): the offer after Subtle Alignment, which names the method the SLBT Workshops put to work.
  // No Circle new-student paywall: both the checkout tick-box and the 72-hour thank-you offer are paid through our own Stripe checkout
  // (stripe: the item in lib/purchases/stripecourse.js), which opens the "SLBT Workshops" space and gives every session's Kit tag (the Zoom-link emails).
  opensessions: {
    title: 'The SLBT Workshops:', turn: 'eight Saturdays that put the method to work', short: 'all eight SLBT Workshops', shortCap: 'All eight SLBT Workshops',
    img: '/yogi-shiva.webp', ground: 'grain-vermilion', price: '$397', usual: '$497', space: 2897912, openSessions: true, stripe: 'open-sessions-ns',
    standard: '/lp/slbt-workshops',   // the whole series (was /lp/two-tongues, which is on hold: data/page-holds.json)
    included: ['All eight Saturday SLBT Workshops of Subtle Liberation-Based Teaching, 2026–27', 'Live on Zoom, 10:00am–12:30pm ET, with the recording in Circle after each', 'The sessions already held, on demand in Circle now', 'With Jacob Kyle, Mary Reilly Nichols and guest teachers', 'The public half of our teacher formation, Sahṛdaya Upāya'],
  },
  toolkit: {
    title: 'The Yoga Teacher’s Toolkit:', turn: 'eight workshops, one practice of teaching', short: 'the Yoga Teacher’s Toolkit', shortCap: 'The Yoga Teacher’s Toolkit',
    img: '/yogi-padmasana.webp', ground: 'grain-slate', price: '$147', usual: '$497', space: 2988101, partTwoInside: ['embodied-anatomy'],
    newStudent: checkout('ns-yoga-teachers-toolkit'), standard: checkout('yoga-teachers-toolkit'),
    included: ['Eight workshops from our yoga teacher training, 16 recorded lessons', 'Anatomy, subtle body anatomy, breath mechanics and subtle alignment', 'Sequencing, prop and body shops, and modern teaching methods', 'Business essentials for yoga teachers', 'Lifetime access, at your own pace'],
  },
  esoteric: {
    title: 'The Esoteric Bundle:', turn: 'five workshops for the inner life', short: 'the Esoteric Bundle', shortCap: 'The Esoteric Bundle',
    img: '/apsara-horn.webp', ground: 'grain-vermilion', price: '$127', usual: '$341',
    newStudent: checkout('ns-esoteric-bundle'), standard: checkout('esoteric-bundle'),
    included: ['Build Your Happy Place: Creating Personal Altars', 'Yogic Perception', 'Dream Yoga: Awakening Through Lucid Dreaming', 'Summoning the Void', 'Body of Sādhana', 'Lifetime access, at your own pace'],
  },
  foundations: {
    title: 'Foundations of Yoga Philosophy:', turn: 'a full Sādhana School term', short: 'Foundations of Yoga Philosophy', shortCap: 'Foundations of Yoga Philosophy',
    img: '/yogi-shiva.webp', ground: 'grain-navy', price: '$127', usual: '$297',
    newStudent: checkout('ns-foundations-of-yoga-philosophy'), standard: checkout('fall-2024-foundations-of-yoga-philosophy'),
    included: ['The Fall 2024 term of Sādhana School, recorded: an orientation and eight weekly sessions', 'Sāṃkhya and Yoga, and the theory of meditation', 'The Bhagavad Gītā, Advaita Vedānta and Kashmir Śaivism', 'Śāktism and Kuṇḍalinī with Tova Olsson, and Buddhism’s influence on yoga', 'Lifetime access, at your own pace'],
  },
  bp: {
    title: 'Buddhist Psychology:', turn: 'the mind, given a structure', short: 'the Buddhist Psychology certificate', shortCap: 'The Buddhist Psychology certificate',
    img: '/savitri-yama.webp', ground: 'grain-slate', price: '$127', usual: '$297',
    newStudent: checkout('ns-buddhist-psychology-certificate'), standard: checkout('buddhist-psychology-certificate'),
    included: ['The complete Buddhist Psychology certificate program', 'A certificate when you finish', 'Yoga Alliance continuing-education hours', 'Study at your own pace in Circle'],
  },
  yp: {
    title: 'Yoga Philosophy:', turn: 'the whole map, in order', short: 'the Yoga Philosophy certificate', shortCap: 'The Yoga Philosophy certificate',
    img: '/yogi-shiva.webp', ground: 'grain-navy', price: '$127', usual: '$297',
    newStudent: checkout('ns-yoga-philosophy-certificate'), standard: checkout('yoga-philosophy-certificate'),
    included: ['The complete Yoga Philosophy certificate program', 'A certificate when you finish', 'Yoga Alliance continuing-education hours', 'Study at your own pace in Circle'],
  },
};

// A course sold in two parts (Dec 26 2026, Embodied Anatomy first): `part2` on the course. Part 1 is pay what you can (`space`: a Circle course
// holding Part 1 alone); Part 2 is one price and completes the course (`part2.space`: the full course, both parts). At checkout Part 2 is a
// tick-box of its own, first and plainly the rest of THIS course; the course's offer (the Toolkit) is a second, separate extra. An offer with
// `partTwoInside` already holds the whole course, so Part 2 is never charged beside it (enforced on the server: sessionBody).
// `always: true` = pay what you can all year: its rows in "Site PWYC Windows" are not used (lib/learn/pwycwindows.js).
const kit = slug => `https://go.embodiedphilosophy.com/products/${slug}`;
// lp: the course's landing page. Where one was made before (Inner Saboteur, Subtle Alignment, Tibetan Book of the Dead) it is kept; the rest are
// drawn from this list (components/FunnelLanding.js). tiers: the three pay-what-you-can amounts shown (the Kit checkout takes any amount from $1).
export const FUNNELS = {
  // Śiva Sūtras (Dec 2026): Module 1 free on its own course page (app/learn/shiva-sutras), the rest pay what you can, from $5. Its landing page and
  // course page are its own (lib/learn/courses.js), and after paying the buyer goes to its own welcome page (success), not /welcome/<slug>.
  // Sold through our Stripe checkout once 'shiva-sutras' is in STRIPE_COURSE_CHECKOUT; the 30-Day Chakra Sādhanā is the tick-box.
  'shiva-sutras': {
    course: 'Śiva Sūtras', pre: '', teacher: 'Jacob Kyle', img: '/yogi-shiva.webp', ground: 'grain-navy', offer: 'chakra', suggested: 47, min: 5, lp: '/lp/shiva-sutras',
    stripe: true, // on (Dec 21 2026): Kit's checkout kept failing for buyers. Set to false to go back to the Kit checkout.
    space: 2907816, kitName: 'Śiva Sūtras: Opening to Absolute Consciousness (On Demand)', success: '/learn/shiva-sutras/welcome?s={CHECKOUT_SESSION_ID}', cancel: '/learn/shiva-sutras#unlock',
    why: 'The Śiva Sūtras give you the view. A sādhana is how the view becomes yours: thirty days of practice from the Matsyendrasaṃhitā.',
  },
  'embodied-anatomy': {
    course: 'Embodied Anatomy', pre: '', teacher: 'Dr. Lauren Haythe', img: '/apsara-horn.webp', ground: 'grain-slate', offer: 'toolkit', suggested: 79,
    stripe: true, always: true,
    space: 2999052, kitName: 'Embodied Anatomy, Part 1 (On Demand)',   // the Circle course at /c/embodied-anatomy-part-1 (Part 1 alone)
    part2: { price: 79, space: 2956179, kitName: 'Embodied Anatomy (On Demand)', length: '3 hours 49 minutes', partOneLength: '3 hours 39 minutes' },   // both parts
    why: 'Embodied Anatomy showed you the body as a web of relationships. The Toolkit puts that beside seven more workshops, so the anatomy, the breath and the teaching come together.',
    offerNote: ' It includes both parts of this course, plus seven more workshops.',   // no mention of the teacher training on this page (Jacob, Dec 26 2026)
    // The words and art of the course's original landing page (Dec 2026). art, points, story, learn and guarantee are optional: a course without
    // them keeps the plain layout (components/FunnelLanding.js). img and ground above still dress the thank-you page.
    lede: 'Understand the body as a system of relationships.',
    points: ['Move beyond isolated anatomy facts to interconnected systems.', 'Learn to understand the patterns present in the body.', 'Cultivate a deeper awareness of how myofascial and energetic pathways influence movement, balance, and well-being.'],
    art: { hero: '/img/embodied-anatomy/hero.webp', story: '/img/embodied-anatomy/hands.webp', learn: '/img/embodied-anatomy/spine-foot.webp', teacher: '/img/teachers/lauren-haythe.jpg' },
    story: 'Discover how interconnected fascia systems deepen your anatomical awareness',
    about: ['We often think of the body as a sum of its parts—muscles, bones, joints, and organs, each with its own distinct function. But the body is not a machine made up of separate components. It is an intricate web of relationships, a living system in which no part exists in isolation.',
      'Traditional anatomy gives us facts: you have 26 bones in your foot, over 600 muscles in your body, and a heart that beats around 100,000 times a day. But beyond these facts lie deeper questions: Why do we have arches in our feet? How does one part of the body affect another? How can understanding these connections help us move with greater ease, prevent injury, and cultivate a deep relationship with our physical form?',
      'Without this understanding, we risk moving through life unconsciously—treating pain as a problem to be solved rather than a story to be understood. Tension in the shoulders may not start there. Knee pain may have little to do with the knee itself. Our patterns of movement, posture, and tension are expressions of something larger, shaped by physical and energetic pathways.',
      'We invite you to explore the body in a new way. In this immersive Embodied Anatomy workshop, we will move beyond isolated anatomical facts into a bigger picture view of how the body functions as an interconnected system. Using both Western anatomical principles and the newer science of fascia, we will trace myofascial connections and meridians to better understand how one part of the body influences another.',
      'Through a balance of theory and applied learning, you will learn to see and feel your body in a new light—recognizing not just its structure, but its patterns, relationships, and intelligence. Whether you teach movement or are simply a curious student of yourself, you will leave with a greater ability to interpret the stories held in movement, posture, and tension, both in yourself and in others.'],
    learn: ['How to move beyond memorization of anatomical structures and embrace a functional, relationship-based understanding of the body.', 'The role of arches in the feet and their impact on alignment, stability, and overall movement patterns.', 'How to apply anatomical insights to better understand movement and posture.', 'The interconnected nature of the myofascial system and how tension in one area can affect distant parts of the body.', 'Practical techniques for assessing movement patterns and compensations in yourself and your students.', 'Ways to integrate this knowledge into yoga, movement practices, and daily life to foster more mindful, intelligent movement.'],
    included: ['Part 1, pay what you can: 3 hours 39 minutes of recorded teaching', 'Part 2, $79: a further 3 hours 49 minutes that completes the course', 'Held live in February 2025, now on demand', 'Lifetime access to the video recordings'],
    bio: ['Dr. Lauren Haythe is both a trained Kinesis Myofascial Integration (KMI) bodyworker and has a Doctorate of Acupuncture (DAc., L.Ac., LMT). In 2010, Lauren became a certified KMI practitioner after studying under founder Tom Myers as well as James Earls in Oxford, England. She broadened her structural integration practice by studying orthopedic pain management and visceral manipulation with the Barral Institute and became a licensed bodyworker in the State of New York after graduating from the Swedish Institute in New York.',
      'She graduated with honors while obtaining her Masters of Sciences in Acupuncture from Tristate College of Acupuncture (TSCA) and has graduated from Nigel Dawes’s Kampo program for studies in Japanese herbs. Lauren obtained her doctorate of acupuncture from Pacific College of Acupuncture in New York City. She also certified in Traditional Japanese Acupuncture through the TJA Institute.',
      'Lauren works with a desire to merge the practical knowledge of western anatomy with the eastern principles of medicine in order to treat patients under a plan that best serves their unique and individual needs.'],
    guarantee: 'We know that you’ll find this course informative, educational and inspiring. But we want you to know that even if you don’t, your purchase is 100% secure. We honor all refund requests made within 30 days: just contact our support team at',
  },
  'inner-saboteur': {
    course: 'Inner Saboteur', pre: 'The', teacher: 'Jacob Kyle', img: '/holyman-tigers.webp', ground: 'grain-navy', offer: 'esoteric', suggested: 79, lp: '/lp/inner-saboteur',
    why: 'The Inner Saboteur turned toward what we hide from ourselves. The Esoteric Bundle carries that inward work into dreams, perception, the void and the altar: five workshops for the inner life.',
  },
  'introduction-to-sanskrit': {
    course: 'Introduction to Sanskrit', pre: '', teacher: 'Jacob Kyle', img: '/rui-fish.webp', ground: 'grain-slate', offer: 'foundations', suggested: 79,
    why: 'You’ve begun to read the tradition in its own language. Foundations of Yoga Philosophy is where those words open into a whole view: a full Sādhana School term, recorded.',
    lede: 'Sanskrit offers a deeper connection to practice through sound, vibration and meaning. A three-hour workshop that makes the language accessible for chanting, mantra and study.',
    about: ['Sanskrit offers yoga and meditation practitioners a deeper connection to practice through sound, vibration and meaning, but it can feel intimidating. This three-hour workshop with Jacob Kyle makes the language accessible for chanting, reciting mantras and coming closer to the tradition.',
      'You learn the principles of pronunciation, some (very) basic grammar, the Devanāgarī letters and the vocabulary you meet in yoga classes and texts, then move from the alphabet to confident recitation of essential mantras.'],
    included: ['3-hour recorded workshop with Jacob Kyle', 'Sanskrit pronunciation and the Devanāgarī letters', 'Common terms from yoga classes and texts', 'Guided chanting of five essential mantras', 'Lifetime access, at your own pace'],
    bio: 'Founding Director of Embodied Philosophy and a doctoral candidate at the University of Oxford researching Utpaladeva and Abhinavagupta. Teaches the philosophy and practice of the Śaiva-Śākta tradition in the lineage of Paul Muller-Ortega.',
  },
  'subtle-body-anatomy': {
    course: 'Subtle Body Anatomy', pre: '', teacher: 'Tias Little', img: '/savitri-yama.webp', ground: 'grain-vermilion', offer: 'toolkit', suggested: 147, min: 5,
    why: 'Tias Little traced the subtle body through the physical one. The Toolkit sets that beside seven more workshops from our teacher training, from breath mechanics to sequencing and teaching.',
    lede: 'The body as an interconnected field of physical, energetic and psychospiritual experience: how the skeletal, muscular and nervous systems interweave with the nāḍīs, chakras and koshas.',
    about: ['Over two modules, the course moves from the feet, legs and pelvis, where grounding builds the basis for prāṇic flow, up through the spine to the heart, throat and crown, opening the central channel (suṣumṇā).',
      'Postures, breathwork and visualization refine your sense of subtle anatomy.'],
    included: ['2 recorded modules with Tias Little (about 8 hours)', 'Module 1 · The lower body and subtle foundations', 'Module 2 · The upper body and subtle integration', 'Āsana, prāṇāyāma and visualization practices', 'Part of our yoga teacher training, available on its own', 'Lifetime access, at your own pace'],
    bio: 'Has studied yoga since 1984, with B.K.S. Iyengar’s method and Pattabhi Jois; a licensed massage therapist, cranial-sacral practitioner and author of Yoga of the Subtle Body.',
  },
  // Sold through our Stripe checkout in its pay-what-you-can windows once 'subtle-alignment' is in STRIPE_COURSE_CHECKOUT (Dec 2026).
  // Its Circle space is found by its address (spaceSlug) when the purchase is fulfilled, the same match the Kit purchase pipeline makes.
  // Offer: the Yoga Teacher's Toolkit (it has a Circle space, so it can be the tick-box in the same payment); was Foundations, which has none.
  'subtle-alignment': {
    course: 'Subtle Alignment', pre: '', teacher: 'Jacob Kyle', img: '/yogi-padmasana.webp', ground: 'grain-navy', offer: 'opensessions', suggested: 79, lp: '/lp/subtle-alignment',
    spaceSlug: 'subtle-alignment-half-day-workshop', kitName: 'Subtle Alignment: Half-Day Workshop (On Demand)',
    why: 'Subtle Alignment gave you the method in eight themes. The eight Saturday SLBT Workshops take each question further, from the texts and from the room: the training in Subtle Liberation-Based Teaching itself.',
  },
  'breath-mechanics': {
    course: 'Breath Mechanics', pre: '', teacher: 'Leslie Kaminoff', img: '/rui-fish.webp', ground: 'grain-vermilion', offer: 'toolkit', suggested: 129,
    why: 'Leslie Kaminoff made the breath the central pillar of practice. The Toolkit puts his two sessions beside seven more workshops from our teacher training.',
    lede: 'Two half-day workshops on the breath as the central pillar of practice, with the co-author of Yoga Anatomy. Asanas don’t have alignment; people do.',
    about: ['Session 1, Breath and the Central Channel, uses experiential practice and anatomy to show how coordinated breathing, spinal movement and awareness open the suṣumṇā nāḍī.',
      'Session 2, Alignment, Proprioception and Breath-Based Integration, reframes alignment as inner intelligence rather than external ideals.'],
    included: ['2 recorded half-day workshops with Leslie Kaminoff', 'Session 1 · Breath and the central channel', 'Session 2 · Alignment, proprioception and breath-based integration', 'Practical strategies for breath-centred cueing', 'Part of our yoga teacher training, available on its own', 'Lifetime access, at your own pace'],
    bio: 'Yoga educator in the tradition of T.K.V. Desikachar, founder of The Breathing Project, and co-author of the best-selling Yoga Anatomy.',
  },
  'dream-yoga': {
    course: 'Dream Yoga', pre: '', teacher: 'Andrew Holecek', img: '/apsara-horn.webp', ground: 'grain-slate', offer: 'bp', suggested: 79, min: 5,
    why: 'Dream Yoga worked with the mind at night. The Buddhist Psychology certificate gives that inquiry its full structure, by day and by night, and a certificate at the end.',
    lede: 'The Tibetan practice of awakening within the dream and sleep states. Practical methods for lucid dreaming, dream recall, and turning the night into a field of awakening.',
    about: ['Buddhist teacher and author Andrew Holecek introduces dream yoga, the Tibetan practice of awakening within the dream and sleep states as a path to spiritual realization, drawing on ancient wisdom and modern science.',
      'You explore how to navigate nightmares, work skillfully with obstacles, and bring the insights of the dream state into daily life, including the daytime practice of illusory form and dream yoga as preparation for death.'],
    included: ['2.5-hour recorded workshop with Andrew Holecek', 'Foundations of Tibetan dream yoga and its Buddhist roots', 'Lucid dreaming and dream recall techniques', 'Working with nightmares and emotional material', 'Daytime practice: illusory form', 'Dream yoga as preparation for death', 'Lifetime access, at your own pace'],
    bio: 'Scholar-practitioner in Tibetan Buddhism, author of nine books, and Resident Contemplative Scholar at the Institute for Advanced Consciousness Studies. He has completed the traditional three-year retreat.',
  },
  'tibetan-book-of-the-dead': {
    course: 'Tibetan Book of the Dead', pre: 'The', teacher: 'Andrew Holecek', img: '/holyman-tigers.webp', ground: 'grain-navy', offer: 'bp', suggested: 79, lp: '/lp/tibetan-book-of-the-dead',
    why: 'The Tibetan Book of the Dead mapped the mind at its threshold. The Buddhist Psychology certificate gives that map a full structure, and a certificate at the end.',
  },
  'samkhya-karika-yoga-sutras': {
    course: 'Sāṁkhyakārikā & the Yoga Sūtras', pre: '', teacher: 'Edwin Bryant', img: '/rui-fish.webp', ground: 'grain-vermilion', offer: 'yp', suggested: 47, min: 5,
    why: 'You’ve read Yoga’s metaphysics in its own text. The Yoga Philosophy certificate follows the whole map in order, from Sāṁkhya and the Sūtras onward, with a certificate at the end.',
    lede: 'Sāṁkhya supplies the metaphysics, Yoga the meditative practice. Edwin Bryant reads all of the Sāṁkhyakārikā with Gauḍapāda’s commentary, alongside the Yoga Sūtras.',
    about: ['In the earlier tradition, Yoga is an expression of Sāṁkhya rather than a separate school. In this eight-module course, Rutgers professor Edwin Bryant reads all of the Sāṁkhyakārikā with Gauḍapāda’s commentary, casting comparative glances at the passages of the Yoga Sūtras that express the same ideas.',
      'Together you study suffering and the motive for liberation, the dualism of puruṣa and prakṛti, the three guṇas, the evolutes of matter, the subtle body, the nature of mind, and liberation from embodiment.'],
    included: ['8 recorded modules with Edwin Bryant', 'The complete Sāṁkhyakārikā with Gauḍapāda’s commentary', 'Comparative readings in the Yoga Sūtras', 'Translation of the Kārikās and bhāṣya provided', 'Lifetime access, at your own pace'],
    bio: 'Professor of Hinduism at Rutgers University (PhD, Columbia), formerly of Harvard, translator of the Yoga Sūtras and the Bhāgavata Purāṇa, and a practitioner of bhakti yoga for over 45 years.',
  },
};

// The three pay-what-you-can amounts shown on a landing page, from the suggested one: [community, suggested, supporter]
const TIERS = { 47: [19, 47, 79], 79: [27, 79, 127], 129: [47, 129, 197], 147: [47, 147, 197] };
export const tiersOf = suggested => TIERS[suggested] || [Math.round(suggested / 3), suggested, Math.round(suggested * 1.6)];

export const HOURS = 72;
export function funnel(slug) {
  const f = FUNNELS[slug];
  if (!f) return null;
  return { slug, ...f, title: [f.pre, f.course].filter(Boolean).join(' '), checkout: kit(slug), lp: f.lp || `/lp/${slug}`, o: { key: f.offer, ...OFFERS[f.offer] } };
}
export const funnelSlugs = () => Object.keys(FUNNELS);
