# Bloom Terra — ホームページ

合同会社 Bloom Terra（代表 NAOMI FUJIWARA / @naoon_20）のホームページ。

2つのサイトが入っています。ビルド不要、どちらも1ファイル完結です。

- `index.html` — 合同会社 Bloom Terra のサイト
- `okaeri/index.html` — 地域食堂「おかえりの食卓」のサイト（任意団体の活動）

会社と任意団体は別の主体なので、Vercel でも別プロジェクトとして公開します。

## 自分で編集する

claude.ai の Artifact として開くと、フッターの「このページを編集する」から編集モードに入れます。

- 文字は**クリックしてそのまま書き換え**
- 写真は「写真を選ぶ」から差し替え（自動で縮小して埋め込み）
- ロゴはヘッダーの「ロゴを選ぶ」から差し替え（透過を保つため PNG で保存）
- 活動・箇条書き・表の行は **＋追加 / 削除**
- リンク先（Instagram・Threads・ボタン）は編集モード中に出る入力欄で変更
- 「保存して公開」で確定。開いている全員の画面が新しい版に切り替わります
- 「やめる」で編集前に戻ります

`#edit` を付けた URL で開くと、最初から編集モードで開きます。

## Vercel で公開する

ビルドは不要です。リポジトリの直下にある `index.html` をそのまま配信します。

1. [vercel.com](https://vercel.com) に GitHub アカウントでログイン
2. **Add New → Project** → このリポジトリを **Import**
3. Framework Preset は **Other**、Build Command と Output Directory は空のまま
4. **Deploy**

「おかえりの食卓」は **2つめのプロジェクト**として、同じリポジトリを Import し、
Settings → General → **Root Directory** に `okaeri` を指定します。

以降はこのブランチに push するたび自動で再デプロイされます
（本番ブランチ = リポジトリの既定ブランチ `claude/affectionate-cori-np4724`）。

独自ドメインは Project → Settings → Domains から追加します。

### 公開サイトと編集の関係

編集は Artifact 版のページ（claude.ai）で行います。サイトごとに別の Artifact です。公開サイトに反映するには、
編集後の内容をこのリポジトリの `index.html` に反映して push します。

## トップページの三案（比較用）

`proposals.html` から、構成から考え直したトップページの三案を見比べられます。
各案は Bloom Terra と おかえりの食卓の二ページで一組です。

- `proposals/a-*.html` — 案A「紙面」：季刊誌のような縦組みと奥付
- `proposals/b-*.html` — 案B「光」：一画面一場面、スクロールで紙の色が移ろう
- `proposals/c-*.html` — 案C「手と図」：貼りつく目次と、手描きの図

内容は本番の `index.html` と `okaeri/index.html` のデータから組み立てています。
本番を編集したら `node tools/build-proposals.mjs` で作り直します（組み立てのコードは `tools/proposals/`）。
案で新しく足した文章は `tools/proposals/copy.mjs` にまとめてあります（叩き台）。
比較用の見本なので、編集モードはまだ付いていません。採用する案が決まったら本番に載せ替えます。

## 仕組み

ページの内容は `<script id="site-data">` の JSON に入っていて、`app-code` がそこから
HTML を組み立てます。保存すると同じ構造の完全な HTML を作り直して自分自身を公開し直します。
JavaScript が動かない環境でも初期表示用のマークアップは `#app` に書き出してあります。

## デザイン

案B「光」を採用しています。一画面に一場面を置き、スクロールにつれて紙の色が移ろいます。

- Bloom Terra：夜 → 夜明け → 朝 → 昼（ロゴの夜と実りの二つの半分から）
- おかえりの食卓：外の光 → 玄関 → 食卓 → 灯りのともる部屋（最後に「参加を申し込む」）
- 書体: Noto Serif JP の細いウェイト（見出し）／ Noto Sans JP（本文）／ Instrument Serif 斜体（欧文）
- 場面ごとの色は `<style id="page-style">` の先頭、`body[data-tone=…]` にまとめてあります
- 動きは控えめで、「動きを減らす」設定では止まります。編集モード中も止まり、全部が見えた状態になります
- 写真がまだない枠には「撮影予定」と、何を撮るかの指示を出しています（写真を選ぶと置き換わります）

表題は「人が花ひらく、土壌をつくる。」（Bloom Terra）と「おかえり、に理由はいらない。」（おかえりの食卓）。五つの理念は「豊かに生きるための、五つの根。」、事業性の節は「支援したいから、ではなく、やりたいから。」。どれも編集モードから直せます。

## 共有したときのプレビュー

LINE や SNS でリンクを送ったときに出る画像と説明は、各ページの `<head>` と、`app-code` の `META_HEAD` に書いてあります（保存しても消えないよう、両方に同じものを入れています）。

- 画像：`media/og.jpg`（Bloom Terra）、`okaeri/media/og.jpg`（おかえりの食卓）。1200×630
- 公開アドレスを変えたら、`META_HEAD` と `<head>` の中の `https://bloomterra-naomi-5115.vercel.app` を書き換える

## 予約ページと管理画面（準備中）

`okaeri/yoyaku`（予約フォーム）と `okaeri/kanri`（管理画面）は Supabase の準備（`okaeri/SETUP.md`）が終わるまで、
`vercel.json` の `redirects` で `/okaeri` に転送しています。今の申し込みは Google フォームです。
準備ができたら `redirects` の4行を消すと公開されます。

## まだ空欄の箇所

点線の下線がついている箇所は未確定です。編集モードから記入してください。

- 会社概要：設立／所在地／連絡先
- 事業内容・事業としての写真（撮影予定の枠）
- 会社サイトの「おかえりの食卓」へのリンク先（食卓のページを公開したら、編集モードで URL を入れる）
