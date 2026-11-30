# Bloom Terra — ホームページ

合同会社 Bloom Terra（代表 NAOMI ATSUTA / @naoon_20）のホームページ。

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

配色と書体は会社のマーク（紺の夜空 × 金の実り）に合わせています。

- 配色: 紺 `#1C2B40` / 生成り `#F7F3EA` / 金銅 `#8E6220` / 金 `#C9A45C`
- 書体: Playfair Display Italic（ロゴタイプ）/ Zen Old Mincho（見出し）/
  Zen Kaku Gothic New（本文）/ Jost（欧文ラベル）
- ライト／ダークの両テーマ対応、スマートフォン幅対応

## まだ空欄の箇所

点線の下線がついている箇所は未確定です。編集モードから記入してください。

- 会社概要：設立／所在地／連絡先
- 事業内容の「活動風景の写真」
- 活動風景の写真
