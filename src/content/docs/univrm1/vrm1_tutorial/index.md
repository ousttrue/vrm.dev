---
title: "VRM-1.0 モデルを作成する"
sourcePath: "docs/univrm1/vrm1_tutorial/index.md"
---
UniVRM を使って、Unity 上の人型モデル（fbx など）から VRM-1.0 のファイルを作る手順の入口です。
次の順に進めます。各工程の詳細は、リンク先のページを見てください。

:::note[照合した版]

このチュートリアルのメニュー名・コンポーネント名・Inspector の項目名は、UniVRM v0.131.5 のソースと照合しています。
各ページの画像の多くは旧版（UniVRM 0.80 前後）の画面で、v0.131.5 の画面とは項目名や配置が異なる場合があります。

UniVRM の README では、v0.128.0 以降は Unity 2022.3 LTS 以降に対応するとされています。

:::

## 1. 素材を用意する

- Humanoid として設定できる人型モデル（fbx など）とテクスチャを用意します。
- 表情は主に BlendShape（MorphTarget）で作ります。マテリアルの色やテクスチャの UV を動かして作ることもできます。
- 視線をボーンで動かす場合は、目のボーン（Humanoid の LeftEye・RightEye）が必要です。

このチュートリアルでは `new_seedsan.fbx` を例にしています。
UniVRM のリポジトリ（GitHub）の `Assets/VRM10_Samples/ModelSetup_SeedSan` には、同じモデルを VRM-1.0 向けに設定した例（`new_seedsan_betterfbx.fbx`、設定済みの prefab と Expression）が入っています（v0.131.5 で確認）。設定値を見比べる参考になります。

## 2. UniVRM を導入する

VRM-1.0 を扱うには、次の 2 つのパッケージが必要です。

- `com.vrmc.gltf`（UniGLTF）
- `com.vrmc.vrm`（VRM-1.0）

unitypackage の場合は `VRM-0.XXX.X_YYYY.unitypackage`（[インストール](/univrm1/install/) を参照） に両方が入っています。
詳しくは [Install](/univrm1/install/) を見てください。

導入できると、Unity のメニューに `VRM1` が現れます。

## 3. fbx を取り込み、最初の書き出しをする

[fbx の import, T-Pose 初期エクスポート](/univrm1/vrm1_tutorial/first_export_from_fbx/) で、次の作業をします。

1. fbx とテクスチャを取り込み、マテリアルのテクスチャ割り当てを確認する
2. fbx の `Rig` タブで `Animation Type` を `Humanoid` にし、ボーンの割り当て（特に `Jaw`）を確認する
3. モデルをシーンに置き、メニューの `VRM1` - `Export VRM 1.0...` で書き出し画面を開く
4. `ExportRoot` にモデルを指定する。T-Pose でない場合は `T-Pose(unity internal)` ボタンで T-Pose にできる（シーン上のモデルにのみ実行できます）
5. `Meta` タブで最低限の情報（`Name` と `Authors`）を入れて `Export` する

`Name` が空、または `Authors` が 1 件も無い（すべて空白の場合も含む）と、エラーになり `Export` ボタンを押せません。

## 4. 書き出した VRM を取り込み直す

書き出した `.vrm` を `Assets` に置くと、UniVRM（`com.vrmc.vrm`）が VRM-1.0 として取り込み、`Vrm10Instance` コンポーネントの付いた prefab になります。
`Vrm10Instance` は、Meta・Expression・LookAt・FirstPerson の設定を持つ `VRM10Object` アセットを参照します。

取り込んだ直後の `VRM10Object` や Expression は `.vrm` のサブアセットで、そのままでは編集できません。
`.vrm` の Inspector の `Vrm` タブにある `Extract Meta And Expressions ...` ボタンで、外部のアセットに取り出してから編集します。
詳しくは [VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/) を見てください。

## 5. VRM の機能を設定する

取り出した `VRM10Object` と、シーン上のモデルに対して設定します。

- [Meta の設定](/univrm1/vrm1_tutorial/meta/)：モデル名・作者・利用条件
- [Expression の設定](/univrm1/vrm1_tutorial/expression/)：表情・リップシンク・まばたき
- [LookAt の設定](/univrm1/vrm1_tutorial/lookat/)：視線
- [FirstPerson の設定](/univrm1/vrm1_tutorial/firstperson/)：一人称視点での表示
- [SpringBone の設定](/univrm1/vrm1_tutorial/springbone/)：髪や服などの揺れ物
- [Material の設定](/univrm1/vrm1_tutorial/material/)：MToon などのマテリアル
- [Constraint の設定](/univrm1/vrm1_tutorial/constraint/)：補助ボーンの制御

## 6. 書き出し直して確認する

1. 設定を終えたモデルを、手順 3 と同じく `VRM1` - `Export VRM 1.0...` で書き出す
2. 書き出した `.vrm` を `Assets` に取り込み直し（元の `.vrm` を上書きしないよう別の名前にする）、設定が残っているかを確認する
3. 取り込んだ prefab をシーンに置いて Play し、表情・視線・揺れ物・Constraint の動きを確認する

Play 中は、シーン上の `Vrm10Instance` を選び、Scene ビューのツールで `vrm-1.0/Expression` を選ぶと、Expression ごとのスライダー（0〜1）で表情を試せます。
`vrm-1.0/LookAt` を選ぶと、視線の基準位置と注視点をハンドルで動かせます。

ランタイムでの読み込みは、サンプルの [VRM10Viewer](/api/sample/vrm10/VRM10Viewer/) でも確認できます。

## VRM-0.x のモデルがある場合

VRM-0.x のモデルを VRM-1.0 に変換する場合は、[Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/) を見てください。
