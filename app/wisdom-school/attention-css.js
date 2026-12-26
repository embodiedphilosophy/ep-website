// The Attention Project look (Wisdom School 2027): warm paper and ink, one vermilion accent, scientific plates of
// seeing and listening, a red focus ring. Instrument Serif headlines, Newsreader text, IBM Plex Mono labels.
// Everything is scoped to .att so the rest of the site keeps its own look.
export const ATT_FONTS = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Inter:wght@400;500;600&display=swap';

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

/* The header: headline beside the torn-paper collage, six months underneath */
.att-hero .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:48px 56px;align-items:center;padding-top:64px;padding-bottom:64px}
.att-hero .a-pill{display:inline-flex;align-items:center;gap:10px;margin:0;padding:9px 16px;border:1px solid var(--line);border-radius:999px;background:#F1ECF9;font-family:var(--mono);font-size:12px;letter-spacing:1.4px;line-height:1.5;text-transform:uppercase}
.att-hero .a-pill span{color:var(--warm)}
.att-hero h1{margin:26px 0 22px;font-family:var(--disp);font-weight:600;font-size:clamp(54px,7.2vw,92px);line-height:.98;letter-spacing:-1px}
.att-hero h1 em{font-weight:600;color:var(--red)}
.att-hero .a-lede{max-width:540px;margin:0 0 30px;font-size:20px;line-height:1.6;color:var(--mute)}
.att-hero .att-catch{margin:22px 0 0;max-width:600px;font-family:var(--disp);font-style:italic;font-weight:500;font-size:21px;line-height:1.3;color:var(--red)}
.att-hero .att-catch b{font-weight:600}
.att-hero .a-hticks{display:flex;flex-wrap:wrap;gap:6px 22px;list-style:none;margin:16px 0 0;padding:0;font-size:14px;color:var(--mute)}
.att-hero .a-hticks li:before{content:'✓ '}
.att-art{position:relative;height:540px;background:var(--peach);border-radius:16px;overflow:hidden}
.att-art .a-rings i{position:absolute;left:min(370px,64%);top:260px;border:1.5px solid #FCE3D6;border-radius:50%;transform:translate(-50%,-50%);width:440px;height:440px}
.att-art .a-rings i:nth-child(2){width:340px;height:340px}
.att-art .a-rings i:nth-child(3){width:240px;height:240px}
.att-art .a-torn{position:absolute;left:32px;top:34px;width:320px;height:290px;transform:rotate(-3deg);filter:drop-shadow(0 8px 14px rgba(30,26,40,.18))}
.att-art .a-torn div{width:100%;height:100%;padding:18px;box-sizing:border-box;background:var(--paper);clip-path:polygon(0 2%,6% 0,13% 1.5%,21% 0,30% 1%,38% 0,47% 1.8%,55% 0,64% 1.2%,72% 0,81% 1.6%,90% 0,100% 1%,99% 10%,100% 22%,98.6% 35%,100% 48%,99% 61%,100% 74%,98.8% 87%,100% 99%,91% 100%,82% 98.6%,73% 100%,63% 98.8%,54% 100%,45% 98.5%,35% 100%,26% 98.8%,16% 100%,7% 98.6%,0 100%,1% 88%,0 76%,1.4% 63%,0 50%,1% 37%,0 24%,1.2% 12%)}
.att-art .a-torn img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply;filter:brightness(1.16) contrast(1.08)}
.att-art .a-torn.a-dark img{object-fit:cover;mix-blend-mode:normal;filter:none}
.att-art .a-focus{position:absolute;left:186px;top:128px;width:104px;height:104px;border:2px solid var(--warm);border-radius:50%}
.att-art .a-focus:before{content:'';position:absolute;left:50%;top:50%;width:12px;height:12px;margin:-6px;border-radius:50%;background:var(--warm)}
.att-art .a-focus:after{content:'';position:absolute;left:50%;top:50%;width:180px;height:2px;background:var(--warm);transform:rotate(18deg);transform-origin:left center}
.att-art .a-foot{position:absolute;left:24px;right:24px;bottom:24px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
.att-count{flex:0 1 auto;min-width:0;display:flex;align-items:center;gap:12px;padding:14px 18px;border-radius:12px;background:var(--navy);color:var(--paper)}
.att-count .a-n{margin:0;font-family:var(--disp);font-weight:600;font-size:46px;line-height:1}
.att .att-count .a-lbl{font-size:11px;color:var(--peach)}
.att-art .a-next{flex:0 0 280px;box-sizing:border-box;padding:24px;border-radius:12px;background:var(--paper);box-shadow:0 8px 24px rgba(30,26,40,.14)}
.att-art .a-next p{margin:0}
.att-art .a-eye{font-weight:600;font-size:11px;line-height:1.5;letter-spacing:2.4px;text-transform:uppercase;color:var(--red)}
.att-art .a-next .a-t{margin:10px 0 6px;font-family:var(--disp);font-weight:600;font-size:28px;line-height:1.05}
.att-art .a-next .a-q{font-family:var(--disp);font-style:italic;font-weight:500;font-size:19px;line-height:1.25;color:var(--mute)}
.att-art .a-next .a-meta{margin:12px 0;font-size:14px;line-height:1.45;color:var(--mute)}
.att-art .a-next a{font-weight:600;font-size:15px;color:var(--red);text-decoration:none}
.att-six{grid-column:1/-1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:24px 16px;list-style:none;margin:12px 0 0;padding:0}
.att-six li{border-top:3px solid var(--line);padding-top:14px}
.att-six li.a-now{border-color:var(--red)}
.att .att-six .a-lbl{font-size:11px;color:var(--mute)}
.att-six .a-t{margin:6px 0 0;font-family:var(--disp);font-weight:600;font-size:21px;line-height:1.15}
.att-six .a-now .a-t{color:var(--red)}
@media(max-width:960px){
  .att-hero .wrap{grid-template-columns:minmax(0,1fr);padding-top:44px;padding-bottom:52px}
  .att-six{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media(max-width:560px){
  .att-hero .a-pill{font-size:10.5px;letter-spacing:.8px;padding:8px 13px}
  .att-hero .a-lede{font-size:18px}
  .att-art{height:auto;padding:264px 16px 16px}
  .att-art .a-torn{left:20px;top:24px;width:250px;height:226px}
  .att-art .a-focus{left:140px;top:92px;width:84px;height:84px}
  .att-art .a-focus:after{width:130px}
  .att-art .a-rings i{top:200px}
  .att-art .a-foot{position:relative;inset:auto;flex-direction:column;align-items:flex-start}
  .att-art .a-next{flex:none;width:100%}
  .att-six{grid-template-columns:repeat(2,minmax(0,1fr))}
}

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

/* Upcoming lectures: a sideways-scrolling row */
.att-feature{background:var(--paper2);overflow:hidden}
.att-row-head{display:flex;justify-content:space-between;align-items:flex-end;gap:30px;margin-bottom:44px}
.att-arrows{display:flex;align-items:center;gap:10px}
.att-arrows button{width:52px;height:52px;border:1px solid var(--ink);background:transparent;color:var(--ink);font-size:20px;cursor:pointer;border-radius:0}
.att-arrows button:hover:not(:disabled){background:var(--ink);color:var(--paper)}
.att-arrows button:disabled{opacity:.3;cursor:default}
.att-arrows .a-lbl{margin-right:8px}
.att-row{align-items:stretch;display:flex;gap:24px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;margin-right:calc(-1 * max(24px, (100vw - 1180px) / 2));padding-right:max(24px, (100vw - 1180px) / 2)}
.att-row::-webkit-scrollbar{display:none}
.att-slide{flex:0 0 min(1000px, 86%);scroll-snap-align:start;display:grid;grid-template-columns:.75fr 1.25fr;gap:56px;align-items:center;padding:40px;background:var(--paper);border-top:3px solid var(--ink)}
.att-slide:first-child{border-color:var(--red)}
.att-slide .a-st{margin:0;font-family:var(--disp);font-weight:400;font-size:clamp(34px,3.8vw,52px);line-height:1}
.att-slide .a-st em{color:var(--red)}
.att-slide .a-q{margin:0;font-style:italic;font-size:20px;line-height:1.4;color:var(--mute)}
.att-feat-pic{position:relative;aspect-ratio:1;width:100%}
.att-feat-pic .a-face{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:var(--paper2);border:1px solid var(--ink)}
.att-feat-pic img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.05)}
.att-feat-pic .a-plate img{mix-blend-mode:multiply;filter:none}
.att-feat-pic .a-plate.a-dark{background:var(--night)}
.att-feat-pic .a-plate.a-dark img{mix-blend-mode:normal}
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
.att-mv{border-top:1px solid var(--ink)}
.att-mv:last-of-type{border-bottom:1px solid var(--ink)}
.att-mv summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:140px 1fr 56px;gap:28px;align-items:center;padding:34px 0}
.att-mv summary::-webkit-details-marker{display:none}
.att-mv summary:hover .a-name{color:var(--red)}
.att-mv summary:focus-visible{outline:2px solid var(--red);outline-offset:4px}
.att-mv .a-num{margin:0;font-family:var(--disp);font-size:96px;line-height:.8;color:var(--red)}
.att-mv .a-name{margin:0;font-family:var(--disp);font-size:46px;line-height:1;transition:color .2s}
.att-mv .a-sumlist{color:var(--mute);letter-spacing:1px}
.att-mv[open] .a-sumlist{display:none}
.att-mv .a-tog{position:relative;width:48px;height:48px;border:1px solid var(--ink);border-radius:50%}
.att-mv .a-tog::before,.att-mv .a-tog::after{content:'';position:absolute;left:50%;top:50%;width:16px;height:1.5px;background:var(--ink);transform:translate(-50%,-50%)}
.att-mv .a-tog::after{transform:translate(-50%,-50%) rotate(90deg);transition:transform .25s}
.att-mv[open] .a-tog{background:var(--ink)}
.att-mv[open] .a-tog::before,.att-mv[open] .a-tog::after{background:var(--paper)}
.att-mv[open] .a-tog::after{transform:translate(-50%,-50%) rotate(0deg)}
.att-mv-body{display:grid;grid-template-columns:.8fr 1.2fr;gap:56px;padding:0 0 56px 168px}
.att-mv .a-pic{background:var(--paper2);padding:18px}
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
.att-streams.att-points{grid-template-columns:repeat(4,1fr)}
.att-fac{display:grid;grid-template-columns:1fr 1fr;column-gap:60px}
.att-fac>div{display:flex;gap:18px;align-items:center;padding:22px 0;border-top:1px solid var(--rule)}
.att-fac .a-ph{flex:none;width:76px;height:76px;border-radius:50%;border:1.5px solid var(--red);display:flex;align-items:center;justify-content:center;font-family:var(--disp);font-size:30px;overflow:hidden}
.att-fac .a-ph img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) contrast(1.05)}
.att-fac .a-n{margin:0;font-family:var(--disp);font-size:30px;line-height:1.05}
/* Wisdom School Plus */
.att-plus .a-h2 em{color:var(--red)}
.att-plus-stats{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--ink);border-bottom:1px solid var(--ink);margin-bottom:40px}
.att-plus-stats>div{padding:26px 24px;border-left:1px solid var(--rule)}
.att-plus-stats>div:first-child{border-left:0;padding-left:0}
.att-plus-stats .a-n{margin:0 0 6px;font-family:var(--disp);font-size:64px;line-height:.9;color:var(--red)}
.att-more{margin-top:34px}
.att-more summary{list-style:none;cursor:pointer;display:inline-block}
.att-more summary::-webkit-details-marker{display:none}
.att-more .a-opened,.att-more[open] .a-closed{display:none}
.att-more[open] .a-opened{display:inline}
.att-more-body{display:flex;flex-direction:column;gap:22px;margin-top:40px;padding-top:40px;border-top:1px solid var(--ink)}
.att-certs{display:grid;grid-template-columns:.8fr 1.2fr;gap:48px;margin-top:24px;padding:34px;background:var(--paper2)}
.att-certs ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;column-gap:28px}
.att-certs li{padding:14px 0;border-top:1px solid var(--rule);font-family:var(--disp);font-size:28px;line-height:1.1}
.att-plus-foot{display:flex;justify-content:space-between;align-items:center;gap:30px;margin-top:12px}
.att-plus-foot .a-p{max-width:620px}
.att-medres .wrap{display:grid;grid-template-columns:1fr 1fr;gap:72px;align-items:center}
.att-medres .a-stack{max-width:520px}
.att-medres .a-art{display:block;max-width:480px;justify-self:end;width:100%}
.att-medres .a-art img{display:block;width:100%;height:auto}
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
  .att .a-split,.att .a-head,.att-mv-body,.att-ways .a-grid,.att-plans,.att-final .wrap{grid-template-columns:1fr;display:grid;gap:36px}
  .att-quotes .wrap{grid-template-columns:1fr;gap:16px}
  .att-rhythm .a-cards{grid-template-columns:1fr 1fr}
  .att-streams,.att-streams.att-points{grid-template-columns:1fr 1fr}
  .att-fac{grid-template-columns:1fr}
  .att-paths,.att-voices{grid-template-columns:1fr;gap:28px}
  .att-voices>div{padding:0 0 0 20px}
  .att-soon .a-r{grid-template-columns:80px 1fr;gap:6px 16px}
  .att-soon .a-who,.att-soon .a-acc{grid-column:2}
  .att-medres .wrap{grid-template-columns:1fr;gap:40px}
  .att-plus-stats{grid-template-columns:1fr}
  .att-plus-stats>div{border-left:0;padding-left:0;border-top:1px solid var(--rule)}
  .att-plus-stats>div:first-child{border-top:0}
  .att-certs{grid-template-columns:1fr;gap:20px;padding:24px}
  .att-certs ul{grid-template-columns:1fr}
  .att-plus-foot{flex-direction:column;align-items:flex-start}
  .att-medres .a-art{justify-self:start;max-width:360px}
  .att .a-whys div{grid-template-columns:1fr;gap:8px}
  .att-ways .a-deep ul{grid-template-columns:1fr}
  .att-slide{flex-basis:88%;grid-template-columns:1fr;align-content:start;align-items:start;gap:26px;padding:26px}
  .att-feat-pic{max-width:220px}
  .att-row-head{flex-direction:column;align-items:flex-start}
  .att-mv summary{grid-template-columns:56px 1fr 40px;gap:16px;padding:24px 0}
  .att-mv .a-num{font-size:56px}
  .att-mv .a-name{font-size:32px}
  .att-mv .a-tog{width:40px;height:40px}
  .att-mv-body{padding:0 0 40px}
  .att-strip a{margin-left:0}
  .att-guar{grid-template-columns:1fr;gap:16px}
  .att-guar>div:first-child{width:80px!important;height:80px!important}
}
@media(max-width:560px){
  .att-rhythm .a-cards,.att-streams,.att-streams.att-points{grid-template-columns:1fr}
  .att-mo{grid-template-columns:1fr;gap:8px}
  .att .a-b{width:100%}
}

/* ── Soft Spectrum (Dec 2026): the 2027 page brought closer to the main site. Peach and lilac grounds, one cobalt
   focal colour, a single warm red-orange mark (the focus ring and live dots), Cormorant Garamond headings and Inter text
   like the homepage, IBM Plex Mono kept only for labels and numbers. This block overrides the colours and type above. */
.att{--paper:#FCF7F1;--paper2:#ECE5F7;--peach:#F6C3A8;--ink:#1C1E2C;--navy:#22336E;--red:#2D4DB0;--warm:#E0573A;--mute:#555A6E;--night:#22336E;--line:#DDD6EA;--rule:rgba(28,30,44,.14);
  --disp:'Cormorant Garamond',Georgia,serif;--body:'Inter',system-ui,sans-serif}
.att .a-h2,.att-ways .a-t,.att-ways .a-pr,.att-slide .a-st,.att .a-bigq,.att-rhythm .a-card .a-t,
.att-mv .a-num,.att-mv .a-name,.att-mo .a-t,.att .a-whys .a-t,.att-soon .a-day,.att-soon .a-ttl,.att-streams .a-t,.att-fac .a-n,.att-plus-stats .a-n,.att-certs li,
.att-paths .a-t,.att-voices p,.att-plan .a-amt,.att-faq summary,.att-final .a-t,.att-quiet .a-h3{font-weight:600;letter-spacing:-.3px}
.att .a-h2 em{font-weight:600}
.att .a-lede{font-size:19px;line-height:1.6}
.att .a-p{font-size:17px;line-height:1.65}
/* Buttons: the site's own — Inter, sentence case, slightly rounded */
.att .a-b{font-family:var(--body);font-weight:600;font-size:16px;letter-spacing:0;text-transform:none;border-radius:4px;padding:16px 28px}
.att .a-b.a-ghost{color:var(--red);border-color:var(--red)}
.att .a-b.a-inkb{background:var(--navy);border-color:var(--navy)}
.att-quiet .a-b{font-size:15px}
/* Dark bands: deep navy, peach highlights */
.att .a-sec.a-ink,.att .a-sec.a-night,.att-strip{background:var(--navy)}
.att .a-sec.a-ink .a-p,.att .a-sec.a-night .a-p{color:#C9CEE6}
.att .a-sec.a-ink .a-fig,.att .a-sec.a-night .a-fig,.att-quotes span{color:#A9B0D3}
.att .a-sec.a-ink .a-red,.att .a-sec.a-night .a-red,.att .a-sec.a-ink .a-h2 em,.att .a-sec.a-night .a-h2 em{color:var(--peach)}
.att-strip .a-live,.att-strip .a-dot{color:var(--warm)}.att-strip .a-dot{background:var(--warm)}
.att-strip a{color:var(--peach)}
/* Rounded cards with soft lilac rules, like the site */
.att-ways .a-card,.att-plan{border:1px solid var(--line);border-radius:16px;background:#fff}
.att-ways .a-card.a-deep,.att-plan.a-deep{background:var(--navy);border-color:var(--navy)}
.att-ways .a-deep .a-b,.att-plan.a-deep .a-b{background:var(--peach);border-color:var(--peach);color:var(--ink)}
.att-rhythm .a-card{border-radius:16px;border-top:0}
.att-rhythm .a-card.a-hi{box-shadow:inset 0 3px 0 var(--peach)}
.att-slide{border-radius:16px;border-top:0;box-shadow:inset 0 3px 0 var(--line)}
.att-slide:first-child{box-shadow:inset 0 3px 0 var(--red)}
.att .a-plate,.att-certs,.att-mv .a-pic{border-radius:16px;border-color:var(--line);overflow:hidden}
.att-feat-pic .a-face{border-color:var(--line)}
.att-arrows button,.att-mv .a-tog{border-color:var(--line);border-radius:50%}
.att-toggle{border-color:var(--line);border-radius:999px;overflow:hidden}
.att-toggle button[aria-pressed="true"]{background:var(--red);color:#fff}
.att-mo.a-now,.att-soon .a-r.a-hi{background:var(--paper2);border-radius:10px}
.att-fac .a-ph{border-color:var(--warm)}
.att-final{background:var(--navy)}
.att-final .a-t em{color:var(--peach)}

/* ── Soft Spectrum, part 2 (Dec 20 2026): places where the first pass didn't carry through ── */
/* Two ways: real cards again, with readable text on the navy one */
.att .att-quiet .a-card{background:#fff;color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:32px 32px 30px;gap:14px}
.att .att-quiet .a-card.a-deep{background:var(--navy);border-color:var(--navy);color:#fff}
.att .att-quiet .a-deep .a-lbl.a-red{color:var(--peach)}
.att .att-quiet .a-deep .a-pr small,.att .att-quiet .a-deep .a-p{color:#C9CEE6}
.att .att-quiet .a-deep li{border-color:rgba(255,255,255,.16)}
.att .att-quiet .a-card.a-deep .a-b{background:var(--peach);border-color:var(--peach);color:var(--ink)}
/* The year's rhythm: cream cards on the navy band keep dark text */
.att .att-rhythm .a-card .a-p{color:var(--mute)}
.att .att-rhythm .a-card .a-red{color:var(--red)}
/* Lecture carousel: every card the same height; a long description folds behind "Read more" so one card can't stretch the row */
.att .att-readon{margin:0;padding:0;border:0}
.att .att-readon summary{padding:0;margin:0;list-style:none;cursor:pointer;width:fit-content;font-family:var(--body);font-weight:600;font-size:15px;color:var(--red);text-decoration:underline;text-underline-offset:4px}
.att .att-readon summary::-webkit-details-marker{display:none}
.att .att-readon[open] summary{margin-bottom:14px}
.att .att-readon summary .a-less,.att .att-readon[open] summary .a-all{display:none}
.att .att-readon[open] summary .a-less{display:inline}
.att .att-readon .a-p+.a-p{margin-top:14px}
.att .att-feat-pic .a-plate{border-radius:50%;padding:0}
.att .att-slide .att-who{font-family:var(--body);text-transform:none;letter-spacing:0;font-size:15px;line-height:1.4;color:var(--ink)}
.att .att-slide .att-who .a-mute{color:var(--mute)}
/* Plus pricing card and the closing band: labels and buttons visible on navy */
.att .att-plan.a-deep .a-red{color:var(--peach)}
.att .att-plan.a-deep .a-amt small{color:#C9CEE6}
.att .att-plan.a-deep .a-ticks li{border-color:rgba(255,255,255,.16)}
.att .att-final .a-b.a-inkb{background:var(--peach);border-color:var(--peach);color:var(--ink)}
.att .att-final .a-lbl{color:#C9CEE6}
/* Symposium band: the ground matches its artwork, so the picture doesn't sit in a clashing box */
.att .a-sec.a-night.att-medres{background:#2A234E}
`;
