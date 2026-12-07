// The page's own words for each session. The list itself (dates, titles, teachers, order) is read from Ops
// (Programs → The Many Faces of Kālī → Sessions); a description written in Ops' Modules replaces the one here.
// Each entry is found by its title, so moving a session in Ops carries its description with it.
const WORDS = [
  [/bengal/i, 'The Bengali Śākta poets, Rāmprasād among them, and the Mother as someone close and loved.'],
  [/devotion/i, 'Hymns, bhakti for the Mother, and what it means to live every day with a fierce goddess.'],
  [/who is|introduction|opening/i, 'Who Kālī is, how the sādhana is set up, and the practice that runs through the season.'],
  [/practitioner/i, 'How Kālī is worshipped now, from inside a living tradition of twice-daily pūjā at Skanda Vale, with a first look at an untranslated tantra he is working on.'],
  [/origin/i, 'Where Kālī comes from in the texts, and how she grows out of the wider Śākta and goddess traditions. The historical map for the rest of the season.'],
  [/tant/i, 'The goddess as a tantric principle: how the Tantric traditions understand Kālī, and what their teachings open up for practice.'],
  [/philosoph/i, 'The goddess as a metaphysical idea, and what the non-dual Śākta-Śaiva philosophers saw in her.'],
  [/closing/i, 'Bringing the season together, students’ reflections, and the hand-off to Spring.'],
];
const wordsFor = title => WORDS.find(([re]) => re.test(title))?.[1];

// Used only when Ops can't be read
const FALLBACK = [
  ['1', 'Wed Jan 27', 'Opening', 'Tova & Nataraj'], ['2', 'Wed Feb 3', 'The practitioner’s way in', 'Josseff Howells'],
  ['3', 'Wed Feb 10', 'Origins and evolution', 'Bihani Sarkar'], ['4', 'Wed Feb 17', 'Devotion as practice', 'Nataraj Chaitanya'],
  ['5', 'Wed Feb 24', 'Bengal and devotion', ''], ['6', 'Wed Mar 3', 'The tantric Kālī', 'Tova Olsson'],
  ['7', 'Wed Mar 10', 'Kālī as a philosophical principle', 'Jacob Kyle'], ['8', 'Wed Mar 17', 'Closing', 'Tova & Nataraj'],
].map(([n, day, title, teachers]) => ({ n, day, title, teachers, summary: '' }));

// Ops' sessions (or null when Ops can't be read) → [n, date, title, lead, desc], the shape the session cards draw
export function cardsFor(fromOps) {
  const list = fromOps || FALLBACK;
  return list.map((s, i) => {
    // A session with no module title yet: the last is the closing; any other keeps a plain "Session n"
    const title = s.title || (i === list.length - 1 ? 'Closing' : `Session ${s.n}`), w = wordsFor(title);
    return [s.n, s.day, title, s.teachers || 'Guest teacher to be announced', s.summary || w || ''];
  });
}

