// 案A「紙面」— 季刊誌の誌面のように組む。縦組みの大見出し、柱とノンブル、奥付。
import { esc, ml, val, photo, fonts, page, BASE_CSS, switcher, SWITCHER_CSS } from './lib.mjs';
import { BT, OK } from './copy.mjs';

const FONTS = fonts('family=Shippori+Mincho+B1:wght@400;500;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Zen+Kaku+Gothic+New:wght@400;500');
const KANJI_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

const CSS = `
:root{
  --gut:clamp(1.25rem,4.5vw,3.5rem);
  --mincho:"Shippori Mincho B1","Hiragino Mincho ProN","Yu Mincho",serif;
  --latin:"Cormorant Garamond","Shippori Mincho B1",serif;
  --gothic:"Zen Kaku Gothic New","Hiragino Sans",sans-serif;
}
body.bt{--ground:#EEE9DF;--paper-deep:#E3DCCD;--ink:#1D232C;--ink-soft:#5E6168;--accent:#8A6424;--rule:rgba(29,35,44,.22);--seal:#8A6424}
body.ok{--ground:#F1E9DA;--paper-deep:#E6DBC6;--ink:#2B2420;--ink-soft:#6C5F55;--accent:#A24A2A;--rule:rgba(43,36,32,.24);--seal:#B0432A}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]) body.bt{--ground:#17191D;--paper-deep:#22252A;--ink:#E8E2D4;--ink-soft:#A29C90;--accent:#D0AE6E;--rule:rgba(232,226,212,.2)}
  :root:not([data-theme="light"]) body.ok{--ground:#1B1714;--paper-deep:#27211C;--ink:#EDE3D2;--ink-soft:#AD9F8E;--accent:#E08A62;--rule:rgba(237,227,210,.2)}
}
:root[data-theme="dark"] body.bt{--ground:#17191D;--paper-deep:#22252A;--ink:#E8E2D4;--ink-soft:#A29C90;--accent:#D0AE6E;--rule:rgba(232,226,212,.2)}
:root[data-theme="dark"] body.ok{--ground:#1B1714;--paper-deep:#27211C;--ink:#EDE3D2;--ink-soft:#AD9F8E;--accent:#E08A62;--rule:rgba(237,227,210,.2)}
${BASE_CSS}
body{font-family:var(--mincho);font-size:clamp(.95rem,.3vw + .9rem,1.0625rem);line-height:2.05;letter-spacing:.04em;font-feature-settings:"palt" 0}
/* 紙の繊維。ほとんど見えない程度 */
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:1;opacity:.5;mix-blend-mode:multiply;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .35 0 0 0 0 .3 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) body::before{mix-blend-mode:screen;opacity:.25}}

.sheet{position:relative;max-width:84rem;margin-inline:auto;padding-inline:var(--gut)}
.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:clamp(.75rem,2vw,1.75rem)}
.rule{border:0;border-top:1px solid var(--rule);margin:0}
.lat{font-family:var(--latin);font-style:italic;letter-spacing:.02em}
.small{font-family:var(--gothic);font-size:.72rem;letter-spacing:.16em;color:var(--ink-soft);line-height:1.7}
.folio{font-family:var(--latin);font-size:.95rem;color:var(--ink-soft);letter-spacing:.1em}

/* 柱（ヘッダー） */
.mast{position:relative;z-index:30;border-bottom:1px solid var(--rule)}
.mast__in{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding-block:1.1rem}
.mast__brand{display:flex;align-items:center;gap:.9rem;text-decoration:none}
.mast__mark{width:2.3rem;height:2.3rem;border-radius:50%;object-fit:cover}
.mast__name{font-family:var(--latin);font-style:italic;font-weight:500;font-size:1.45rem;letter-spacing:.01em;line-height:1}
.mast__sub{font-family:var(--gothic);font-size:.66rem;letter-spacing:.24em;color:var(--ink-soft)}
.mast__nav{display:flex;gap:clamp(1rem,2vw,2rem);font-family:var(--gothic);font-size:.76rem;letter-spacing:.12em}
.mast__nav a{text-decoration:none;display:flex;gap:.45rem;align-items:baseline}
.mast__nav a span{font-family:var(--latin);font-style:italic;color:var(--accent);font-size:.9rem}
.mast__nav a:hover{color:var(--accent)}
.mast__nav .is-key{border-bottom:1px solid var(--accent);padding-bottom:2px}
@media (max-width:900px){.mast__nav{display:none}.menu-btn{display:block}}
.menu a{display:flex;gap:1rem;align-items:baseline;text-decoration:none;font-size:1.5rem;padding-block:.7rem;border-bottom:1px solid var(--rule)}
.menu a span{font-family:var(--latin);font-style:italic;color:var(--accent);font-size:1rem;width:2rem}

/* 表紙の見開き */
.cover{padding-block:clamp(2.5rem,6vw,5rem) clamp(4rem,9vw,8rem)}
.cover__photo{grid-column:1 / span 7;grid-row:1 / span 2;align-self:start;margin-top:clamp(0rem,4vw,4rem)}
.cover__title{grid-column:9 / span 4;grid-row:1;justify-self:end;writing-mode:vertical-rl;
  font-weight:500;font-size:clamp(2.6rem,min(6.4vw,9.5vh),6.2rem);line-height:1.32;letter-spacing:.14em;
  white-space:pre;margin-top:-.2em}
.cover__side{grid-column:8 / span 1;grid-row:1;writing-mode:vertical-rl;justify-self:center;padding-top:.5rem}
.cover__text{grid-column:9 / span 4;grid-row:2;align-self:end;padding-top:2.5rem}
.cover__en{font-size:clamp(1.1rem,1.6vw,1.35rem);line-height:1.5;margin-bottom:1.75rem;color:var(--ink-soft)}
.cover__lead{font-size:clamp(1rem,1.3vw,1.12rem);line-height:2.25;margin-bottom:1.25rem}
.cover__note{font-family:var(--gothic);font-size:.84rem;line-height:2;color:var(--ink-soft);margin-bottom:2rem}
.links-inline{display:flex;flex-wrap:wrap;gap:1.5rem;font-family:var(--gothic);font-size:.84rem;letter-spacing:.1em}
.arrow{text-decoration:none;border-bottom:1px solid currentColor;padding-bottom:3px;display:inline-flex;gap:.6rem;align-items:baseline;transition:color .25s,gap .25s}
.arrow::after{content:"→";font-family:var(--latin)}
.arrow:hover{color:var(--accent);gap:.9rem}
@media (max-width:820px){
  .cover .grid{grid-template-columns:repeat(6,minmax(0,1fr))}
  .cover__title{grid-column:2 / span 5;font-size:clamp(2.2rem,min(11vw,6.5vh),3.6rem)}
  .cover__side{grid-column:1 / span 1;justify-self:start}
  .cover__photo{grid-column:1 / -1;grid-row:3;margin-top:2.5rem}
  .cover__text{grid-column:1 / -1;grid-row:2}
}

/* 本文の誌面 */
.spread{padding-block:clamp(3rem,7vw,6rem);position:relative}
.head{display:flex;align-items:baseline;gap:1.25rem;margin-bottom:clamp(2rem,5vw,4rem)}
.head__num{font-family:var(--latin);font-style:italic;font-size:clamp(2.5rem,5vw,4rem);line-height:1;color:var(--accent)}
.head__lbl{font-family:var(--gothic);font-size:.72rem;letter-spacing:.3em;color:var(--ink-soft)}
.head .rule{flex:1;align-self:center}
.h2{font-weight:500;font-size:clamp(1.65rem,3.4vw,2.75rem);line-height:1.6;letter-spacing:.08em;white-space:pre-line;text-wrap:balance}
.body p+p{margin-top:1.3em}

.statement{padding-block:clamp(5rem,12vw,10rem)}
.statement__mark{grid-column:2 / span 1;width:clamp(3rem,5vw,4.5rem);border-radius:50%}
.statement__text{grid-column:4 / span 8;font-size:clamp(1.25rem,2.4vw,2rem);line-height:2.15;letter-spacing:.1em;white-space:pre-line}
@media (max-width:820px){.statement__mark{grid-column:1 / -1;margin-bottom:2rem}.statement__text{grid-column:1 / -1}}

.profile__photo{grid-column:1 / span 5}
.profile__photo img{filter:grayscale(1) contrast(1.04) brightness(1.02)}
body.bt .profile__photo .shot__frame{background:var(--paper-deep)}
@media (prefers-color-scheme:light){.profile__photo img{mix-blend-mode:multiply}}
.profile__text{grid-column:7 / span 6;padding-top:clamp(0rem,8vw,7rem)}
.byline{border-top:1px solid var(--ink);border-bottom:1px solid var(--rule);padding-block:1rem;margin-bottom:2rem;display:grid;grid-template-columns:auto 1fr;gap:.2rem 1.5rem;align-items:baseline}
.byline__name{font-family:var(--latin);font-size:clamp(1.6rem,3vw,2.25rem);letter-spacing:.06em;grid-row:span 2}
.cols{columns:2 16em;column-gap:2.5rem}
.cols p{break-inside:avoid-column}
.margin-notes{margin-top:2.5rem;display:grid;gap:.4rem}
.margin-notes li{font-family:var(--gothic);font-size:.8rem;color:var(--ink-soft);padding-left:1.4rem;position:relative}
.margin-notes li::before{content:"＊";position:absolute;left:0;color:var(--accent)}
@media (max-width:820px){.profile__photo{grid-column:1 / span 10}.profile__text{grid-column:1 / -1;padding-top:2.5rem}}

/* 五つの範囲：目次のように、段を少しずつずらして組む */
.fields__intro{grid-column:1 / span 5}
.fields__intro .body{margin-top:1.5rem;font-size:.95rem;color:var(--ink-soft)}
.fields__shot{grid-column:8 / span 5;margin-top:clamp(0rem,6vw,5rem)}
.toc{margin-top:clamp(3rem,7vw,6rem);border-top:1px solid var(--ink)}
.toc li{display:grid;grid-template-columns:4rem minmax(9rem,14rem) 1fr;gap:1.5rem;align-items:baseline;padding-block:1.6rem;border-bottom:1px solid var(--rule)}
.toc li:nth-child(2){padding-left:6%}.toc li:nth-child(3){padding-left:12%}.toc li:nth-child(4){padding-left:6%}
.toc__n{font-size:1.5rem;color:var(--accent)}
.toc__k{font-size:clamp(1.3rem,2.4vw,1.75rem);letter-spacing:.12em}
.toc__k small{display:block;font-family:var(--latin);font-style:italic;font-size:.9rem;color:var(--ink-soft);letter-spacing:.04em}
.toc__t{font-size:.95rem;max-width:30em}
@media (max-width:820px){.fields__intro,.fields__shot{grid-column:1 / -1}.fields__shot{margin-top:2.5rem}
  .toc li{grid-template-columns:2.5rem 1fr;padding-left:0 !important}.toc__t{grid-column:2}}

.value__title{grid-column:1 / span 6}
.value__body{grid-column:8 / span 4;padding-top:.6rem}
.value__body p:first-child{font-size:1.15rem;line-height:2.1}
@media (max-width:820px){.value__title,.value__body{grid-column:1 / -1}.value__body{padding-top:2rem}}

.pillars{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--ink)}
.pillar{padding:2.25rem clamp(1rem,2.5vw,2.25rem) 0;border-left:1px solid var(--rule)}
.pillar:first-child{border-left:0;padding-left:0}
.pillar__k{font-size:clamp(3.2rem,7vw,5.5rem);line-height:1;letter-spacing:.05em}
.pillar__r{margin:.9rem 0 1.4rem}
.pillar__c{font-size:1.08rem;line-height:2;margin-bottom:.9rem}
.pillar__n{font-family:var(--gothic);font-size:.84rem;line-height:2;color:var(--ink-soft)}
@media (max-width:820px){.pillars{grid-template-columns:1fr}.pillar{border-left:0;padding-left:0;border-bottom:1px solid var(--rule);padding-bottom:2rem}}

.works__list{grid-column:1 / span 7}
.works__shot{grid-column:9 / span 4;position:sticky;top:2rem;align-self:start}
.work{display:grid;grid-template-columns:3rem 1fr;gap:1.25rem;padding-block:2rem;border-bottom:1px solid var(--rule)}
.work:first-child{border-top:1px solid var(--ink)}
.work__n{font-family:var(--latin);font-style:italic;font-size:1.6rem;color:var(--accent);line-height:1.3}
.work__name{font-weight:500;font-size:clamp(1.25rem,2.2vw,1.6rem);letter-spacing:.08em;margin-bottom:.6rem}
.work__desc{font-family:var(--gothic);font-size:.88rem;line-height:2.05;color:var(--ink-soft)}
@media (max-width:820px){.works__list,.works__shot{grid-column:1 / -1}.works__shot{position:static;margin-top:2.5rem}}

/* 囲み記事 */
.sidebar{grid-column:3 / span 8;border:1px solid var(--ink);padding:clamp(1.5rem,4vw,3rem);display:grid;grid-template-columns:auto 1fr;gap:2rem;align-items:start}
.sidebar__v{writing-mode:vertical-rl;font-size:1.35rem;letter-spacing:.2em;border-left:1px solid var(--rule);padding-left:1.5rem}
.sidebar p{font-size:.95rem}
@media (max-width:820px){.sidebar{grid-column:1 / -1;grid-template-columns:1fr}.sidebar__v{writing-mode:horizontal-tb;border:0;padding:0}}

/* 連絡 */
.contact__title{grid-column:1 / span 6}
.contact__body{grid-column:8 / span 5;padding-top:.6rem}
.biglinks{margin-top:2.5rem;border-top:1px solid var(--ink)}
.biglinks a{display:grid;grid-template-columns:7rem 1fr auto;gap:1rem;align-items:baseline;padding-block:1.3rem;border-bottom:1px solid var(--rule);text-decoration:none;transition:padding .3s,color .3s}
.biglinks a:hover{padding-left:.75rem;color:var(--accent)}
.biglinks b{font-weight:400;font-size:1.3rem;letter-spacing:.04em}
.biglinks span{font-family:var(--gothic);font-size:.8rem;color:var(--ink-soft)}
.biglinks em{font-family:var(--latin);font-style:italic;font-size:1rem}
@media (max-width:820px){.contact__title,.contact__body{grid-column:1 / -1}.contact__body{padding-top:2rem}.biglinks a{grid-template-columns:1fr auto}.biglinks em{grid-row:1;grid-column:1}}

/* 奥付 */
.colophon{padding-block:clamp(4rem,9vw,7rem) 6rem;border-top:3px double var(--rule)}
.colophon__in{grid-column:4 / span 6;text-align:center}
.colophon__t{font-size:1rem;letter-spacing:.5em;margin-bottom:2rem}
.colophon table{width:100%;border-collapse:collapse;font-size:.86rem;text-align:left}
.colophon th,.colophon td{padding:.85rem 0;border-bottom:1px solid var(--rule);vertical-align:top}
.colophon th{width:7.5rem;font-family:var(--gothic);font-weight:400;font-size:.74rem;letter-spacing:.2em;color:var(--ink-soft)}
.colophon__foot{margin-top:3rem}
@media (max-width:820px){.colophon__in{grid-column:1 / -1}}

/* おかえりの食卓：お品書き */
.menu-sheet{grid-column:1 / span 6;grid-row:1 / span 2;align-self:start;border:1px solid var(--ink);outline:1px solid var(--ink);outline-offset:5px;
  padding:clamp(1.5rem,4vw,2.75rem);margin:clamp(.5rem,4vw,3rem) 6px 0;position:relative;background:var(--ground)}
.menu-sheet__t{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--ink);padding-bottom:1rem;margin-bottom:.5rem}
.menu-sheet__t b{font-weight:500;font-size:1.4rem;letter-spacing:.3em}
.menu-sheet dl{display:grid}
.menu-sheet dl div{display:flex;align-items:baseline;gap:.75rem;padding-block:.95rem;border-bottom:1px dotted var(--rule)}
.menu-sheet dt{font-family:var(--gothic);font-size:.76rem;letter-spacing:.24em;color:var(--ink-soft);flex:0 0 auto}
.menu-sheet dt::after{content:"";display:inline-block}
.menu-sheet .lead{flex:1;border-bottom:1px dotted var(--ink-soft);transform:translateY(-.3em);min-width:1rem}
.menu-sheet dd{text-align:right;font-size:1.02rem;flex:0 1 auto;min-width:0}
.menu-sheet__note{font-family:var(--gothic);font-size:.8rem;line-height:1.95;color:var(--ink-soft);margin-top:1.4rem}
.seal{position:absolute;right:clamp(-1.5rem,-2vw,-.5rem);bottom:-2.6rem;width:6.2rem;height:6.2rem;background:var(--seal);color:#F7EEDF;
  display:flex;align-items:center;justify-content:center;text-decoration:none;writing-mode:vertical-rl;font-size:1.05rem;letter-spacing:.3em;
  transform:rotate(-4deg);transition:transform .35s cubic-bezier(.2,.7,.2,1)}
.seal::before{content:"";position:absolute;inset:5px;border:1px solid rgba(247,238,223,.55)}
.seal:hover{transform:rotate(0) scale(1.04)}
.ok .cover__title{font-size:clamp(2.4rem,min(5.4vw,7.6vh),5.2rem)}
@media (max-width:820px){.ok .cover__title{font-size:clamp(2rem,min(10vw,5.6vh),3.2rem)}}
.ok .cover__text{grid-column:8 / span 5}
.ok-lead{font-size:clamp(1.3rem,2.4vw,1.9rem);letter-spacing:.12em;margin-bottom:1.5rem}
@media (max-width:820px){.menu-sheet dl div{flex-wrap:wrap}.menu-sheet .lead{display:none}.menu-sheet dd{margin-left:auto;max-width:100%;overflow-wrap:anywhere}.menu-sheet{grid-column:1 / -1;grid-row:3;margin-top:3rem}.ok .cover__text{grid-column:1 / -1}}

.same__title{grid-column:1 / span 5}
.same__body{grid-column:1 / span 5;margin-top:2rem}
.same__shot{grid-column:7 / span 6;grid-row:1 / span 2}
@media (max-width:820px){.same__title,.same__body,.same__shot{grid-column:1 / -1;grid-row:auto}.same__shot{margin-top:2.5rem}}

.points{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin-top:clamp(3rem,6vw,5rem);border-top:1px solid var(--ink)}
.point{display:flex;gap:1.5rem;padding:2rem clamp(1rem,2vw,2rem) 0;border-left:1px solid var(--rule)}
.point:first-child{border-left:0;padding-left:0}
.point__k{writing-mode:vertical-rl;font-size:clamp(1.6rem,3vw,2.3rem);letter-spacing:.18em;line-height:1;color:var(--accent);flex:0 0 auto}
.point p{font-family:var(--gothic);font-size:.88rem;line-height:2.05}
@media (max-width:820px){.points{grid-template-columns:1fr}.point{border-left:0;padding-left:0;border-bottom:1px solid var(--rule);padding-bottom:2rem}}

.qa{grid-column:3 / span 8;border-top:1px solid var(--ink)}
.qa details{border-bottom:1px solid var(--rule)}
.qa summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:2.5rem 1fr 1.5rem;gap:1rem;align-items:baseline;padding-block:1.5rem;font-size:1.1rem;letter-spacing:.06em}
.qa summary::-webkit-details-marker{display:none}
.qa summary::after{content:"＋";font-family:var(--gothic);color:var(--ink-soft);transition:transform .3s}
.qa details[open] summary::after{transform:rotate(45deg)}
.qa__m{color:var(--accent);font-size:1.15rem}
.qa__a{display:grid;grid-template-columns:2.5rem 1fr;gap:1rem;padding-bottom:1.75rem;font-family:var(--gothic);font-size:.9rem;line-height:2.05;color:var(--ink-soft)}
.qa__a .qa__m{font-family:var(--mincho)}
@media (max-width:820px){.qa{grid-column:1 / -1}}

.access__shot{grid-column:1 / span 5}
.access__body{grid-column:7 / span 6}
.plain{width:100%;border-collapse:collapse;font-size:.95rem}
.plain th,.plain td{text-align:left;padding:1rem 0;border-bottom:1px solid var(--rule);vertical-align:top}
.plain th{width:6.5rem;font-family:var(--gothic);font-weight:400;font-size:.74rem;letter-spacing:.2em;color:var(--ink-soft)}
.plain tr:first-child th,.plain tr:first-child td{border-top:1px solid var(--ink)}
@media (max-width:820px){.access__shot,.access__body{grid-column:1 / -1}.access__body{margin-top:2.5rem}}
.host-note{font-family:var(--gothic);font-size:.82rem;color:var(--ink-soft);margin-top:1.5rem;line-height:2}
${SWITCHER_CSS}
`;

function navLinks(nav, key) {
  return nav.map((n, i) => {
    const num = String(i + 1).padStart(2, '0');
    return `<a href="${esc(n.href)}"${n.href === key ? ' class="is-key"' : ''}><span>${num}</span>${ml(n.label)}</a>`;
  }).join('');
}

function mast({ brand, nav, mark, key, sub }) {
  return `<header class="mast"><div class="sheet mast__in">
<a class="mast__brand" href="#top">${mark ? `<img class="mast__mark" src="${mark}" alt="">` : ''}<span><span class="mast__name">${brand}</span><br><span class="mast__sub">${sub}</span></span></a>
<nav class="mast__nav" aria-label="サイト内">${navLinks(nav, key)}</nav>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn>目次</button>
</div></header>
<nav class="menu" id="menu" data-menu aria-label="目次">${navLinks(nav, key)}</nav>`;
}

const headOf = (num, label) => `<div class="head" data-reveal><span class="head__num">${num}</span><span class="head__lbl">${label}</span><hr class="rule"></div>`;

export function renderBT(d, A) {
  const h = d.hero;
  const body = `<a id="top"></a>
${mast({ brand: 'Bloom Terra', nav: d.nav, mark: A.mark, key: '#contact', sub: esc(d.brand.sub) })}
<main>
<section class="cover sheet" aria-label="はじめに">
  <div class="grid">
    <p class="cover__side small">${esc(h.eyebrow)} — 合同会社</p>
    <h1 class="cover__title" data-reveal>${ml(BT.thesis)}</h1>
    <div class="cover__photo" data-reveal="2">${photo({ note: BT.shots.hero, ratio: '5/6', caption: 'fig. 1' })}</div>
    <div class="cover__text" data-reveal="3">
      <p class="cover__en lat">${esc(BT.thesisEn)}</p>
      <p class="cover__lead">${ml(h.lead)}</p>
      <p class="cover__note">${ml(h.note)}</p>
      <div class="links-inline"><a class="arrow" href="${esc(h.ctaA.href)}">${ml(h.ctaA.label)}</a><a class="arrow" href="${esc(h.ctaB.href)}">${ml(h.ctaB.label)}</a></div>
    </div>
  </div>
</section>

<section class="statement sheet" aria-label="ステートメント"><hr class="rule"><div class="grid" style="padding-top:clamp(4rem,9vw,7rem)">
  ${A.mark ? `<img class="statement__mark" src="${A.mark}" alt="Bloom Terra のマーク" data-reveal>` : ''}
  <p class="statement__text" data-reveal="2">${ml(d.statement.text)}</p>
</div></section>

<section class="spread sheet" id="about">
  ${headOf('i', esc(d.about.eyebrow))}
  <div class="grid">
    <div class="profile__photo" data-reveal>${photo({ src: A.portrait, alt: `${d.about.name}`, ratio: '2/3', caption: `${d.about.name}　${d.about.meta}` })}</div>
    <div class="profile__text">
      <div class="byline" data-reveal><span class="byline__name">${ml(d.about.name)}</span><span class="small">${ml(d.about.role)}</span><span class="small">${ml(d.about.meta)}</span></div>
      <div class="body cols" data-reveal="2">${d.about.paras.map(p => `<p>${ml(p)}</p>`).join('')}</div>
      <ul class="margin-notes" data-reveal="3">${d.about.facts.map(f => `<li>${ml(f)}</li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="spread sheet" id="fields">
  ${headOf('ii', '五つの範囲')}
  <div class="grid">
    <div class="fields__intro" data-reveal><h2 class="h2">${ml(BT.fieldsTitle)}</h2><p class="body">${esc(BT.fieldsLead)}</p></div>
    <div class="fields__shot" data-reveal="2">${photo({ note: BT.shots.fields, ratio: '4/3', caption: 'fig. 2' })}</div>
  </div>
  <ol class="toc">${BT.fields.map((f, i) => `<li data-reveal><span class="toc__n">${KANJI_NUM[i]}</span><span class="toc__k">${f.k}<small>${f.en}</small></span><span class="toc__t">${f.t}</span></li>`).join('')}</ol>
</section>

<section class="spread sheet" id="value">
  ${headOf('iii', '事業として')}
  <div class="grid">
    <h2 class="h2 value__title" data-reveal>${esc(BT.valueTitle)}</h2>
    <div class="value__body body" data-reveal="2">${BT.valueParas.map(p => `<p>${esc(p)}</p>`).join('')}</div>
  </div>
</section>

<section class="spread sheet" id="pillars">
  ${headOf('iv', esc(d.pillars.eyebrow))}
  <h2 class="h2" data-reveal style="margin-bottom:clamp(2.5rem,6vw,4.5rem);max-width:20em">${ml(d.pillars.title)}</h2>
  <div class="pillars">${d.pillars.items.map((p, i) => `<div class="pillar" data-reveal="${i + 1}"><div class="pillar__k">${ml(p.kanji)}</div><div class="pillar__r lat folio">${ml(p.read)}</div><p class="pillar__c">${ml(p.copy)}</p><p class="pillar__n">${ml(p.note)}</p></div>`).join('')}</div>
</section>

<section class="spread sheet" id="works">
  ${headOf('v', esc(d.works.eyebrow))}
  <h2 class="h2" data-reveal style="margin-bottom:clamp(2.5rem,6vw,4.5rem)">${ml(d.works.title)}</h2>
  <div class="grid">
    <div class="works__list">${d.works.items.map((w, i) => `<article class="work" data-reveal><span class="work__n">${i + 1}.</span><div><h3 class="work__name">${ml(w.name)}</h3><p class="work__desc">${ml(w.desc)}</p></div></article>`).join('')}</div>
    <div class="works__shot" data-reveal="2">${photo({ src: d.works.photo, note: BT.shots.works, ratio: '3/4', caption: 'fig. 3' })}</div>
  </div>
</section>

<section class="spread sheet" aria-label="${esc(BT.tableTitle)}"><div class="grid">
  <aside class="sidebar" data-reveal><span class="sidebar__v">おかえりの食卓</span><div><p class="small" style="margin-bottom:1rem">${esc(BT.tableTitle)}</p><p>${esc(BT.tableText)}</p><p style="margin-top:1.5rem"><a class="arrow" href="a-okaeri.html">おかえりの食卓を見る</a></p></div></aside>
</div></section>

<section class="spread sheet" id="contact">
  ${headOf('vi', esc(d.contact.eyebrow))}
  <div class="grid">
    <h2 class="h2 contact__title" data-reveal>${ml(d.contact.title)}</h2>
    <div class="contact__body" data-reveal="2">
      <div class="body">${d.contact.paras.map(p => `<p>${ml(p)}</p>`).join('')}</div>
      <div class="biglinks">${d.contact.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener"><em>${ml(l.label)}</em><b>${ml(l.handle)}</b><span>${ml(l.desc)} →</span></a>`).join('')}</div>
    </div>
  </div>
</section>
</main>

<footer class="colophon sheet" id="company"><div class="grid"><div class="colophon__in" data-reveal>
  <p class="colophon__t">奥付</p>
  <table><tbody>${d.company.rows.map(r => `<tr><th>${ml(r.label)}</th><td>${val(r.value)}</td></tr>`).join('')}</tbody></table>
  <p class="colophon__foot small">${ml(d.footer.tagline)}<br><span class="lat folio">${ml(d.footer.co)}</span>　${ml(d.footer.copyright)}</p>
</div></div></footer>
${switcher('a', 'bt')}`;
  return page({ title: 'Bloom Terra — 案A 紙面', description: d.footer.tagline, fontLinks: FONTS, css: CSS, body, bodyClass: 'bt' });
}

export function renderOK(d, A) {
  const h = d.hero;
  const book = d.nav.find(n => /yoyaku/.test(n.href));
  const bookHref = '../okaeri/yoyaku/';
  const nav = d.nav.map(n => /yoyaku/.test(n.href) ? { ...n, href: bookHref } : n);
  const mapRow = d.access.map.href
    ? `<a class="arrow" href="${esc(d.access.map.href)}" target="_blank" rel="noopener">${ml(d.access.map.label)}</a>`
    : `<span class="tbd">地図のリンクを記入</span>`;
  const body = `<a id="top"></a>
${mast({ brand: '<span style="font-family:var(--mincho);font-style:normal;letter-spacing:.14em;font-size:1.2rem">おかえりの食卓</span>', nav, mark: '', key: bookHref, sub: esc(d.brand.sub) })}
<main class="ok">
<section class="cover sheet" aria-label="はじめに">
  <div class="grid">
    <p class="cover__side small">${esc(h.eyebrow)}</p>
    <h1 class="cover__title" data-reveal>${ml(h.title)}</h1>
    <div class="menu-sheet" id="next" data-reveal="2">
      <div class="menu-sheet__t"><b>お品書き</b><span class="small">${esc(d.next.title)}</span></div>
      <dl>${d.next.rows.map(r => `<div><dt>${ml(r.label)}</dt><span class="lead" aria-hidden="true"></span><dd>${val(r.value)}</dd></div>`).join('')}</dl>
      <p class="menu-sheet__note">${ml(d.next.note)}</p>
      <a class="seal" href="${bookHref}">${esc(book ? book.label : '予約する')}</a>
    </div>
    <div class="cover__text" data-reveal="3">
      <p class="ok-lead">${ml(h.lead)}</p>
      <p class="cover__note">${ml(h.note)}</p>
      <div class="links-inline"><a class="arrow" href="${bookHref}">${ml(h.ctaA.label)}</a><a class="arrow" href="${esc(h.ctaB.href)}">${ml(h.ctaB.label)}</a></div>
    </div>
  </div>
</section>

<section class="spread sheet" id="about">
  ${headOf('i', esc(d.about.eyebrow))}
  <div class="grid">
    <h2 class="h2 same__title" data-reveal>${esc(OK.sameTitle)}</h2>
    <div class="same__body body" data-reveal="2">${OK.sameParas.map(p => `<p>${esc(p)}</p>`).join('')}${d.about.paras.map(p => `<p>${ml(p)}</p>`).join('')}</div>
    <div class="same__shot" data-reveal="2">${photo({ src: d.about.photo || '', note: OK.shots.hero, ratio: '4/5', caption: 'fig. 1' })}</div>
  </div>
  <div class="points">${d.about.points.map((p, i) => `<div class="point" data-reveal="${i + 1}"><span class="point__k">${ml(p.icon)}</span><p>${ml(p.text)}</p></div>`).join('')}</div>
</section>

<section class="spread sheet" id="faq">
  ${headOf('ii', esc(d.faq.eyebrow))}
  <div class="grid"><h2 class="h2" data-reveal style="grid-column:3 / span 8;margin-bottom:2.5rem">${ml(d.faq.title)}</h2>
  <div class="qa" data-reveal>${d.faq.items.map(q => `<details><summary><span class="qa__m">問</span><span>${ml(q.q)}</span></summary><div class="qa__a"><span class="qa__m">答</span><p>${val(q.a)}</p></div></details>`).join('')}</div></div>
</section>

<section class="spread sheet" id="access">
  ${headOf('iii', esc(d.access.eyebrow))}
  <div class="grid">
    <div class="access__shot" data-reveal>${photo({ src: d.access.photo || '', note: OK.shots.door, ratio: '4/5', caption: 'fig. 2' })}</div>
    <div class="access__body" data-reveal="2"><h2 class="h2" style="margin-bottom:2rem">${ml(d.access.title)}</h2>
      <table class="plain"><tbody>${d.access.rows.map(r => `<tr><th>${ml(r.label)}</th><td>${val(r.value)}</td></tr>`).join('')}</tbody></table>
      <p style="margin-top:1.75rem;font-family:var(--gothic);font-size:.85rem">${mapRow}</p></div>
  </div>
</section>

<section class="spread sheet" id="contact">
  ${headOf('iv', esc(d.contact.eyebrow))}
  <div class="grid">
    <h2 class="h2 contact__title" data-reveal>${ml(d.contact.title)}</h2>
    <div class="contact__body" data-reveal="2">
      <div class="body">${d.contact.paras.map(p => `<p>${ml(p)}</p>`).join('')}</div>
      <div class="biglinks"><a href="${bookHref}"><em>予約</em><b>${ml(h.ctaA.label)}</b><span>フォームへ →</span></a>${d.contact.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener"><em>${ml(l.label)}</em><b>${ml(l.handle)}</b><span>${ml(l.desc)} →</span></a>`).join('')}</div>
    </div>
  </div>
</section>
</main>

<footer class="colophon sheet"><div class="grid"><div class="colophon__in" data-reveal>
  <p class="colophon__t">${ml(d.host.eyebrow)}</p>
  <table><tbody>${d.host.rows.map(r => `<tr><th>${ml(r.label)}</th><td>${val(r.value)}</td></tr>`).join('')}</tbody></table>
  <p class="host-note" style="text-align:left">${ml(d.host.note)}</p>
  <p style="margin-top:1.25rem;font-family:var(--gothic);font-size:.84rem"><a class="arrow" href="a-bloomterra.html">${ml(d.host.link.label)}</a></p>
  <p class="colophon__foot small">${ml(d.footer.tagline)}<br>${ml(d.footer.copyright)}</p>
</div></div></footer>
${switcher('a', 'ok')}`;
  return page({ title: 'おかえりの食卓 — 案A 紙面', description: d.footer.tagline, fontLinks: FONTS, css: CSS, body, bodyClass: 'ok' });
}
