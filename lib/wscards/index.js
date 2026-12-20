// Wisdom School 2027 card art in the Attention Project look (warm paper, ink, one vermilion accent, a scientific plate
// and the red focus ring). The words are never baked into a picture: /api/card/wisdom draws each card when asked, from
// Ops: the month's lecture (Public Title, Public Note) in the Master Schedule, else that month in Content → Website →
// Annual themes, else the wording below. Only the plate and its credit are chosen here, one per month.
import { getThemes, withLectures } from '@/lib/themes';
import { loadRows } from '@/lib/events';

export const MOVEMENTS = ['I · Gathering the Mind', 'II · The Heart of Attention', 'III · Attention Between Us', 'IV · Awareness Itself'];

// month 1–12: [plate, credit, fallback title, fallback question]
export const MONTHS = [
  ['duck', 'Duck or rabbit? Popular Science Monthly (1899)', 'The Scattered Mind', 'Where did my attention go?'],
  ['hooke', 'Robert Hooke, eyes of a drone fly, Micrographia (1665)', 'The Attention Economy', 'Who is harvesting my attention?'],
  ['galileo', 'Galileo, the Moon, Sidereus Nuncius (1610)', 'Dhāraṇā: Learning to Hold', 'Can I stay with one thing?'],
  ['saturn', 'Trouvelot, The Planet Saturn (1874)', 'The Wandering Mind', 'What does the mind find when it strays?'],
  ['seurat', 'Georges Seurat, Aman-Jean (1882–83)', 'Attention as Love', 'What does it mean to truly attend to another?'],
  ['obscura', 'The camera obscura, engraving', 'Returning to the Senses', 'What is actually here?'],
  ['kircher', 'Athanasius Kircher, Phonurgia Nova (1673)', 'Deep Listening', 'What do I hear when I stop speaking?'],
  ['lacemaker', 'Johannes Vermeer, The Lacemaker (c. 1669–71)', 'Attention Between Us', 'How do we attend together?'],
  ['orion', 'Trouvelot, The Great Nebula in Orion (1875)', 'Attending to the World', 'What is the world asking of my attention?'],
  ['astronomer', 'Johannes Vermeer, The Astronomer (1668)', 'Awareness of Awareness', 'Who is paying attention?'],
  ['duck', 'Duck or rabbit? Popular Science Monthly (1899)', 'Distraction as Doorway', 'What if every distraction leads home?'],
  ['eye', 'The eye, 17th-century engraving', 'The Attentive Life', 'How do I live what I have learned?'],
];
export const YEAR_CARD = { plate: 'eye', credit: 'The eye, 17th-century engraving' };

const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// The picture's address. `v` changes the address when the words change, so a renamed lecture never shows a cached card.
export const cardUrl = (year, month, title = '') => {
  let h = 0; for (const ch of `${year}${month}${title}`) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return `/api/card/wisdom?y=${year}&m=${month}&v=${h.toString(36)}`;
};

// What a card says. month 0 is the year card.
export async function cardWords(year, month) {
  const t = await getThemes().then(async r => withLectures(r, (await loadRows().catch(() => [])).filter(e => e.program === 'wisdom'))).catch(() => null);
  const theme = t?.themes?.find(x => x.year === year);
  const name = theme?.title || 'The Attention Project';
  if (!month) return { top: `Wisdom School · ${year}`, title: 'Take back your attention.', question: 'Twelve lectures, twelve questions, one faculty: attention.', foot: `● ${name} · Jan – Dec ${year}`, ...YEAR_CARD };
  const [plate, credit, title0, q0] = MONTHS[month - 1];
  const m = theme?.months?.find(x => String(x.month).slice(0, 3).toLowerCase() === MON[month - 1]);
  const n = String(month).padStart(2, '0');
  return {
    top: `Wisdom School · Lecture ${n} of 12 · ${MON[month - 1].replace(/^./, c => c.toUpperCase())}`,
    title: m?.title || title0, question: m?.question || q0,
    foot: `● Movement ${MOVEMENTS[Math.floor((month - 1) / 3)]}`, plate, credit,
  };
}
