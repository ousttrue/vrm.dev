---
title: "Editor でアップグレードする"
sourcePath: "docs/univrm1/migrate_vrm0/migrate_editor.md"
---
UniVRM は、VRM-0.x のモデルを VRM-1.0 のモデルにアップグレード（マイグレーション）できます。
Unity Editor 上での手順を説明します。

手順・メニュー名・項目名は UniVRM v0.131.5 のソースと照合しています。画像は旧版（UniVRM 0.103.0 の頃）の画面です。

## 必要なパッケージ

アップグレードは、VRM-1.0 のパッケージ `com.vrmc.vrm` の機能です。次の 2 つを導入してください。

- `com.vrmc.gltf`
- `com.vrmc.vrm`

unitypackage の場合は `VRM-0.XXX.X_YYYY.unitypackage`（[インストール](/univrm1/install/) を参照） に両方が入っています。
詳しくは [Install](/univrm1/install/) を見てください。

:::note[旧版のパッケージ名]

古い資料にある `com.vrmc.univrm1` や `VRM-0.XXX.0_faa1.unitypackage` は古い表記です。
v0.131.5 の VRM-1.0 のパッケージは `com.vrmc.vrm` です。
`com.vrmc.univrm` は VRM-0.x 用のパッケージで、アップグレードには不要です。

:::

## 手順の概要

1. VRM-0.x の `.vrm` ファイルを `Assets` に置く
2. Inspector でマイグレーションが有効になっていることを確認する
3. `VRM10Object` を取り出し、Meta（ライセンスなど）を確認・修正する
4. VRM-1.0 として書き出す
5. 書き出した `.vrm` を取り込み直して確認する

## 1. VRM-0.x のファイルを置く

VRM-0.x の `.vrm` ファイルを `Assets` 以下に置きます。
`com.vrmc.vrm` の取り込み処理は、まず VRM-1.0 として読み込もうとし、VRM-1.0 でなければ VRM-0.x から VRM-1.0 への変換を試みます。
変換できると、`.vrm` アセットが `Vrm10Instance` コンポーネントの付いた VRM-1.0 の prefab として取り込まれます。

:::note[com.vrmc.univrm も入れている場合]

VRM-0.x 用の `com.vrmc.univrm` も導入しているプロジェクトでは、VRM-0.x 用の取り込み処理も動き、同じフォルダに VRM-0.x 用の `<ファイル名>.prefab` が作られます。
VRM-1.0 のモデルは、`.vrm` アセットそのものです。

:::

## 2. マイグレーションの設定を確認する

`.vrm` を選択し、Inspector の `Model` タブを見ます。
VRM-0.x のファイルでは、変換の結果のメッセージと、マイグレーションするかどうかのチェックボックス（設定名 `MigrateToVrm1`）が表示されます。

![Migrate to Vrm1](/images/vrm10/editor_migration.jpg)

このチェックボックスは初期状態で有効です。
無効になっている場合は、チェックを入れて `Apply` を押します。

![Migrated](/images/vrm10/editor_migrated.jpg)

変換できた場合、メッセージは `vrm0: migrated` になります。変換できない場合は、その理由が表示されます。
同じメッセージは Console にも出力されます。

## 3. Meta を確認・修正する

取り込んだ直後の `VRM10Object`（Meta・Expression などの設定）は `.vrm` のサブアセットで、編集できません。
Inspector の `Vrm` タブで `Extract Meta And Expressions ...` を押し、外部のアセットに取り出します。
取り出したアセットは、`.vrm` と同じフォルダの `<ファイル名>.vrm1.Assets` に作られます。

`VRM10Object` の Inspector で `Select GUI` を `Meta` にし、ライセンスなどを確認します。
項目の意味は [Meta の設定](/univrm1/vrm1_tutorial/meta/) を見てください。

:::caution[変換で引き継がれない・変わる項目]

VRM-0.x と VRM-1.0 で対応する項目はコピーされますが、対応の無い項目は最も制限の強い値になります。
UniVRM v0.131.5 の変換処理では、次のようになります。

- VRM-0.x のライセンスの種類（`licenseName`）は引き継がれません。クレジット表記は `required`、再配布は不許可、改変は `prohibited` になります
- 政治・宗教用途、反社会的・憎悪表現を含むコンテンツでの利用は不許可になります
- 商用利用は、VRM-0.x で `Allow` なら `personalProfit`（個人の商用利用まで）、`Disallow` なら `personalNonProfit` になります。法人の利用を認める場合は `corporation` に変更してください
- VRM-0.x の `otherLicenseUrl` と `otherPermissionUrl` は、VRM-1.0 の `Other License Url` にまとめられます。両方に違う URL があった場合は、両方を並べた文字列になります
- VRM-0.x の作者（`author`）と参照（`reference`）は、それぞれ 1 件の `Authors`・`References` になります

権利者の意図に合わせて、必要な項目を直してください。
VRM-0.x のモデルを変換して配布する場合は、元のモデルの利用条件で改変・再配布が認められているかも確認してください。

:::

## 4. VRM-1.0 として書き出す

1. `.vrm` アセット（VRM-1.0 の prefab）をシーンに置く
2. メニューの `VRM1` - `Export VRM 1.0...` で書き出し画面を開く
3. `ExportRoot` にシーン上のモデルを指定する
4. `Meta` タブの内容を確認する。`Name` と `Authors` が無いとエラーになり、`Export` ボタンを押せません
5. `Export` を押し、保存先を指定する

`VRM10Object` を取り出していない場合、書き出し画面の `Meta` タブにはその内容のコピーが表示され、ここでの変更はアセットには残りません。

## 5. 取り込み直して確認する

書き出した `.vrm` を `Assets` に取り込み直し（元のファイルを上書きしないよう別の名前にする）、次を確認します。

- `Model` タブにマイグレーションのメッセージが出ない（VRM-1.0 のファイルとして読み込まれている）
- `VRM10Object` の Meta が意図どおりになっている
- シーンに置いて Play し、表情・視線・揺れ物が動く

機能ごとの変換の違いは [アップグレードの互換性](/univrm1/migrate_vrm0/feature/) を見てください。
