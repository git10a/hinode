# HINODE CMS（記事の管理画面）

作成日: 2026-11-13

ブログ記事を自前で管理するための仕組み。どこラン（`git10a/dokorun` の `feat/article-cms`）の記事CMSを移植した。
**2026-11-13 に本番を切り替えた。** 記事は D1（`hinode-cms`）、画像は R2（`hinode-media`）から配信している。管理画面は https://hinode-run.com/admin 。
microCMS のコードとデータは、戻せるように残してある（「本番への切り替え手順」の 9 と、その下の戻し方を参照）。

## できること

- `/admin` … パスワードでログインして、記事の一覧・新規作成・編集・下書き保存・公開・非公開・削除
- 本文エディタ … 見出し・太字・リンク・リスト・引用・表のボタン、横に並ぶプレビュー、画像の貼り付け・ドロップ・選択
- 記事ごとの設定 … タイトル（H1）、URL、説明文（meta description）、サムネイル、検索結果用のタイトル、SNS用のタイトル・説明・画像（OGP）、公開日
- 下書きの共有プレビュー … `/blog/preview/<トークン>`。URLを知っている人だけが見られる
- 体裁チェック … 保存前から画面に出る。必須項目（タイトル・説明文・本文）が欠けていると公開できない
- 公開の反映 … 公開・更新するとページを作り直す。デプロイは要らない。短時間に何度も公開・更新すると Cloudflare のキャッシュ消去の回数制限にかかり、反映が最大15分遅れることがある（記事は保存されている。画面にその旨が出る）
- AIエージェントの入稿 … `npm run article:push -- <ファイル>` で下書きを登録。**公開は人が管理画面から行う**

## 本文の書き方

1行が1ブロックになる。HTMLは使えない（書いても文字として表示される）。

| 書き方 | 表示 |
|---|---|
| `## 見出し` / `### 小見出し` | 見出し（目次に載る）。大見出し（H1）は記事タイトルだけ |
| `**太字**` | 太字 |
| `[文字](URL)` | リンク。`/schedule` のようなサイト内パスも書ける |
| `![画像の説明](URL "キャプション")` | 画像。説明（alt）は必ず書く。キャプションは省略可 |
| `- 項目` / `1. 項目` | 箇条書き / 番号付き |
| `> 引用` | 引用 |
| `---` | 区切り線 |
| `\| 列 \| 列 \|` | 表。2行目を `\|---\|---\|` にすると1行目が見出し行 |
| YouTubeのURLだけの行 | 動画の埋め込み |

本文の画像は管理画面で長辺1440px以内のWebPに縮小します。画像のURL末尾にある寸法から、表示時に幅・高さを設定します。

### サムネイルとOGP

- 管理画面でタイトルを入れると、テーマや地名に合う背景写真と短い見出しを選びます。公開済みの直近50記事で使用が古い写真や未使用の写真を優先します。該当する候補がない場合や直近5件と重なる場合は、朝の風景も使います。タイトルが同じなら再編集時も保存済みの写真を維持します。見出しは冒頭の文や区切りを使って短くします。省略されたときはプレビューで意味を確認してください。
- 「画像の見出し」には28文字まで指定できます。背景は一覧から選ぶか、自分で用意した文字の入っていない写真をアップロードできます。「ロッカーと荷物」「走る足元」「シューズ選び」は生成したイメージ画像です。実際の施設や商品の紹介写真には現地の写真を指定してください。上下位置は縦の余白の切り取り方を調整します。
- 管理画面から下書きを保存、または公開すると、ブラウザで1200×630のJPEGを作りR2に保存します。記事一覧・本文冒頭・関連記事・SNSで共用します。「検索・SNS向けの設定」の画像を指定すると、SNSだけその画像になります。
- 元写真と設定は thumbnail の cover に保存します。編集時には元写真から作り直し、見た目が変わらなければ同じJPEGを使います。フォントは編集端末の日本語フォントを使います。
- 入稿APIから登録した下書きは、管理画面で最初に保存・公開するときに生成します。APIに指定する thumbnail には背景用写真を入れてください。管理画面で保存する前は入稿した画像がプレビューに出ます。

microCMS から取り込んだ既存記事は、本文をHTMLのまま保存している（検索順位がついているので中身を変えないため）。管理画面ではHTMLのまま編集する。

## AIエージェントの入稿

`docs/drafts/<id>.md` のようなファイルを用意する。先頭の `---` で囲んだ部分が設定、その下が本文。

```md
---
id: asa-run-fuyu-fukusou
title: 冬の朝ランは何を着る？気温別の服装
description: 冬の朝ランの服装を、気温ごとに実際の開催で着ているものから紹介します。……
---
## 気温5度の日
本文……
```

```bash
npm run article:push -- docs/drafts/asa-run-fuyu-fukusou.md
```

- 使えるキー: `id`（省略時はファイル名）、`title`、`description`、`seoTitle`、`ogTitle`、`ogDescription`、`thumbnail`、`ogImage`（画像はアップロード済みの `/media/...` のURL）
- 登録されるのは下書きだけ。すでに公開済みの記事は上書きできない（管理画面で編集する）
- 実行すると、編集画面とプレビューのURL、体裁チェックの結果が出る
- 送り先は `.env.local` の `CMS_BASE_URL`、認証は `CMS_API_TOKEN`

## ローカルで動かす

Node.js 24 を使う。

```bash
npm run cms:migrate
```

```bash
npm run dev:cms
```

- `http://localhost:3002/admin` を開く。`wrangler.local.jsonc`（D1 と R2 つきの設定）で動き、データは `.wrangler/state` に保存される
- 本番の秘密値は Worker に登録済み。切り替え時に生成した値の控えは、手元の `.env.cms-production`（Git には入らない）にある
- `.env.local` に `ADMIN_PASSWORD`、`ADMIN_SESSION_SECRET`（32文字以上）、`CMS_API_TOKEN`（32文字以上）、`CMS_BASE_URL=http://localhost:3002` が要る（`.env.example` 参照）
- `npm run cms:import` で microCMS の公開記事をローカルの CMS に取り込める
- `npm run dev`（next dev）と `npm run dev:vinext` には D1 が無いので、記事は microCMS から読まれ、`/admin` は「データベースが設定されていません」と出る

## しくみ

| 役割 | 場所 |
|---|---|
| 記事の読み込み元の切り替え（D1 → 無ければ microCMS） | `lib/blogSource.js` |
| 記事の読み書き・公開のルール | `lib/cms/articles.js`、`migrations/0001_cms.sql` |
| 本文の記法 → HTML | `lib/cms/markup.js` |
| 体裁チェック | `lib/cms/checks.js` |
| ログイン・トークン・回数制限 | `lib/cms/auth.js` |
| 画像の検証と保存キー | `lib/cms/media.js`、`lib/cms/imageSize.js` |
| API | `app/api/cms/*`（login / logout / articles / drafts / upload / revalidate / import） |
| 画像の配信 | `app/media/[...key]/route.js`（R2 から読む） |
| 管理画面 | `app/admin/*`、`components/admin/*` |
| 下書きプレビュー | `app/blog/preview/[token]/page.js` |

読み込み元は「D1 に公開記事が1件以上あれば D1、そうでなければ microCMS」。D1 のバインディングが無い、テーブルが無い、記事を取り込んでいない、のどれでも microCMS に落ちる。

公開ページの作り直し（`/api/cms/revalidate`）は、記事の保存（`/api/cms/articles`）とは別のリクエストにしている。vinext は作り直しに伴うキャッシュ消去が失敗すると、そのリクエスト全体をエラー（500）にする。同じリクエストでやると「保存はできたのにエラーが返る」ことになるため。作り直しが失敗しても、ページは定期的な作り直し（記事ページと一覧は15分、サイトマップは1時間）で反映される。

守っていること:

- `/admin`、`/api/cms/`、`/blog/preview/` は `robots.txt` で除外し、ページには noindex を付けている。サイトマップにも入らない
- パスワードとトークンの照合は定数時間比較。セッションCookieは HttpOnly・SameSite=Lax・（https では）Secure
- ログインは同じIPから15分に5回失敗すると止まる
- Cookieで認証する書き込みは、同じサイトからの送信だけ受け付ける
- 画像は中身を読んで形式と寸法を確かめる（JPEG・PNG・WebP・GIF、5MBまで）
- 新形式の本文は HTML を解釈しない。HTML形式は取り込みのときにしか作れない

## 本番への切り替え手順

2026-11-13 に 1〜8 を実施済み。残っているのは 9（microCMS を外す後片付け）だけ。作り直すときの控えとして手順を残す。

実施時の記録:

- 最初の取り込みは、記事を1件ずつ公開する作りだったため、5件目の保存が失敗した時点で本番のブログが5件だけになった。すぐに `articles` を空にして microCMS に戻した（影響はおよそ1〜2分）。失敗の原因は Cloudflare のキャッシュ消去の回数制限で、いまは「全件を下書きで入れて最後に一括公開」「公開ページの作り直しは保存と別のリクエスト」に直してある（#11）
- 失敗した1回目に上げた画像（5記事ぶん）が、どの記事からも参照されないまま R2 に残っている。害はない
- 切り替え後、`/blog`・記事2本・`/sitemap.xml` を切り替え前と比べ、title・説明文・H1・見出し・本文・構造化データ・サイトマップが同じであることを確認した。変わったのは画像のURLと、サムネイルの寸法（長辺1600pxに縮小）だけ

以下は、HINODE の Cloudflare アカウント（`docs/cloudflare-migration.md`）で上から順に実行する。
以下の `wrangler` は、デプロイスクリプトと同じ `XDG_CONFIG_HOME=~/.wrangler-hinode` と `CLOUDFLARE_ACCOUNT_ID` を指定して実行する。

1. **D1 を作る**

   ```bash
   npx wrangler d1 create hinode-cms
   ```

2. **R2 を作る**

   ```bash
   npx wrangler r2 bucket create hinode-media
   ```

3. **`wrangler.jsonc` にバインディングを足す**（1 で表示された `database_id` を入れる）。`wrangler.local.jsonc` の `d1_databases` と `r2_buckets` を写し、`database_id` だけ本物にする

4. **テーブルを作る**

   ```bash
   npx wrangler d1 migrations apply DB --remote
   ```

5. **秘密値を登録する**（Worker 名は `hinode-migration-preview`）。値はパスワード管理に保存する

   ```bash
   npx wrangler secret put ADMIN_PASSWORD --name hinode-migration-preview
   ```

   ```bash
   npx wrangler secret put ADMIN_SESSION_SECRET --name hinode-migration-preview
   ```

   ```bash
   npx wrangler secret put CMS_API_TOKEN --name hinode-migration-preview
   ```

6. **3 の変更を main に入れてデプロイする**。この時点では D1 が空なので、表示は microCMS のまま変わらない。`https://hinode-run.com/admin` にログインできることを確かめる

7. **既存記事を取り込む**（`CMS_BASE_URL` と `ADMIN_PASSWORD` を本番の値にして実行）

   ```bash
   CMS_BASE_URL=https://hinode-run.com ADMIN_PASSWORD=<本番のパスワード> npm run cms:import
   ```

   全件をまず下書きとして入れ、最後にまとめて公開する。読み込み元が D1 に切り替わるのは、この最後の一括公開のとき。途中で止まった場合は何も公開されず、サイトは microCMS のまま（もう一度実行すれば続きから入る）

8. **確認する**。管理画面に21件並んでいること、記事ページ・`/blog`・`/sitemap.xml` が今までと同じであることを数ページで確かめる（全ページの巡回はしない）

9. **後片付け（別の変更として）**: microCMS の Webhook を止め、`lib/microcms.js`・`microcms-js-sdk`・`app/api/revalidate`・`lib/blogContentUpdates.js` の `CORRECTIONS`（本文に直接反映できる）を外す。microCMS のデータは、しばらく消さずに残す

戻したいときは、D1 の `articles` を空にすれば microCMS に戻る。

```bash
npx wrangler d1 execute DB --remote --command "DELETE FROM articles"
```

## 無料枠への影響（見積もり）

直近90日の検索流入は約1.2万クリック（1日130前後）。この規模では、どれも上限から遠い。

| | 無料枠 | 使う量の目安 |
|---|---|---|
| D1 読み取り | 500万行/日 | ページを作り直すたびに記事数ぶん（数十行）。1日数千行 |
| D1 書き込み | 10万行/日 | 保存1回で1行、ログイン失敗で1行 |
| R2 容量 | 10GB | 画像1枚 100〜300KB。年150本×3枚でも 150MB 前後 |
| R2 操作 | 書き100万回/月、読み1,000万回/月 | 画像の表示1回で読み1回（キャッシュに乗れば減る） |
| Worker リクエスト | 10万回/日（アカウント共通） | 画像は Worker 経由で返すので、表示1回ごとに1リクエスト増える |

画像を Worker 経由で返しているのは、DNS の変更を不要にするため。本番では vinext の CDN アダプターがブラウザ向けのキャッシュ指定を「毎回確認」に書き換えるので、ブラウザは表示のたびに確認のリクエストを送る。ただし Cloudflare のエッジにはキャッシュされる（本番で、同じ画像の2回目の取得が `cf-cache-status: HIT` になることを確認）。リクエスト数が気になるようになったら、R2 に独自ドメインを割り当てて直接配信に変える。
