'use client';
import { useEffect, useState } from 'react';

// A thank-you banner for visitors who arrive from one campaign, e.g. /wisdom-school?from=medres.
// Read in the browser so the page itself stays cached. Shows nothing after `until` (YYYY-MM-DD, New York time)
// or when the text is empty, so it can be left in place and switched off from Ops.
export default function FromBanner({ from, until, eyebrow, text, cta_label, cta_href }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('from');
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
    setShow(Boolean(text) && q === from && (!until || today <= until));
  }, [from, until, text]);
  if (!show) return null;
  return (
    <section className="sec from-banner"><div className="wrap">
      <div className="ascend">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <p>{text}</p>
        </div>
        {cta_label && <a className="btn btn-primary" href={cta_href || '#pricing'}>{cta_label}</a>}
      </div>
    </div></section>
  );
}
