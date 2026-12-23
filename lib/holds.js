// Pages on hold. A slug listed in data/page-holds.json shows a plain holding page instead of its own page, and nothing on the site sells
// it or links to it (it also leaves the sitemap and the landing-page lists) until its line is deleted from that file.
// Turning a page back on = delete its line in data/page-holds.json. Nothing else needs changing.
// Only the page and the ways of buying a NEW ticket are held. People who already bought keep their library, their emails and their access.
import holds from '../data/page-holds.json';

export const GROUP_PAGE = '/lp/slbt-workshops';
export const isHeld = slug => !!slug && Object.prototype.hasOwnProperty.call(holds, String(slug));
export const heldSlugs = () => Object.keys(holds);
// Where a link to a page should go: a held page's address (/lp/<slug> or /courses/<slug>) becomes the whole series, anything else stays as it is
export const unheld = url => {
  const m = /^(?:https?:\/\/[^/]+)?\/(?:lp|courses)\/([^/?#]+)/.exec(String(url || ''));
  return m && isHeld(m[1]) ? GROUP_PAGE : url;
};
