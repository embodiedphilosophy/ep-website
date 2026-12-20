import { withStatus, shortDate, href } from './data';

export const DEVA_FONT = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Devanagari:wght@500&display=swap';
export const Fonts = () => <link rel="stylesheet" href={DEVA_FONT} precedence="default" />;

const CHIP = { demand: 'On demand', next: 'Next live', coming: 'Coming' };
export const Chip = ({ status, here }) => here
  ? <span className="os-chip here">You are here</span>
  : <span className={`os-chip ${status}`}>{CHIP[status]}</span>;

export const BreathLine = ({ color = 'currentColor' }) => (
  <svg className="os-breath" viewBox="0 0 360 36" aria-hidden="true">
    <path d="M0 18 C 45 0, 75 0, 120 18 S 195 36, 240 18 S 315 0, 360 18" fill="none" stroke={color} strokeWidth="1.2" opacity=".7" />
  </svg>
);

// The palm-leaf folio: numeral in one margin, the Sanskrit word in the other, pictures between two binding holes.
export function Leaf({ numeral, label, deva, term, pics }) {
  return (
    <div className="os-leaf">
      <div className="os-leaf-in">
        <div className="os-leaf-l"><span className={`num${numeral.length > 4 ? ' sm' : ''}`}>{numeral}</span><span className="lbl">{label}</span></div>
        <div className={`os-leaf-c${pics.length > 3 ? ' many' : ''}`}>
          {pics.map(p => <img key={p.img} src={`/kalighat/${p.img}.webp`} alt={p.alt} />)}
          <span className="hole" style={{ left: '33%' }} aria-hidden="true" />
          <span className="hole" style={{ left: '67%' }} aria-hidden="true" />
        </div>
        <div className="os-leaf-r"><span className="skt-d" lang="sa">{deva}</span><i>{term}</i></div>
      </div>
    </div>
  );
}

// One line through the year: on demand (filled), next live (terra), coming (open). Sessions with a page are links.
export function Thread({ current }) {
  const all = withStatus();
  return (
    <div className="os-thread">
      {all.map(s => {
        const here = s.n === current;
        const inner = <>
          <span className="dot" aria-hidden="true" />
          <div className="when">{s.rn} · {shortDate(s.sat)}</div>
          <div className="t">{s.title}</div>
          <div className="who">{s.teacher}</div>
          <Chip status={s.status} here={here} />
        </>;
        const cls = `${s.status}${here ? ' here' : ''}`;
        return href(s) && !here
          ? <a key={s.n} href={href(s)} className={cls}>{inner}</a>
          : <div key={s.n} className={cls}>{inner}</div>;
      })}
    </div>
  );
}

// The strip above every page: names the next live Saturday.
export function Strip({ label = 'The SLBT Workshops' } = {}) {
  const next = withStatus().find(s => s.status === 'next');
  return (
    <div className="os-strip">
      <b>{label}</b>Eight Saturdays on teaching, ancient and modern
      {next && (href(next) ? <a href={href(next)}>Next live: {next.title}, {shortDate(next.sat)} →</a> : <span> · Next live: {next.title}, {shortDate(next.sat)}</span>)}
    </div>
  );
}

export const Padlock = () => (
  <svg width="11" height="12" viewBox="0 0 11 12" aria-hidden="true"><rect x="1" y="5" width="9" height="6.5" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M3 5V3.5a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
);
