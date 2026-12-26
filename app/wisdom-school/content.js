// The Wisdom School page's own words: what it shows until they're saved in Ops (Programs → Wisdom School → any monthly lecture or
// workshop → Landing page). Once saved there, the "Site Landing Pages" row (slug wisdom-school) wins, section by section
// (lib/lp/content.js). Prices, the library's hours, the sessions, the annual themes, the pathways and the faculty stay live from
// the sheets: in any text, {wisdomYear}, {wisdomMonthly}, {wisdomPlusYear}, {wisdomPlusMonthly}, {meditationMonthly},
// {meditationYearly}, {dropin} become today's price and {hours} the library's hours.
// 22 Dec 2026: the words are back to the modest wording the page had before 19 Dec (commit 9fcc30d), in the Attention Project design.
// 26 Dec 2026: the header is back to "Take back your attention" with its own words, in the torn-paper collage design (Jacob).
// Sections that had no such wording are hidden, not rewritten. The longer 2027 texts (the "famine of attention" passage, the movement
// notes, the student quotes, the feature lecture with its summary) are in git history (commit b6f69a9) if they are wanted again.
const DEFAULTS = {
  layout: 'school',
  meta: {
    title: 'Wisdom School — Embodied Philosophy',
    description: 'A weekly live meditation, monthly lectures, learning pathways and, with Wisdom School Plus, the archive of every learning pathway and past certificate programs.',
  },
  hero: {
    eyebrow: 'Membership',
    title: 'Wisdom School',
    lede: 'Contemplative study for modern life. A live meditation every week, a lecture every month, and seasonal workshops. With Wisdom School Plus, add every learning pathway, our certificate programs and continuing-education certificates.',
    cta_label: 'Join Wisdom School — from {wisdomYear}/yr',
    cta2_label: 'Just the meditations — {meditationMonthly}/mo',
  },
  lead: {
    // The header (components/AttentionLead.js). It shows the next lecture or seminar from the Master Schedule, or the one a monthly
    // ad names (?event=the-scattered-mind). {kind} {title} {date} {day} {month} are filled per session; the ticket button and the "two
    // ways" cards appear only when the session has a ticket (our Stripe popup, or its Registration URL).
    // {n} = lectures already on demand, {lectures}/{are} agree with it, {theme} = the year's title, {year} = its year.
    top_label: 'Wisdom School · {theme} {year}',
    headline: 'Take back<br>your <em>attention.</em>',
    tagline: 'A year of live lectures and weekly guided meditation on the faculty everything else depends on, drawn from yoga, Buddhism, Stoicism, mystical Christianity, Sufism and neuroscience.',
    // Under the countdown: before the first lecture of the year, then once the year is under way
    count_first: 'until we go live',
    count_next: 'until we go live',
    member_cta: 'Join for the year →',
    ticket_cta: 'Reserve one seat for {day}',
    see_year: 'See the year',
    // Under the buttons. Empty hides a line.
    catch_first: 'You’re right on time: the year begins with this lecture. Join now and you’re in from the very first session.',
    catch_mid: 'Join in any month: every session you’ve missed is waiting on demand:',
    catch_last: 'Join in any month: every session you’ve missed is waiting on demand:',
    // The small ticks under the header's buttons
    ticks: ['Join in any month', 'Every session recorded', 'Cancel any time'],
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
    ticket_button: 'Reserve a spot',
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
    // Wisdom School Plus, on the same card (prices are live)
    plus_kicker: 'Or add the whole archive',
    plus_items: ['Everything in Wisdom School', 'Every learning pathway and course in the library', 'Certificate programs'],
    plus_button: 'Join Wisdom School Plus',
    monthly_label: 'Monthly',
    annual_label: 'Annual · best value',
  },
  // The upcoming lectures, a sideways-scrolling row of full cards: title, question, teacher (photo and role from the Teachers tab)
  // and a description. The words below replace the sheet's for the one session `match` names (its date, E### or title slug).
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
    // The words on each month's card (Mon|text), until the lecture has its own Summary in Ops
    notes: [
      'Jan|We begin where most of us live: scattered. With yoga’s account of the restless mind and the Buddhist “monkey mind,” we map how attention fragments, and why noticing it is the first act of practice.',
      'Feb|with Floss Harry, Yoga teacher and Embodied Philosophy faculty member. How feeds, notifications and machines compete for the mind, and what the contemplative traditions offer as resistance: restraint, renunciation and the right use of attention.',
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
  // People who are not shown in the faculty list, by name (a teacher who hasn't confirmed). The Teachers tab itself is untouched.
  hide: { teachers: [] },
  // Faculty shown on the page: only people confirmed for the year. Anyone named on a coming Wisdom School session in the Schedule is
  // added by itself (so confirming a teacher in Ops puts them on the page); the names here are confirmed already (Jacob, 23 Dec 2026).
  // Everyone else in the Teachers tab stays off this page until they are confirmed.
  confirmed: ['Mary Reilly Nichols', 'Abha Rajbhandari', 'Jacob Kyle', 'Andrew Holecek', 'Joe Loizzo', 'Floss Harry'],
  how: {
    eyebrow: 'Wisdom School', heading: 'What’s happening in Wisdom School',
    aside: 'Three live threads run through the year. Every session is recorded, so you can join live or catch up when it suits you.',
    cards: ['Every week|Meditation Mondays|A live meditation every week.', 'Once a month|Monthly lecture|A lecture every month.', 'Through the year|Learning Pathways|Deep Dives into Contemplative Traditions and Practices.', 'Always|On demand|Every session is recorded and posted to your dashboard shortly after it ends.'],
  },
  movements: {
    // One line per quarter of the year: Roman numeral|months|label. The months themselves come from the lectures and the Annual Themes tab.
    items: ['I|January – March|First quarter', 'II|April – June|Second quarter', 'III|July – September|Third quarter', 'IV|October – December|Fourth quarter'],
  },
  mm: {
    eyebrow: 'Just the meditations', heading: 'Meditation Pass',
    text: 'Every Meditation Monday, live with our faculty, plus replays of every session. {meditationMonthly}/month with a free first week, or {meditationYearly}/year. Prefer a single session? Drop in for {dropin}.',
    link_label: 'Meditation Pass details',
  },
  soon: { eyebrow: 'Coming up live', heading: 'The next 30 days in Wisdom School', link_label: 'Full calendar →' },
  year: {
    eyebrow: 'This year’s journey',
    heading: '{theme} <em>{year}</em>',
    intro: 'Twelve months, twelve lectures, one question to live with each month. Join in any month: every session you’ve missed is waiting on demand.',
    now_tag: 'Next live', past_tag: 'On demand',
    past_note: 'Missed last year? Every month of it is in the library for Plus members.',
  },
  plans: {
    eyebrow: 'Membership', heading: 'Choose how deep you go',
    ws_items: ['A live lecture every month, recorded', 'Quarterly weekend seminars', 'Every Meditation Monday', 'This year’s programming on demand', 'A starter learning pathway', 'Cancel any time from your account'],
    plus_items: ['Everything in Wisdom School', 'Every learning pathway ({hours} hours)', 'Every course in the library', 'Certificate programmes', 'Continuing-education certificates for yoga teachers'],
    note: 'Only here for the meditations?', note_link: 'The Meditation Pass is {meditationMonthly}/month, first week free →',
  },
  paths: {
    eyebrow: 'Go deeper with Plus',
    heading: 'Learning pathways',
    text: 'Plus adds the archive: every learning pathway we’ve developed, plus our certificate programs.',
    // Three short tiles (number|label); {pathways} {hours} {certs} are filled from the library
    stats: ['{pathways}|Learning Pathways', '{hours}|Hours of teaching', '{certs}|Certificate programmes'],
    price_line: 'Wisdom School Plus is {wisdomPlusYear}/year or {wisdomPlusMonthly}/month, with continuing-education certificates for yoga teachers included.',
    more_label: 'Show everything in Plus',
    less_label: 'Show less',
    more_pathways: 'More Learning Pathways',
    certs_heading: 'Certificate programmes',
    certs_text: '',
    cta: 'Join Wisdom School Plus',
  },
  team: { eyebrow: 'Who you’ll learn with', heading: 'Wisdom School faculty', guests_lead: 'With guest faculty including', more_link: 'Meet all our teachers →' },
  faq: {
    eyebrow: '',
    heading: 'Questions',
    items: [
      'Can I come to just one lecture?|Yes, when a lecture has single tickets you’ll see a “Reserve a spot” button above. Membership gets you that lecture and every other session of the year.',
      'What if I can’t make it live?|Every session is recorded and posted to your dashboard shortly after it ends. Members keep the whole year’s recordings.',
      'I’m joining mid-year. Have I missed out?|No. Each month stands on its own, and every earlier session of the year is waiting for you on demand.',
      'How do I get the Zoom link?|It’s on your dashboard, and in a reminder email an hour before each session.',
      'Can I cancel?|Any time, from your account. No emails, no hoops.',
    ],
  },
  final: { label: 'Wisdom School · {theme}', heading: '', ticket: 'Reserve a spot', join: 'Join for the year' },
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
