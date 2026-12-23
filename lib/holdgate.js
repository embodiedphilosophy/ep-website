import crypto from 'node:crypto';
import { isHeld } from './holds';

// The same token Ops uses for a draft landing page (lib/lp/content.js previewToken): ?preview=<token> shows a held page for Jacob.
// Kept here (not imported from lib/lp/content.js) so a held page never needs to read the sheets.
export const previewTokenFor = slug => process.env.REVALIDATE_SECRET ? crypto.createHmac('sha256', process.env.REVALIDATE_SECRET).update(`lp-preview:${slug}`).digest('hex').slice(0, 24) : '';

// For a page's default export: { held: true } shows the holding page; { held: false, preview: true } shows the real page under a banner.
// The search params are only read when the page is held, so a page that isn't held stays a cached, static page.
export async function holdState(slug, searchParams) {
  if (!isHeld(slug)) return { held: false, preview: false };
  const sp = (await searchParams) || {};
  const tok = previewTokenFor(slug), given = String(sp.preview || '');
  const ok = !!tok && given.length === tok.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(tok));
  return ok ? { held: false, preview: true } : { held: true, preview: false };
}

// A held page's metadata: its title only, never indexed
export function heldMetadata(slug, base, title) {
  return isHeld(slug) ? { title: `${title} — Embodied Philosophy`, robots: { index: false, follow: false } } : base;
}
