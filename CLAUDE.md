# このリポジトリでの作業ルール

## デプロイ（「デプロイして」と言われたら）

ユーザーが「デプロイして」と言ったら、**確認を取らずに**以下の手順で本番に出す。

- 出し先：Vercel のプロジェクト **bloomterra**（チーム **naomi-5115**）
- 出すもの：このフォルダ（リポジトリの直下）。ビルドは不要。
  - `index.html` は合同会社 Bloom Terra、`okaeri/index.html` は おかえりの食卓（`/okaeri`）
- 本番URL：https://bloomterra-naomi-5115.vercel.app （おかえりの食卓は /okaeri）

### 手順

ユーザーのパソコン上のセッションで実行する。クラウドのセッションには Vercel のログインがないので、そこからは出せない。

1. 最新の内容にする：`git pull`
2. ログインを確かめる：`vercel whoami`
   - ログインしていなければ `vercel login` を実行し、ブラウザでのログインをユーザーにお願いする
3. プロジェクトにつながっているか確かめる：`.vercel/project.json` があるか
   - なければ `vercel link --yes --project bloomterra --scope naomi-5115`
4. 本番に出す：`vercel deploy --prod --yes`
5. ログインなしで開けるか確かめる：
   ```
   curl -s -o /dev/null -w '%{http_code}\n' https://bloomterra-naomi-5115.vercel.app/okaeri
   ```
   - `200` なら完了。本番URLをユーザーに伝える
   - `401` や `302`（vercel.com/sso-api へ飛ぶ）、または「You Need Access」が出るときは、Vercel の保護がかかっている。
     ユーザーに次の場所を伝える：Vercel → bloomterra → Settings → Deployment Protection → Vercel Authentication をオフ → Save

### 注意

- `.vercel/` はパソコンごとの接続情報なので、コミットしない（`.gitignore` 済み）
- トークンは使わない。ログインは `vercel login` で行う

## サイトの内容で守ること

- 代表・主宰の名前は **藤原 直美 / NAOMI FUJIWARA**。ATSUTA は使わない
- 実績や写真をつくらない（実在の人物の写真の捏造はしない。イメージはイラストで）
- 子どもの顔が写る写真は、ぼかしを入れる
- 実際にやっていないことは書かない
