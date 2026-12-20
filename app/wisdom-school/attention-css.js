// The Attention Project look (Wisdom School 2027): warm paper and ink, one vermilion accent, scientific plates of
// seeing and listening, a red focus ring. Instrument Serif headlines, Newsreader text, IBM Plex Mono labels.
// Everything is scoped to .att so the rest of the site keeps its own look.
export const ATT_FONTS = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Cormorant+Garamond:ital,wght@0,400;1,400&display=swap';

export const ATT_CSS = `
.att{--paper:#EEE9DE;--paper2:#E4DDCD;--ink:#16140F;--red:#D7341F;--mute:#5E584D;--night:#0F0E0C;--rule:rgba(22,20,15,.18);
  --disp:'Instrument Serif','Cormorant Garamond',serif;--body:'Newsreader','Cormorant Garamond',Georgia,serif;--mono:'IBM Plex Mono',ui-monospace,monospace;
  background:var(--paper);color:var(--ink);font-family:var(--body)}
.att *{box-sizing:border-box}
.att .wrap{max-width:1180px}
.att a{color:inherit}
.att em{font-style:italic}
.att .a-lbl{font-family:var(--mono);font-size:12.5px;letter-spacing:1.4px;text-transform:uppercase;line-height:1.5;margin:0}
.att .a-red{color:var(--red)}.att .a-mute{color:var(--mute)}
.att .a-h2{margin:0;font-family:var(--disp);font-weight:400;font-size:clamp(40px,5.4vw,72px);line-height:.98;letter-spacing:-.5px}
.att .a-h2 em{color:var(--red)}
.att .a-lede{margin:0;font-size:21px;line-height:1.5}
.att .a-p{margin:0;font-size:19px;line-height:1.55;color:var(--mute)}
.att .a-fig{margin:12px 0 0;font-family:var(--mono);font-size:11px;letter-spacing:.6px;line-height:1.5;color:var(--mute)}
.att .a-sec{padding:104px 0}
.att .a-sec.a-p2{background:var(--paper2)}
.att .a-sec.a-ink{background:var(--ink);color:var(--paper)}
.att .a-sec.a-night{background:var(--night);color:var(--paper)}
.att .a-sec.a-ink .a-p,.att .a-sec.a-night .a-p{color:#C9C2B3}
.att .a-sec.a-ink .a-fig,.att .a-sec.a-night .a-fig{color:#9A9384}
.att .a-split{display:grid;grid-template-columns:1fr 1fr;gap:72px;align-items:start}
.att .a-head{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:end;margin-bottom:46px}
.att .a-stack{display:flex;flex-direction:column;gap:20px}
.att .a-b{display:inline-flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:13.5px;letter-spacing:1.4px;text-transform:uppercase;padding:17px 28px;background:var(--red);color:#fff;text-decoration:none;border:1px solid var(--red);border-radius:0;white-space:nowrap}
.att .a-b.a-ghost{background:transparent;color:var(--ink);border-color:var(--ink)}
.att .a-b.a-inkb{background:var(--ink);border-color:var(--ink);color:var(--paper)}
.att .a-btns{display:flex;flex-wrap:wrap;gap:14px}
.att .a-plate{background:var(--paper2);padding:22px;border:1px solid var(--rule);position:relative}
.att .a-plate img,.att img.a-mul{mix-blend-mode:multiply}
.att img{display:block;max-width:100%}
.att .a-ringwrap{position:absolute;pointer-events:none}

/* The strip and the monthly header */
.att-strip{background:var(--ink);color:var(--paper);font-family:var(--mono);font-size:13px;letter-spacing:1px;text-transform:uppercase}
.att-strip .wrap{display:flex;flex-wrap:wrap;gap:6px 26px;align-items:center;min-height:50px;padding-top:10px;padding-bottom:10px}
.att-strip .a-live{display:inline-flex;align-items:center;gap:8px;color:var(--red)}
.att-strip .a-dot{width:8px;height:8px;border-radius:50%;background:var(--red);flex:none;animation:attpulse 2s infinite}
.att-strip a{margin-left:auto;color:var(--paper)}
@keyframes attpulse{50%{opacity:.35}}
.att-passed{background:var(--paper2);font-size:17px;border-bottom:1px solid var(--rule)}
.att-passed .wrap{padding-top:14px;padding-bottom:14px}
.att-passed a{color:var(--red)}
.att-hero .wrap{display:grid;grid-template-columns:1.05fr .95fr;gap:40px;align-items:center;padding-top:64px;padding-bottom:72px}
.att-hero h1{margin:0;font-family:var(--disp);font-weight:400;font-size:clamp(60px,8vw,104px);line-height:.9;letter-spacing:-1.5px}
.att-hero h1 em{color:var(--red)}
.att-month{margin-top:6px;border-top:1px solid var(--ink);padding-top:22px;display:grid;grid-template-columns:96px 1fr;gap:22px}
.att-month .a-no{margin:0;font-family:var(--disp);font-size:64px;line-height:.9}
.att-month .a-t{margin:0;font-family:var(--disp);font-size:clamp(36px,4vw,50px);line-height:.98}
.att-month .a-q{margin:0;font-style:italic;font-size:22px}
.att-catch{margin:0;font-size:17px;line-height:1.55;color:var(--mute);max-width:600px}
.att-catch b{font-weight:400;color:var(--ink)}
.att-dial{position:relative;width:min(560px,100%);aspect-ratio:1;justify-self:end}
.att-dial svg.a-d{position:absolute;inset:0;width:100%;height:100%}
.att-dial .a-img{position:absolute;left:14.3%;top:14.3%;width:71.4%;height:71.4%;border-radius:50%;overflow:hidden;background:var(--paper2)}
.att-dial .a-img.a-dark{background:var(--night)}
.att-dial .a-img img{width:100%;height:100%;object-fit:cover}
.att-dial .a-img:not(.a-dark) img{mix-blend-mode:multiply}
.att-dial .a-ringwrap{left:32%;top:32%;width:36%;height:36%}
.att-count{position:absolute;right:-6px;bottom:5%;background:var(--ink);color:var(--paper);padding:16px 20px;display:flex;gap:14px;align-items:baseline}
.att-count .a-n{margin:0;font-family:var(--disp);font-size:54px;line-height:.85}

/* Two ways to be there */
.att-ways .a-grid{display:grid;grid-template-columns:5fr 7fr;gap:22px;margin-top:38px}
.att-ways .a-card{background:#fff;border:1px solid var(--ink);padding:36px;display:flex;flex-direction:column;gap:16px}
.att-ways .a-card.a-deep{background:var(--ink);color:var(--paper)}
.att-ways .a-t{margin:0;font-family:var(--disp);font-size:38px;line-height:1}
.att-ways .a-pr{margin:0;font-family:var(--disp);font-size:56px;line-height:.9}
.att-ways .a-pr small{font-family:var(--mono);font-size:13px;letter-spacing:1px;color:var(--mute)}
.att-ways .a-deep .a-pr small{color:#B9B2A4}
.att-ways ul,.att .a-ticks{list-style:none;margin:0;padding:0;font-size:18px;line-height:1.4}
.att-ways li,.att .a-ticks li{padding:9px 0;border-top:1px solid var(--rule)}
.att-ways .a-deep li{border-color:rgba(238,233,222,.2)}
.att-ways .a-deep ul{display:grid;grid-template-columns:1fr 1fr;column-gap:24px}
.att-ways .a-b{align-self:flex-start;margin-top:auto}
/* Quieter version: the two ways sit after the featured lecture as a calm footnote, not a sales block */
.att-quiet{padding:64px 0 80px}
.att-quiet .a-h3{margin:12px 0 0;font-family:var(--disp);font-weight:400;font-size:34px;line-height:1.05}
.att-quiet .a-grid{grid-template-columns:1fr 1fr;gap:18px;margin-top:26px}
.att-quiet .a-card,.att-quiet .a-card.a-deep{background:transparent;color:var(--ink);border:0;border-top:1px solid var(--ink);padding:22px 0 0;gap:12px}
.att-quiet .a-t{font-size:28px}
.att-quiet .a-pr{font-size:30px;line-height:1}
.att-quiet .a-deep .a-pr small{color:var(--mute)}
.att-quiet ul{font-size:16px}
.att-quiet li{padding:6px 0}
.att-quiet .a-deep li{border-color:var(--rule)}
.att-quiet .a-b{padding:13px 22px;font-size:12.5px}
.att-quiet .a-card.a-deep .a-b{background:transparent;color:var(--red)}

/* Featured lecture */
.att-feature{background:var(--paper2)}
.att-feature .wrap{display:grid;grid-template-columns:.8fr 1.2fr;gap:72px;align-items:center}
.att-feat-pic{position:relative;aspect-ratio:1;width:100%}
.att-feat-pic .a-face{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:var(--paper);border:1px solid var(--ink);display:flex;align-items:center;justify-content:center}
.att-feat-pic img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.05)}
.att-feat-pic .a-ini{font-family:var(--disp);font-size:120px;color:var(--mute)}
.att-feat-pic .a-ringwrap{right:-2%;bottom:-2%;width:26%;height:26%}

/* Sections */
.att-quotes .wrap{display:grid;grid-template-columns:auto 1fr 1fr;gap:48px;align-items:center;padding-top:34px;padding-bottom:34px}
.att-quotes p{margin:0;font-style:italic;font-size:20px;line-height:1.45}
.att-quotes span{font-family:var(--mono);font-style:normal;font-size:12px;color:#9A9384}
.att .a-bigq{margin:0;font-family:var(--disp);font-size:clamp(36px,4.2vw,54px);line-height:1.02}
.att .a-numlist div{display:grid;grid-template-columns:54px 1fr;gap:10px;padding:22px 0;border-top:1px solid var(--rule);font-size:21px;line-height:1.4}
.att .a-numlist div span:first-child{font-family:var(--mono);font-size:13px;color:var(--red);padding-top:5px}
.att .a-box{background:#fff;border:1px solid var(--rule);padding:28px 30px}
.att .a-box.a-dash{background:transparent;border:1px dashed var(--mute);color:var(--mute)}
.att .a-box ul{margin:16px 0 0;padding-left:20px;font-size:19px;line-height:1.6}
.att-rhythm{position:relative;overflow:hidden}
.att-rhythm .a-bg{position:absolute;inset:0;opacity:.16}
.att-rhythm .a-bg img{width:100%;height:100%;object-fit:cover;filter:invert(1)}
.att-rhythm .wrap{position:relative}
.att-rhythm .a-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:2px}
.att-rhythm .a-card{background:var(--paper);color:var(--ink);padding:30px 28px 34px;display:flex;flex-direction:column;gap:14px;border-top:3px solid var(--ink)}
.att-rhythm .a-card.a-hi{border-color:var(--red)}
.att-rhythm .a-card .a-t{margin:0;font-family:var(--disp);font-size:38px;line-height:1}
.att-rhythm .a-card .a-p{font-size:18px;color:var(--mute)}
.att-mv{display:grid;grid-template-columns:.8fr 1.2fr;gap:56px;padding:56px 0;border-top:1px solid var(--ink)}
.att-mv .a-num{margin:0;font-family:var(--disp);font-size:120px;line-height:.8;color:var(--red)}
.att-mv .a-name{margin:0;font-family:var(--disp);font-size:46px;line-height:1}
.att-mv .a-pic{margin-top:12px;background:var(--paper2);padding:18px}
.att-mv .a-pic img{width:100%;height:300px;object-fit:cover;mix-blend-mode:multiply}
.att-mv .a-pic.a-dark{background:var(--night);padding:0}
.att-mv .a-pic.a-dark img{mix-blend-mode:normal}
.att-mo{display:grid;grid-template-columns:96px 1fr;gap:18px;padding:24px 0;border-top:1px solid var(--rule)}
.att-mo:first-child{border-top:0}
.att-mo .a-m{font-family:var(--mono);font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:var(--red);padding-top:6px;display:flex;flex-direction:column;gap:6px}
.att-mo .a-tag{font-size:10.5px;letter-spacing:1px;color:var(--mute)}
.att-mo.a-now{background:#fff;margin:0 -20px;padding:24px 20px;box-shadow:inset 3px 0 0 var(--red)}
.att-mo.a-now .a-tag{color:var(--red)}
.att-mo .a-t{margin:0;font-family:var(--disp);font-size:34px;line-height:1.05}
.att-mo .a-q{margin:0;font-style:italic;font-size:20px}
.att-mo .a-p{font-size:17px}
.att-mo.a-past .a-t{color:var(--mute)}
.att .a-whys div{padding:26px 0;border-top:1px solid rgba(238,233,222,.25);display:grid;grid-template-columns:200px 1fr;gap:20px}
.att .a-whys .a-t{margin:0;font-family:var(--disp);font-size:34px;line-height:1}
.att-soon{border-top:1px solid var(--ink)}
.att-soon .a-r{display:grid;grid-template-columns:110px minmax(0,1fr) 240px 170px;gap:24px;align-items:center;padding:20px 16px;border-bottom:1px solid var(--rule)}
.att-soon .a-r.a-hi{background:#fff;box-shadow:inset 3px 0 0 var(--red)}
.att-soon .a-day{margin:0;font-family:var(--disp);font-size:34px;line-height:1}
.att-soon .a-ttl{margin:0;font-family:var(--disp);font-size:27px;line-height:1.1}
.att-soon .a-who{font-size:16px;color:var(--mute)}
.att-soon .a-acc{font-family:var(--mono);font-size:11.5px;letter-spacing:.8px;text-transform:uppercase}
.att-soon .a-acc a{color:var(--red)}
.att-streams{display:grid;grid-template-columns:repeat(5,1fr);border-right:1px solid var(--rule);border-top:1px solid var(--ink)}
.att-streams>div{padding:26px 22px;border-left:1px solid var(--rule);display:flex;flex-direction:column;gap:10px}
.att-streams .a-t{margin:0;font-family:var(--disp);font-size:32px;line-height:1}
.att-fac{display:grid;grid-template-columns:1fr 1fr;column-gap:60px}
.att-fac>div{display:flex;gap:18px;align-items:center;padding:22px 0;border-top:1px solid var(--rule)}
.att-fac .a-ph{flex:none;width:76px;height:76px;border-radius:50%;border:1.5px solid var(--red);display:flex;align-items:center;justify-content:center;font-family:var(--disp);font-size:30px;overflow:hidden}
.att-fac .a-ph img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.05)}
.att-fac .a-n{margin:0;font-family:var(--disp);font-size:30px;line-height:1.05}
.att-medres{position:relative;overflow:hidden}
.att-medres .a-bg{position:absolute;right:0;top:0;bottom:0;width:54%}
.att-medres .a-bg img{width:100%;height:100%;object-fit:cover}
.att-medres .wrap{position:relative}
.att-medres .a-stack{max-width:520px}
.att-paths{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.att-paths>a,.att-paths>div{background:#fff;border:1px solid var(--rule);padding:26px;display:flex;flex-direction:column;gap:12px;text-decoration:none}
.att-paths .a-q{margin:0;font-style:italic;font-size:20px;line-height:1.35}
.att-paths .a-t{margin:0;font-family:var(--disp);font-size:28px;line-height:1.05}
.att-voices{display:grid;grid-template-columns:repeat(3,1fr)}
.att-voices>div{padding:0 30px;border-left:1px solid var(--rule);display:flex;flex-direction:column;gap:16px}
.att-voices p{margin:0;font-family:var(--disp);font-size:30px;line-height:1.12}
.att-toggle{display:inline-flex;border:1px solid var(--ink);margin:0 auto 34px}
.att-toggle button{border:0;cursor:pointer;font-family:var(--mono);font-size:12.5px;letter-spacing:1.2px;text-transform:uppercase;padding:12px 20px;background:transparent;color:var(--ink)}
.att-toggle button[aria-pressed="true"]{background:var(--ink);color:var(--paper)}
.att-plans{display:grid;grid-template-columns:1fr 1fr;gap:26px;max-width:980px;margin:0 auto}
.att-plan{background:#fff;padding:40px 38px;display:flex;flex-direction:column;gap:16px;border:1px solid var(--ink)}
.att-plan.a-deep{background:var(--ink);color:var(--paper)}
.att-plan .a-amt{margin:0;font-family:var(--disp);font-size:84px;line-height:.9}
.att-plan .a-amt small{font-family:var(--mono);font-size:15px;letter-spacing:1px;color:var(--mute)}
.att-plan.a-deep .a-amt small{color:#B9B2A4}
.att-plan.a-deep .a-ticks li{border-color:rgba(238,233,222,.2)}
.att-plan .a-b{align-self:flex-start;margin-top:auto}
.att-guar{overflow-wrap:anywhere;max-width:980px;margin:50px auto 0;display:grid;grid-template-columns:120px 1fr;gap:26px;align-items:center;padding:28px 32px;border:1px dashed var(--mute)}
.att-faq details{border-top:1px solid var(--rule);padding:22px 0}
.att-faq summary{cursor:pointer;font-family:var(--disp);font-size:30px;line-height:1.15}
.att-faq details p{margin:12px 0 0;max-width:760px}
.att-final{background:var(--red);color:#fff}
.att-final .wrap{padding-top:90px;padding-bottom:90px;display:flex;justify-content:space-between;align-items:center;gap:40px}
.att-final .a-t{margin:0;font-family:var(--disp);font-size:clamp(52px,7vw,92px);line-height:.92}
.att-final .a-lbl{color:#FFE1D9}

@media(max-width:960px){
  .att .a-sec{padding:72px 0}
  .att .a-split,.att .a-head,.att-hero .wrap,.att-mv,.att-ways .a-grid,.att-plans,.att-final .wrap{grid-template-columns:1fr;display:grid;gap:36px}
  .att-dial{justify-self:center;max-width:440px}
  .att-quotes .wrap{grid-template-columns:1fr;gap:16px}
  .att-rhythm .a-cards{grid-template-columns:1fr 1fr}
  .att-streams{grid-template-columns:1fr 1fr}
  .att-fac{grid-template-columns:1fr}
  .att-paths,.att-voices{grid-template-columns:1fr;gap:28px}
  .att-voices>div{padding:0 0 0 20px}
  .att-soon .a-r{grid-template-columns:80px 1fr;gap:6px 16px}
  .att-soon .a-who,.att-soon .a-acc{grid-column:2}
  .att-medres .a-bg{position:relative;width:100%;height:280px}
  .att .a-whys div{grid-template-columns:1fr;gap:8px}
  .att-ways .a-deep ul{grid-template-columns:1fr}
  .att-feature .wrap{grid-template-columns:1fr;gap:36px}
  .att-feat-pic{max-width:320px}
  .att-strip a{margin-left:0}
  .att-guar{grid-template-columns:1fr;gap:16px}
  .att-guar>div:first-child{width:80px!important;height:80px!important}
}
@media(max-width:560px){
  .att-month{grid-template-columns:64px 1fr;gap:14px}
  .att-month .a-no{font-size:48px}
  .att-month .a-q{font-size:19px}
  .att-rhythm .a-cards,.att-streams{grid-template-columns:1fr}
  .att-mo{grid-template-columns:1fr;gap:8px}
  .att .a-b{width:100%}
  .att-count{right:0}
}
`;
