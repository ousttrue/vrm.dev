# 監査：GitHub Pages のデプロイに使う GitHub Actions と、Linux 用の依存（2026-12-16）

結論：**採用**（`.github/workflows/deploy.yml`）。

## 対象

GitHub 公式（actions/）のアクションだけを使い、タグではなくコミットの SHA で固定する。
公開から 2 週間たっていない版は避けた（setup-node v7.2.0 は 2026-12-02 公開のため見送り、v7.1.0）。

| アクション | 版 | コミット | 公開日 | 実行形式 |
| --- | --- | --- | --- | --- |
| actions/checkout | v7.0.1 | 3d3c42e5aac5ba805825da76410c181273ba90b1 | 2026-07-20 | node24（dist/index.js） |
| actions/setup-node | v7.1.0 | 949feb2413d6458794dcd2491c4babbbce0c15c1 | 2026-10-08 | node24（dist/setup、dist/cache-save） |
| actions/upload-pages-artifact | v5.0.0 | fc324d3547104276b827a68afc52ff2a11cc49c9 | 2026-04-10 | composite（tar と下記） |
| actions/upload-artifact（上の中から SHA 固定で呼ばれる） | v7.0.0 | bbbca2ddaa5d8feaa63e36b76fdaad77386f024f | — | node24（dist/upload） |
| actions/deploy-pages | v5.0.1 | 368f82528645a54fb793d4d04e342629a3f51346 | 2026-09-01 | node24（dist/index.js） |

## 確認したこと

- 5 つとも上記のコミットを取得し、`audit/scan.mjs` で走査した（560 ファイル、38.8 MB）。
- プロンプトインジェクション：検出 61 件はすべて、同梱の @octokit にある GitHub REST API の一覧（`/orgs/{org}/copilot/...`）の名前で、AI 宛ての文ではない。README などの文書にも該当なし。不可視文字なし。
- `eval`：deploy-pages の `eval("require")("encoding")` の 1 件。webpack（@vercel/ncc）が生成する定型のもの。
- `child_process`：git の実行（checkout）、Node の取得・展開（setup-node）、macOS の版の確認など。いずれも用途どおり。
- 通信：GitHub API、Actions の成果物ストレージ（Azure Blob）、nodejs.org（setup-node）。用途どおり。
- バイナリ：setup-node の `externals/7zr.exe`（Windows ランナーでの .7z 展開用。ubuntu では使わない）。
- 権限：ワークフローの既定は `contents: read`。`pages: write` と `id-token: write` は deploy ジョブだけに与える。checkout は `persist-credentials: false`。
- 中身（ミニファイ済みバンドル）の通読はしていない。

## Linux 用の依存

これまでの監査（`2026-12-16-astro.md`）は Windows に入れた依存が対象だった。CI は ubuntu で動くので、
同じ lockfile を `npm ci --ignore-scripts --os=linux --cpu=x64 --libc=glibc` で別のフォルダに入れて確かめた。

- 302 件すべてレジストリ署名を検証済み（`npm audit signatures`）。
- Linux 用のネイティブバイナリ：@astrojs/compiler-binding-linux-x64-gnu、@bruits/satteri-linux-x64-gnu（2 版）、
  @img/sharp-linux-x64、@img/sharp-libvips-linux-x64、@pagefind/linux-x64、@rolldown/binding-linux-x64-gnu、
  lightningcss-linux-x64-gnu。いずれも Windows 用と同じ公式の配布パッケージ。lightningcss 以外は provenance 付き。
  中身は読めていない（Windows 用と同じ扱い）。
- Linux 用パッケージに、走査での該当（child_process・通信・eval・秘密情報・プロンプトインジェクション・不可視文字）は無い。
