// The Wisdom School page's own words: what it shows until they're saved in Ops (Programs → Wisdom School → any monthly lecture or
// workshop → Landing page). Once saved there, the "Site Landing Pages" row (slug wisdom-school) wins, section by section
// (lib/lp/content.js). Prices, the library's hours, the sessions, the annual themes, the pathways and the faculty stay live from
// the sheets: in any text, {wisdomYear}, {wisdomMonthly}, {wisdomPlusYear}, {wisdomPlusMonthly}, {meditationMonthly},
// {meditationYearly}, {dropin} become today's price and {hours} the library's hours.
const DEFAULTS = {
  layout: 'school',
  meta: {
    title: 'Wisdom School — Embodied Philosophy',
    description: 'A weekly live meditation, a monthly lecture, seasonal workshops and, with Wisdom School Plus, the archive of every learning pathway and our certificate programs.',
  },
  hero: {
    eyebrow: 'Membership',
    title: 'Wisdom School',
    lede: 'Contemplative study for modern life. A live meditation every week, a lecture every month, and seasonal workshops. With Wisdom School Plus, add every learning pathway, our certificate programs and continuing-education certificates.',
    cta_label: 'Join Wisdom School — from {wisdomYear}/yr',
    cta2_label: 'Just the meditations — {meditationMonthly}/mo',
  },
  lead: {
    // The event-led hero at the top (components/WisdomLead.js). It shows the next lecture or seminar from the Master Schedule,
    // or the one a monthly ad names (?event=the-scattered-mind). {kind} {title} {date} {month} are filled per session; the
    // ticket button and the "two ways" cards appear only when the session has a Registration URL (its one-time ticket).
    // The Attention Project header (2027). The theme line and headline stay all year; the month block below them follows
    // the next session. {n} = lectures already on demand, {lectures}/{are} agree with it, {theme} = the year's title.
    // The line above the headline. {year} = the theme's year, {theme} = its title
    top_label: 'Wisdom School · {year} · {theme}',
    headline: 'Take back your <em>attention.</em>',
    tagline: '',
    member_cta: 'Join for the year',
    ticket_cta: 'Reserve this {kind} only',
    see_year: 'See the year',
    catch_first: 'You’re right on time: the year begins with this lecture. Join now and you’re in from the very first session.',
    catch_mid: 'Joining now? You haven’t missed a thing. Each month stands on its own, and the {n} earlier {lectures} {are} waiting on demand:',
    catch_last: 'The final month. Join now and the whole year is yours on demand, from',
    kicker_lecture: 'Live lecture · Wisdom School · {month}',
    kicker_seminar: 'Weekend seminar · Wisdom School',
    dek: 'A live lecture every month, Meditation Mondays every week and seasonal seminars, all recorded.',
    where: 'Live on Zoom · recorded',
    strip_line: 'Part of Wisdom School',
    ticket_label: 'Reserve your seat',
    join_label: 'Join Wisdom School to attend',
    alt_label: 'Or get this and every session this year →',
    trust: 'Part of Wisdom School · 100,000+ in the Embodied Philosophy community since 2015',
    passed_replay: 'has already taken place. Members can watch the recording now.',
    passed_soon: 'has already taken place. The recording comes with Wisdom School.',
    passed_link: 'Join to watch →',
    ways_eyebrow: 'Two ways to be there',
    ways_heading: 'Come for one evening, or stay for the year.',
    ticket_kicker: 'Just this {kind}',
    ticket_items: ['The live {kind} on Zoom, {date}', 'Your link by email before it starts'],
    ticket_button: 'Reserve one seat',
    // Added under ticket_items when the ticket is sold on our own Stripe checkout ({days}: data/lecture-tickets.json replay_days)
    ticket_replay_item: 'The recording for {days} days afterwards',
    // Shown in the ticket card while a session has no Registration URL yet
    ticket_soon: 'Single tickets for this {kind} open soon. Members are already in.',
    ticket_soon_button: 'Tickets open soon',
    member_badge: 'Best value',
    member_kicker: 'This {kind} + the whole year',
    member_items: ['{title}, live', 'A live lecture every month', 'Quarterly weekend seminars', 'Every Meditation Monday', 'The year’s recordings on demand', 'A starter learning pathway'],
    // Optional line under the membership card, e.g. a ticket-credit offer once there's a coupon for it. Empty hides it.
    credit_note: '',
    member_button: 'Join Wisdom School',
  },
  // The upcoming lectures, a sideways-scrolling row under "We are living through a famine of attention": every coming
  // lecture and seminar from the Master Schedule (title, question, teacher, Summary). The words below replace the sheet's for
  // the one session `match` names (its date, E### or title slug). Photos come from the Teachers tab, else `image`.
  feature: {
    eyebrow: 'Upcoming lectures',
    heading: 'The months <em>ahead</em>.',
    match: '2027-01-12',
    title: 'The Scattered Mind in the <em>Modern World</em>',
    teacher: 'Dr. Joe Loizzo',
    role: 'Psychiatrist, Buddhist scholar and founder of the Nalanda Institute for Contemplative Science',
    image: '/img/wisdom-2027/joe-loizzo.webp',
    summary: [
      'Why does the mind keep slipping away from the life in front of it? Dr. Joe Loizzo opens the Attention Project by laying the oldest maps of distraction beside the newest. Yoga’s account of the restless mind and the Buddhist image of the “monkey mind” sit next to what neuroscience now tells us about mind-wandering, stress and the brain’s default network.',
      'From there he asks what screens, feeds and constant alerts are doing to a nervous system that was already inclined to scatter, and why the contemplative traditions treat noticing that scatter as the first real act of practice. The evening closes with a short guided practice for gathering the mind, and time for your questions.',
    ],
  },
  // The sections below the hero (the evergreen design). Words only: sessions, months, prices, pathways and faculty are live.
  // ——— The Attention Project sections (2027). Numbered labels are part of the design.
  quotes: { label: 'From our students', items: ['The teachers have an encouraging style that invites me to open.|Jonah', 'I can be in a relationship with this life and its source in a profound, intimate way.|Turiya'] },
  why: {
    eyebrow: '01 — Why this year',
    heading: 'We are living through a <em>famine</em> of attention.',
    lead: 'Our attention is mined, sold and splintered by design. Feeds are built to keep us scrolling, notifications cut the day into fragments, and more and more of our thinking is handed to machines. What we lose is not only focus. It is presence, intimacy, and the capacity to be moved by what is in front of us.',
    body: ['The contemplative traditions saw this coming. Long before the smartphone, yogis, monks, Stoics and Sufis described the restless mind with startling precision, and developed exact methods for gathering it: dhāraṇā, holding the mind in one place; prosochē, the Stoic discipline of attention; the prayer of the heart; mindful noticing.', 'In 2027 our theme is attention. Not attention as a productivity hack, but as the root of every contemplative path, the place where perception, ethics and love begin.'],
    quote: 'Attention is the natural prayer of the soul.', quote_by: '— Nicolas Malebranche, 17th century',
  },
  cultivate: {
    eyebrow: '02 — What you’ll cultivate',
    heading: 'A year spent training the faculty everything else depends on.',
    items: ['A daily meditation practice, guided each week by experienced teachers', 'The capacity to hold your attention, and to return when it wanders, without self-judgment', 'Fluency in how yoga, Buddhism, Stoicism, mystical Christianity, Sufism and neuroscience understand the mind', 'Freedom from the pull of the attention economy, without leaving the world', 'Deeper listening in your relationships, your work and your creative life', 'A way to meet boredom, distraction and restlessness as doorways rather than failures', 'Kindred spirits who take the inner life seriously', 'Every session recorded, so the year fits around a householder life'],
  },
  who: {
    eyebrow: '03 — Who it’s for',
    heading: 'For people whose inner life needs structure, not spectacle.',
    body: ['Wisdom School is for seekers drawn to meditation, philosophy and the world’s wisdom traditions who want a coherent path rather than scattered insights, and depth without dogma. You may already feel the cost of a distracted life, but lack the practices, language and companionship to live differently.', 'It fits around householder life: work, relationships and everything else that asks for your attention.'],
    yes_label: 'This is for you if', yes: ['you want a steady practice, not a peak experience', 'you are curious how different traditions train the mind', 'you want to stay engaged with the world, not retreat from it'],
    no_label: 'It isn’t for you if', no: ['you are looking for quick fixes or instant enlightenment', 'you want spiritual entertainment or constant novelty', 'you want practices that bypass the complexity of real life'],
  },
  how: {
    eyebrow: '04 — How the year works', heading: 'A rhythm for the whole year.',
    aside: 'Join in any month. Everything you missed is waiting on demand.',
    cards: ['Weekly|Meditation Mondays|A live guided meditation every Monday at 12pm ET, led by experienced teachers.', 'Monthly|Twelve lectures|One question to live with each month, explored across traditions by faculty and guests.', 'Quarterly|Weekend seminars|Longer experiential immersions that build your toolkit of contemplative methods.', 'Always|On demand|Every session recorded, plus a starter Learning Pathway, Meditation for Real Life.'],
  },
  movements: {
    // One line per movement: Roman numeral|name|months. The months themselves come from the lectures and the Annual Themes tab.
    items: ['I|Gathering the Mind|January – March', 'II|The Heart of Attention|April – June', 'III|Attention Between Us|July – September', 'IV|Awareness Itself|October – December'],
    // A short description under each month (Mon|text), until the lecture has its own Summary
    notes: [
      'Jan|We begin where most of us live: scattered. With yoga’s account of the restless mind and the Buddhist “monkey mind,” we map how attention fragments, and why noticing it is the first act of practice.',
      'Feb|How feeds, notifications and machines compete for the mind, and what the contemplative traditions offer as resistance: restraint, renunciation and the right use of attention.',
      'Mar|Patañjali’s dhāraṇā, the Stoic prosochē and the Christian practice of recollection: the classical disciplines of placing the mind and keeping it there.',
      'Apr|Mind-wandering in neuroscience and in the contemplative texts: not only an obstacle, but a window onto habit, memory and desire.',
      'May|From bhakti and the prayer of the heart to the mystics who called attention a form of devotion: how sustained regard becomes care.',
      'Jun|Somatic and Tantric approaches that bring attention back into the body, the breath and the textures of ordinary experience.',
      'Jul|Sound, silence and the listening practices of the Buddhist, Sufi and Indian traditions, from mantra to nāda, the inner sound.',
      'Aug|Relationship, community and conflict as fields of practice: the ethics of giving and receiving attention.',
      'Sep|Nature, place and the more-than-human world: contemplative ecology and the discipline of wonder.',
      'Oct|Turning attention back on itself: self-inquiry in Advaita Vedānta, recognition in Kashmir Śaivism and open awareness in the Tibetan traditions.',
      'Nov|The Tantric insight that every movement of the mind can return us to its source, and practices that make distraction workable.',
      'Dec|Integration: an attentive life in work, relationship and creativity, and a practice that carries the year forward.',
    ],
  },
  whyatt: {
    eyebrow: '06 — Why attention', heading: 'Attention is where every path begins.',
    items: ['As a skill|Every contemplative tradition trains attention before anything else.', 'As love|To attend fully to someone is where compassion begins.', 'As resistance|In an economy built on distraction, sustained attention is a quiet rebellion.', 'As a doorway|Followed far enough, attention opens onto awareness itself.'],
    quote: 'My experience is what I agree to attend to.', quote_by: '— William James, The Principles of Psychology (1890)',
  },
  mm: {
    eyebrow: '07 — Meditation Mondays', heading: 'Every week, a place to practice.',
    text: 'Live at 12pm ET every Monday and recorded for later. Each week a teacher guides the group through one way into attention, drawn from the traditions we study through the year, so the practice deepens month by month.',
    // Four short points under the text (label|line)
    points: ['Live|A guided sit with the group every Monday at 12pm ET', 'Varied|Practices from yoga, Buddhism, mystical Christianity and more', 'Recorded|Every session on demand if you can’t make it live', 'Included|Part of Wisdom School, or on its own with the Meditation Pass'],
  },
  begin: {
    // The Meditation Resolution band. Empty heading hides it (e.g. once January is over).
    until: '2027-01-17',
    eyebrow: 'Begin the year here', heading: 'Open the Attention Project with Saṃyama.',
    text: 'Our New Year Symposium on dhāraṇā, dhyāna and samādhi: five meditations and five lectures on the traditions of meditation, pay what you can. The perfect threshold into a year of attention.',
    cta_label: 'Join the Symposium', cta_href: '/lp/meditation-resolution',
  },
  voices: {
    eyebrow: '10 — From our students',
    items: ['I really appreciate being exposed to so many of the different perspectives of philosophy related to yoga… It’s wonderful to learn from teachers who so clearly love their subject.|Ellen', 'Every faculty member is incredibly knowledgeable on their subject matter, but even more so passionate about sharing that knowledge.|Turk', 'I was incredibly astonished by how insightful, accomplished, and passionate many of the teachers are. What a privilege to learn from such a cohort of amazing people!|Jim'],
  },
  rebel: {
    eyebrow: '11 — A contemplative rebellion',
    heading: 'In a time when attention is scattered and meaning is outsourced to an intelligence that is increasingly artificial, the simple act of reading deeply, practicing consistently and studying with care becomes <em>a revolutionary act.</em>',
    text: 'Wisdom School is part of a larger commitment at Embodied Philosophy: a renaissance of the humanities that reads ancient texts not to escape the present, but to change how we meet it.',
  },
  guarantee: { label: 'Our guarantee', text: 'If Wisdom School isn’t right for you, refund requests made within 7 days of joining are fully honored. Write to hello@embodiedphilosophy.com.' },
  soon: { eyebrow: 'Coming up live', heading: 'The next 30 days in Wisdom School', link_label: 'Full calendar →' },
  year: {
    eyebrow: '05 — The year',
    heading: 'Twelve months.<br>Twelve questions.',
    intro: 'The year moves in four movements, from gathering a scattered mind to resting in awareness itself. Each month brings one live lecture and one question to live with until the next.',
    now_tag: 'Next live', past_tag: 'On demand',
    text: 'Twelve months, twelve lectures, one question to live with each month. Join in any month: every session you’ve missed is waiting on demand.',
    past_note: 'Missed last year? Every month of it is in the library for Plus members.',
  },
  plans: {
    eyebrow: '12 — Tuition', heading: 'Choose how deep you go.',
    ws_items: ['A live lecture every month, recorded', 'Quarterly weekend seminars', 'Every Meditation Monday', 'This year’s programming on demand', 'A starter learning pathway', 'Cancel any time from your account'],
    plus_items: ['Everything in Wisdom School', 'Every learning pathway ({hours} hours)', 'Every course in the library', 'Certificate programmes', 'Continuing-education certificates for yoga teachers'],
    note: 'Only here for the meditations?', note_link: 'The Meditation Pass is {meditationMonthly}/month, first week free →',
  },
  paths: {
    eyebrow: '09 — Go deeper with Wisdom School Plus',
    heading: 'Everything in Wisdom School, <em>plus</em> the whole library.',
    text: 'Wisdom School gives you this year: the lectures, the seminars and Meditation Mondays. Wisdom School Plus adds everything we have built since 2015, to study at your own pace alongside the year.',
    // Three short tiles (number|label); {pathways} {hours} {certs} are filled from the library
    stats: ['{pathways}|Learning Pathways', '{hours}|Hours of teaching', '{certs}|Certificate programmes'],
    price_line: 'Wisdom School Plus is {wisdomPlusYear}/year or {wisdomPlusMonthly}/month, with continuing-education certificates for yoga teachers included.',
    more_label: 'Show everything in Plus',
    less_label: 'Show less',
    more_pathways: 'More Learning Pathways',
    certs_heading: 'Certificate programmes',
    certs_text: 'Structured programmes with a certificate on completion. Each is included with Plus.',
    cta: 'Join Wisdom School Plus',
  },
  team: { eyebrow: '08 — Faculty', heading: 'Who you’ll learn with.', guests_lead: 'With guest faculty including', more_link: 'Meet all our teachers →' },
  faq: {
    eyebrow: '13 — Questions',
    heading: 'Before you begin.',
    items: [
      'Can I come to just one lecture?|Yes, when a lecture has single tickets you’ll see a “Reserve one seat” button above. Membership gets you that lecture and every other session of the year.',
      'What if I can’t make it live?|Every session is recorded and posted to your dashboard shortly after it ends. Members keep the whole year’s recordings.',
      'I’m joining mid-year. Have I missed out?|No. Each month stands on its own, and every earlier session of the year is waiting for you on demand.',
      'How do I get the Zoom link?|It’s on your dashboard, and in a reminder email an hour before each session.',
      'Can I cancel?|Any time, from your account. No emails, no hoops.',
    ],
  },
  final: { label: 'Wisdom School · {theme}', heading: 'Where attention goes,<br><em>a life follows.</em>', ticket: 'Reserve one seat', join: 'Join for the year' },
  medres: {
    // Shown only to visitors who arrive with ?from=medres, until this date (New York time). Empty text switches it off.
    until: '2027-01-17',
    eyebrow: 'Welcome from Meditation Resolution',
    text: 'Thank you for beginning the year in practice with us. Wisdom School carries those five mornings on for a whole year: The Attention Project, a live lecture every month and Meditation Mondays every week. Until Sunday 17 January, the gift you gave for Meditation Resolution counts toward your first month or your year (up to $27 off a month, or $30 off a year). The code is in your email.',
    cta_label: 'Join Wisdom School',
    cta_href: '#pricing',
  },
  upnext: {
    heading: 'Up next, live',
    note: 'Members join live or watch the recording later.',
    lecture_label: 'Monthly lecture', mm_label: 'Meditation Monday', workshop_label: 'Workshop',
  },
  rhythm: {
    eyebrow: 'Coming up live',
    heading: 'What’s happening in Wisdom School',
    text: 'Three live threads run through the year. Every session is recorded, so you can join live or catch up when it suits you.',
    mm_title: 'Meditation Mondays', mm_cadence: 'Every week', mm_empty: 'New sessions are posted soon.', mm_cta: 'Drop in or get the Meditation Pass',
    lecture_title: 'Monthly lecture', lecture_cadence: 'Once a month', lecture_empty: 'The next lecture will be announced soon.',
    workshop_title: 'Workshops & book club', workshop_cadence: 'Each season', workshop_empty: 'The next workshop will be announced soon.',
  },
  ondemand: {
    eyebrow: 'Now on demand',
    heading: 'Already this year',
    text: 'Every lecture and workshop is recorded. Join at any point in the year and start with the ones you missed.',
    ready_tag: 'Watch now', soon_tag: 'Recording coming soon', library_tag: 'In the library', plus_tag: 'Plus · past year',
    cta_label: 'Join to watch',
    // Optional: a public sample lecture (e.g. a YouTube link). Empty hides the button.
    sample_url: '', sample_label: 'Watch a sample lecture',
  },
  signup: {
    // Empty heading hides the sign-up. form_id: a Kit form ID; empty uses the newsletter form.
    eyebrow: 'Not ready to join?',
    heading: 'Get each month’s question',
    text: 'One email a month with the theme, the question to carry into practice, and the date of the live lecture.',
    form_id: '', button: 'Send it to me', success: 'You’re in. Check your inbox to confirm.',
  },
  pathways: {
    eyebrow: 'Learning pathways',
    heading: 'Start with your question',
    text: 'Wisdom School Plus opens the archive of every learning pathway we’ve developed: {hours} hours of teaching gathered over a decade. Pathways turn it into a guided route: pick the question you’re living with, and follow a sequence of courses chosen to answer it.',
    catalog_label: 'Browse the catalog',
    ce_lead: 'Yoga teachers:',
    ce_text: 'pathways earn continuing education hours.',
    ce_link: 'How CE works →',
  },
  tiers: {
    eyebrow: 'Two ways to join',
    heading: 'Wisdom School and Wisdom School Plus',
    text: 'Both include the full live rhythm of the year. Plus adds the archive: every learning pathway we’ve developed, plus our certificate programs.',
    ws_items: ['Meditation Mondays, live every week, with replays', 'The monthly lecture and seasonal workshops', 'This year’s programming, on demand', 'A starter learning pathway'],
    plus_items: ['Everything in Wisdom School', 'Every learning pathway ({hours} hours)', 'Certificate programs: Yoga Philosophy, Embodied Therapy, Buddhist Psychology and more', 'Past years of programming', 'Continuing-education certificates for yoga teachers'],
    note: 'You can upgrade from Wisdom School to Plus at any time.',
  },
  faculty: { eyebrow: 'Faculty', heading: 'Who you’ll learn with', core_label: 'Core Faculty', guest_label: 'Guest Faculty', more_link: 'Meet all our teachers →' },
  pricing: { eyebrow: 'Choose your way in', heading: 'Plans and pricing', note: 'Just interested in weekly meditations with our faculty?', note_link: 'Scroll down to the Meditation Pass ↓' },
  pass: {
    eyebrow: 'Just the meditations',
    heading: 'Meditation Pass',
    text: 'Every Meditation Monday, live with our faculty, plus replays of every session. {meditationMonthly}/month with a free first week, or {meditationYearly}/year. Prefer a single session? Drop in for {dropin}.',
    cta_label: 'Start your free week',
    cta2_label: 'Meditation Pass details',
  },
  deeper: {
    eyebrow: 'Ready to go deeper?',
    heading: 'Sādhana School',
    text: 'When study becomes a path, Sādhana School offers a year of close reading and daily practice in the non-dual Śākta-Śaiva tradition',
    cta_label: 'Explore Sādhana School',
  },
};
export default DEFAULTS;
