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

# URL 対応表（url-map.tsv）

旧 URL ごとに、新サイトでどう扱うかを決める表。**新サイトの URL はこの表が正本**。上部メニューやサイドバーの区分とは切り離してある（区分を組み替えても URL は変わらない）。

- 変換スクリプト（`scripts/convert.mjs`）は、`action` が `page` の行を変換し、`new` の URL に出力する。本文中のサイト内リンクも、この表で新 URL に書き換える。
- リダイレクト HTML は、ビルドの最後に `src/integrations/redirects.mjs` がこの表の `redirect` の行から書き出す。
- 旧 URL の全件チェックは `node scripts/check-old-urls.mjs dist`（ビルド結果）、公開後は `node scripts/check-old-urls.mjs https://vrm.dev`。`--external` を付けると、GitHub Releases などサイト外の転送先の実在も確かめる。
- 初版は `scripts/seed-url-map.mjs` で作った。**以後は手で直す**（スクリプトを再実行すると手直しが消えるので、`--force` を付けない限り上書きしない）。
- URL を変えたいときは、そのページの行の `new` を書き換え、旧 URL（`old`）はそのまま残す。旧 URL からは新 URL へ転送される。

列：`old`（旧 URL）、`action`、`new`（新 URL か転送先）、`source`（変換元）、`note`。`action` は次の 4 つ。

| action | 意味 | 件数（初版） |
|---|---|---|
| page | 新サイトのページになる | 161 |
| redirect | `new` へ転送する | 490（初版 469） |
| gone | 何もしない（旧サイトでも 404 だったリンク切れ） | 24 |
| undecided | 未決（`note` に論点） | 0（初版 21） |

初版の方針：

- ドキュメント 158 ページは、新 URL を旧 URL と同じにした。ほかに ShowCase、トップページ、`/licenses/1.0/index.html` がページとして残る。
- リリースノートは GitHub Releases の該当タグへ、blog はトップへ転送する。
- 英語版（`/en/…`）の旧 URL は、英語版の対応ページ（`/en/` 付き）へ転送する。英訳の無いページも、日本語の内容を「未翻訳」のお知らせ付きで `/en/` 以下に出しているので、転送先は必ずある。同じ場所に英語版のページがあれば、転送は書き出さない。
- aliases（旧々 URL）は、そのページの新 URL へ転送する（旧サイトでは 404 だったもの）。
- Docusaurus はフォルダと同じ名前のファイル（`api/firstperson/firstperson.md`）を、フォルダの URL（`/api/firstperson/`）で出していた。対応表もそれに合わせている。

初版の後に決めたこと（2026-12-16）：

- `docs/release/` にあるリリースノート以外のページ（how_to_release、how_to_translation、unitypackage）は移さない。旧 URL はトップへ転送する。
- タグのページ（`/tags/…`）はトップへ転送する。
- 英語版だけのページ `/en/api/spring/spring_and_scaling/` はトップへ転送する。
