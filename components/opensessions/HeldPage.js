import { SESSIONS, longDate } from './data';
import { GROUP_PAGE } from '@/lib/holds';

// The plain page shown while a workshop's page is on hold (data/page-holds.json). Only the session's title, date and teacher, from
// components/opensessions/data.js. No price, no checkout, no form, no email box. The site's header and footer come from the layout.
export default function HeldPage({ slug }) {
  const s = SESSIONS.find(x => x.page === slug || x.course === slug);
  return (
    <section style={{ padding: '96px 0 120px', minHeight: '55vh' }}>
      <div className="wrap" style={{ maxWidth: 720, textAlign: 'center' }}>
        {s && <>
          <span className="eyebrow">SLBT Workshop {s.rn} of VIII</span>
          <h1 style={{ fontFamily: 'var(--serif, "Cormorant Garamond", Georgia, serif)', fontWeight: 500, fontSize: 'clamp(34px, 6vw, 52px)', lineHeight: 1.1, margin: '14px 0 12px' }}>{s.title}</h1>
          <p style={{ fontSize: 18, margin: '0 0 4px' }}>{longDate(s.sat)}</p>
          <p style={{ fontSize: 18, margin: '0 0 28px' }}>with {s.teacher}</p>
        </>}
        <p style={{ fontSize: 19, margin: '0 0 28px' }}>This page is being prepared. In the meantime you can see the whole series.</p>
        <a className="btn btn-primary" href={GROUP_PAGE}>See the whole series</a>
      </div>
    </section>
  );
}

export const PreviewBanner = () => (
  <p role="status" style={{ background: '#FFF4D6', padding: '10px 16px', textAlign: 'center', fontSize: 14, margin: 0 }}>Preview: this page is on hold and is not public.</p>
);
