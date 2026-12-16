# 旧サイトの URL 一覧（2026-12-16 時点）

公開中の旧サイト（https://vrm.dev と英語版 https://vrm.dev/en/ 、Docusaurus 版）の URL を保存したもの。新サイトのリダイレクト HTML の生成元にし、公開後には全件をチェックする（CLAUDE.md「旧サイトからの変換ルール」）。

作り方：`node scripts/crawl-old-site.mjs ../../vrm-c/vrm.dev urls`

旧リポジトリの `scripts/dump_url.py` は使っていない。Docusaurus 以前の構成（`content/ja/docs/univrm`）を前提にしたスクリプトで、いまのリポジトリには該当するフォルダが無いため。

## ファイル

- `old-urls.tsv`：1 行 1 URL。列は次のとおり。
  - `url`：パス（とクエリ）
  - `status`：取得時の HTTP ステータス
  - `kind`：見つけた経路。`sitemap`、`link`（ページ内のリンクから）、`alias`（旧 frontmatter の aliases）、`redirect`（docusaurus.config.ts のリダイレクト元）
  - `found_from`：見つけた場所
- `sitemap-ja.xml`、`sitemap-en.xml`：取得した sitemap の写し。

## 内訳

全 704 件。

| status | 件数 | 内容 |
|---|---|---|
| 200 | 644 | 開けるページ。新サイトでの扱いを決める対象 |
| 404 | 59 | 次の 2 種類 |
| 301 | 1 | `/en`（`/en/` への転送） |

404 の内訳：

- `alias` 36 件：旧 frontmatter の aliases（Hugo 時代の旧々 URL）。旧サイトでもすでに 404 で、リダイレクトとして機能していない。新サイトでリダイレクトを作るかどうかは別途決める。
- `link` 23 件：旧サイトの中のリンク切れ。主にリリースノートからの古いリンクと、英語版にしか無いリンク。

200 の内訳（先頭のパス別。`en/` は英語版）：

| 区分 | 日本語 | 英語 |
|---|---|---|
| release（リリースノート） | 122 | 120 |
| api | 59 | 60 |
| univrm（0.x） | 44 | 43 |
| showcase（クエリ付きを含む） | 27 | 3 |
| univrm1 | 18 | 18 |
| vrm | 16 | 17 |
| blog | 14 | 14 |
| vrm1 | 11 | 11 |
| tags | 7 | 7 |
| gltf | 7 | 7 |
| vrma | 5 | 5 |
| その他（トップ、search、markdown-page、licenses、site） | 4 | 5 |

- sitemap に無く、リンクをたどって見つかったページは、`/tags/` 以下、`/showcase/?platform=…` などのクエリ付き URL（28 件。ページとしては同じもの）、`/univrm/shaders/` など。
- 画像などのファイル（`/images/…`、`/licenses/…`）はこの一覧に入れていない。新サイトでは旧 `static/` と同じパスで `public/` に置いている。
