import { parseSlot } from '../mentee/polls';
import wsPathwaySeed from '../../data/ws-pathways.json';
import mmStreamSeed from '../../data/mm-streams.json';
import retreatPlaceSeed from '../../data/retreat-places.json';
import retreatCheckoutSeed from '../../data/retreat-checkout.json';
import pwycWindowSeed from '../../data/pwyc-windows.json';
import adsSeed from '../../data/ads-schedule.json';
import { AD_KINDS, AD_GOALS, AD_STATUSES, AD_COLUMNS } from './ads';
// The website content tabs the dashboard edits (Content → Website). Each is a plain table with headers
// in row 1 on EP-Programming-Calendar; the site reads them through lib/sheet.js (CALENDAR_TABS).
// Shared by the server (checks) and the editor (labels, inputs). Rows are never deleted from here:
// set "Show on the website" to No instead, so nothing the site links to disappears by accident.
export const SITE_TABLES = [
  { key: 'links', title: 'Site Links & Prices', label: 'Links & prices', add: false, locked: ['key', "where it's used"],
    name: r => r["where it's used"] || r.key, sub: r => r.value, help: 'Checkout links and prices used on the site. Each row is used in the place described.' },
  { key: 'pwyc', title: 'Site PWYC Windows', label: 'Pay-what-you-can windows', add: true, create: true, seed: pwycWindowSeed,
    columns: ['order', 'slug', 'course', 'starts', 'ends', 'regular_price', 'regular_checkout', 'note', 'publish'],
    name: r => `${r.course || r.slug} · ${r.starts} to ${r.ends}`, sub: r => [r.regular_price && `${r.regular_price} outside the window`, r.note, String(r.publish).toUpperCase() === 'FALSE' ? 'hidden' : ''].filter(Boolean).join(' · '),
    help: 'When each course is pay what you can, to match its ad campaign. Inside its dates a course’s landing page and Course Library card are pay what you can; outside them they show the regular price and send people to the regular checkout. A course with no row here doesn’t change (the Śiva Sūtras stays pay what you can). One row per window; a course can have several. Slug: the end of its landing page address (embodiedphilosophy.com/lp/embodied-anatomy → embodied-anatomy). Starts and Ends: days as 2027-01-10, New York time, both days included; the page switches within five minutes of midnight. Regular price and Regular checkout: what shows outside the window (the course’s Circle checkout). Publish = No ignores a row. The Create button fills in the 2027 schedule.' },
  { key: 'stats', title: 'Site Stats', label: 'Stats', add: true, name: r => `${r.number} ${r.label}`, sub: r => r.notes, help: 'The numbers on the home page, in order.' },
  { key: 'teachers', title: 'Site Teachers', label: 'Teachers', add: true, importFrom: 1001, name: r => r.name, sub: r => r.role, help: 'The Teachers page and the faces on event cards. A teacher’s approved bio from onboarding replaces the one here.' },
  { key: 'testimonials', title: 'Site Testimonials', label: 'Testimonials', add: true, importFrom: 1002, name: r => r.name || String(r.quote || '').slice(0, 60), sub: r => r.quote, help: 'Program: home, wisdom, sadhana… or all.' },
  { key: 'pathways', title: 'Site Pathways', label: 'Pathways', add: true, name: r => r.title, sub: r => r.question, help: 'Learning pathways on Wisdom School and Continuing Education, in order.' },
  { key: 'wspathways', title: 'WS Pathways', label: 'Wisdom School hub: pathways', add: true, create: true, seed: wsPathwaySeed,
    columns: ['order', 'name', 'teacher', 'space_id', 'section_id', 'ce_hours', 'plan', 'ws_chip', 'note', 'publish'],
    name: r => r.name, sub: r => [r.teacher, r.ce_hours && `${r.ce_hours} CE hrs`, r.plan === 'plus' ? 'Plus' : 'Wisdom School', String(r.publish).toUpperCase() === 'FALSE' ? 'hidden' : ''].filter(Boolean).join(' · '),
    help: 'The pathways on the Wisdom School hub in Circle (Pathways tab, locks, CE hours), in order. One row per pathway, so a new pathway needs no code. Space ID: the Circle course (the number in Circle’s space settings). Section ID: only when the pathway is a section inside another course (Hellenism sits inside The Pilgrimage Project). Plan: ws opens it for every Wisdom School member, plus only for Plus. CE hours: blank when the pathway carries none. Chip for Wisdom School members: replaces the CE hours on their row (e.g. Starter · included). Publish = No hides a row. The Create button fills the seven pathways of 2026.' },
  { key: 'mmstreams', title: 'MM Streams', label: 'Meditation Mondays: streams', add: true, create: true, seed: mmStreamSeed,
    columns: ['order', 'stream', 'teacher', 'approach', 'publish'],
    name: r => r.stream, sub: r => [r.teacher, String(r.publish).toUpperCase() === 'FALSE' ? 'hidden' : ''].filter(Boolean).join(' · '),
    help: 'The five streams of Meditation Mondays, in order, as shown on the Meditation Pass hub in Circle (Teachers & streams, the stream tiles and the Replays filter). One row per stream. Stream: its name, as it appears in a replay’s title (Mon 26 Oct · Neuroscience & Yoga with Dr. Abha Rajbhandari). Teacher: who leads it; a Monday on the Master Schedule with this teacher in its Teachers column is shown as this stream, unless its title or notes name another stream. Approach: one line on how the stream practises. Publish = No hides a row. The Create button fills in the five streams.' },
  { key: 'seasons', title: 'Site Seasons', label: 'Seasons', add: true, name: r => [r.key, r.title].filter(Boolean).join(': '), sub: r => r.program, help: 'Sādhana School terms and other seasonal offerings.' },
  { key: 'teachings', title: 'Site Teachings', label: 'Today: teaching', add: true, create: true,
    columns: ['week_start', 'source', 'sanskrit_iast', 'translation', 'prompt_mon', 'prompt_tue', 'prompt_wed', 'prompt_thu', 'prompt_fri', 'prompt_sat', 'prompt_sun', 'publish'],
    name: r => `${r.week_start} · ${r.source || 'No source yet'}`, sub: r => r.translation,
    help: 'The sūtra of the week and a question for each day, shown on every student’s Today page (and in the practice app). One row per week; Week start is that week’s Monday. Leave a day’s question empty to show none. Publish = No hides the row.' },
  { key: 'sacred', title: 'Site Sacred Days', label: 'Today: sacred days', add: true, create: true, columns: ['date', 'name', 'note', 'region', 'publish'],
    name: r => `${r.date} · ${r.name || 'No name yet'}`, sub: r => r.note,
    help: 'The great observances shown under "Sacred days ahead" on every student’s Today page, soonest first (the next four show). Date is the day as reckoned for the US; some fall a day differently elsewhere, so check Drik Panchang. Publish = No hides a row.' },
  { key: 'themes', title: 'Site Annual Themes', label: 'Annual themes', add: true, name: r => `${r.year} · ${r.title}`, sub: r => r.tagline, help: 'Months: one per line as Month | Theme (separated by ;).' },
];

// Settings → Sahṛdaya Upāya: the tabs behind the mentee page (public/circle/sahrdaya.js). A missing tab can be created from the editor.
export const SU_TABLES = [
  { key: 'mpolls', title: 'Mentee Polls', label: 'Polls', add: true, create: true, columns: ['poll', 'title', 'note', 'start', 'closes', 'final', 'link', 'publish'],
    name: r => `${r.poll} · ${r.start}`, sub: r => [r.title, String(r.final).toUpperCase() === 'TRUE' ? 'CONFIRMED time' : '', String(r.publish).toUpperCase() === 'FALSE' ? 'hidden' : ''].filter(Boolean).join(' · '),
    help: 'The “which time works?” surveys on the mentee page (e.g. the mentorship orientation). One row per time option; rows with the same Poll id are one survey. Start: a time like 2026-10-24 10:00 ET (ET, UK or UTC); mentees see it in their own time zone. Closes (optional): when answers stop. To confirm a time, set Final = Yes on that row (and a meeting link): mentees then see the confirmed time instead of the survey, until two hours after it. Publish = No hides a row. Results: Settings → see who answered.' },
  { key: 'mbooks', title: 'Mentee Books', label: 'Reading list', add: true, create: true, columns: ['month', 'starts', 'theme', 'kind', 'title', 'author', 'audio', 'note', 'search', 'asin', 'publish'],
    name: r => `Month ${r.month} · ${r.title}`, sub: r => [r.kind || 'required', r.author, r.starts && `from ${r.starts}`, String(r.publish).toUpperCase() === 'FALSE' ? 'hidden' : ''].filter(Boolean).join(' · '),
    help: 'The reading list shown as “Book of the month” on the mentee page, with a button to see them all. One row per book. Month: the number (1, 2, 3…). Starts: the date that month begins (the page moves on to the next month by itself on that date; put the same date on every book of a month). Theme: the month’s title. Kind: required (feeds the monthly reflection) or suggested (peer articulation, not assessed). Audio: e.g. Audible. Note: a line shown under the book. Search: what to look for on Amazon if the title alone is not enough. Amazon id (asin): the 10-character id from the book’s Amazon page, for a direct link. Links go to Amazon.co.uk for students in the UK and Amazon.com for everyone else. Publish = No hides a row.' },
  { key: 'massign', title: 'Mentee Assignments', label: 'Assignments', add: true, create: true, columns: ['season', 'week', 'title', 'where', 'url', 'due', 'audience', 'type', 'brief', 'hours_component', 'hours', 'publish'],
    name: r => `Week ${r.week} · ${r.title}`, sub: r => [r.type || 'read', r.due && `due ${r.due}`].filter(Boolean).join(' · '),
    help: 'Reading and written assignments on the mentee page. Season: fall-2026. Week 1 is the week of Session 1. Type: read (Mark read) or handin (a Hand in form). Brief: shown in the hand-in form. Hours component (observation, practice-teaching, peer or retreat) with Hours offers “also log hours”. Publish = No hides a row.' },
  { key: 'mreadings', title: 'Mentee Readings', label: 'Weekly reading', add: true, create: true, columns: ['season', 'week', 'sanskrit', 'translation', 'citation', 'reading_url', 'workbook_url', 'publish'],
    name: r => `Week ${r.week} · ${r.citation || r.sanskrit}`, sub: r => r.translation, help: 'The reading of the week on the mentee page. One row per week.' },
  { key: 'mfeedback', title: 'Mentee Feedback', label: 'Teaching feedback', add: true, create: true, columns: ['email', 'date', 'notes', 'publish'],
    name: r => `${r.date} · ${r.email}`, sub: r => r.notes, help: 'Jacob’s notes on a mentee’s teaching. Only that mentee sees their own rows. Email must match the one they use in Circle.' },
  { key: 'mlaunches', title: 'Mentee Launches', label: 'Coming soon', add: true, create: true, columns: ['title', 'line', 'date', 'audience', 'url', 'publish'],
    name: r => r.title, sub: r => [r.date, r.line].filter(Boolean).join(' · '), help: 'What is coming at EP, for the mentee page. Audience: blank, all or mentees.' },
];

// The old "EP Website" sheet the site's content tabs came from (importFrom: that tab's id there)
export const OLD_SITE_SHEET = '1Ss58wGNPM6mW-ZyB9nMFak-Df4ZEqX-mQxsx2lieYSw';

// Content → Email: one row per Sunday issue of the Weekly Scaffolding newsletter
export const SCAFFOLDING = { key: 'scaffolding', title: 'Weekly Scaffolding', label: 'Weekly Scaffolding', add: true, scope: 'site', locked: ['Kit Draft', 'Built At'],
  columns: ['Pilgrimage Title', 'Pilgrimage Body', 'Pilgrimage URL', 'Pilgrimage Button'], // added to the tab on first save
  name: r => `${r['Send Date']}${r['Issue No'] ? ` · No. ${r['Issue No']}` : ''} · ${r.Subject || 'No subject yet'}`, sub: r => [r.Status || 'Draft', r['Kit Draft'] ? 'in Kit' : ''].filter(Boolean).join(' · '),
  help: 'One issue per Sunday. Fill in the words, preview, then build the Kit draft. Building never sends: that stays in Kit. The week’s events are added from the schedule automatically.',
  groups: [
    ['Issue', ['Send Date', 'Status', 'Issue No', 'Subject', 'Preview Text', 'Events Intro']],
    ['Reflection', ['Reflection Headline', 'Reflection Body', 'Reflection URL']],
    ['Pilgrimage Weekly (Wisdom School members only)', ['Pilgrimage Title', 'Pilgrimage Body', 'Pilgrimage URL', 'Pilgrimage Button']],
    ['Sanskrit', ['Sanskrit Devanagari', 'Sanskrit IAST', 'Sanskrit Translation', 'Sanskrit Source']],
    ['Video', ['Video Title', 'Video Meta', 'Video Caption', 'Video URL', 'Video Thumbnail']],
    ['Tarka', ['Tarka Issue', 'Tarka Title', 'Tarka Author', 'Tarka Teaser', 'Tarka URL']],
    ['P.S. and notes', ['PS', 'Notes']],
    ['Kit', ['Kit Draft', 'Built At']],
  ] };
// Team → Waiting for review: what teachers sent through /teach. Approving or publishing sets the status the
// website reads (an approved bio replaces the Teachers page one; a published course page goes live).
export const REVIEW_TABLES = [
  { key: 'profiles', title: 'Teachers', label: 'Teacher bios', add: false, scope: 'site', name: r => r.name, sub: r => r.status },
  { key: 'coursepages', title: 'Course Pages', label: 'Course pages', add: false, scope: 'site', name: r => r.title || r.offering, sub: r => r.status },
];
export const PROFILE_STATUSES = ['on file', 'submitted', 'approved'];
export const PAGE_STATUSES = ['', 'draft', 'submitted', 'published'];
export const SCAFFOLDING_STATUSES = ['', 'Draft', 'Ready', 'In Kit', 'Skip', 'Sent'];

// Admin → Settings (directors only). columns: the headers the dashboard needs; a missing one is added on
// first save, and a missing tab can be created from the editor (create: true).
// Settings → Retreats: what the retreat booking system (lib/retreat/bookings.js) sells. Bookings themselves are on Ops → Retreats.
export const RETREAT_TABLES = [
  { key: 'rplaces', title: 'Retreat Places', label: 'Retreat places', add: true, create: true, seed: retreatPlaceSeed,
    columns: ['retreat', 'room_type', 'label', 'places', 'price_early', 'price_standard', 'early_until', 'balance_due', 'order', 'publish'],
    name: r => `${r.retreat} · ${r.label || r.room_type}`, sub: r => [`${r.places || 0} places`, r.price_early && `$${r.price_early} early`, r.price_standard && `$${r.price_standard} after`, r.early_until && `early until ${r.early_until}`, String(r.publish).toUpperCase() === 'FALSE' ? 'hidden' : ''].filter(Boolean).join(' · '),
    help: 'How many guests each room type takes, per retreat. The retreat page counts down from Places as deposits come in, and shows a room type as full when none are left, so set Places to the number of guests (a double room is 2 places). Retreat: the page’s address (way-of-the-waves). Early until: the last day of early rates (blank = early rates still on). Balance due: shown to guests and in the balance email. Publish = No hides a room type.' },
  { key: 'rcheckout', title: 'Retreat Checkout', label: 'Retreat checkout (Kit)', add: true, create: true, seed: retreatCheckoutSeed,
    columns: ['retreat', 'room_type', 'kind', 'tier', 'amount', 'kit_product_id', 'checkout_url', 'publish', 'code'],
    name: r => `${r.retreat} · ${r.room_type || 'all rooms'} · ${r.kind} (${r.tier || 'any'})${r.code ? ` · code ${r.code}` : ''}`, sub: r => [r.amount && `$${r.amount}`, r.code ? 'private deposit code' : r.kit_product_id ? `Kit ${r.kit_product_id}` : 'no Kit product yet'].filter(Boolean).join(' · '),
    help: 'One row per Kit product: the deposit and the balance for each room type, at early and standard rates. A room type opens for reservations once its deposit row has a Checkout URL. Kit product ID: the number in the product’s address in Kit; it is how a purchase is matched to a booking, so a row without it records nothing. Kind: deposit, balance (paid in full), or balance-2 / balance-3 (a Kit instalment product: the whole balance in 2 or 3 monthly payments, offered only when the last payment lands on or before Balance due). Tier: early or standard. Code: a private deposit for guests you send the link /lp/<retreat>?code=<CODE> (Stripe retreats only): add a row with kind deposit, the code, and the smaller amount; leave room type or tier blank to cover all of them. The room price stays the same, so the balance is bigger. Publish = No switches a code off.' },
];

// Ops → Ads: every paid campaign (lib/ops/ads.js). Directors and the Ads role.
export const ADS_SCHEDULE = { key: 'ads', title: 'Ads Schedule', label: 'Ads schedule', add: true, create: true, scope: 'ads', seed: adsSeed, columns: AD_COLUMNS,
  name: r => r.campaign, sub: r => [`${r.starts || 'running'} to ${r.ends || 'evergreen'}`, r.feeds && `feeds ${r.feeds}`, r.status, String(r.proposed).toLowerCase() === 'yes' ? 'proposed' : ''].filter(Boolean).join(' · '),
  help: 'Every paid campaign, in the order it starts. Starts and ends: days as 2027-01-10, New York time, both included. A blank start means it is already running; a blank end means it runs until stopped. Kind decides which rules judge it. Feeds: the program it points people to next. Slug (pay-what-you-can courses): the end of the landing page address. Meta campaign ID: filled in once Rebecka has built it. Status: planned, built (paused, ready), running, ended or stopped. Proposed = Yes marks a date that isn’t fixed yet. Changes appear on the Change Log tab.' };
// Ops → Ads → Settings: the switches and ceilings the morning rules read (lib/ops/adstart.js). Blank ceilings keep every start on hold.
export const ADS_SETTINGS = { key: 'adssettings', title: 'Ads Settings', label: 'Settings', add: false, create: true, scope: 'ads', locked: ['key', 'what it does'], seedKey: 'key',
  columns: ['key', 'value', 'what it does'], seed: [
    { key: 'autostart', value: 'no', 'what it does': 'Yes lets the morning check start paused campaigns on their start date. No keeps every one paused (you still get the 8:30 digest).' },
    { key: 'daily_ceiling', value: '', 'what it does': 'The most all ads together may spend in a day, in dollars. A start that would go over it stays paused.' },
    { key: 'draft_wisdom', value: 'no', 'what it does': 'Yes lets Ops make each Wisdom School lecture’s campaign draft (and its 7-day drop-in retargeting) from the templates below, 14 days before the campaign starts. Drafts are never started by themselves: you set them to built after checking.' },
    { key: 'wisdom_template', value: '', 'what it does': 'The Meta campaign ID Ops copies for each lecture campaign (a paused campaign with its ad sets, ads and the Wisdom School audiences and member exclusions).' },
    { key: 'retarget_template', value: '', 'what it does': 'The Meta campaign ID Ops copies for the 7-day drop-in retargeting after each lecture.' },
    { key: 'draft_lead_days', value: '14', 'what it does': 'How many days before a lecture campaign starts its draft is made (so there is time to check the ads).' },
    { key: 'skip_lectures', value: '2027-01-05', 'what it does': 'Lecture dates with no ads (comma separated). The Jan 5 lecture is covered by the Meditation Resolution emails.' },
    { key: 'pass_target_cpa', value: '', 'what it does': 'Meditation Pass: the cost per drop-in or trial you are happy with, in dollars (judged on this, not on return).' },
    { key: 'pass_max_cpa', value: '', 'what it does': 'Meditation Pass: the most a drop-in or trial should cost. Over it after the minimum spend, Ops proposes pausing the campaign for your yes.' },
    { key: 'pass_min_spend', value: '75', 'what it does': 'Meditation Pass: spend in 7 days before it is judged, in dollars.' },
    { key: 'monday_template_ad', value: '', 'what it does': 'The Meta ad ID Ops copies each week for “This Monday with [teacher]” (a paused template ad, made in the four sizes).' },
    { key: 'pass_adset', value: '', 'what it does': 'The Meta ad set ID of the Meditation Pass campaign where the weekly Monday ad is put.' },
    { key: 'monthly_ceiling', value: '', 'what it does': 'The most all ads together may spend in a month, in dollars. Counts what is spent so far plus what running ad sets would still spend.' },
  ],
  name: r => ({ autostart: 'Start campaigns automatically', draft_wisdom: 'Make Wisdom School drafts', wisdom_template: 'Lecture campaign template (Meta ID)', retarget_template: 'Retargeting template (Meta ID)', draft_lead_days: 'Days ahead to make a draft', pass_target_cpa: 'Meditation Pass: target cost per drop-in or trial ($)', pass_max_cpa: 'Meditation Pass: most it should cost ($)', pass_min_spend: 'Meditation Pass: spend before judging ($)', monday_template_ad: 'Monday ad template (Meta ad ID)', pass_adset: 'Meditation Pass ad set (Meta ID)', skip_lectures: 'Lectures with no ads', daily_ceiling: 'Daily spending ceiling ($)', monthly_ceiling: 'Monthly spending ceiling ($)' }[r.key] || r.key), sub: r => r.value || 'not set',
  help: 'Nothing starts by itself until Auto-start is Yes and both ceilings are set. Changes appear on the Change Log tab.' };
// Ops → Ads → Proposals: what Ops suggests and who said yes (a record; decisions are made on the Ads page)
export const ADS_PROPOSALS_COLUMNS = ['created', 'campaign', 'campaign_row', 'kind', 'why', 'plan', 'status', 'decided_by', 'decided_at'];
export const ADS_PROPOSALS = { key: 'adsproposals', title: 'Ads Proposals', label: 'Proposals', add: false, create: true, scope: 'ads', locked: ADS_PROPOSALS_COLUMNS, columns: ADS_PROPOSALS_COLUMNS,
  name: r => `${String(r.created).slice(0, 10)} · ${r.campaign}`, sub: r => [r.kind, r.status, r.decided_by && `by ${r.decided_by}`, r.why].filter(Boolean).join(' · '),
  help: 'A record of what Ops proposed (for example pausing a pay-what-you-can campaign that failed its day-8 check) and what was decided. Decisions are made on the Ads page, not here.' };
export const ADS_KIND_VALUES = AD_KINDS.map(([v]) => v);

export const ADMIN_TABLES = [
  { key: 'templates', title: 'Task Templates', label: 'Task templates', add: true, scope: 'admin',
    columns: ['track', 'task', 'assign_to', 'offset_days', 'details', 'done_when'],
    name: r => `${r.track} · ${r.task}`, sub: r => `${r.assign_to}, ${Number(r.offset_days) < 0 ? `${-r.offset_days} days before` : `${r.offset_days || 0} days after`}${r.done_when ? ` · done when: ${r.done_when}` : ''}`,
    help: 'The tasks the daily job makes for each event. Assign to: Teacher, Course Host, Marketing, Media, Director or a name. Days: negative = before the event. Done when: how the task ticks itself off (blank = worked out from the wording).' },
  { key: 'defaults', title: 'Track Defaults', label: 'Track defaults', add: true, scope: 'admin', name: r => r.track, sub: r => r.public_title || r.program,
    help: 'What each track uses when an event leaves a field blank: title, time, length, price, newsletter buttons.' },
  { key: 'team', title: 'Team', label: 'Team', add: true, scope: 'admin', columns: ['monthly_hours'], name: r => r.name, sub: r => [r.type, r.roles, r.monthly_hours ? `${r.monthly_hours} h/month` : ''].filter(Boolean).join(' · '),
    help: 'Who can sign in and what they see. Type: director, manager, projects, marketing or teacher. Roles: comma-separated (e.g. Marketing, Media). Active = No removes access. Monthly hours: the most this person can clock in a month (blank = no cap, no clock warnings).' },
  { key: 'circlegroups', title: 'Circle Groups', label: 'Circle spaces', add: true, scope: 'admin',
    columns: ['offering', 'circle_access_group_ids', 'name', 'circle_event_space_id'],
    name: r => r.name || r.offering, sub: r => [r.offering, r.circle_event_space_id ? `live sessions in space ${r.circle_event_space_id}` : ''].filter(Boolean).join(' · '),
    help: 'One row per course. Offering: its Series (e.g. sadhana-fall-2026), an event ID (E047) or a track (SSWW). Access group IDs: the Circle groups its teachers join. Event space ID: the Circle space its live sessions are made in (the number in Circle’s space settings).' },
  { key: 'recurring', title: 'Recurring Tasks', label: 'Recurring tasks', add: true, scope: 'admin', create: true, columns: ['task', 'owner', 'every', 'day', 'active'],
    name: r => r.task, sub: r => [r.owner, r.every && `${r.every} ${r.day}`.trim(), String(r.active).toLowerCase() === 'no' ? 'paused' : ''].filter(Boolean).join(' · '),
    help: 'Tasks that come back on a schedule. Owner: a name or role. Every: weekly or monthly. Day: a weekday (Saturday) for weekly, a date (1) for monthly. Active = No pauses it. The daily job makes each next one once.' },
  { key: 'funnel', title: 'Funnel', label: 'Funnel', add: true, scope: 'admin', create: true, columns: ['step', 'kit_tag'],
    name: r => r.step, sub: r => r.kit_tag ? `Kit tag: ${r.kit_tag}` : 'no tag, hidden',
    help: 'The steps on Business → Funnel, in order (Practice Report quiz, Meditation Mondays, Wisdom School…). Kit tag: the tag people get when they reach that step. A step with no tag is left out.' },
  { key: 'resources', title: 'Resources', label: 'Resources', add: true, scope: 'admin', create: true, columns: ['group', 'title', 'url', 'teachers'],
    name: r => r.title, sub: r => `${r.group}${String(r.teachers).toUpperCase() === 'TRUE' ? ' · teachers see it too' : ''}`, help: 'Links on the Team page. Teachers = Yes also shows the link to teachers.' },
];
export const tableOf = key => [...SITE_TABLES, ...SU_TABLES, ...RETREAT_TABLES, ...ADMIN_TABLES, ADS_SCHEDULE, ADS_SETTINGS, ADS_PROPOSALS, SCAFFOLDING, ...REVIEW_TABLES].find(t => t.key === key);
export const RULE_OPTIONS = ['', 'bio', 'title', 'blurbs', 'readings', 'video_id', 'kit_email', 'manual'];
export const TYPE_OPTIONS = ['director', 'manager', 'projects', 'marketing', 'teacher'];
export const NEWSLETTER_OPTIONS = ['show', 'enrolled_only', 'hide'];

const LONG = ['description', 'texts', 'quote', 'bio', 'notes', 'months', 'courses', 'kajabi_contents', 'tagline', 'brief', 'translation', 'note'];
// What kind of value a column holds → which input and which check
export function typeOf(table, col, row = {}) {
  const c = String(col).toLowerCase();
  if (table === 'profiles' && c === 'status') return 'profilestatus';
  if (table === 'coursepages' && c === 'status') return 'pagestatus';
  if (table === 'scaffolding') {
    if (c === 'send date') return 'date';
    if (c === 'status') return 'scaffstatus';
    if (c === 'issue no' || c === 'tarka issue') return 'number';
    if (/ url$|thumbnail|kit draft/.test(c)) return 'link';
    if (/body|caption|teaser|translation|intro|^ps$|notes|devanagari|iast/.test(c)) return 'long';
    return 'text';
  }
  if (table === 'ads') return { kind: 'adkind', goal: 'adgoal', status: 'adstatus', starts: 'date', ends: 'date', proposed: 'bool', note: 'long' }[c] || (c.endsWith('_id') ? 'text' : 'text');
  if (table === 'adssettings') return c === 'value' ? (['autostart', 'draft_wisdom'].includes(row.key) ? 'adswitch' : ['wisdom_template', 'retarget_template', 'skip_lectures', 'monday_template_ad', 'pass_adset'].includes(row.key) ? 'text' : 'number') : 'text';
  if (table === 'rplaces') return { places: 'number', price_early: 'number', price_standard: 'number', order: 'number', early_until: 'date', balance_due: 'date', publish: 'bool' }[c] || 'text';
  if (table === 'rcheckout') return { amount: 'number', kit_product_id: 'number', checkout_url: 'link', publish: 'bool' }[c] || 'text';
  if (table === 'mmstreams') return { order: 'number', approach: 'long', publish: 'bool' }[c] || 'text';
  if (table === 'wspathways') return { order: 'number', space_id: 'number', section_id: 'number', ce_hours: 'number', plan: 'wsplan', publish: 'bool', note: 'long' }[c] || 'text';
  if (table === 'mpolls') return { start: 'slot', closes: 'slot', final: 'bool', link: 'link', note: 'long' }[c] || (c === 'publish' ? 'bool' : 'text');
  if (table === 'mbooks') return { month: 'number', starts: 'date', kind: 'bookkind', note: 'long' }[c] || (c === 'publish' ? 'bool' : 'text');
  if (table === 'massign') return { week: 'number', hours: 'number', due: 'date', url: 'link', brief: 'long' }[c] || (c === 'publish' ? 'bool' : 'text');
  if (table === 'mreadings') return c === 'publish' ? 'bool' : c === 'week' ? 'number' : c.endsWith('_url') ? 'link' : ['translation'].includes(c) ? 'long' : 'text';
  if (table === 'mfeedback') return { email: 'email', date: 'date', notes: 'long' }[c] || (c === 'publish' ? 'bool' : 'text');
  if (table === 'mlaunches') return c === 'url' ? 'link' : c === 'publish' ? 'bool' : 'text'; // the date may be a word ("January")
  if (c === 'publish' || c === 'active' || c === 'website' || (table === 'resources' && c === 'teachers')) return 'bool';
  if (table === 'templates') return { track: 'track', offset_days: 'number', done_when: 'rule', details: 'long' }[c] || 'text';
  if (table === 'team') return { email: 'email', type: 'teamtype', welcomed_on: 'date', notes: 'long' }[c] || 'text';
  if (table === 'defaults') {
    if (c === 'track') return 'track';
    if (c === 'time') return 'time';
    if (c === 'duration') return 'number';
    if (c === 'newsletter') return 'newsletter';
    if (c === 'button_color') return 'color';
    if (c.endsWith('_url')) return 'link';
    if (c === 'notes' || c === 'enrolled_tags') return 'long';
    return 'text';
  }
  if (table === 'resources' && c === 'url') return 'link';
  if (table === 'circlegroups' && c === 'circle_event_space_id') return 'number';
  if (c === 'value' && table === 'links') return /_price$|price|hours|seats|yacep|theme/i.test(row.key || '') ? 'text' : 'link';
  if (/(^|_)date$/.test(c) || (table === 'teachings' && c === 'week_start') || (table === 'sacred' && c === 'date')) return 'date';
  if (['order', 'year', 'ce_hours', 'contact_hours', 'non_contact_hours'].includes(c)) return 'number';
  if (['link', 'image', 'photo_url', 'registration_url'].includes(c) || c.endsWith('_url')) return 'link';
  if (LONG.includes(c)) return 'long';
  return 'text';
}

// → { value } or { error }
export function checkCell(type, raw) {
  const v = String(raw ?? '').trim();
  if (!v) return { value: '' };
  if (type === 'track') return /^[A-Za-z]{2,10}$/.test(v) ? { value: v.toUpperCase() } : { error: 'A track code like WSML or ALL' };
  if (type === 'rule') return RULE_OPTIONS.includes(v) ? { value: v } : { error: 'Pick a rule' };
  if (type === 'teamtype') return TYPE_OPTIONS.includes(v.toLowerCase()) ? { value: v.toLowerCase() } : { error: 'Pick a type' };
  if (type === 'newsletter') return NEWSLETTER_OPTIONS.includes(v) ? { value: v } : { error: 'Pick one' };
  if (type === 'email') return /^[^\s@,]+@[^\s@,]+\.[a-z]{2,}$/i.test(v) ? { value: v.toLowerCase() } : { error: 'An email address' };
  if (type === 'time') return /^\d{1,2}(:\d{2})?\s*(am|pm)\s+ET$/i.test(v) ? { value: v } : { error: 'A time like 7pm ET' };
  if (type === 'color') return /^#[0-9a-f]{6}$/i.test(v) ? { value: v.toUpperCase() } : { error: 'A colour like #1E4772' };
  if (type === 'profilestatus') return PROFILE_STATUSES.includes(v) ? { value: v } : { error: 'Pick a status' };
  if (type === 'pagestatus') return PAGE_STATUSES.includes(v) ? { value: v } : { error: 'Pick a status' };
  if (type === 'scaffstatus') return SCAFFOLDING_STATUSES.includes(v) ? { value: v } : { error: 'Pick a status' };
  if (type === 'bookkind') return ['required', 'suggested'].includes(v.toLowerCase()) ? { value: v.toLowerCase() } : { error: 'required or suggested' };
  if (type === 'slot') return parseSlot(v) ? { value: v.replace(/\s+/g, ' ') } : { error: 'A time like 2026-10-24 10:00 ET (ET, UK or UTC)' };
  if (type === 'wsplan') return ['ws', 'plus'].includes(v.toLowerCase()) ? { value: v.toLowerCase() } : { error: 'ws or plus' };
  if (type === 'adkind') return ADS_KIND_VALUES.includes(v.toLowerCase()) ? { value: v.toLowerCase() } : { error: 'Pick a kind' };
  if (type === 'adgoal') return AD_GOALS.includes(v) ? { value: v } : { error: 'Pick a goal' };
  if (type === 'adstatus') return AD_STATUSES.includes(v.toLowerCase()) ? { value: v.toLowerCase() } : { error: 'Pick a status' };
  if (type === 'adswitch') return ['yes', 'no'].includes(v.toLowerCase()) ? { value: v.toLowerCase() } : { error: 'Yes or no' };
  if (type === 'bool') return ['TRUE', 'FALSE'].includes(v.toUpperCase()) ? { value: v.toUpperCase() } : { error: 'Yes or no' };
  if (type === 'date') return /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) ? { value: v } : { error: 'A date like 2026-10-21' };
  if (type === 'number') return /^-?\d+(\.\d+)?$/.test(v) ? { value: v } : { error: 'A number' };
  if (type === 'link') return /^(https:\/\/\S+|\/\S*)$/.test(v) ? { value: v } : { error: 'A full link starting with https:// (or a site path starting with /)' };
  if (type === 'text') return v.length > 300 ? { error: 'Keep it under 300 characters' } : { value: v.replace(/\s*\n\s*/g, ' ') };
  return v.length > 6000 ? { error: 'Too long' } : { value: v };
}
