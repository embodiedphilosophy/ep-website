// The Living Room Lectures page's own words: what it shows until they're saved in Ops (Programs → Living Room Lectures → any
// lecture → Landing page). Once saved there, the "Site Landing Pages" row (slug living-room-lectures) wins, section by section
// (lib/lp/content.js). The lectures themselves (titles, dates, teachers, descriptions, replays) come from the Schedule and Event
// Details tabs, so they're edited lecture by lecture in Ops, not here.
const DEFAULTS = {
  layout: 'lrl',
  meta: {
    title: 'Living Room Lectures — Embodied Philosophy',
    description: 'Free monthly talks on the meeting point of the contemplative traditions and contemporary life.',
  },
  hero: {
    eyebrow: 'Free · Live & online',
    title: 'Living Room Lectures',
    lede: 'A free monthly gathering where we explore the meeting point of the contemplative traditions and contemporary life. No commitment: come, think, and practice with us.',
    next_label: 'Next lecture:',
    hint: 'Get the link for every upcoming lecture, and full access to the replays.',
    signed_up_zoom: 'You’re signed up. Your personal Zoom link is on its way from Zoom.',
    signed_up: 'You’re signed up. We’ll email you before each lecture.',
  },
  upcoming: { eyebrow: 'Upcoming', heading: 'Join us live' },
  past: {
    eyebrow: 'Replays',
    heading: 'Past lectures',
    text: 'Watch the first 15 minutes of any lecture free. Sign up once to unlock every replay in full.',
    empty: 'Replays of past lectures will appear here soon.',
  },
};
export default DEFAULTS;
