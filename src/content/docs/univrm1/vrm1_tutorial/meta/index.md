---
title: "Meta の設定"
sourcePath: "docs/univrm1/vrm1_tutorial/meta.md"
---
Meta は、モデルの名前・作者などの情報と、モデルの利用条件（ライセンス設定）です。
項目の定義は正式仕様の [VRMC_vrm.meta](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md) にあります。

画面の項目名は UniVRM v0.131.5 のソースと照合しています。

## 設定する場所

次のどちらでも同じ画面で設定できます。

- `VRM10Object` アセットの Inspector で、`Select GUI` を `Meta` にする（[VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/)）
- 書き出し画面（`VRM1` - `Export VRM 1.0...`）の `Meta` タブ

:::caution[取り出していない VRM10Object]

`VRM10Object` が `.vrm` のサブアセットのままのときは、書き出し画面にはその内容のコピーが表示されます。
ここでの変更はその書き出しにだけ使われ、アセットには残りません。
設定を残したい場合は、先に `Extract Meta And Expressions ...` で `VRM10Object` を取り出してください。

:::

![img](/images/vrm10/tutorial/vrm_meta_settings.jpg)

この画像は旧版の画面です。v0.131.5 の画面は、先頭の `Thumbnail` の下に、以下の 3 つの折りたたみ（`Information`、人格に関する許諾範囲、再配布・改変に関する許諾範囲）が並びます。
利用条件の項目名は、UniVRM の表示言語の設定に応じて日本語か英語で表示されます。

## Information（基本情報）

| 項目 | 内容 | 必須 |
|------|------|------|
| `Thumbnail`（画面の先頭） | サムネイル画像。正方形の jpg か png で、1024x1024 が推奨です | |
| `Name` | モデルの名前 | ✅ |
| `Version` | モデルのバージョン | |
| `Authors` | モデルの作者名。1 件以上の、空白でない名前が必要です。造形者・代表者を最初に書くことが推奨されています | ✅ |
| `Copyright Information` | モデルの著作権者。`Authors` とは区別して扱います | |
| `Contact Information` | 作者（代表者）への連絡先。SNS のアカウントや Web サイトなどを想定しています。電話番号や住所など、公開を意図しない個人情報は入れないでください | |
| `References` | モデルの「親作品」となるものがあれば、その情報 | |
| `Third Party Licenses` | サードパーティのライセンス表記が必要であれば、その内容 | |
| `Other License Url` | その他のライセンス条件があれば、その URL | |

`Name` が空のとき、または `Authors` が 1 件も無いときは、項目の下に必須である旨のメッセージが出ます。
書き出し画面では、`Name` が空のとき、`Authors` が 1 件も無いとき、`Authors` がすべて空白のときにエラーになり、`Export` ボタンを押せません。

:::note[ライセンス文書の URL]

仕様で必須の `licenseUrl`（ライセンス文書の URL）は画面にありません。
UniVRM が書き出し時に `https://vrm.dev/licenses/1.0/` を入れます。
ライセンス文書は [VRM パブリック・ライセンス 1.0](/licenses/1.0/) です。

:::

## アバターの人格に関する許諾範囲

モデルをアバターとして操作し、演じることについての許諾です。
項目名の後の（　）内は、VRM ファイルに書かれる名前と仕様上の初期値です。

- アバターに人格を与えることの許諾範囲（`avatarPermission`、初期値 `onlyAuthor`）
  - `onlyAuthor`：作者だけが操作できる
  - `onlySeparatelyLicensedPerson`：別の文書でライセンスを受けた人が操作できる（有料で販売するモデルなどを想定）
  - `everyone`：誰でも操作できる
- このアバターを用いて暴力表現を演じること（`allowExcessivelyViolentUsage`、初期値 `false`）：過度の暴力表現を含むコンテンツでの利用を許可するか
- このアバターを用いて性的表現を演じること（`allowExcessivelySexualUsage`、初期値 `false`）：過度の性的表現を含むコンテンツでの利用を許可するか
- 商用利用（`commercialUsage`、初期値 `personalNonProfit`）
  - `personalNonProfit`：個人の非商用利用に限り許可
  - `personalProfit`：個人であれば商用・非商用を問わず許可
  - `corporation`：法人の利用も許可。法人は、この値でない限り利用できません
- 政治・宗教用途での利用（`allowPoliticalOrReligiousUsage`、初期値 `false`）：政治的・宗教的なコンテンツでの利用を許可するか
- 反社会的・憎悪表現を含むコンテンツでの利用（`allowAntisocialOrHateUsage`、初期値 `false`）：反社会的・憎悪表現を含むコンテンツでの利用を許可するか

## 再配布・改変に関する許諾範囲

- クレジット表記（`creditNotation`、初期値 `required`）
  - `required`：利用者はクレジット表記をしなければならない
  - `unnecessary`：クレジット表記は必須ではない
- 再配布（`allowRedistribution`、初期値 `false`）：モデルの再配布を許可するか
- 改変（`modification`、初期値 `prohibited`）
  - `prohibited`：改変を許可しない
  - `allowModification`：改変を許可する。改変したモデルの再配布は含まない
  - `allowModificationRedistribution`：改変と、改変したモデルの再配布を許可する

UniVRM の初期値も、上の仕様上の初期値と同じです（いずれも最も制限の強い選択）。
各項目の正確な意味は、[VRM パブリック・ライセンス 1.0](/licenses/1.0/) と正式仕様を確認してください。

## 書き出し前の確認例

- `Name` と `Authors` が入っている
- `Thumbnail` を設定した場合、正方形の画像になっている
- `Contact Information` に公開したくない個人情報が入っていない
- 利用条件が意図どおりになっている。初期値のままだと「作者だけが操作できる」「個人の非商用利用のみ」「再配布・改変は不可」になります
- 法人による利用を認める場合は、商用利用を `corporation` にしている
- 独自の利用規約がある場合は、その URL を `Other License Url` に入れている

## 関連

- [VRMC_vrm.meta（正式仕様）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md)
- [VRM パブリック・ライセンス 1.0](/licenses/1.0/)
