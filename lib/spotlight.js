import { readTab, published } from './sheet';
import { todayET } from './events';
import fallback from '@/data/spotlight.json';

// The rotating spotlight in the homepage hero.
// Source: the "Site Spotlight" tab in EP-Programming-Calendar, if it exists; otherwise data/spotlight.json.
// Columns (header row, any order):
//   title, tag (small label above the title), when (date line under the title), blurb, cta, url
//   tab_title, tab_when   the short words on the tab under the spotlight (default: title, when)
//   image, alt            a picture path on the site, e.g. /kalighat/yogi-shiva.webp
//   image_style           cutout (a painting on a coloured ground, the default) | cover (a photo filling the frame)
//   ground                background colour behind a cutout, e.g. #20302A
//   side                  left | right: which side the text card sits on (default left)
//   countdown_to          YYYY-MM-DD: shows "<countdown_word> in N days" in the corner until then (blank = no countdown)
//   countdown_word        e.g. Begins, Launches (default Begins)
//   show_from, show_until YYYY-MM-DD: the days it shows (blank = always); order: lower first; publish FALSE hides it
export async function getSpotlight() {
  const rows = (await readTab('spotlight').catch(() => null)) || fallback;
  const today = todayET();
  return rows
    .filter(r => r.title && r.url && published(r))
    .filter(r => (!r.show_from || r.show_from <= today) && (!r.show_until || r.show_until >= today))
    .sort((a, b) => Number(a.order || 99) - Number(b.order || 99))
    .map(r => ({
      title: r.title, tag: r.tag || '', when: r.when || '', blurb: r.blurb || '',
      cta: r.cta || 'Learn more', url: r.url,
      tabTitle: r.tab_title || r.title, tabWhen: r.tab_when || r.when || '',
      image: r.image || '', alt: r.alt || '',
      cover: String(r.image_style || '').trim().toLowerCase() === 'cover',
      ground: /^#[0-9a-f]{3,8}$/i.test(String(r.ground || '').trim()) ? r.ground.trim() : '#20302A',
      right: String(r.side || '').trim().toLowerCase() === 'right',
      countdownTo: /^\d{4}-\d{2}-\d{2}$/.test(String(r.countdown_to || '').trim()) ? r.countdown_to.trim() : '',
      countdownWord: r.countdown_word || 'Begins',
      until: r.show_until || '',
    }));
}
