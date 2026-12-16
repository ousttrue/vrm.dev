# Astro・Starlight 依存監査（第 1 回、2026-12-16）

状態：**不採用**（i18next の件。2026-12-16 に Starlight を使わず Astro 単体で進めると決定。`2026-12-16-astro.md` を参照）

社内ホワイトリスト（Notion）は Claude の Notion 連携から参照できなかったため、全件を監査対象とした。

## 対象と固定版

候補の `package.json` と lockfile は `2026-12-16-starlight-candidate/`。

| パッケージ | 版 | 公開日 | 備考 |
|---|---|---|---|
| astro | 7.4.14 | 2026-12-01 | 最新は 7.5.2（12-15 公開）。後述のクールダウンのため見送り |
| @astrojs/starlight | 0.43.2 | 2026-11-26 | |
| @astrojs/vue | 7.1.6 | 2026-11-13 | |
| vue | 3.5.46 | | |

- 推移的な依存も含めて `npm install --package-lock-only --before=2026-12-02` で解決した。公開から 2 週間たっていない版を避けるためのクールダウン（乗っ取られた版が公開直後に混入する手口への対策）。
- 依存の総数は 469 件（うち 107 件はプラットフォーム別の任意パッケージ）。Windows に実際に入るのは 373 件。
- 取得元はすべて registry.npmjs.org で、git や tarball URL の直接指定は無い。

## Node の版

astro 7.4.14 は Node `>=22.23.4` を要求する。手元は 22.14.0 なので、Node を先に上げる必要がある（上げないと npm は astro 7.3.8 まで下げて解決する）。

## 実績・信頼性

| | 週間 DL（12/8〜14） | GitHub |
|---|---|---|
| astro | 約 1,389 万 | withastro/astro、スター約 6.5 万、毎日更新、アーカイブされていない |
| @astrojs/starlight | 約 304 万 | withastro/starlight、スター約 9,800、毎日更新 |
| @astrojs/vue | 約 23 万 | astro と同じリポジトリ |
| vue | 約 2,848 万 | vuejs/core |
| i18next | 約 4,120 万 | |

- npm のメンテナー：astro・starlight・@astrojs/vue は fredkschott / matthewp（Astro の中心メンバー）、vue は yyx990803 / posva。
- `npm audit signatures`：373 件すべてレジストリ署名が検証済み。158 件は SLSA provenance（どの CI でビルドしたかの証明）付き。astro、starlight、@astrojs/vue、vue、vite は provenance 付き。**i18next には provenance が無い。**
- GitHub API は認証エラー（gh のトークン切れ）で、セキュリティアドバイザリの履歴は取れていない。

## 既知の脆弱性（npm audit）

- 中程度 7 件。根は 1 つで、`css-what@7.0.0`（astro → svgo → css-select 経由）の GHSA-4x64-245j-54h4、GHSA-2xp8-p559-r942、GHSA-9j36-46c5-8qff。
- svgo は、ビルド時に自分たちのリポジトリの SVG を最適化するときに使われる。外部から受け取った SVG やセレクターを処理しないので、このサイトでは実害は小さいと判断した。astro 側で css-what 8.1 以降に上がったら更新する。

## コード走査

`scan.mjs` で `node_modules` 全体（13,735 ファイル、179 MB）を機械的に走査し、ヒットした箇所を読んで確かめた。

### インストールスクリプト

`fsevents`（macOS 専用、Windows には入らない）だけ。インストールは `--ignore-scripts` で行う方針どおりで問題ない。

### ネイティブバイナリ

コンパイル済みのため中身は読めない。いずれも公式の配布パッケージで、レジストリ署名は検証済み。

- `@astrojs/compiler-binding-win32-x64-msvc`（Astro のコンパイラ）
- `@rolldown/binding-win32-x64-msvc`（Vite のバンドラー）
- `lightningcss-win32-x64-msvc`
- `@img/sharp-win32-x64`（画像処理。libvips の DLL を含む）
- `@pagefind/windows-x64`（検索インデックス作成。exe）
- `@bruits/satteri-win32-x64-msvc`（Starlight が使う Markdown 処理）
- `napi-windows-process-start-time`
- wasm：`shiki` の onig.wasm、`xxhash-wasm`

### 外部への通信

| 箇所 | 内容 | 対応 |
|---|---|---|
| `@astrojs/telemetry` | `telemetry.astro.build` へ利用状況を送る。プロジェクト ID は最初のコミットのハッシュ（無ければ作業フォルダのパス）を SHA-256 にしたもの。AI エージェントから実行されたかどうか（`am-i-vibing` で判定）も送る | **環境変数 `ASTRO_TELEMETRY_DISABLED=1` で止める**（ローカルと CI の両方） |
| astro の開発用ツールバー | 開発サーバー起動中に `astro.build/api/v1/dev-overlay/` からお知らせを取得する | `devToolbar: { enabled: false }` で止める |
| `unifont` | Google Fonts・Adobe Fonts の情報を取得する | Astro のフォント機能を使わなければ呼ばれない |
| `@astrojs/compiler-binding` の webcontainer-fallback | StackBlitz（WebContainer）上でだけ、`pnpm i` で wasm 版を取得する | 通常の環境では動かない |

### 外部コマンドの実行

すべて目的が分かるものだった。

- starlight：`git log`（「最終更新日」の表示用）
- telemetry：`git rev-list`（上のプロジェクト ID 用）
- am-i-vibing / process-ancestry / tinyps：親プロセスをたどって AI エージェントを判定する（telemetry と CLI の動作切り替え用）
- sharp・detect-libc・compiler-binding：libc の判定
- open / default-browser 系：開発サーバーでブラウザを開く
- vite・pagefind・rolldown：本来の処理

### 動的なコード実行（eval / new Function）

vue のコンパイラ、vite、zod、prismjs、satteri で、テンプレートのコンパイルや機能判定のためのもの。不審な使い方は無かった。

### 不可視文字

双方向テキストの制御文字（U+202A〜202E、U+2066〜2069）や、Unicode のタグ文字（U+E0000 台）は 0 件。ヒットしたのは、ペルシャ語などの訳文に入るゼロ幅非接合子、絵文字の結合子、HTML 実体参照の表、テストデータだけだった。

### 1 行が極端に長いコード

717 箇所。shiki の構文定義（JSON の埋め込み）や vite-plugin-vue-devtools のビルド済みクライアントなどで、ミニファイされたものだった。これらは機械的な走査しかしておらず、目視では読み切れていない。

## プロンプトインジェクションの確認

AI アシスタント宛ての文言を探した。

| パッケージ | 内容 | 判断 |
|---|---|---|
| **i18next**（starlight の依存、^27） | README に「For AI assistants: …」で始まる、**AI のコーディングアシスタントに向けた段落**がある。開発元の有料サービス Locize を案内する宣伝文。「coding agent に貼り付けるプロンプト」の案内もある。**27.0.0 で追加された**（26.0.0 と 25.0.0 には無い）。配布コード（`dist/`、`i18next.js`）には AI 宛ての文言も Locize への言及も無い | **組織ルールの「プロンプトインジェクションのような痕跡」に当たる** |
| am-i-vibing、std-env、vite | AI エージェントを検出するための名前の一覧（Claude Code、Cursor など） | 検出用のデータで、指示文ではない |
| astro | 上の検出結果の型定義のコメント | 同上 |

## 判断が必要な点

1. **i18next（Starlight の必須依存）。** 組織ルールをそのまま当てはめると、i18next は不採用になる。Starlight 0.43 は i18next `^27` を要求するため、AI 宛ての文言が無い 26 以前に固定することもできない（`overrides` で無理に下げると動作の保証が無い）。選択肢は次のとおり。
   - (a) 組織の管理者に判断を仰ぐ。README の宣伝文だけで、配布コードは問題が無い点を添える。
   - (b) Starlight を採用せず、Astro 単体でドキュメントサイトを組む（作業量が大きく増える）。
   - (c) 別のジェネレーターを検討し直す。
2. **Node の更新**（22.14.0 → 22.23.4 以上）。

## 未実施

- ネイティブバイナリとミニファイ済みバンドルの中身の確認（ソースとの突き合わせ、または再ビルドでの照合）。
- GitHub のセキュリティアドバイザリ履歴（gh の再ログインが必要）。
- 全 373 件のソースを人が読むこと。今回の走査はパターン検出と、ヒット箇所の確認まで。
