import { NextResponse } from 'next/server';
import { EDITABLE } from '@/lib/lp/editable';
import { landingRow, merged, previewToken } from '@/lib/lp/content';
import pages from '@/lib/lp/pages';

// For Ops (Programs → a program → Landing page): what an editable landing page shows now, so the form opens filled in, and
// its preview link. GET ?slug=many-faces-of-kali, with the shared refresh secret (x-revalidate-secret). Read only.
export const dynamic = 'force-dynamic';

export async function GET(req) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get('x-revalidate-secret') !== secret) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const slug = new URL(req.url).searchParams.get('slug') || '';
  const row = await landingRow(slug).catch(() => null), own = EDITABLE[slug] || null;
  if (!row && !own) return NextResponse.json({ error: 'no such page' }, { status: 404 });
  const p = pages.find(x => x.slug === slug);
  return NextResponse.json({ slug, folder: !!p, series: row?.series || p?.series || '', status: row?.status || (p ? 'live' : 'draft'),
    content: merged(own || {}, row?.content), saved: !!row, preview: previewToken(slug) });
}
