// 案C「手と図」— 設計事務所の図面帳のように。左に貼りつく目次、右に図と記述。
// 線は手で引いたように少し揺らし、書き込みは手書きの書体で。
// おかえりの食卓は、長いテーブルの平面図そのものを表紙にする。
import { esc, ml, val, photo, fonts, page, BASE_CSS, switcher, SWITCHER_CSS } from './lib.mjs';
import { BT, OK } from './copy.mjs';

const FONTS = fonts('family=Zen+Kaku+Gothic+Antique:wght@400;500;700&family=IBM+Plex+Mono:wght@400&family=Klee+One:wght@400;600');

const CSS = `
:root{--gut:clamp(1.1rem,4vw,3rem);
  --sans:"Zen Kaku Gothic Antique","Hiragino Sans",sans-serif;
  --mono:"IBM Plex Mono",ui-monospace,monospace;
  --hand:"Klee One","Zen Kaku Gothic Antique",sans-serif}
body.bt{--ground:#E8E4DB;--paper-deep:#DCD6CA;--ink:#1E2A3A;--ink-soft:#5C6570;--accent:#9C7A3C;--line:rgba(30,42,58,.28);--line-soft:rgba(30,42,58,.13)}
body.ok{--ground:#EAE0CD;--paper-deep:#DFD2BA;--ink:#302C27;--ink-soft:#6E6457;--accent:#B5452F;--line:rgba(48,44,39,.3);--line-soft:rgba(48,44,39,.14)}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]) body.bt{--ground:#161B22;--paper-deep:#1F252E;--ink:#E4DFD3;--ink-soft:#9AA1AA;--accent:#CFAE6C;--line:rgba(228,223,211,.3);--line-soft:rgba(228,223,211,.12)}
  :root:not([data-theme="light"]) body.ok{--ground:#1C1915;--paper-deep:#27221D;--ink:#EDE4D4;--ink-soft:#ADA192;--accent:#E7826A;--line:rgba(237,228,212,.3);--line-soft:rgba(237,228,212,.12)}
}
:root[data-theme="dark"] body.bt{--ground:#161B22;--paper-deep:#1F252E;--ink:#E4DFD3;--ink-soft:#9AA1AA;--accent:#CFAE6C;--line:rgba(228,223,211,.3);--line-soft:rgba(228,223,211,.12)}
:root[data-theme="dark"] body.ok{--ground:#1C1915;--paper-deep:#27221D;--ink:#EDE4D4;--ink-soft:#ADA192;--accent:#E7826A;--line:rgba(237,228,212,.3);--line-soft:rgba(237,228,212,.12)}
${BASE_CSS}
body{font-family:var(--sans);font-size:clamp(.94rem,.25vw + .88rem,1.02rem);line-height:2;letter-spacing:.04em}
.mono{font-family:var(--mono);font-size:.72rem;letter-spacing:.06em;color:var(--ink-soft)}
.hand{font-family:var(--hand)}
/* 方眼。ごく薄く */
.sheet{background-image:linear-gradient(var(--line-soft) 1px,transparent 1px),linear-gradient(90deg,var(--line-soft) 1px,transparent 1px);
  background-size:2rem 2rem;background-position:-1px -1px}
.top{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1rem var(--gut);border-bottom:1px solid var(--ink);position:relative;z-index:30;background:var(--ground)}
.top__brand{display:flex;align-items:baseline;gap:1rem;text-decoration:none}
.top__brand b{font-weight:700;font-size:1rem;letter-spacing:.32em;white-space:nowrap}
@media (max-width:600px){.top__brand .mono,.top__right .tag:not(.tag--accent){display:none}.top__brand b{letter-spacing:.18em}.top__right{gap:1rem}.tag{white-space:nowrap}}
.top__right{display:flex;gap:1.5rem;align-items:center}
.tag{font-size:.76rem;letter-spacing:.16em;text-decoration:none;padding:.35rem .9rem;border:1px solid var(--ink)}
.tag:hover{background:var(--ink);color:var(--ground)}
.tag--accent{border-color:var(--accent);background:var(--accent);color:var(--ground)}
.tag--accent:hover{background:var(--ink);border-color:var(--ink)}

.layout{display:grid;grid-template-columns:clamp(12rem,18vw,16rem) minmax(0,1fr)}
.index{position:sticky;top:0;align-self:start;height:100svh;border-right:1px solid var(--ink);padding:2rem var(--gut) 2rem;display:flex;flex-direction:column;justify-content:space-between;background:var(--ground)}
.index ol{display:grid;gap:.15rem}
.index a{display:grid;grid-template-columns:2rem 1fr;align-items:baseline;text-decoration:none;font-size:.84rem;padding-block:.3rem;color:var(--ink-soft);transition:color .25s}
.index a span{font-family:var(--mono);font-size:.68rem}
.index a::after{content:"";grid-column:2;height:1px;background:var(--ink);transform:scaleX(0);transform-origin:left;transition:transform .45s cubic-bezier(.2,.7,.2,1)}
.index a.is-on,.index a:hover{color:var(--ink)}
.index a.is-on::after{transform:scaleX(1)}
.index__foot{display:grid;gap:.6rem}
.index__foot img{width:3rem;height:3rem;border-radius:50%}
.menu a{display:grid;grid-template-columns:2.5rem 1fr;text-decoration:none;font-size:1.3rem;padding-block:.65rem;border-bottom:1px solid var(--line)}
.menu a span{font-family:var(--mono);font-size:.8rem;color:var(--accent)}
@media (max-width:900px){.layout{grid-template-columns:1fr}.index{display:none}.menu-btn{display:block}}

.sec{border-bottom:1px solid var(--ink);padding:clamp(2.5rem,6vw,5rem) var(--gut)}
.sec__head{display:grid;grid-template-columns:6rem 1fr auto;gap:1rem;align-items:baseline;margin-bottom:clamp(2rem,5vw,3.5rem);padding-bottom:.9rem;border-bottom:1px solid var(--line)}
.sec__head .mono{color:var(--accent)}
.sec__head h2{font-size:.86rem;font-weight:500;letter-spacing:.3em}
.big{font-weight:700;font-size:clamp(2.3rem,6.6vw,6rem);line-height:1.25;letter-spacing:.02em;white-space:pre-line}
.h{font-weight:500;font-size:clamp(1.45rem,2.8vw,2.3rem);line-height:1.6;letter-spacing:.06em;white-space:pre-line}
.two{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(1rem,2.5vw,2.5rem)}
.l5{grid-column:1 / span 5}.r6{grid-column:7 / span 6}.l7{grid-column:1 / span 7}.r4{grid-column:9 / span 4}.l6{grid-column:1 / span 6}
@media (max-width:760px){.l5,.r6,.l7,.r4,.l6{grid-column:1 / -1}}
.p p+p{margin-top:1.2em}
.note{font-family:var(--hand);color:var(--accent);font-size:clamp(.95rem,1.3vw,1.1rem);line-height:1.7}

/* 手で引いた線 */
.sketch path,.sketch circle,.sketch rect,.sketch ellipse,.sketch line{fill:none;stroke:var(--ink);stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}
.sketch .acc{stroke:var(--accent)}
.sketch .fill{fill:var(--paper-deep)}
.sketch text{font-family:var(--hand);fill:var(--ink);font-size:15px;stroke:none}
.sketch text.acc{fill:var(--accent);stroke:none}
.sketch text.mono{font-family:var(--mono);font-size:11px;fill:var(--ink-soft)}


.hero__lead{font-size:clamp(1rem,1.3vw,1.12rem);line-height:2.1;margin-top:2rem}
.hero__note{font-size:.88rem;color:var(--ink-soft);margin-top:1rem}
.cta{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:2rem}
.diagram{margin-top:clamp(2.5rem,6vw,4rem);max-width:46rem}

.fieldrows li{display:grid;grid-template-columns:5rem minmax(8rem,12rem) 1fr;gap:1.5rem;padding-block:1.4rem;border-top:1px solid var(--line);align-items:baseline}
.fieldrows li:last-child{border-bottom:1px solid var(--line)}
.fieldrows b{font-weight:500;font-size:1.3rem;letter-spacing:.1em}
@media (max-width:760px){.fieldrows li{grid-template-columns:3.5rem 1fr}.fieldrows li p{grid-column:2}}

.portrait{position:relative}
.portrait img{filter:grayscale(1) contrast(1.05)}
.portrait .note{position:absolute;right:-1rem;bottom:18%;transform:rotate(-3deg);background:var(--ground);padding:.2rem .6rem;border:1px solid var(--accent)}
.facts li{font-size:.84rem;color:var(--ink-soft);padding-block:.55rem;border-top:1px dashed var(--line)}
.name{font-family:var(--mono);font-size:1.4rem;letter-spacing:.12em;margin-bottom:.25rem}

.triad{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--ink)}
.triad>div{padding:1.75rem 1.5rem 0 0;border-right:1px solid var(--line);margin-right:1.5rem}
.triad>div:last-child{border-right:0}
.triad__k{font-weight:700;font-size:clamp(2.4rem,5vw,4rem);line-height:1}
.triad__c{font-weight:500;margin:1.2rem 0 .6rem}
.triad__n{font-size:.86rem;color:var(--ink-soft)}
@media (max-width:760px){.triad{grid-template-columns:1fr}.triad>div{border-right:0;margin:0;border-bottom:1px solid var(--line);padding-bottom:1.75rem}}

.spec{width:100%;border-collapse:collapse;font-size:.9rem}
.spec th,.spec td{text-align:left;vertical-align:top;padding:.9rem 0;border-top:1px solid var(--line)}
.spec tr:last-child th,.spec tr:last-child td{border-bottom:1px solid var(--line)}
.spec th{width:8rem;font-weight:400;font-family:var(--mono);font-size:.72rem;color:var(--ink-soft);letter-spacing:.06em;padding-top:1.1rem}
.works li{display:grid;grid-template-columns:4rem 1fr;gap:1rem;padding-block:1.6rem;border-top:1px solid var(--line)}
.works h3{font-weight:500;font-size:1.25rem;letter-spacing:.08em;margin-bottom:.35rem}
.works p{font-size:.9rem;color:var(--ink-soft)}
.links a{display:flex;justify-content:space-between;gap:1rem;align-items:baseline;text-decoration:none;padding-block:1.1rem;border-top:1px solid var(--line);transition:padding .3s}
.links a:last-child{border-bottom:1px solid var(--line)}
.links a:hover{padding-inline:.5rem;color:var(--accent)}
.links b{font-weight:500;font-size:1.15rem}
.foot{padding:2rem var(--gut) 5rem;display:flex;flex-wrap:wrap;gap:.5rem 2rem;justify-content:space-between}

/* おかえりの食卓：メモ帳 */
.memo{background:var(--ground);border:1px solid var(--ink);padding:1.5rem clamp(1.25rem,3vw,2rem);
  background-image:repeating-linear-gradient(transparent 0 2.6rem,var(--line-soft) 2.6rem calc(2.6rem + 1px));transform:rotate(-.6deg)}
.memo__t{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:.5rem}
.memo dl div{display:grid;grid-template-columns:5rem 1fr;align-items:baseline;min-height:2.6rem}
.memo dt{font-size:.74rem;letter-spacing:.2em;color:var(--ink-soft)}
.memo dd{font-family:var(--hand);font-size:1.12rem}
.memo .tbd{border-bottom-color:var(--accent)}
.memo__note{font-size:.8rem;color:var(--ink-soft);margin-top:1rem;line-height:1.9}
.plan{margin-top:clamp(2rem,5vw,3.5rem)}
.qa li{display:grid;grid-template-columns:4rem 1fr;gap:1rem;padding-block:1.5rem;border-top:1px solid var(--line)}
.qa li:last-child{border-bottom:1px solid var(--line)}
.qa h3{font-weight:500;font-size:1.08rem;margin-bottom:.4rem}
.qa p{font-size:.9rem;color:var(--ink-soft)}
.pts li{display:grid;grid-template-columns:minmax(7rem,11rem) 1fr;gap:1.5rem;padding-block:1.3rem;border-top:1px solid var(--line);align-items:baseline}
.pts b{font-family:var(--hand);font-weight:600;font-size:1.6rem;color:var(--accent)}
@media (max-width:760px){.pts li{grid-template-columns:1fr;gap:.25rem}}
${SWITCHER_CSS}
`;

const SPY_JS = `
// 図の線を、引くように描く（実際の線の長さを測って使う）
(function(){
  if(!document.documentElement.classList.contains('js-reveal')) return;
  document.querySelectorAll('.sketch').forEach(function(svg){
    var ps=svg.querySelectorAll('[pathLength]');
    ps.forEach(function(el){var L=el.getTotalLength()*1.02; el.style.strokeDasharray=L; el.style.strokeDashoffset=L;});
    var io=new IntersectionObserver(function(es){ if(!es[0].isIntersecting) return; io.disconnect();
      ps.forEach(function(el,i){ el.style.transition='stroke-dashoffset 2.2s cubic-bezier(.4,.1,.2,1) '+(i*0.03)+'s'; el.style.strokeDashoffset=0; });
    },{threshold:.25});
    io.observe(svg);
  });
})();
(function(){
  var links=document.querySelectorAll('.index a[href^="#"]');
  if(!links.length||!('IntersectionObserver' in window)) return;
  var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a;});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){links.forEach(function(a){a.classList.remove('is-on');}); var a=map[e.target.id]; if(a) a.classList.add('is-on');}
  });},{rootMargin:'-45% 0px -50% 0px'});
  Object.keys(map).forEach(function(id){var s=document.getElementById(id); if(s) io.observe(s);});
})();`;

// 少し揺れた円（手描き風）。同じ seed なら同じ形になる
function wobble(cx, cy, r, seed) {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const n = 28, pts = [];
  for (let i = 0; i <= n + 1; i++) {
    const a = (i / n) * Math.PI * 2 + seed;
    const rr = r * (1 + (rnd() - .5) * .035);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    d += ` Q${x0.toFixed(1)} ${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}`;
  }
  return d;
}

// 五つの範囲が重なり合い、中心に「居場所」が生まれる図
function fieldDiagram() {
  const cx = 360, cy = 250, R = 150, r = 118;
  const items = BT.fields.map((f, i) => {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
    return { ...f, x: cx + Math.cos(a) * R * .62, y: cy + Math.sin(a) * R * .62, lx: cx + Math.cos(a) * (R + 92), ly: cy + Math.sin(a) * (R + 92), i };
  });
  return `<svg class="sketch" viewBox="0 0 720 520" role="img" aria-label="人と自然・家族・教育・地域・暮らしの五つの円が重なり、中心に居場所がある図">
${items.map(it => `<path pathLength="1" d="${wobble(it.x, it.y, r, it.i + 1)}"/>`).join('')}
<path class="acc" pathLength="1" d="${wobble(cx, cy, 34, 9)}"/>
<text class="acc" x="${cx}" y="${cy + 5}" text-anchor="middle">居場所</text>
${items.map(it => `<text x="${it.lx}" y="${it.ly}" text-anchor="middle">${it.k}</text><text class="mono" x="${it.lx}" y="${it.ly + 17}" text-anchor="middle">F-0${it.i + 1} ${it.en}</text>`).join('')}
</svg>`;
}

// 長いテーブルの平面図。席に役割の区別はない
function tablePlan() {
  const seats = [];
  const x0 = 120, x1 = 840, n = 8, w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + w * (i + .5);
    seats.push(`<rect pathLength="1" x="${x - 20}" y="78" width="40" height="34" rx="3"/>`);
    seats.push(`<rect pathLength="1" x="${x - 20}" y="268" width="40" height="34" rx="3"/>`);
    seats.push(`<circle pathLength="1" cx="${x}" cy="150" r="14"/><circle pathLength="1" cx="${x}" cy="230" r="14"/>`);
  }
  seats.push(`<rect pathLength="1" x="62" y="173" width="34" height="34" rx="3"/><rect pathLength="1" x="864" y="173" width="34" height="34" rx="3"/>`);
  return `<svg class="sketch" viewBox="0 0 960 400" role="img" aria-label="長いテーブルの平面図。両側と両端に席が並び、どの席にも名札や役割の区別はない">
<path pathLength="1" d="M118 128 Q480 124 842 128 L843 252 Q480 256 117 252 Z"/>
${seats.join('')}
<ellipse class="acc" pathLength="1" cx="330" cy="190" rx="46" ry="22"/><ellipse class="acc" pathLength="1" cx="630" cy="190" rx="46" ry="22"/>
<path class="acc" pathLength="1" d="M630 168 C 660 90, 720 60, 790 44"/>
<text class="acc" x="796" y="48">みんなの大皿</text>
<path class="acc" pathLength="1" d="M79 205 C 60 260, 50 300, 70 340"/>
<text class="acc" x="40" y="362">ひとりの席も、同じテーブル</text>
<path class="acc" pathLength="1" d="M420 300 C 430 330, 450 345, 480 352"/>
<text class="acc" x="488" y="357">席に名札も、役割の札もありません</text>
<text class="mono" x="120" y="30">PLAN 1:50 — おかえりの食卓（イメージ図）</text>
</svg>`;
}

const head = (n, label, extra = '') => `<div class="sec__head" data-reveal><span class="mono">${n}</span><h2>${label}</h2>${extra}</div>`;
const idx = (items) => `<ol>${items.map(([id, l], i) => `<li><a href="#${id}"><span>${String(i + 1).padStart(2, '0')}</span>${l}</a></li>`).join('')}</ol>`;

function shell({ brandHtml, right, items, foot, main, menuExtra = '' }) {
  return `<a id="top"></a>
<header class="top">${brandHtml}<div class="top__right">${right}<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn>INDEX</button></div></header>
<nav class="menu" id="menu" data-menu aria-label="目次">${items.map(([id, l], i) => `<a href="#${id}"><span>${String(i + 1).padStart(2, '0')}</span>${l}</a>`).join('')}${menuExtra}</nav>
<div class="layout">
<aside class="index" aria-label="目次">${idx(items)}<div class="index__foot">${foot}</div></aside>
<main>${main}</main>
</div>`;
}

export function renderBT(d, A) {
  const h = d.hero;
  const items = [['idea', '考え'], ['fields', '五つの範囲'], ['about', d.about.eyebrow], ['pillars', d.pillars.eyebrow], ['works', d.works.eyebrow], ['value', '事業として'], ['company', d.company.eyebrow], ['contact', d.contact.eyebrow]];
  const main = `
<section class="sec sheet" id="idea">
  ${head('00', 'BLOOM TERRA', '<span class="mono">合同会社</span>')}
  <h1 class="big" data-reveal>${ml(BT.thesis)}</h1>
  <div class="two"><div class="l6" data-reveal="2"><p class="hero__lead">${ml(h.lead)}</p><p class="hero__note">${ml(h.note)}</p>
    <div class="cta"><a class="tag" href="${esc(h.ctaA.href)}">${ml(h.ctaA.label)}</a><a class="tag tag--accent" href="${esc(h.ctaB.href)}">${ml(h.ctaB.label)}</a></div></div>
    <div class="r4" data-reveal="3" style="align-self:end"><p class="note">${ml(d.statement.text)}</p></div></div>
</section>

<section class="sec" id="fields">
  ${head('01', '五つの範囲')}
  <div class="two"><h2 class="h l5" data-reveal>${ml(BT.fieldsTitle)}</h2><p class="r6" data-reveal="2">${esc(BT.fieldsLead)}</p></div>
  <div class="diagram" data-reveal>${fieldDiagram()}</div>
  <ol class="fieldrows" style="margin-top:2.5rem">${BT.fields.map((f, i) => `<li data-reveal><span class="mono">F-0${i + 1}</span><b>${f.k}</b><p>${f.t}</p></li>`).join('')}</ol>
</section>

<section class="sec" id="about">
  ${head('02', esc(d.about.eyebrow))}
  <div class="two">
    <div class="l5 portrait" data-reveal>${photo({ src: A.portrait, alt: d.about.name, ratio: '3/4' })}<span class="note">${ml(d.about.role)}　${ml(d.about.name)}</span></div>
    <div class="r6" data-reveal="2"><p class="name">${ml(d.about.name)}</p><p class="mono" style="margin-bottom:2rem">${ml(d.about.meta)}</p>
      <div class="p">${d.about.paras.map(p => `<p>${ml(p)}</p>`).join('')}</div>
      <ul class="facts" style="margin-top:2rem">${d.about.facts.map(f => `<li>— ${ml(f)}</li>`).join('')}</ul></div>
  </div>
</section>

<section class="sec sheet" id="pillars">
  ${head('03', esc(d.pillars.eyebrow))}
  <h2 class="h" data-reveal style="margin-bottom:2.5rem">${ml(d.pillars.title)}</h2>
  <div class="triad">${d.pillars.items.map((p, i) => `<div data-reveal="${i + 1}"><div class="triad__k">${ml(p.kanji)}</div><p class="mono" style="margin-top:.6rem">${ml(p.read)}</p><p class="triad__c">${ml(p.copy)}</p><p class="triad__n">${ml(p.note)}</p></div>`).join('')}</div>
</section>

<section class="sec" id="works">
  ${head('04', esc(d.works.eyebrow))}
  <div class="two"><div class="l7"><h2 class="h" data-reveal style="margin-bottom:2rem">${ml(d.works.title)}</h2>
    <ol class="works">${d.works.items.map((w, i) => `<li data-reveal><span class="mono">W-0${i + 1}</span><div><h3>${ml(w.name)}</h3><p>${ml(w.desc)}</p></div></li>`).join('')}</ol></div>
    <div class="r4" data-reveal="2">${photo({ src: d.works.photo, note: BT.shots.works, ratio: '3/4' })}</div></div>
</section>

<section class="sec" id="value">
  ${head('05', '事業として')}
  <div class="two"><h2 class="h l5" data-reveal>${esc(BT.valueTitle)}</h2><div class="r6 p" data-reveal="2">${BT.valueParas.map(p => `<p>${esc(p)}</p>`).join('')}
    <div style="margin-top:2.5rem;padding:1.5rem;border:1px solid var(--ink)"><p class="mono" style="color:var(--accent)">REL — ${esc(BT.tableTitle)}</p><p style="margin-top:.6rem">${esc(BT.tableText)}</p><p style="margin-top:1rem"><a class="tag" href="c-okaeri.html">おかえりの食卓 →</a></p></div></div></div>
</section>

<section class="sec" id="company">
  ${head('06', esc(d.company.eyebrow))}
  <div class="two"><div class="l7" data-reveal><table class="spec"><tbody>${d.company.rows.map(r => `<tr><th>${ml(r.label)}</th><td>${val(r.value)}</td></tr>`).join('')}</tbody></table></div></div>
</section>

<section class="sec sheet" id="contact">
  ${head('07', esc(d.contact.eyebrow))}
  <div class="two"><h2 class="h l5" data-reveal>${ml(d.contact.title)}</h2>
    <div class="r6" data-reveal="2">${d.contact.paras.map(p => `<p>${ml(p)}</p>`).join('')}
      <div class="links" style="margin-top:2rem">${d.contact.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener"><span class="mono">${ml(l.label)}</span><b>${ml(l.handle)}</b><span style="font-size:.82rem;color:var(--ink-soft)">${ml(l.desc)} ↗</span></a>`).join('')}</div></div></div>
</section>
<footer class="foot"><span class="mono">${ml(d.footer.co)}</span><span style="font-size:.8rem;color:var(--ink-soft)">${ml(d.footer.tagline)}</span><span class="mono">${ml(d.footer.copyright)}</span></footer>`;
  const body = shell({
    brandHtml: `<a class="top__brand" href="#top"><b>BLOOM TERRA</b><span class="mono">${esc(d.brand.sub)}</span></a>`,
    right: `<a class="tag" href="#contact">${ml(d.hero.ctaB.label)}</a>`,
    items, main,
    foot: `${A.mark ? `<img src="${A.mark}" alt="Bloom Terra のマーク">` : ''}<span class="mono">${ml(d.footer.co)}</span>`,
  }) + switcher('c', 'bt');
  return page({ title: 'Bloom Terra — 案C 手と図', description: d.footer.tagline, fontLinks: FONTS, css: CSS, body, js: SPY_JS, bodyClass: 'bt' });
}

export function renderOK(d, A) {
  const h = d.hero;
  const bookHref = '../okaeri/yoyaku/';
  const items = [['table', '食卓'], ['next', d.next.eyebrow], ['about', d.about.eyebrow], ['faq', d.faq.eyebrow], ['access', d.access.eyebrow], ['contact', '連絡'], ['host', d.host.eyebrow]];
  const mapRow = d.access.map.href
    ? `<a class="tag" href="${esc(d.access.map.href)}" target="_blank" rel="noopener">${ml(d.access.map.label)} ↗</a>`
    : `<span class="tbd">地図のリンクを記入</span>`;
  const main = `
<section class="sec sheet" id="table">
  ${head('00', esc(h.eyebrow))}
  <h1 class="big" data-reveal>${ml(h.title)}</h1>
  <div class="two"><div class="l6" data-reveal="2"><p class="hero__lead">${ml(h.lead)}</p><p class="hero__note">${ml(h.note)}</p>
    <div class="cta"><a class="tag tag--accent" href="${bookHref}">${ml(h.ctaA.label)}</a><a class="tag" href="${esc(h.ctaB.href)}">${ml(h.ctaB.label)}</a></div></div></div>
  <div class="plan" data-reveal>${tablePlan()}</div>
</section>

<section class="sec" id="next">
  ${head('01', esc(d.next.eyebrow))}
  <div class="two"><h2 class="h l5" data-reveal>${ml(d.next.title)}</h2>
    <div class="r6" data-reveal="2"><div class="memo"><div class="memo__t"><span class="mono">MEMO</span><span class="note">次の食卓</span></div>
      <dl>${d.next.rows.map(r => `<div><dt>${ml(r.label)}</dt><dd>${val(r.value)}</dd></div>`).join('')}</dl>
      <p class="memo__note">${ml(d.next.note)}</p></div>
      <p style="margin-top:1.75rem"><a class="tag tag--accent" href="${bookHref}">${ml(h.ctaA.label)} →</a></p></div></div>
</section>

<section class="sec" id="about">
  ${head('02', esc(d.about.eyebrow))}
  <div class="two"><h2 class="h l5" data-reveal>${esc(OK.sameTitle)}</h2><div class="r6 p" data-reveal="2">${OK.sameParas.map(p => `<p>${esc(p)}</p>`).join('')}${d.about.paras.map(p => `<p>${ml(p)}</p>`).join('')}</div></div>
  <div class="two" style="margin-top:clamp(2.5rem,6vw,4rem)"><div class="l5" data-reveal>${photo({ src: d.about.photo, note: OK.shots.hands, ratio: '4/5' })}</div>
    <ul class="pts r6" data-reveal="2" style="align-self:end">${d.about.points.map(p => `<li><b>${ml(p.icon)}</b><p>${ml(p.text)}</p></li>`).join('')}</ul></div>
</section>

<section class="sec sheet" id="faq">
  ${head('03', esc(d.faq.eyebrow))}
  <div class="two"><h2 class="h l5" data-reveal>${ml(d.faq.title)}</h2>
    <ol class="qa r6" data-reveal="2">${d.faq.items.map((q, i) => `<li><span class="mono">Q-0${i + 1}</span><div><h3>${ml(q.q)}</h3><p>${val(q.a)}</p></div></li>`).join('')}</ol></div>
</section>

<section class="sec" id="access">
  ${head('04', esc(d.access.eyebrow))}
  <div class="two"><div class="l5" data-reveal><h2 class="h" style="margin-bottom:2rem">${ml(d.access.title)}</h2>${photo({ src: d.access.photo, note: OK.shots.door, ratio: '4/3' })}</div>
    <div class="r6" data-reveal="2"><table class="spec"><tbody>${d.access.rows.map(r => `<tr><th>${ml(r.label)}</th><td>${val(r.value)}</td></tr>`).join('')}</tbody></table><p style="margin-top:1.5rem">${mapRow}</p></div></div>
</section>

<section class="sec" id="contact">
  ${head('05', esc(d.contact.eyebrow))}
  <div class="two"><h2 class="h l5" data-reveal>${ml(d.contact.title)}</h2>
    <div class="r6" data-reveal="2">${d.contact.paras.map(p => `<p>${ml(p)}</p>`).join('')}
      <div class="links" style="margin-top:2rem"><a href="${bookHref}"><span class="mono">FORM</span><b>${ml(h.ctaA.label)}</b><span style="font-size:.82rem;color:var(--ink-soft)">→</span></a>${d.contact.links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener"><span class="mono">${ml(l.label)}</span><b>${ml(l.handle)}</b><span style="font-size:.82rem;color:var(--ink-soft)">${ml(l.desc)} ↗</span></a>`).join('')}</div></div></div>
</section>

<section class="sec sheet" id="host">
  ${head('06', esc(d.host.eyebrow))}
  <div class="two"><div class="l7" data-reveal><table class="spec"><tbody>${d.host.rows.map(r => `<tr><th>${ml(r.label)}</th><td>${val(r.value)}</td></tr>`).join('')}</tbody></table>
    <p style="margin-top:1.5rem;font-size:.88rem;color:var(--ink-soft)">${ml(d.host.note)}</p><p style="margin-top:1rem"><a class="tag" href="c-bloomterra.html">${ml(d.host.link.label)} →</a></p></div></div>
</section>
<footer class="foot"><span class="mono">${ml(d.footer.co)}</span><span style="font-size:.8rem;color:var(--ink-soft)">${ml(d.footer.tagline)}</span><span class="mono">${ml(d.footer.copyright)}</span></footer>`;
  const body = shell({
    brandHtml: `<a class="top__brand" href="#top"><b>おかえりの食卓</b><span class="mono">${esc(d.brand.sub)}</span></a>`,
    right: `<a class="tag tag--accent" href="${bookHref}">予約する</a>`,
    items, main,
    foot: `<span class="note">${ml(h.lead)}</span>`,
    menuExtra: `<a href="${bookHref}"><span>→</span>予約する</a>`,
  }) + switcher('c', 'ok');
  return page({ title: 'おかえりの食卓 — 案C 手と図', description: d.footer.tagline, fontLinks: FONTS, css: CSS, body, js: SPY_JS, bodyClass: 'ok' });
}
