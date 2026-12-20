import { ATT_FONTS } from '@/app/wisdom-school/attention-css';

// The frame of the lecture-ticket pages (thank-you and replay): The Attention Project look, scoped to .ltp.
export function LecturePage({ children }) {
  return (
    <div className="ltp">
      <link rel="stylesheet" href={ATT_FONTS} />
      <style>{CSS}</style>
      <div className="ltp-wrap">{children}</div>
    </div>
  );
}

// "Make it the whole year": the way from one lecture to Wisdom School, shown on both pages
export function YearCard({ heading, body, joinUrl, price, items = [] }) {
  return (
    <section className="ltp-year">
      <p className="ltp-lbl ltp-red">Wisdom School · 2027 · The Attention Project</p>
      <h2>{heading}</h2>
      <p>{body}</p>
      {items.length > 0 && <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>}
      <a className="ltp-b" href={joinUrl}>Join Wisdom School{price ? ` · ${price}/month` : ''}</a>
      <p className="ltp-fine">Cancel any time. Members watch every recording of the year in Circle, with no time limit.</p>
    </section>
  );
}

const CSS = `
.ltp{background:#EEE9DE;color:#16140F;font-family:'Newsreader','Cormorant Garamond',Georgia,serif;font-size:18px;line-height:1.55;padding:56px 0 72px}
.ltp-wrap{max-width:760px;margin:0 auto;padding:0 22px;display:flex;flex-direction:column;gap:28px}
.ltp-lbl{margin:0;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#5E584D}
.ltp-red{color:#D7341F}
.ltp h1,.ltp h2{font-family:'Instrument Serif','Cormorant Garamond',serif;font-weight:400;margin:0;line-height:1.05}
.ltp h1{font-size:clamp(38px,7vw,60px)}
.ltp h1 em,.ltp h2 em{color:#D7341F}
.ltp h2{font-size:clamp(28px,5vw,40px)}
.ltp p{margin:0}
.ltp-head{display:flex;flex-direction:column;gap:12px}
.ltp-when{color:#5E584D}
.ltp-steps{list-style:none;margin:0;padding:0;border-top:1px solid rgba(22,20,15,.18)}
.ltp-steps li{display:grid;grid-template-columns:44px 1fr;gap:12px;padding:16px 0;border-bottom:1px solid rgba(22,20,15,.18)}
.ltp-steps li span{font-family:'IBM Plex Mono',monospace;font-size:13px;color:#D7341F;padding-top:3px}
.ltp-steps b{display:block}
.ltp-b{display:inline-block;align-self:flex-start;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:13px;letter-spacing:.1em;text-transform:uppercase;padding:15px 20px;background:#D7341F;color:#fff;text-decoration:none}
.ltp-b.ghost{background:transparent;color:#16140F;border:1px solid #16140F}
.ltp-row{display:flex;flex-wrap:wrap;gap:10px}
.ltp-player{position:relative;padding-top:56.25%;background:#0F0E0C}
.ltp-player iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.ltp-note{padding:16px 18px;border:1px solid rgba(22,20,15,.18);background:#F7F3EA}
.ltp-year{background:#0F0E0C;color:#EEE9DE;padding:32px 28px;display:flex;flex-direction:column;gap:14px}
.ltp-year .ltp-lbl{color:#D7341F}
.ltp-year ul{margin:0;padding-left:20px}
.ltp-year .ltp-fine{color:#B9B2A4;font-size:15px}
.ltp-fine{font-size:15px;color:#5E584D}
@media (max-width:520px){.ltp{padding:36px 0 56px}.ltp-year{padding:26px 20px}}
`;
