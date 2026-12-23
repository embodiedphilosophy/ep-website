// The art of each SLBT Workshop part (audit step 6, commit 1: docs/course-system/step-6-slbt-eight-parts-design.md section 3.3), keyed by the part's frozen id.
// A COPY of what SESSIONS (components/opensessions/data.js) holds today, so the parts can be read without SESSIONS. Nothing reads it yet except the
// one-course loader (lib/course.js), which is switched off (SLBT_ONE_COURSE). scripts/lp-test/slbt-one-course.mjs fails if a field here ever differs
// from SESSIONS: while both exist, fix both. The part's title, dates, teachers and frozen purchase names are in data/slbt-parts.json (the same file as in ep-ops).
export const PART_ART = {
  'part-1': { img: 'yogi-padmasana', alt: 'Kalighat painting of a yogi seated in padmāsana', ground: '#20302A', deva: 'आसन', term: 'āsana',
    competency: 'Subtle attunement & energetic literacy', thread: 'Introduces the ajapā-haṃsa: noticing, not commanding.' },
  'part-2': { img: 'woman-music', alt: 'Kalighat painting of a woman playing a stringed instrument', ground: '#A5432A', deva: 'रस', term: 'rasa',
    competency: 'Philosophical grounding & transmission', thread: 'The fruit is camatkāra and vismaya (Śivasūtra 1.12), not calm.' },
  'part-3': { img: 'parrot', alt: 'Kalighat painting of a parrot', ground: '#6B4E1F', deva: 'हंस', term: 'haṃsa',
    competency: 'Ethical speech & cultural responsibility', thread: 'Teaching the haṃsa without Sanskrit.' },
  'part-4': { img: 'shyamakanta-tiger', alt: 'Kalighat painting of a man wrestling a tiger', ground: '#1E1A14', deva: 'विवेक', term: 'viveka',
    competency: 'Relational pedagogy & language ethics', thread: 'Transference and longing, savoured not grasped.' },
  'part-5': { img: 'savitri-yama', alt: 'Kalighat painting of Sāvitrī pleading with Yama', ground: '#34383A', deva: 'काल', term: 'kāla',
    competency: 'Embodied observation & holding intensity', thread: 'Breath as time, kalayan jagat (Svacchandatantra 7.146); when to refer.' },
  'part-6': { img: 'yogi-shiva', alt: 'Kalighat painting of a yogi', ground: '#83341F', deva: 'शक्तिपात', term: 'śaktipāta',
    competency: 'Thresholds, rituals & curriculum design', thread: 'Ritual and upadeśa; the āṇava, śākta, śāmbhava arc.' },
  'part-7': { img: 'two-lovers', alt: 'Kalighat painting of two figures', ground: '#39432C', deva: 'स्वातन्त्र्य', term: 'svātantrya',
    competency: 'Institutional structures, consent & community', thread: 'Consent and dependency in the room.' },
  'part-8': { img: 'mirror', alt: 'Kalighat painting of a woman holding a mirror', ground: '#5B2B36', deva: 'प्रसिद्धि', term: 'prasiddhi',
    competency: 'Lineage-informed creativity & teaching integrity', thread: 'A voice of one’s own, rooted in the teachings.' },
};
