// 案B「光」— 一画面一場面。スクロールにつれて紙の色が移ろう。
// Bloom Terra は夜から朝へ（ロゴの夜と実りの二つの半分から）。
// おかえりの食卓は外の光から、灯りのともる部屋の中へ。
import { esc, ml, val, photo, fonts, page, BASE_CSS, switcher, SWITCHER_CSS } from './lib.mjs';
import { BT, OK } from './copy.mjs';

const FONTS = fonts('family=Noto+Serif+JP:wght@300;400;500&family=Noto+Sans+JP:wght@300;400;500&family=Instrument+Serif:ital@0;1');

// 場面ごとの色。--ground と --ink を入れ替えていく
export const TONES_BT = {
  night: ['#11161F', '#E9E3D6', '#9AA0A8', '#C9A45C', '#1B222D'],
  dawn: ['#2A3142', '#EDE6D9', '#B3B1AE', '#D8B676', '#353D50'],
  morning: ['#E2D8C7', '#1F2631', '#5D6168', '#8A6424', '#D6CBB7'],
  day: ['#F1ECE3', '#1F2631', '#61656B', '#8A6424', '#E5DED1'],
};
export const TONES_OK = {
  street: ['#E7E6E1', '#24272A', '#5F6366', '#A04A2C', '#D9D8D2'],
  door: ['#EDE2CF', '#2B2520', '#6D6155', '#A04A2C', '#E0D3BC'],
  table: ['#F2E2C4', '#2E2219', '#6E5A47', '#A5482A', '#E6D2AE'],
  lamp: ['#1E1712', '#F3E6CF', '#B9A68C', '#E6A869', '#2A2019'],
};
function toneCss(t) {
  return Object.entries(t).map(([k, [g, i, s, a, p]]) =>
    `body[data-tone="${k}"],html:not(.js-tone) .scene[data-tone="${k}"]{--ground:${g};--ink:${i};--ink-soft:${s};--accent:${a};--paper-deep:${p}}`).join('\n');
}

export const CSS = (tones) => `
:root{--gut:clamp(1.25rem,5vw,4rem);
  --serif:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;
  --sans:"Noto Sans JP","Hiragino Sans",sans-serif;
  --latin:"Instrument Serif","Noto Serif JP",serif}
${toneCss(tones)}
${BASE_CSS}
body{font-family:var(--sans);font-weight:300;font-size:clamp(.95rem,.25vw + .9rem,1.05rem);line-height:2.05;letter-spacing:.05em;
  transition:background-color 1.4s ease,color 1.4s ease}
/* JS が動くときは、場面の色を body が引き受けて滑らかに移ろわせる */
.js-tone .scene{background:transparent !important}
.scene{position:relative;background:var(--ground);color:var(--ink)}
.wrap{max-width:88rem;margin-inline:auto;padding-inline:var(--gut)}
.lat{font-family:var(--latin);font-style:italic;letter-spacing:.01em}
.cap{font-size:.7rem;letter-spacing:.32em;color:var(--ink-soft)}
.serif{font-family:var(--serif)}

/* 上部：最小限 */
.bar{position:fixed;top:0;left:0;right:0;z-index:40;display:flex;justify-content:space-between;align-items:center;
  padding:1.1rem var(--gut);color:var(--ink);transition:color 1.4s}
.bar__brand{display:flex;align-items:center;gap:.8rem;text-decoration:none}
.bar__brand img{width:2.1rem;height:2.1rem;border-radius:50%}
.bar__name{font-family:var(--latin);font-style:italic;font-size:1.4rem;line-height:1}
.bar__jp{font-family:var(--serif);font-size:1.02rem;letter-spacing:.22em}
.bar__right{display:flex;align-items:center;gap:1.75rem}
.bar__book{font-size:.78rem;letter-spacing:.2em;text-decoration:none;border-bottom:1px solid var(--accent);padding-bottom:2px}
.menu-btn{display:block;font-family:var(--latin);font-style:italic;font-size:1.15rem;letter-spacing:.02em}
.menu{background:var(--ground);color:var(--ink)}
.menu a{display:block;font-family:var(--serif);font-weight:300;font-size:clamp(1.5rem,4vw,2.6rem);text-decoration:none;padding-block:.35rem;letter-spacing:.1em;transition:opacity .3s}
.menu:hover a{opacity:.45}.menu a:hover{opacity:1}
.menu .cap{margin-bottom:2rem}

/* 場面 */
.full{min-height:100svh;display:flex;flex-direction:column;justify-content:center;padding-block:7rem}
.pad{padding-block:clamp(6rem,14vw,12rem)}

/* 表紙 */
.hero__title{font-family:var(--serif);font-weight:300;font-size:clamp(2.6rem,8.4vw,8.2rem);line-height:1.28;letter-spacing:.06em;white-space:pre-line}
.hero__title span{display:block}
.hero__title span:nth-child(2){padding-left:clamp(2rem,16vw,16rem)}
.hero__foot{display:grid;grid-template-columns:repeat(12,1fr);gap:1.5rem;margin-top:clamp(3rem,8vw,6rem);align-items:end}
.hero__en{grid-column:1 / span 5;font-size:clamp(1.1rem,1.8vw,1.5rem);line-height:1.45;color:var(--ink-soft)}
.hero__lead{grid-column:7 / span 6;font-family:var(--serif);font-size:clamp(1rem,1.4vw,1.2rem);line-height:2.2}
.orbit{position:absolute;right:calc(var(--gut) + 2vw);top:18%;width:clamp(7rem,16vw,15rem);aspect-ratio:1;color:var(--accent);opacity:.9}
.orbit circle{fill:none;stroke:currentColor;stroke-width:.6}
.orbit path{fill:none;stroke:currentColor;stroke-width:.6;opacity:.7}
.draw{stroke-dasharray:640;stroke-dashoffset:640;animation:draw 3.2s cubic-bezier(.4,.1,.2,1) .4s forwards}
@keyframes draw{to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.draw{animation:none;stroke-dashoffset:0}}
.scroll-cue{position:absolute;left:var(--gut);bottom:2rem;display:flex;align-items:center;gap:1rem}
.scroll-cue::after{content:"";width:3.5rem;height:1px;background:currentColor;opacity:.5;transform-origin:left;animation:cue 2.6s ease-in-out infinite}
@keyframes cue{0%{transform:scaleX(0)}50%{transform:scaleX(1)}100%{transform:scaleX(1);opacity:0}}
@media (max-width:760px){.hero__title{font-size:clamp(2rem,10.4vw,3rem)}.hero__title span:nth-child(2){padding-left:1.2em}.scene .ok-hero__title{font-size:clamp(1.8rem,8.2vw,3rem)}.scene .solo{font-size:clamp(1.3rem,5.6vw,2rem);letter-spacing:.08em}.hero__foot{grid-template-columns:1fr}.hero__en,.hero__lead{grid-column:1}.orbit{top:auto;bottom:16%;right:var(--gut);width:6rem}}

/* 一行ずつ現れる言葉 */
.lines{font-family:var(--serif);font-weight:300;font-size:clamp(1.35rem,3vw,2.5rem);line-height:2;letter-spacing:.1em;max-width:22em;margin-left:auto}
.lines span{display:block}

/* 写真が貼りつき、言葉が流れる */
.stick{display:grid;grid-template-columns:1fr 1fr;align-items:start}
.stick__media{position:sticky;top:0;height:100svh;overflow:hidden}
.stick__media .shot,.stick__media .shot__frame{height:100%}
.stick__media .shot__frame{aspect-ratio:auto}
.stick__media img{filter:saturate(.38) sepia(.22) contrast(.96) brightness(.97)}
.stick__text{padding:clamp(6rem,14vw,12rem) var(--gut) clamp(5rem,10vw,9rem) clamp(2rem,6vw,6rem)}
.stick__name{font-family:var(--latin);font-style:italic;font-weight:400;font-size:clamp(2.4rem,5vw,4.4rem);line-height:1.05;margin:1.2rem 0 .5rem}
.stick__meta{font-size:.82rem;color:var(--ink-soft);margin-bottom:clamp(3rem,7vw,5rem)}
.stick__body p{font-family:var(--serif);font-size:clamp(1rem,1.25vw,1.1rem);line-height:2.3;max-width:26em}
.stick__body p+p{margin-top:2.2em}
.facts{margin-top:3.5rem;border-top:1px solid color-mix(in srgb,var(--ink) 20%,transparent)}
.facts li{padding-block:.85rem;border-bottom:1px solid color-mix(in srgb,var(--ink) 20%,transparent);font-size:.86rem;color:var(--ink-soft)}
@media (max-width:860px){.stick{grid-template-columns:1fr}.stick__media{position:relative;height:auto}.stick__media .shot__frame{aspect-ratio:4/5}
  .stick__text{padding-inline:var(--gut)}}

/* 焦点が移る一覧：画面の中央に来た語だけが濃くなる */
.focus-list li{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:2rem;align-items:baseline;padding-block:clamp(1.2rem,3vw,2.2rem);
  transition:opacity .8s ease}
.js-focus .focus-list li{opacity:.22}
.js-focus .focus-list li.is-focus{opacity:1}
.focus-list__k{font-family:var(--serif);font-weight:300;font-size:clamp(2.4rem,7.5vw,6.8rem);line-height:1.1;letter-spacing:.08em}
.focus-list__k small{display:block;font-family:var(--latin);font-style:italic;font-size:clamp(1rem,1.4vw,1.25rem);letter-spacing:.02em;color:var(--accent);margin-top:.6rem}
.focus-list__t{font-family:var(--serif);font-size:clamp(.98rem,1.3vw,1.12rem);line-height:2.2;max-width:24em}
@media (max-width:760px){.focus-list li{grid-template-columns:1fr;gap:.75rem}}

.intro{display:grid;grid-template-columns:repeat(12,1fr);gap:1.5rem;margin-bottom:clamp(3rem,8vw,7rem)}
.intro__h{grid-column:1 / span 7;font-family:var(--serif);font-weight:300;font-size:clamp(1.7rem,3.6vw,3rem);line-height:1.65;letter-spacing:.08em;white-space:pre-line}
.intro__p{grid-column:9 / span 4;align-self:end;font-family:var(--serif);line-height:2.2}
.intro__p p+p{margin-top:1.6em}
.intro .cap{grid-column:1 / -1}
@media (max-width:760px){.intro__h,.intro__p{grid-column:1 / -1}}

/* 三つの語を一行に */
.triad{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(1.5rem,4vw,4rem)}
.triad__k{font-family:var(--serif);font-weight:300;font-size:clamp(3rem,8vw,7rem);line-height:1;letter-spacing:.04em}
.triad__r{font-family:var(--latin);font-style:italic;color:var(--accent);font-size:1.15rem;margin:.8rem 0 1.6rem}
.triad__c{font-family:var(--serif);font-size:1.05rem;line-height:2.05;margin-bottom:.9rem}
.triad__n{font-size:.86rem;line-height:2.05;color:var(--ink-soft)}
@media (max-width:760px){.triad{grid-template-columns:1fr;gap:3.5rem}}

/* 事業：大きな行 */
.rows{border-top:1px solid color-mix(in srgb,var(--ink) 25%,transparent)}
.row{display:grid;grid-template-columns:5rem minmax(0,1fr) minmax(0,1.2fr);gap:2rem;padding-block:clamp(1.8rem,4vw,3rem);border-bottom:1px solid color-mix(in srgb,var(--ink) 25%,transparent);align-items:baseline}
.row__n{font-family:var(--latin);font-style:italic;font-size:1.3rem;color:var(--accent)}
.row__h{font-family:var(--serif);font-weight:400;font-size:clamp(1.35rem,2.6vw,2.1rem);letter-spacing:.08em}
.row__p{font-size:.92rem;line-height:2.1;color:var(--ink-soft)}
@media (max-width:760px){.row{grid-template-columns:2.5rem 1fr}.row__p{grid-column:2}}

.wide-shot{margin-block:clamp(3rem,8vw,6rem)}
.wide-shot .shot__frame{aspect-ratio:21/9}
@media (max-width:760px){.wide-shot .shot__frame{aspect-ratio:4/3}}

.passage{display:grid;grid-template-columns:repeat(12,1fr);gap:1.5rem;align-items:end}
.passage__t{grid-column:2 / span 6;font-family:var(--serif);font-weight:300;font-size:clamp(1.6rem,3.4vw,2.8rem);line-height:1.7;letter-spacing:.1em}
.passage__p{grid-column:9 / span 4}
.passage__p p{font-family:var(--serif);line-height:2.2;margin-bottom:1.5rem}
.ul{text-decoration:none;border-bottom:1px solid currentColor;padding-bottom:3px;font-size:.86rem;letter-spacing:.16em;transition:color .3s}
.ul:hover{color:var(--accent)}
@media (max-width:760px){.passage__t,.passage__p{grid-column:1 / -1}}

.end{display:grid;grid-template-columns:repeat(12,1fr);gap:1.5rem}
.end__h{grid-column:1 / span 6;font-family:var(--serif);font-weight:300;font-size:clamp(1.8rem,4vw,3.4rem);line-height:1.6;letter-spacing:.08em}
.end__side{grid-column:8 / span 5}
.end__side p{font-family:var(--serif);line-height:2.2}
.sns{margin-top:2.5rem}
.sns a{display:flex;justify-content:space-between;align-items:baseline;gap:1rem;text-decoration:none;padding-block:1.2rem;border-top:1px solid color-mix(in srgb,var(--ink) 22%,transparent)}
.sns a:last-child{border-bottom:1px solid color-mix(in srgb,var(--ink) 22%,transparent)}
.sns b{font-family:var(--latin);font-style:italic;font-weight:400;font-size:1.6rem}
.sns span{font-size:.82rem;color:var(--ink-soft)}
.sns a:hover b{color:var(--accent)}
@media (max-width:760px){.end__h,.end__side{grid-column:1 / -1}}

.facts-table{width:100%;border-collapse:collapse;font-size:.88rem;margin-top:clamp(4rem,9vw,7rem)}
.facts-table th,.facts-table td{text-align:left;padding:1rem 0;border-top:1px solid color-mix(in srgb,var(--ink) 18%,transparent);vertical-align:top}
.facts-table th{width:9rem;font-weight:400;font-size:.74rem;letter-spacing:.24em;color:var(--ink-soft)}
.foot{padding:3rem var(--gut) 5rem;display:flex;flex-wrap:wrap;gap:1rem 2rem;justify-content:space-between;font-size:.76rem;color:var(--ink-soft)}

/* おかえりの食卓 */
.ok-hero__title{font-family:var(--serif);font-weight:300;font-size:clamp(2.5rem,7.6vw,7.4rem);line-height:1.35;letter-spacing:.06em}
.ok-hero__title span{display:block}
.ok-hero__title span:nth-child(2){text-align:right}
.strip{display:flex;flex-wrap:wrap;gap:.5rem 2.5rem;align-items:baseline;margin-top:clamp(3rem,8vw,5.5rem);padding-top:1.4rem;border-top:1px solid color-mix(in srgb,var(--ink) 25%,transparent);font-size:.88rem}
.strip dt{font-size:.68rem;letter-spacing:.3em;color:var(--ink-soft);display:inline;margin-right:.8rem}
.strip dd{display:inline;margin:0}
.strip .ul{margin-left:auto}
.solo{font-family:var(--serif);font-weight:300;font-size:clamp(1.8rem,5vw,4.2rem);letter-spacing:.14em;text-align:center}
.next{display:grid;grid-template-columns:repeat(12,1fr);gap:1.5rem}
.next__h{grid-column:1 / span 5}
.next__h h2{font-family:var(--serif);font-weight:300;font-size:clamp(1.7rem,3.4vw,2.8rem);line-height:1.6;letter-spacing:.08em;margin-top:1.5rem}
.next__dl{grid-column:7 / span 6}
.next__dl div{display:grid;grid-template-columns:6rem 1fr;gap:1rem;padding-block:1.15rem;border-top:1px solid color-mix(in srgb,var(--ink) 22%,transparent)}
.next__dl dt{font-size:.72rem;letter-spacing:.26em;color:var(--ink-soft);padding-top:.25rem}
.next__dl dd{font-family:var(--serif);font-size:1.1rem}
.next__note{margin-top:1.75rem;font-size:.86rem;color:var(--ink-soft)}
@media (max-width:760px){.next__h,.next__dl{grid-column:1 / -1}}
.faq{max-width:52rem;margin-left:auto}
.faq details{border-top:1px solid color-mix(in srgb,var(--ink) 22%,transparent)}
.faq details:last-child{border-bottom:1px solid color-mix(in srgb,var(--ink) 22%,transparent)}
.faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:1rem;padding-block:1.5rem;font-family:var(--serif);font-size:clamp(1.05rem,1.7vw,1.3rem);letter-spacing:.06em}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"";flex:0 0 .7rem;height:.7rem;margin-top:.5rem;border-right:1px solid;border-bottom:1px solid;transform:rotate(45deg);transition:transform .35s}
.faq details[open] summary::after{transform:rotate(225deg)}
.faq p{padding-bottom:1.8rem;max-width:36em;color:var(--ink-soft)}
.window{position:relative;width:min(16rem,60vw);aspect-ratio:3/4;margin-inline:auto;margin-bottom:clamp(3rem,7vw,5rem)}
.window__glow{position:absolute;inset:0;background:radial-gradient(110% 85% at 50% 80%,#F7D9A6 0%,#E8AE6C 45%,#B87A48 78%,#6F4A2E 100%);animation:breathe 7s ease-in-out infinite}
.window__bars{position:absolute;inset:0;background:
  linear-gradient(90deg,transparent calc(50% - 1px),#1E1712 calc(50% - 1px),#1E1712 calc(50% + 1px),transparent calc(50% + 1px)),
  linear-gradient(180deg,transparent calc(48% - 1px),#1E1712 calc(48% - 1px),#1E1712 calc(48% + 1px),transparent calc(48% + 1px))}
@keyframes breathe{50%{filter:brightness(1.08)}}
@media (prefers-reduced-motion:reduce){.window__glow{animation:none}}
.lampcta{text-align:center}
.lampcta h2{font-family:var(--serif);font-weight:300;font-size:clamp(1.7rem,4vw,3.2rem);letter-spacing:.12em;line-height:1.7;margin-bottom:2.5rem;white-space:pre-line}
.lampcta .book{display:inline-block;font-family:var(--serif);font-size:1.05rem;letter-spacing:.3em;text-decoration:none;padding:1.1rem 2.6rem;border:1px solid var(--accent);color:var(--ink);transition:background .4s,color .4s}
.lampcta .book:hover{background:var(--accent);color:var(--ground)}
${SWITCHER_CSS}
`;

const TONE_JS = `
(function(){
  var b=document.body, scenes=document.querySelectorAll('.scene[data-tone]');
  if(!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js-tone');
  b.setAttribute('data-tone',scenes[0].getAttribute('data-tone'));
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting) b.setAttribute('data-tone',e.target.getAttribute('data-tone'));
  });},{rootMargin:'-50% 0px -50% 0px'});
  scenes.forEach(function(s){ io.observe(s); });
  // 一覧の焦点
  var items=document.querySelectorAll('.focus-list li');
  if(items.length && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.documentElement.classList.add('js-focus');
    var fo=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('is-focus',e.isIntersecting);});},{rootMargin:'-38% 0px -38% 0px'});
    items.forEach(function(i){fo.observe(i);});
  }
})();`;

function bar({ brand, nav, extra = '' }) {
  return `<header class="bar">${brand}<div class="bar__right">${extra}<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn>Index</button></div></header>
<nav class="menu" id="menu" data-menu aria-label="目次"><p class="cap">INDEX</p>${nav.map(n => `<a href="${esc(n.href)}">${ml(n.label)}</a>`).join('')}</nav>`;
}

export function renderBT(d, A) {
  const h = d.hero;
  const lines = d.statement.text.split('\n');
  const body = `<a id="top"></a>
${bar({ brand: `<a class="bar__brand" href="#top">${A.mark ? `<img src="${A.mark}" alt="">` : ''}<span class="bar__name">Bloom Terra</span></a>`, nav: d.nav })}
<main>
<section class="scene full" data-tone="night" aria-label="はじめに"><div class="wrap">
  <svg class="orbit" viewBox="0 0 200 200" aria-hidden="true"><circle class="draw" cx="100" cy="100" r="98"/><path class="draw" d="M100 2a49 49 0 0 1 0 98a49 49 0 0 0 0 98"/></svg>
  <h1 class="hero__title" data-reveal>${BT.thesis.split('\n').map(s => `<span>${esc(s)}</span>`).join('')}</h1>
  <div class="hero__foot" data-reveal="2"><p class="hero__en lat">${esc(BT.thesisEn)}</p><p class="hero__lead">${ml(h.lead)}</p></div>
  <p class="scroll-cue cap">SCROLL</p>
</div></section>

<section class="scene pad" data-tone="night" aria-label="ステートメント"><div class="wrap">
  <p class="lines">${lines.map((l, i) => `<span data-reveal="${Math.min(i + 1, 3)}">${esc(l)}</span>`).join('')}</p>
</div></section>

<section class="scene" data-tone="dawn" id="about"><div class="stick">
  <div class="stick__media">${photo({ src: A.portrait, alt: d.about.name, ratio: '4/5' })}</div>
  <div class="stick__text">
    <p class="cap" data-reveal>${esc(d.about.eyebrow)}</p>
    <h2 class="stick__name" data-reveal>${ml(d.about.name)}</h2>
    <p class="stick__meta" data-reveal>${ml(d.about.role)}　/　${ml(d.about.meta)}</p>
    <div class="stick__body">${d.about.paras.map(p => `<p data-reveal>${ml(p)}</p>`).join('')}</div>
    <ul class="facts" data-reveal>${d.about.facts.map(f => `<li>${ml(f)}</li>`).join('')}</ul>
  </div>
</div></section>

<section class="scene pad" data-tone="morning" id="fields"><div class="wrap">
  <div class="intro"><p class="cap" data-reveal>FIVE FIELDS</p><h2 class="intro__h" data-reveal>${ml(BT.fieldsTitle)}</h2><div class="intro__p" data-reveal="2"><p>${esc(BT.fieldsLead)}</p></div></div>
  <ol class="focus-list">${BT.fields.map(f => `<li><span class="focus-list__k">${f.k}<small>${f.en}</small></span><span class="focus-list__t">${f.t}</span></li>`).join('')}</ol>
</div></section>

<section class="scene pad" data-tone="day" id="value"><div class="wrap">
  <div class="intro"><p class="cap" data-reveal>SOCIAL &amp; ECONOMIC</p><h2 class="intro__h" data-reveal>${esc(BT.valueTitle)}</h2><div class="intro__p" data-reveal="2">${BT.valueParas.map(p => `<p>${esc(p)}</p>`).join('')}</div></div>
  <div class="wide-shot" data-reveal>${photo({ note: BT.shots.hero, ratio: '21/9' })}</div>
</div></section>

<section class="scene pad" data-tone="day" id="pillars"><div class="wrap">
  <div class="intro"><p class="cap" data-reveal>${esc(d.pillars.eyebrow)}</p><h2 class="intro__h" data-reveal>${ml(d.pillars.title)}</h2></div>
  <div class="triad">${d.pillars.items.map((p, i) => `<div data-reveal="${i + 1}"><div class="triad__k">${ml(p.kanji)}</div><div class="triad__r">${ml(p.read)}</div><p class="triad__c">${ml(p.copy)}</p><p class="triad__n">${ml(p.note)}</p></div>`).join('')}</div>
</div></section>

<section class="scene pad" data-tone="day" id="works"><div class="wrap">
  <div class="intro"><p class="cap" data-reveal>${esc(d.works.eyebrow)}</p><h2 class="intro__h" data-reveal>${ml(d.works.title)}</h2></div>
  <div class="rows">${d.works.items.map((w, i) => `<article class="row" data-reveal><span class="row__n">0${i + 1}</span><h3 class="row__h">${ml(w.name)}</h3><p class="row__p">${ml(w.desc)}</p></article>`).join('')}</div>
  <div class="wide-shot" data-reveal>${photo({ src: d.works.photo, note: BT.shots.works, ratio: '21/9' })}</div>
</div></section>

<section class="scene pad" data-tone="morning" aria-label="${esc(BT.tableTitle)}"><div class="wrap passage">
  <p class="passage__t" data-reveal>おかえりの食卓</p>
  <div class="passage__p" data-reveal="2"><p class="cap" style="margin-bottom:1rem">${esc(BT.tableTitle)}</p><p>${esc(BT.tableText)}</p><a class="ul" href="b-okaeri.html">食卓のページへ →</a></div>
</div></section>

<section class="scene pad" data-tone="day" id="contact"><div class="wrap">
  <div class="end">
    <h2 class="end__h" data-reveal>${ml(d.contact.title)}</h2>
    <div class="end__side" data-reveal="2">${d.contact.paras.map(p => `<p>${ml(p)}</p>`).join('')}
      <div class="sns">${d.contact.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener"><b>${ml(l.label)}</b><span>${ml(l.handle)}　${ml(l.desc)} →</span></a>`).join('')}</div></div>
  </div>
  <table class="facts-table" id="company" data-reveal><caption class="vh">${esc(d.company.eyebrow)}</caption><tbody>${d.company.rows.map(r => `<tr><th>${ml(r.label)}</th><td>${val(r.value)}</td></tr>`).join('')}</tbody></table>
</div>
<footer class="foot"><span class="lat" style="font-size:1rem">${ml(d.footer.co)}</span><span>${ml(d.footer.tagline)}</span><span>${ml(d.footer.copyright)}</span></footer>
</section>
</main>
${switcher('b', 'bt')}`;
  return page({ title: 'Bloom Terra — 案B 光', description: d.footer.tagline, fontLinks: FONTS, css: CSS(TONES_BT), body, js: TONE_JS, bodyClass: '" data-tone="night' });
}

export function renderOK(d, A) {
  const h = d.hero;
  const bookHref = '../okaeri/yoyaku/';
  const nav = d.nav.map(n => /yoyaku/.test(n.href) ? { ...n, href: bookHref } : n);
  const pick = l => d.next.rows.find(r => r.label === l);
  const stripRows = ['日にち', '時間', '場所'].map(pick).filter(Boolean);
  const mapRow = d.access.map.href
    ? `<a class="ul" href="${esc(d.access.map.href)}" target="_blank" rel="noopener">${ml(d.access.map.label)} →</a>`
    : `<span class="tbd">地図のリンクを記入</span>`;
  const body = `<a id="top"></a>
${bar({ brand: `<a class="bar__brand" href="#top"><span class="bar__jp">おかえりの食卓</span></a>`, nav, extra: `<a class="bar__book" href="${bookHref}">予約する</a>` })}
<main>
<section class="scene full" data-tone="street" aria-label="はじめに"><div class="wrap">
  <p class="cap" data-reveal style="margin-bottom:2.5rem">${esc(h.eyebrow)}</p>
  <h1 class="ok-hero__title" data-reveal>${h.title.split('\n').map(s => `<span>${esc(s)}</span>`).join('')}</h1>
  <dl class="strip" data-reveal="2"><span class="cap">NEXT</span>${stripRows.map(r => `<div><dt>${ml(r.label)}</dt><dd>${val(r.value)}</dd></div>`).join('')}<a class="ul" href="#next">くわしく →</a></dl>
</div></section>

<section class="scene full" data-tone="street" aria-label="ひとこと"><div class="wrap"><p class="solo" data-reveal>${ml(h.lead)}</p>
  <p data-reveal="2" style="text-align:center;margin-top:2.5rem;color:var(--ink-soft);font-family:var(--serif)">${ml(h.note)}</p></div></section>

<section class="scene pad" data-tone="door" id="about"><div class="wrap">
  <div class="intro"><p class="cap" data-reveal>${esc(d.about.eyebrow)}</p><h2 class="intro__h" data-reveal>${esc(OK.sameTitle)}</h2>
    <div class="intro__p" data-reveal="2">${OK.sameParas.map(p => `<p>${esc(p)}</p>`).join('')}</div></div>
  <div class="wide-shot" data-reveal>${photo({ src: d.about.photo, note: OK.shots.hero, ratio: '21/9' })}</div>
  <div class="intro" style="margin-top:clamp(4rem,9vw,7rem)"><h2 class="intro__h" data-reveal style="font-size:clamp(1.4rem,2.6vw,2.1rem)">${ml(d.about.title)}</h2>
    <div class="intro__p" data-reveal="2">${d.about.paras.map(p => `<p>${ml(p)}</p>`).join('')}</div></div>
  <ol class="focus-list">${d.about.points.map(p => `<li><span class="focus-list__k">${ml(p.icon)}</span><span class="focus-list__t">${ml(p.text)}</span></li>`).join('')}</ol>
</div></section>

<section class="scene pad" data-tone="table" id="next"><div class="wrap next">
  <div class="next__h"><p class="cap" data-reveal>${esc(d.next.eyebrow)}</p><h2 data-reveal>${ml(d.next.title)}</h2></div>
  <div class="next__dl" data-reveal="2"><dl>${d.next.rows.map(r => `<div><dt>${ml(r.label)}</dt><dd>${val(r.value)}</dd></div>`).join('')}</dl><p class="next__note">${ml(d.next.note)}</p></div>
</div></section>

<section class="scene pad" data-tone="table" id="faq"><div class="wrap">
  <div class="intro"><p class="cap" data-reveal>${esc(d.faq.eyebrow)}</p><h2 class="intro__h" data-reveal>${ml(d.faq.title)}</h2></div>
  <div class="faq" data-reveal>${d.faq.items.map(q => `<details><summary>${ml(q.q)}</summary><p>${val(q.a)}</p></details>`).join('')}</div>
</div></section>

<section class="scene pad" data-tone="door" id="access"><div class="wrap next">
  <div class="next__h"><p class="cap" data-reveal>${esc(d.access.eyebrow)}</p><h2 data-reveal>${ml(d.access.title)}</h2><div data-reveal style="margin-top:2.5rem">${photo({ src: d.access.photo, note: OK.shots.door, ratio: '4/5' })}</div></div>
  <div class="next__dl" data-reveal="2"><dl>${d.access.rows.map(r => `<div><dt>${ml(r.label)}</dt><dd>${val(r.value)}</dd></div>`).join('')}</dl><p class="next__note">${mapRow}</p></div>
</div></section>

<section class="scene pad" data-tone="lamp" id="contact"><div class="wrap">
  <div class="lampcta">
    <div class="window" data-reveal aria-hidden="true"><div class="window__glow"></div><div class="window__bars"></div></div>
    <h2 data-reveal>${ml(d.contact.title)}</h2>
    <a class="book" data-reveal href="${bookHref}">${ml(h.ctaA.label)}</a>
  </div>
  <div class="end" style="margin-top:clamp(5rem,10vw,8rem)">
    <div class="end__h" data-reveal style="font-size:clamp(1.3rem,2.4vw,1.8rem)">${ml(d.contact.eyebrow)}</div>
    <div class="end__side" data-reveal="2">${d.contact.paras.map(p => `<p>${ml(p)}</p>`).join('')}
      <div class="sns">${d.contact.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener"><b>${ml(l.label)}</b><span>${ml(l.handle)}　${ml(l.desc)} →</span></a>`).join('')}</div></div>
  </div>
  <table class="facts-table" data-reveal><caption class="vh">${esc(d.host.eyebrow)}</caption><tbody>${d.host.rows.map(r => `<tr><th>${ml(r.label)}</th><td>${val(r.value)}</td></tr>`).join('')}</tbody></table>
  <p style="margin-top:2rem;font-size:.86rem;color:var(--ink-soft);max-width:40em">${ml(d.host.note)}</p>
  <p style="margin-top:1.25rem"><a class="ul" href="b-bloomterra.html">${ml(d.host.link.label)} →</a></p>
</div>
<footer class="foot"><span class="serif" style="letter-spacing:.2em">${ml(d.footer.co)}</span><span>${ml(d.footer.tagline)}</span><span>${ml(d.footer.copyright)}</span></footer>
</section>
</main>
${switcher('b', 'ok')}`;
  return page({ title: 'おかえりの食卓 — 案B 光', description: d.footer.tagline, fontLinks: FONTS, css: CSS(TONES_OK), body, js: TONE_JS, bodyClass: '" data-tone="street' });
}
