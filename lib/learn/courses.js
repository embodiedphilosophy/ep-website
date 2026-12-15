// "First module free" courses (Dec 2026, Śiva Sūtras first). One definition read by three pages:
//   the landing page (app/lp/<slug>), which sells the course and opens Module 1 for an email;
//   the course dashboard (app/learn/<slug>), where Module 1 plays and the rest of the course shows, locked, until it is unlocked;
//   the welcome page (app/learn/<slug>/welcome), where Kit sends buyers after paying, with the course access and one offer.
// The free email step is /api/free-lesson (lib/lp/freelessons.js: Kit tag + follow-up emails). Paying is the course's Kit product
// (pay what you can); the purchase pipeline then gives the Circle course as before. The locked modules live only in Circle, so
// nothing on these pages needs protecting: the lock is an invitation, not a wall.
// Links can be overridden from the sheet (Site Links & Prices) by `checkoutKey` / `offer.checkoutKey`.

const LEARN = {
  'shiva-sutras': {
    title: 'Śiva Sūtras',
    subtitle: 'Opening to Absolute Consciousness',
    teacher: 'Jacob Kyle',
    lesson: 'shiva-sutras',                      // lib/lp/freelessons.js key
    lp: '/lp/shiva-sutras',
    checkoutKey: 'shivaSutrasCheckout',
    checkout: 'https://go.embodiedphilosophy.com/products/shiva-sutras',
    circle: 'https://ss.embodiedphilosophy.com',
    // Must match the Kit product: pay what you want, minimum $5, suggested $47.
    min: 5,
    suggested: 47,
    value: '$149',
    image: 'https://cdn.lugc.link/f82b3fdb-a9b8-4833-8745-e0417944c5ab/-/preview/1000x1000/-/format/auto/',
    // The Module 1 recording: a two-person Zoom split screen, shown cropped to Jacob's tile (components/ReplayPlayer.js)
    video: { id: '995814485', crop: { x: 0.005, y: 0.255, w: 0.49, h: 0.49 } },
    modules: [
      {
        title: 'The Metaphysics of the Śiva Sūtras',
        text: 'The non-dual philosophy of Kashmir Śaivism and its fundamental principles: the 36 tattvas, and the conception of mind (citta) as the “I-maker” (ahaṃkāra), the pre-egoic awareness space (buddhi), and the mind that meets the world (manas). We begin with the early verses of the third chapter.',
        notes: ['Why the Śiva Sūtras are called an āgama, a revealed text', 'The 36 tattvas: how Consciousness becomes a world', 'Mind in three roles: ahaṃkāra, buddhi and manas', 'Reading the opening sūtras of the third chapter'],
      },
      { title: 'The Cosmic Dance', text: 'Reality as the “dancer” through the image of Śiva as Naṭarāja. How the Sūtras’ practices cultivate the experience of oneself as a refined aesthete (sahṛdaya), the four esoteric practices of dissolution that correspond to the limbs of aṣṭāṅga yoga, and the so-called yogic superpowers.' },
      { title: 'Reality as the Word', text: 'The four levels of the Word and the methodology of “melting” particular to the Tantric path. The highest Word is the vibratory fabric of Reality itself; our speech is its contraction. Speech, mantra and vibration as gateways to Tantric fulfilment.' },
      { title: 'Illusion & the Cloaks that Bind Us', text: 'The kañcukas that occlude our understanding of the ultimate, and the three malas that arise from the sense of being nothing more than an individual. Māyā, which in the Śaiva-Śākta tradition is not unreal but an expression of śakti, the power of Consciousness.' },
    ],
    bonus: [
      ['The Promise of Tantra', 'Pandit Rajmani Tigunait'],
      ['The Pathway to Freedom', 'Swami Khecaranatha'],
      ['The Glance of Shiva', 'Mary Reilly Nichols'],
    ],
    practice: 'Mantra recitation, meditation and a two-week practice of memorizing the Sūtras',
    // Shown once, right after paying (the welcome page). The Matsyendrasaṃhitā course: a 30-day sādhana.
    offer: {
      eyebrow: 'One more step, if you’re ready',
      title: '30-Day Chakra Sādhanā',
      subtitle: 'Thirty days of practice from the Matsyendrasaṃhitā',
      price: '$79',
      checkoutKey: 'chakraSadhanaOffer',
      checkout: 'https://go.embodiedphilosophy.com/products/chakra-sadhana',
      image: '',
      lede: 'The Śiva Sūtras give you the view. A sādhana is how the view becomes yours. For thirty days, Jacob Kyle guides a daily practice drawn from the Matsyendrasaṃhitā, an early haṭha yoga text in which the chakras are not diagrams to memorize but places where the goddess is met.',
      body: [
        'Each day has one recorded session, 30 to 60 minutes: a short teaching or translation, then a practice built on it. The practice itself stays steady from day to day, so it can deepen, while the study builds across five parts.',
        'It is the natural next step after the Sūtras. Where the Śiva Sūtras describe Consciousness taking form as a world, the Matsyendrasaṃhitā works that same process in the body, through the seven yoginīs, their mantras and their seats.',
      ],
      parts: [
        ['Days 1–5', 'Discursive meditations: bhāvanā, pratibhā and the chakras'],
        ['Days 6–10', 'The seven yoginīs and their chakras'],
        ['Days 11–20', 'The central mantras of the Matsyendrasaṃhitā'],
        ['Days 21–25', 'Maṇḍalas, yantras and other devices'],
        ['Days 26–30', 'Tantra yoga and haṭha yoga'],
      ],
      includes: ['30 daily practice and study sessions with Jacob Kyle', 'The seven yoginīs, their chakras and their mantras', 'Visualization, mantra, breath and posture practices from the text', 'Lifetime access, at your own pace'],
      button: 'Begin the 30-day sādhana — $79',
    },
  },
};

export default LEARN;
export const learnCourse = slug => LEARN[slug] || null;
// The sheet's Site Links & Prices can override a link by key
export const linkFor = (site, key, fallback) => (site?.links?.[key]) || fallback;
