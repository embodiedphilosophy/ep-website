import '../sahrdaya-upaya.css';
import ApplyForm from './ApplyForm';
import { YP_CERT_URL } from '@/components/opensessions/data';

export const metadata = {
  title: 'Apply · Sahṛdaya Upāya 2027–28 | Embodied Philosophy',
  description:
    'Applications are open for the 2027–28 cohort of Sahṛdaya Upāya, the 100-hour teacher formation in Subtle Liberation-Based Teaching and Sahṛdaya Meditation.',
};

export default function ApplyPage() {
  return (
    <div className="su-page">
      <section className="hero page-hero su-apply-hero">
        <div className="wrap">
          <a className="su-back" href="/sahrdaya-upaya">← Sahṛdaya Upāya</a>
          <span className="eyebrow">Applications open · 2027–28 cohort</span>
          <h1>Apply for Sahṛdaya <em>Upāya</em></h1>
          <p className="sub">A 100-hour formation in Sahṛdaya Meditation and Subtle Liberation-Based Teaching (SLBT), for yoga and meditation teachers, facilitators, therapists and scholar-practitioners, held alongside the Sādhana School year.</p>
          <p className="upnext"><b>Read as they arrive</b> · <b>About 25 minutes</b> · Cohort capped at twelve · Nothing to pay unless you&apos;re accepted</p>
        </div>
      </section>

      <section className="sec su-apply-sec">
        <div className="wrap">
          <p className="su-yp-line">New to yoga philosophy? Start with the <a href={YP_CERT_URL}>Yoga Philosophy Certificate Program</a>, then apply.</p>
          <ApplyForm />
        </div>
      </section>
    </div>
  );
}
