// デザイン案（proposals/）を組み立てるための共通部品。
// 内容は本番ページ（index.html / okaeri/index.html）のデータをそのまま読む。
import fs from 'fs';

export function loadData(root) {
  const bt = fs.readFileSync(root + '/index.html', 'utf8');
  const btData = JSON.parse(
    bt.match(/^<script id="site-data" type="application\/json">([\s\S]*?)<\/script>/m)[1].replace(/\\u003c/g, '<')
  );
  const ok = fs.readFileSync(root + '/okaeri/index.html', 'utf8');
  const saved = ok.match(/^<script id="site-data" type="application\/json">([\s\S]*?)<\/script>/m);
  const okData = saved
    ? JSON.parse(saved[1].replace(/\\u003c/g, '<'))
    : JSON.parse(ok.match(/var DEFAULT_DATA = (\{[\s\S]*?\n\});\n/)[1]);
  return { bt: btData, ok: okData };
}

// 埋め込み画像を assets/ に書き出して、相対パスに置き換える。
export function writeAssets(bt, dir) {
  fs.mkdirSync(dir, { recursive: true });
  const out = {};
  for (const [key, v] of [['logo', bt.brand.logo], ['mark', bt.brand.mark], ['portrait', bt.about.photo]]) {
    const m = v && v.match(/^data:image\/(\w+);base64,(.*)$/);
    if (!m) { out[key] = ''; continue; }
    const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
    fs.writeFileSync(`${dir}/${key}.${ext}`, Buffer.from(m[2], 'base64'));
    out[key] = `assets/${key}.${ext}`;
  }
  return out;
}

const BLANK_HINTS = ['記入', '　　', '未定'];
export const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const ml = s => esc(s).replace(/\n/g, '<br>');
export const isBlank = v => BLANK_HINTS.some(h => String(v).includes(h));
// 未確定の欄は「未定」と分かる形で出す（捏造しない）。
export const val = v => isBlank(v) ? `<span class="tbd">${ml(v)}</span>` : ml(v);

// 写真の枠。写真がない箇所は「撮影予定」の指示書きとして見せる。
export function photo({ src = '', alt = '', note = '', ratio = '4/5', cls = '', caption = '' }) {
  const inner = src
    ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`
    : `<span class="shot__label">撮影予定</span><span class="shot__note">${ml(note)}</span>`;
  return `<figure class="shot ${src ? 'shot--img' : 'shot--empty'} ${cls}" style="--r:${ratio}">`
    + `<div class="shot__frame">${inner}</div>`
    + (caption ? `<figcaption class="shot__cap">${ml(caption)}</figcaption>` : '')
    + `</figure>`;
}

export function fonts(families) {
  return '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    + '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
    + `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families}&display=swap">`;
}

// 控えめなスクロール表示。JS が動かなければ最初から全部見えている。
export const REVEAL_JS = `
(function(){
  var d=document.documentElement;
  if(!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  d.classList.add('js-reveal');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target);}
  });},{rootMargin:'0px 0px -8% 0px',threshold:.08});
  document.querySelectorAll('[data-reveal]').forEach(function(n){io.observe(n);});
})();`;

// スマートフォンのメニュー（全画面の目次）。
export const MENU_JS = `
(function(){
  var b=document.querySelector('[data-menu-btn]'), m=document.querySelector('[data-menu]');
  if(!b||!m) return;
  function set(o){m.classList.toggle('is-open',o);b.setAttribute('aria-expanded',o);document.body.classList.toggle('menu-open',o);}
  b.addEventListener('click',function(){set(b.getAttribute('aria-expanded')!=='true');});
  m.addEventListener('click',function(e){if(e.target.closest('a'))set(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});
})();`;

export function page({ title, description, fontLinks, css, body, js = '', bodyClass = '' }) {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="noindex">
${fontLinks}
<style>
${css}
</style>
</head>
<body class="${bodyClass}">
${body}
<script>${REVEAL_JS}${MENU_JS}${js}</script>
</body>
</html>
`;
}

// どの案にも共通する土台（リセット、写真枠、未定表示、表示アニメーション）。
export const BASE_CSS = `
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;background:var(--ground);color:var(--ink);-webkit-font-smoothing:antialiased;overflow-x:clip}
img{max-width:100%;display:block}
a{color:inherit}
h1,h2,h3,p,figure,dl,dd,ol,ul{margin:0}
ol,ul{padding:0;list-style:none}
:focus-visible{outline:1.5px solid var(--accent);outline-offset:4px}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.tbd{color:var(--ink-soft);border-bottom:1px dashed var(--accent);padding-bottom:1px}

.shot{margin:0}
.shot__frame{position:relative;aspect-ratio:var(--r);overflow:hidden;background:var(--paper-deep)}
.shot__frame img{width:100%;height:100%;object-fit:cover}
.shot--empty .shot__frame{display:flex;flex-direction:column;justify-content:flex-end;gap:.5rem;padding:clamp(1rem,3vw,1.5rem);
  background:
    repeating-linear-gradient(135deg,transparent 0 11px,color-mix(in srgb,var(--ink) 5%,transparent) 11px 12px),
    var(--paper-deep);}
.shot__label{font-size:.66rem;letter-spacing:.28em;color:var(--accent)}
.shot__note{font-size:.8rem;line-height:1.8;color:var(--ink-soft);max-width:22em}
.shot__cap{font-size:.74rem;line-height:1.7;color:var(--ink-soft);margin-top:.7rem}

.js-reveal [data-reveal]{opacity:0;transform:translateY(14px);transition:opacity 1.1s cubic-bezier(.2,.6,.2,1),transform 1.1s cubic-bezier(.2,.6,.2,1)}
.js-reveal [data-reveal].is-in{opacity:1;transform:none}
.js-reveal [data-reveal="2"]{transition-delay:.15s}
.js-reveal [data-reveal="3"]{transition-delay:.3s}

.menu{position:fixed;inset:0;z-index:50;background:var(--ground);display:flex;flex-direction:column;justify-content:center;
  padding:4rem var(--gut);opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s}
.menu.is-open{opacity:1;visibility:visible}
body.menu-open{overflow:hidden}
.menu-btn{display:none;background:none;border:0;padding:.5rem 0;font:inherit;font-size:.78rem;letter-spacing:.2em;color:var(--ink);cursor:pointer;position:relative;z-index:60}
`;

// 案の切り替え用の細い帯（比較のためだけのもの。採用後は外す）。
export function switcher(current, site) {
  const ids = [['a', 'A 紙面'], ['b', 'B 光'], ['c', 'C 手と図']];
  const other = site === 'bt' ? 'okaeri' : 'bloomterra';
  const here = site === 'bt' ? 'bloomterra' : 'okaeri';
  return `<nav class="proto-bar" aria-label="デザイン案の切り替え">`
    + `<a href="../proposals.html">← 案の一覧</a>`
    + ids.map(([id, l]) => `<a href="${id}-${here}.html"${id === current ? ' aria-current="page"' : ''}>${l}</a>`).join('')
    + `<a href="${current}-${other}.html">${site === 'bt' ? 'おかえりの食卓へ' : 'Bloom Terra へ'}</a></nav>`;
}
export const SWITCHER_CSS = `
.proto-bar{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:70;display:flex;gap:2px;
  font:500 11px/1 system-ui,sans-serif;letter-spacing:.04em;background:rgba(20,20,20,.82);padding:3px;border-radius:3px;
  max-width:calc(100vw - 16px);overflow-x:auto;white-space:nowrap;scrollbar-width:none}
.proto-bar a{color:#eee;text-decoration:none;padding:8px 10px;border-radius:2px}
.proto-bar a[aria-current]{background:#eee;color:#111}
@media print{.proto-bar{display:none}}
`;
