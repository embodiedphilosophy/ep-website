// The page's words, pictures, prices and links: what it shows until it is saved in Ops (Programs → Meditation Resolution →
// Landing page). Once saved there, the "Site Landing Pages" row wins, section by section (lib/lp/content.js).
// In text, *words* are italic and [words](link) is a link; a blank line starts a new paragraph.
// Session times are US Eastern: meditations at times.meditation, lectures at times.lecture unless a day has its own
// lecture_time (Saturday Jan 2 at 5pm, decided Dec 7, 2026; Friday Jan 1 lecture at 9am with the meditation at 2pm, so Edwin Bryant
// can teach from six hours ahead, decided Dec 18, 2026). Art: the MR27 collage series in public/mr27.
const DEFAULTS = {
  "layout": "symposium",
  "meta": {
    "title": "Meditation Resolution 2027: A New Year Symposium — Pay What You Can — Embodied Philosophy",
    "description": "Begin 2027 in practice. Five days, January 1–5: five guided meditations on dhāraṇā, dhyāna and samādhi, and five lectures on the world’s traditions of meditation. Pay what you can, including nothing.",
    "image": ""
  },
  "checkout": {
    "key": "medresCheckout",
    "url": "https://embodied-philosophy-2.kit.com/products/meditation-resolution-2027"
  },
  "times": {
    "meditation": "9am ET",
    "lecture": "2pm ET"
  },
  "hero": {
    "label": "Pay what you can",
    "title": "Meditation Resolution 2027",
    "subtitle": "A New Year Symposium on Saṃyama",
    "lede": "Five guided meditations on the three inner limbs of yoga, *dhāraṇā*, *dhyāna* and *samādhi*. Five lectures on how the world’s traditions have practised them. One point to return to, all year.",
    "facts": [
      "January 1–5, 2027",
      "5 meditations · 5 lectures",
      "Live on Zoom, with replays"
    ],
    "cta_label": "Save your place",
    "cta2_label": "See the five days",
    "cta2_href": "#days",
    "image": "/mr27/collage-01.webp",
    "image_alt": "A gold-leaf meditator with a bindu at the crown, inside concentric rings"
  },
  "intro": {
    "image": "/mr27/collage-06.webp",
    "image_alt": "A collage of a seated yogi inside an arch, with a gold triangle at the heart",
    "heading": "Begin the new year with attention.",
    "body": "Each January, Embodied Philosophy opens the year with Meditation Resolution. We’ve sat with the five elements, the five kleśas and the five kośas. This year we go to the heart of meditation itself.\n\nMost resolutions fail for the same reason most meditation sessions feel like failures: the mind wanders. The yoga tradition doesn’t treat that as a problem to fix before practice begins. Wandering, and returning, *is* the practice. The third chapter of the *Yoga Sūtra* describes where the returning leads, and the symposium asks how other traditions have mapped the same road."
  },
  "days": {
    "label": "The five days",
    "heading": "A meditation and a lecture, every day.",
    "list": [
      {
        "n": "1",
        "date": "Fri Jan 1",
        "limb": "Dhāraṇā",
        "med_title": "Binding attention to a place",
        "sutra": "deśabandhaś cittasya dhāraṇā",
        "ref": "Yoga Sūtra 3.1",
        "med_text": "Patañjali’s definition is spatial: dhāraṇā is “binding the mind to a place.” The commentary names the places: the navel, the lotus of the heart, the light in the head, the tip of the nose, or an outer object. We choose one, and practise the simplest act in meditation, which is coming back.",
        "tradition": "Classical Yoga",
        "lecture_title": "Patañjali’s map of the mind",
        "lecture_text": "What the Yoga Sūtra means by the mind (citta) and its fluctuations, why it puts the three inner limbs last of eight, and what it thinks meditation is for.",
        "lecture_time": "9am ET",
        "med_time": "2pm ET",
        "image": "/mr27/collage-02.webp",
        "color": "#E790BB",
        "text": "dark"
      },
      {
        "n": "2",
        "date": "Sat Jan 2",
        "limb": "Dhyāna",
        "med_title": "The unbroken stream",
        "sutra": "tatra pratyayaikatānatā dhyānam",
        "ref": "Yoga Sūtra 3.2",
        "med_text": "When returning stops being effort, dhāraṇā becomes dhyāna: “a single, continuous extension of awareness there.” The commentary describes a stream of like moments of awareness that no other kind of thought breaks into.",
        "tradition": "Buddhist traditions",
        "lecture_title": "Calm and insight",
        "lecture_text": "Śamatha and vipaśyanā, and the four jhānas (jhāna is the Pali form of dhyāna). How Buddhist meditation shares Patañjali’s vocabulary, and where it disagrees about what meditation reveals.",
        "lecture_time": "5pm ET",
        "image": "/mr27/collage-04.webp",
        "color": "#93BADB",
        "text": "dark"
      },
      {
        "n": "3",
        "date": "Sun Jan 3",
        "limb": "Samādhi",
        "med_title": "Only the object shines",
        "sutra": "tad evārthamātranirbhāsaṃ svarūpaśūnyam iva samādhiḥ",
        "ref": "Yoga Sūtra 3.3",
        "med_text": "Samādhi is “that same meditation, when only the object shines forth, as if empty of its own form.” The sense of doing the meditation drops away. We look at what the “as if” (iva) is doing, and why the tradition never says the self simply vanishes.",
        "tradition": "Christian contemplation",
        "lecture_title": "Prayer without images",
        "lecture_text": "From the Desert Fathers to The Cloud of Unknowing: contemplative prayer as a letting go of thoughts and images, read alongside samādhi “as if empty of its own form.”",
        "lecture_time": "",
        "image": "/mr27/collage-05.webp",
        "color": "#16151B",
        "text": "light"
      },
      {
        "n": "4",
        "date": "Mon Jan 4",
        "limb": "Saṃyama",
        "med_title": "The three held as one",
        "sutra": "trayam ekatra saṃyamaḥ · tajjayāt prajñālokaḥ",
        "ref": "Yoga Sūtra 3.4–5",
        "med_text": "“The three on a single object is saṃyama,” literally a “holding together.” Mastering it, Patañjali says, brings the light of insight (prajñāloka). We practise the three as one movement.",
        "tradition": "Meditation and the modern mind",
        "lecture_title": "Attention, then and now",
        "lecture_text": "What today’s research on attention and mind-wandering can and can’t tell us about saṃyama. An opening to Wisdom School’s 2027 theme, The Attention Project.",
        "lecture_time": "",
        "image": "/mr27/collage-07.webp",
        "color": "#78B5B0",
        "text": "dark"
      },
      {
        "n": "5",
        "date": "Tue Jan 5",
        "limb": "Recognition",
        "med_title": "The supreme meditation",
        "sutra": "yogena yogo jñātavyaḥ",
        "ref": "Yoga Bhāṣya on 3.6",
        "med_text": "We close with a dhāraṇā from the Vijñāna Bhairava, practised as recognition rather than effort, and with the commentary’s advice for the year ahead: “yoga is known through yoga.”",
        "tradition": "Kashmir Śaivism",
        "lecture_title": "Meditation as recognition",
        "lecture_text": "How Abhinavagupta and Kṣemarāja reread the limbs of yoga, and why the Pratyabhijñā tradition treats the goal of meditation as something recognized, not produced.",
        "lecture_time": "",
        "image": "/mr27/collage-03.webp",
        "color": "#EFB399",
        "text": "dark"
      }
    ]
  },
  "limbs": {
    "image": "/mr27/collage-09.webp",
    "image_alt": "Three collage panels: a target on pink, a seated sage on blue, and gold leaf",
    "captions": [
      {
        "term": "Dhāraṇā",
        "meaning": "concentration"
      },
      {
        "term": "Dhyāna",
        "meaning": "meditation"
      },
      {
        "term": "Samādhi",
        "meaning": "absorption"
      }
    ],
    "heading": "Three limbs. One practice.",
    "body": "*Dhāraṇā* comes from *√dhṛ*, to hold. *Dhyāna* from *√dhyai*, to contemplate. *Samādhi* is a “placing together,” and *saṃyama* a “holding together.” Concentration that deepens becomes meditation; meditation that deepens becomes absorption.\n\nPatañjali calls these the *inner* limbs, then says that even they are outer compared with seedless (*nirbīja*) samādhi (*Yoga Sūtra* 3.8). In Kashmir, Kṣemarāja rewrote each limb as a mode of recognition: samādhi is not something you build but something you recognize. [Read more in Tarka →](https://read.tarkajournal.com/p/patanjalis-eight-limbs-are-only-one)"
  },
  "teachers": {
    "label": "Your teachers",
    "heading": "Nine teachers, five traditions.",
    "intro": "The symposium is led by Embodied Philosophy faculty and friends, each bringing a lineage and a way of sitting. More teachers may be announced.",
    "image": "/mr27/collage-10.webp",
    "list": [
      {
        "name": "Edwin Bryant",
        "role": "Professor Emeritus of Indian Religion and Philosophy, Rutgers",
        "bio": "Scholar of Hindu philosophy and the yoga tradition, best known to practitioners for his translation of and commentary on the Yoga Sūtras of Patañjali, drawn from the classical commentaries.",
        "photo": ""
      },
      {
        "name": "Reggie Hubbard",
        "role": "Founder, Active Peace",
        "bio": "Yoga and meditation teacher and former political strategist (BA in philosophy, Yale) who has taught Members of Congress, their staff and people from all walks of life to make well-being a foundation, not an afterthought.",
        "photo": ""
      },
      {
        "name": "Dr. James Bae",
        "role": "Tibetan yoga & Buddhist meditation",
        "bio": "Doctor of Chinese medicine, author and researcher, authorized to teach Tibetan yoga in several Buddhist lineages. Leads retreats in the US and abroad on the inner yogas, such as tummo and tsalung trulkhor.",
        "photo": ""
      },
      {
        "name": "Mary Reilly Nichols",
        "role": "Senior yoga and meditation teacher",
        "bio": "Yoga teacher and contemplative guide with decades of experience in the Bhagavad Gītā, Tantra and cross-traditional mysticism.",
        "photo": ""
      },
      {
        "name": "Floss Harry",
        "role": "Faculty, Meditation Mondays",
        "bio": "Yoga teacher and embodied philosophy facilitator (MPhil, Cambridge) who approaches philosophy as lived practice, drawing on the wisdom traditions of East and West. Leads the Somatic stream of Meditation Mondays.",
        "photo": ""
      },
      {
        "name": "Nataraj Chaitanya",
        "role": "Faculty, Wisdom School & Sādhana School",
        "bio": "Has led retreats, kīrtans and teacher trainings for more than twenty years. A formal initiate and custodian of the meditation tradition of Bhagavan Nityananda of Ganeshpuri; based in Melbourne.",
        "photo": ""
      },
      {
        "name": "Dr. Joe Loizzo",
        "role": "Academic Director, Nalanda Institute for Contemplative Science",
        "bio": "Psychiatrist, Buddhist scholar and contemplative teacher at Weill Cornell Medicine, who has spent decades bridging the Indic and Buddhist contemplative traditions with modern mind science.",
        "photo": ""
      },
      {
        "name": "Dr. Abha Rajbhandari",
        "role": "Faculty, Meditation Mondays",
        "bio": "Leads the Neuroscience & Yoga stream of Meditation Mondays, teaching what attention, breath and stillness do in the nervous system, and how to use them.",
        "photo": ""
      },
      {
        "name": "Tova Olsson",
        "role": "Founder, Saraswati Studies",
        "bio": "Scholar of religion, author and yoga teacher with over twenty years in education. Author of Yoga and Tantra: History, Philosophy and Mythology, and co-teacher of our Navarātri immersion in the Devī Gītā.",
        "photo": ""
      }
    ]
  },
  "source": {
    "label": "The source",
    "heading": "Six sūtras that hold the whole practice.",
    "list": [
      {
        "ref": "3.1",
        "sanskrit": "deśabandhaś cittasya dhāraṇā",
        "english": "Dhāraṇā is binding the mind to a place."
      },
      {
        "ref": "3.2",
        "sanskrit": "tatra pratyayaikatānatā dhyānam",
        "english": "Dhyāna is the unbroken extension of awareness there."
      },
      {
        "ref": "3.3",
        "sanskrit": "tad evārthamātranirbhāsaṃ svarūpaśūnyam iva samādhiḥ",
        "english": "Samādhi is that same meditation, when only the object shines forth, as if empty of its own form."
      },
      {
        "ref": "3.4",
        "sanskrit": "trayam ekatra saṃyamaḥ",
        "english": "The three on a single object is saṃyama."
      },
      {
        "ref": "3.5",
        "sanskrit": "tajjayāt prajñālokaḥ",
        "english": "From mastering it comes the light of insight."
      },
      {
        "ref": "3.6",
        "sanskrit": "tasya bhūmiṣu viniyogaḥ",
        "english": "It is applied in stages."
      }
    ],
    "note": "Translations by Embodied Philosophy.",
    "image": "/mr27/collage-08.webp",
    "image_alt": "A collage of a tree of the subtle body rooted in two hands"
  },
  "quote": {
    "text": "Yoga is known through yoga. Yoga arises from yoga. Whoever is attentive in yoga delights in yoga for a long time.",
    "cite": "Yoga Bhāṣya on Yoga Sūtra 3.6"
  },
  "join": {
    "label": "Pay what you can",
    "heading": "No one is kept out by price.",
    "intro": "A set price keeps out exactly the people a new-year practice is for. So we ask everyone to give what’s true for them, and trust that it balances out. Every teacher who leads a session is paid for their time.",
    "tiers": [
      {
        "name": "Scholarship seat",
        "price": "$108",
        "text": "Covers your place and helps fund a scholarship seat in Sādhana School.",
        "suggested": false
      },
      {
        "name": "Sharing",
        "price": "$54",
        "text": "Covers your place and helps cover someone else’s.",
        "suggested": false
      },
      {
        "name": "Your place",
        "price": "$27",
        "text": "Covers your own place and pays the teachers for their time.",
        "suggested": true
      },
      {
        "name": "Whatever you can",
        "price": "Any",
        "text": "Including nothing. If you can’t give this year, please come anyway.",
        "suggested": false
      }
    ],
    "cta_label": "Save your place — choose your amount",
    "note": "Choose your amount when you register. Everyone receives all ten sessions."
  },
  "next": {
    "label": "After the five days",
    "heading": "Keep the resolution.",
    "list": [
      {
        "title": "Meditation Pass",
        "text": "Meditation Mondays, live every week with Embodied Philosophy faculty, plus the replays.",
        "href": "/meditation-pass"
      },
      {
        "title": "Wisdom School",
        "text": "2027 is The Attention Project: a year of study on the faculty this week trains, plus Meditation Mondays.",
        "href": "/wisdom-school"
      },
      {
        "title": "Sādhana School",
        "text": "For those ready to go deeper. The Winter term, The Many Faces of Kālī, begins January 27.",
        "href": "/sadhana-school"
      }
    ]
  },
  "faq": {
    "heading": "Questions",
    "items": [
      {
        "q": "Do I need experience with meditation?",
        "a": "None. The meditations are guided from the beginning and build on one another, and every Sanskrit term in the lectures is translated and explained. Long-time practitioners will find plenty to go deeper with."
      },
      {
        "q": "Do I have to come to both sessions each day?",
        "a": "No. Come to whichever you can. Many people sit the meditation live and watch the lecture later. Every session is recorded, and the replays stay in your dashboard."
      },
      {
        "q": "When are the sessions?",
        "a": "Daily from Friday, January 1 to Tuesday, January 5, 2027, live on Zoom. Each day’s meditation is at 9am ET and the lecture at 2pm ET, with two exceptions: on Friday, January 1, the lecture is at 9am ET and the meditation at 2pm ET, and on Saturday, January 2, the lecture is at 5pm ET. How to join comes in your confirmation email."
      },
      {
        "q": "How does “pay what you can” work?",
        "a": "You choose your amount when you register, and it can be nothing. The suggestions are a guide: $27 covers your own place, and anything above that helps someone else take part. Everyone receives all ten sessions."
      },
      {
        "q": "Why a symposium?",
        "a": "The Greek symposion meant “drinking together.” Ours is a gathering to sit and think together: a practice each morning of the new year, and a conversation across the traditions that have mapped the same inner territory."
      },
      {
        "q": "What if it isn’t right for me?",
        "a": "If you gave a contribution and want it back, write to hello@embodiedphilosophy.com within 30 days and we’ll refund it within 5 business days."
      }
    ]
  },
  "closing": {
    "sanskrit": "trayam ekatra saṃyamaḥ",
    "heading": "Three limbs. One point. A whole year.",
    "cta_label": "Save your place"
  }
};
export default DEFAULTS;
