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
  // The sections below the hero (the evergreen design). Words only: sessions, months, prices, pathways and faculty are live.
  soon: { eyebrow: 'Coming up live', heading: 'The next 30 days in Wisdom School', link_label: 'Full calendar →' },
  year: {
    eyebrow: 'This year’s journey',
    text: 'Twelve months, twelve lectures, one question to live with each month. Join in any month: every session you’ve missed is waiting on demand.',
    past_note: 'Missed last year? Every month of it is in the library for Plus members.',
    past_link: 'Browse the library →',
  },
  plans: {
    eyebrow: 'Membership', heading: 'Choose how deep you go',
    ws_items: ['A live lecture every month, recorded', 'Quarterly weekend seminars', 'Every Meditation Monday', 'This year’s programming on demand', 'A starter learning pathway', 'Cancel any time from your account'],
    plus_items: ['Everything in Wisdom School', 'Every learning pathway ({hours} hours)', 'Every course in the library', 'Certificate programmes', 'Continuing-education certificates for yoga teachers'],
    note: 'Only here for the meditations?', note_link: 'The Meditation Pass is {meditationMonthly}/month, first week free →',
  },
  paths: { eyebrow: 'Go deeper with Plus', heading: 'Learning pathways', link_label: 'Browse the catalogue →' },
  team: { eyebrow: 'Who you’ll learn with', heading: 'Wisdom School faculty', guests_lead: 'With guest faculty including', more_link: 'Meet all our teachers →' },
  faq: {
    heading: 'Questions',
    items: [
      'Can I come to just one lecture?|Yes, when a lecture has single tickets you’ll see a “Reserve one seat” button above. Membership gets you that lecture and every other session of the year.',
      'What if I can’t make it live?|Every session is recorded and posted to your dashboard shortly after it ends. Members keep the whole year’s recordings.',
      'I’m joining mid-year. Have I missed out?|No. Each month stands on its own, and every earlier session of the year is waiting for you on demand.',
      'How do I get the Zoom link?|It’s on your dashboard, and in a reminder email an hour before each session.',
      'Can I cancel?|Any time, from your account. No emails, no hoops.',
    ],
  },
  final: { label: 'Next live', ticket: 'Reserve one seat', join: 'Join for the year' },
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
