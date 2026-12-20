// Shared by /meditation-pass (server) and components/PassFacelift.js (browser): stream colours, the tag, and the page's styles.
// Each stream keeps its own colour wherever it appears on the page
const STREAM_COLOURS = { somatic: '#E58EB9', mystical: '#D5A13B', tantrik: '#E65E38', tantric: '#E65E38', buddhist: '#9FC7A6', breath: '#9FC7A6' };
export const streamColour = s => STREAM_COLOURS[String(s || '').toLowerCase().split(/\s+/)[0]] || '#96BDDE';
export const streamOf = t => String(t || '').split(/\s+·\s+/)[1] || '';

export function Tag({ children, bg = '#1B1714', fg = '#FBF6EC', small }) {
  return <span className={`mpa-tag${small ? ' sm' : ''}`} style={{ background: bg, color: fg }}>{children}</span>;
}

const SANS = "'Noto Sans', Inter, system-ui, sans-serif";
const SERIF = "'Cormorant Garamond', Georgia, serif";
export const MPA_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@500;600&display=swap');
.mpa{background-color:#F2E9D8;background-image:radial-gradient(rgba(27,23,20,.07) 1px,transparent 1.2px);background-size:6px 6px;color:#1B1714;font-family:Inter,system-ui,sans-serif}
.mpa-wrap{max-width:1120px;margin:0 auto;padding-left:24px;padding-right:24px;box-sizing:border-box}
.mpa-tag{display:inline-block;align-self:flex-start;font-family:${SANS};font-weight:600;font-size:12px;letter-spacing:.14em;text-transform:uppercase;padding:7px 11px;line-height:1.2}
.mpa-tag.sm{font-size:11px}
.mpa-btns{display:flex;flex-wrap:wrap;gap:14px 22px;align-items:center}
.mpa-btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 24px;box-sizing:border-box;font-family:${SANS};font-weight:600;text-transform:uppercase;letter-spacing:.1em;font-size:14px;text-decoration:none;border:0;text-align:center}
.mpa-btn.dark{background:#1B1714;color:#FBF6EC}
.mpa-btn.gold{background:#D5A13B;color:#1B1714}
.mpa-btn.line{background:transparent;color:#1B1714;border:1.5px solid #1B1714}
.mpa-btn.ghost{background:transparent;color:#FBF6EC;border:1.5px solid rgba(251,246,236,.6)}
.mpa-btn:hover{filter:brightness(.94)}
.mpa-alt{font-size:16px;color:#1B1714;text-decoration:underline;text-decoration-color:#D5A13B;text-underline-offset:4px}
.mpa a:hover{color:inherit}
.mpa-sec{padding:80px 0}
.mpa-sec.tint{background:rgba(27,23,20,.035)}
.mpa-head{display:flex;flex-direction:column;gap:12px;margin-bottom:36px}
.mpa-head h2{margin:0;font-family:${SERIF};font-weight:600;font-size:44px;line-height:1.08;color:#1B1714}
.mpa-head h2 em{color:#2A2350}
.mpa-head p{margin:0;font-size:15px;color:#5E554B}

.mpa-hero{padding:72px 0 80px}
.mpa-hero-in{display:flex;flex-wrap:wrap;gap:56px;align-items:center}
.mpa-hero-copy{flex:999 1 460px;min-width:0;display:flex;flex-direction:column;gap:22px;align-items:flex-start}
.mpa-hero h1{margin:0;font-family:${SERIF};font-weight:500;font-size:68px;line-height:1.02;color:#1B1714}
.mpa-hero h1 em{color:#2A2350}
.mpa-hero .lede{margin:0;font-size:19px;line-height:1.55;color:#3A332C;max-width:520px}
.mpa-hero .fine{margin:0;font-size:14px;color:#5E554B}
.mpa-card{flex:1 1 380px;max-width:470px;min-width:0;box-shadow:0 18px 40px rgba(27,23,20,.18)}
.mpa-card .art{position:relative;height:300px;background:#2A2350;overflow:hidden}
.mpa-card .art svg{position:absolute;inset:0}
.mpa-card .art img{position:absolute;left:50%;top:40px;width:230px;height:auto;transform:translateX(-50%);display:block}
.mpa-card .body{background:#1B1714;color:#FBF6EC;padding:26px 26px 28px;display:flex;flex-direction:column;gap:12px}
.mpa-card .when{font-size:14px;color:#D5A13B;font-weight:500}
.mpa-card .ttl{font-family:${SERIF};font-size:32px;line-height:1.1}
.mpa-card .who{font-size:14px;opacity:.85}
.mpa-card .boxes{display:flex;gap:10px}
.mpa-card .boxes>div{flex:1 1 0;min-width:0;border:1px solid rgba(251,246,236,.18);background:rgba(255,255,255,.04);padding:12px 8px;text-align:center}
.mpa-card .boxes b{display:block;font-family:${SERIF};font-weight:500;font-size:34px;line-height:1;color:#D5A13B}
.mpa-card .boxes span{display:block;font-family:${SANS};font-size:11px;letter-spacing:.14em;color:#D5A13B;opacity:.85;margin-top:6px}

.mpa-medres{background:#2A2350;color:#FBF6EC}
.mpa-medres .mpa-wrap{padding-top:22px;padding-bottom:22px;display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between}
.mpa-medres .l{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center}
.mpa-medres .t{font-family:${SERIF};font-style:italic;font-size:24px}
.mpa-medres a{font-size:15px;font-weight:500;color:#D5A13B;text-decoration:none}

.mpa-weeks{border-top:1px solid rgba(27,23,20,.15)}
.mpa-week{display:flex;flex-wrap:wrap;gap:12px 32px;align-items:center;padding:22px 0;border-bottom:1px solid rgba(27,23,20,.15)}
.mpa-week .d{flex:0 0 120px;font-family:${SERIF};font-size:36px;line-height:1}
.mpa-week .s{flex:0 0 210px;display:flex;gap:8px;align-items:center}
.mpa-week .now{font-family:${SANS};font-size:11px;letter-spacing:.14em;color:#A5432A}
.mpa-week .w{flex:1 1 200px;font-size:16px;color:#3A332C}
.mpa-week a{font-size:15px;font-weight:500;color:#1B1714}

.mpa-steps,.mpa-benefits{display:flex;flex-wrap:wrap;gap:32px}
.mpa-steps>div{flex:1 1 260px;min-width:0;display:flex;flex-direction:column;gap:10px}
.mpa-steps .n{width:44px;height:44px;background:#1B1714;color:#FBF6EC;font-family:${SANS};font-weight:600;font-size:18px;display:flex;align-items:center;justify-content:center}
.mpa-steps h3,.mpa-benefits h3{margin:4px 0 0;font-family:${SERIF};font-weight:600;font-size:26px;line-height:1.15}
.mpa-steps p{margin:0;font-size:17px;line-height:1.5;opacity:.85}
.mpa-benefits{gap:36px 32px}
.mpa-benefits>div{flex:1 1 300px;min-width:0;border-top:2px solid #1B1714;padding-top:16px;display:flex;flex-direction:column;gap:8px}
.mpa-benefits h3{margin:0}
.mpa-benefits p{margin:0;font-size:16px;line-height:1.55;color:#3A332C}

.mpa-plans{display:flex;flex-wrap:wrap;gap:20px;align-items:stretch}
.mpa-plan{flex:1 1 300px;min-width:0;background:rgba(251,246,236,.7);border:1px solid rgba(27,23,20,.18);padding:32px 28px;display:flex;flex-direction:column;gap:14px;box-sizing:border-box}
.mpa-plan.deep{background:#2A2350;color:#FBF6EC;border-color:#2A2350}
.mpa-plan .k{font-family:${SANS};font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;opacity:.85}
.mpa-plan .amt{font-family:${SERIF};font-size:40px;line-height:1.05}
.mpa-plan ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:16px;line-height:1.45}
.mpa-plan .go{margin-top:auto;padding-top:10px;display:flex;flex-direction:column;align-items:flex-start;gap:12px}
.mpa-switch{background:none;border:0;padding:4px 0;font:inherit;font-size:14px;color:#FBF6EC;opacity:.85;text-decoration:underline;text-underline-offset:4px;cursor:pointer}

.mpa-replays{display:flex;flex-wrap:wrap;gap:20px}
.mpa-replay{flex:1 1 300px;min-width:0;background:#FBF6EC;border:1px solid rgba(27,23,20,.15);display:flex;flex-direction:column}
.mpa-replay .body{padding:18px 20px 22px;display:flex;flex-direction:column;gap:8px}
.mpa-replay .row{display:flex;gap:10px;align-items:center}
.mpa-replay .date{font-size:13px;color:#5E554B}
.mpa-replay h3{margin:0;font-family:${SERIF};font-weight:500;font-size:26px;line-height:1.1}
.mpa-replay .who{font-size:15px;color:#3A332C}
.mpa-replay .free{font-size:13px;color:#5E554B}
.mpa-empty{color:#5E554B}

.mpa-faq{max-width:820px}
.mpa-faq h2{margin:0 0 16px;font-family:${SERIF};font-weight:600;font-size:44px;line-height:1.08}
.mpa-faq .list{border-top:1px solid rgba(27,23,20,.18)}
.mpa-faq details{border-bottom:1px solid rgba(27,23,20,.18);padding:18px 0}
.mpa-faq summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-family:${SERIF};font-weight:600;font-size:26px;list-style:none}
.mpa-faq summary::-webkit-details-marker{display:none}
.mpa-faq p{margin:8px 0 0;font-size:17px;line-height:1.55;color:#3A332C;max-width:720px}

.mpa-final{background:#1B1714;color:#FBF6EC}
.mpa-final .mpa-wrap{padding-top:22px;padding-bottom:22px;display:flex;flex-wrap:wrap;gap:14px 28px;align-items:center;justify-content:space-between}
.mpa-final .txt{display:flex;flex-direction:column;gap:6px}
.mpa-final .k{font-family:${SANS};font-size:12px;font-weight:600;letter-spacing:.14em;color:#D5A13B}
.mpa-final .t{font-family:${SERIF};font-size:26px;line-height:1.15}
.mpa-final .mpa-btns{gap:12px}

@media (max-width:700px){
  .mpa-hero{padding:44px 0 56px}
  .mpa-hero h1{font-size:46px}
  .mpa-head h2,.mpa-faq h2{font-size:34px}
  .mpa-sec{padding:56px 0}
  .mpa-week .d{flex-basis:100%;font-size:30px}
  .mpa-week .s{flex-basis:auto}
  .mpa-medres .t{font-size:20px}
  .mpa-btns .mpa-btn{width:100%}
}
`;
