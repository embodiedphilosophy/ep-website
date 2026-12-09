// The page's words, pictures, prices and links: what it shows until it is saved in Ops (Programs → The Many Faces of Kālī →
// Landing page). Once saved there, the "Site Landing Pages" row wins, section by section (lib/lp/content.js).
// Art: 19th-century Kalighat paintings of Kālī, Cleveland Museum of Art, Open Access (CC0), served from the museum's CDN.
const CMA = id => `https://openaccess-cdn.clevelandart.org/${id}/${id}_web.jpg`;

const DEFAULTS = {
  meta: {
    title: 'The Many Faces of Kālī: A Winter Sādhana — Sādhana School — Embodied Philosophy',
    description: 'Eight live Wednesday sessions, January 27 – March 17, 2027, with scholars, practitioners and devotees of the Goddess Kālī: worship, history, tantra, devotion and philosophy.',
    image: CMA('2003.110.a'),
  },
  checkout: { key: 'sadhanaWinter', url: 'https://ss.embodiedphilosophy.com/checkout/sadhana-school-winter' },
  hero: {
    eyebrow: 'Sādhana School · Winter 2027',
    title: 'The Many Faces of Kālī',
    subtitle: 'An eight-week sādhana with the fierce Mother. Scholars, practitioners and devotees each show you a different face of her: in the temple, in the texts, in the tantras, in devotion and in philosophy.',
    schedule: '8 live sessions · Wednesdays, January 27 – March 17, 2027 · 9am ET',
    note: 'Live on Zoom, with recordings of every session.',
    cta_label: 'Join the Winter sādhana — $497',
    cta2_label: 'See the eight sessions',
    cta2_href: '#sessions',
    image: CMA('2003.110.a'),
    image_alt: 'Kalighat painting of the Goddess Kālī, black-faced with a long red tongue, a garland of heads and four arms',
  },
  intro: {
    eyebrow: 'The season',
    heading: 'She is never only one thing',
    body: 'Kālī is the goddess most people think they already know. She’s dark, wild, garlanded with skulls and standing on Śiva. Look closer and she turns into many goddesses. She’s a living presence in daily pūjā. She has a long history running through India’s goddess traditions. In the tantras she is a principle of consciousness itself. To her devotees she’s a mother who is close and loved, and to philosophers she’s a way of thinking about time, death and what is real.\n\nThis winter we spend eight weeks with each of these faces in turn. Every week has a different teacher: a scholar who has spent years with her texts, or a practitioner who worships her every day. Between sessions you keep up a daily practice, so what you learn about the goddess becomes something you live with.',
    gallery: [
      { src: CMA('2003.110.a'), alt: 'Kalighat painting of the Goddess Kālī, black-faced with a long red tongue, a garland of heads and four arms' },
      { src: CMA('1980.216.a'), alt: 'Kalighat painting of Kālī, blue-skinned and four-armed, dancing on Śiva' },
      { src: CMA('1980.216.b'), alt: 'Kalighat painting of Kālī enshrined, with a garland of heads, on a yellow ground' },
      { src: CMA('2003.110.b'), alt: 'Kalighat painting of Kālī standing on Śiva against a yellow ground' },
      { src: CMA('2003.163'), alt: 'Kalighat painting of the face of Kālī as worshipped at the Kalighat temple' },
    ],
  },
  sessions: {
    eyebrow: 'The eight sessions',
    heading: 'Eight Wednesdays with the Mother',
    intro: 'Tova Olsson and Nataraj Chaitanya guide the season, opening and closing it together. In between, a different teacher each week shows you another of her faces.',
  },
  teachers: {
    eyebrow: 'Your teachers',
    heading: 'Scholars, practitioners and devotees',
    list: [
      { name: 'Tova Olsson', role: 'Season guide · Founder, Saraswati Studies', bio: 'A scholar of religion, author and yoga teacher with more than twenty years of experience in education. Tova holds an MA in Religious Studies from the University of Gothenburg and is completing a PhD at Umeå University. She lectures internationally on the history, philosophy and mythology of yoga and tantra, and is the author of Yoga and Tantra: History, Philosophy and Mythology (Motilal Banarsidass).' },
      { name: 'Nataraj Chaitanya', role: 'Season guide · Sādhana School', bio: 'Nataraj teaches with Jacob in Sādhana School, bringing the devotional heart of the tradition to the school: hymn, bhakti and a lived relationship with the Goddess.' },
      { name: 'Bihani Sarkar', role: 'Senior Lecturer, Lancaster University', bio: 'A historian of early Indian religion and literature who works with Sanskrit, Prakrit and Bengali sources. Her first book, Heroic Shāktism (OUP), traces the cult of the Great Goddess in early Indian kingship. She was previously Departmental Lecturer in Sanskrit at Oxford, and has discussed Kālī on BBC Radio 4’s In Our Time.' },
      { name: 'Jacob Kyle', role: 'Founding Director, Embodied Philosophy', bio: 'Meditation teacher, writer and philosophy educator. Jacob is a doctoral student at the University of Oxford, researching Pratyabhijñā philosophy, and a devoted practitioner of the Śaiva-Śākta darśana.' },
      { name: 'Josseff', role: 'Skanda Vale', bio: 'A practitioner at Skanda Vale, the ashram in Wales whose temple to the Divine Mother keeps a twice-daily pūjā to Kālī.' },
    ],
  },
  included: {
    eyebrow: 'What’s included',
    heading: 'A season of study and practice',
    items: [
      'Eight live sessions, each two and a half hours, on Wednesdays at 9am ET',
      'Recordings of every session, posted to the Winter space',
      'The Winter space in the Sādhana School community, with study pods and discussion',
    ],
    body: 'It’s for practitioners who feel drawn to Kālī and want more than the iconography. It’s for students of Tantra and the Śākta traditions who want to learn from people who know the texts. And it’s for anyone who wants a structured season of practice through the darkest months of the year. You don’t need any background, just a willingness to practise.',
    image: CMA('1980.216.a'),
    image_alt: 'Kalighat painting of Kālī, blue-skinned and four-armed, dancing on Śiva',
  },
  join: {
    eyebrow: 'Join',
    heading: 'Join for Winter, or for the rest of the year',
    plans: [
      { name: 'Winter only', price: '$497', badge: '', cta_label: 'Join the Winter sādhana', cta_url: '',
        features: ['Eight live sessions, January 27 – March 17', 'Recordings of every session', 'The Winter community space'] },
      { name: 'The rest of the year', price: '$1,497', badge: 'Best value', cta_label: 'Join for the year from Winter', cta_url: 'https://ss.embodiedphilosophy.com/checkout/sadhana-school-join-winter',
        features: ['Winter 2027: The Many Faces of Kālī', 'Spring 2027: Poetry as Philosophy', 'Summer 2027: Being With the Heart', 'Fall 2026: The Heart of Recognition, on demand'] },
    ],
    note: 'Refund requests within 30 days are honored in full. [Read more about Sādhana School](/sadhana-school).',
  },
  faq: {
    heading: 'Questions',
    items: [
      { q: 'What if I can’t make Wednesdays live?', a: 'Every session is recorded and posted to the Winter space in the Sādhana School community, so you can follow at your own pace.' },
      { q: 'Do I need to have taken the Fall semester?', a: 'No. Winter stands on its own. No Sanskrit or prior study is needed.' },
      { q: 'Is this a devotional course or an academic one?', a: 'Both, deliberately. That’s the point of “many faces”: you’ll learn from scholars who have spent careers with her texts and from practitioners who worship her every day.' },
      { q: 'What if it isn’t right for me?', a: 'Refund requests within 30 days of purchase are honored in full. Write to hello@embodiedphilosophy.com.' },
    ],
  },
  closing: {
    mantra: 'oṃ krīṃ kālikāyai namaḥ',
    heading: 'Eight weeks with the Mother.',
    text: 'Spend the darkest months of the year with the goddess of time.',
    cta_label: 'Join the Winter sādhana',
    credits: 'Paintings: Kalighat, Kolkata, c. 1890. The Cleveland Museum of Art, Open Access (CC0).',
  },
};
export default DEFAULTS;
