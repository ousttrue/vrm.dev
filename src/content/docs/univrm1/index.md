---
title: "VRM-1.0"
sourcePath: "docs/univrm1/index.md"
---
UniVRM は、VRM を Unity で扱うためのライブラリです。
Unity 上のモデルを VRM ファイルとして書き出したり、VRM ファイルを Editor やアプリの実行中に読み込んだりできます。
ここでは、UniVRM で VRM-1.0 のファイルを扱う方法を説明します。

:::note[照合した版]

この区分のページは、UniVRM v0.131.5 のソースと照合して書いています。

:::

## 前提

- **Unity**：UniVRM の README では、v0.128.0 以降の UniVRM は Unity 2022.3 LTS 以降に対応するとされています
- **パッケージ**：VRM-1.0 を扱うには `com.vrmc.gltf` と `com.vrmc.vrm` を導入します
- **レンダーパイプライン**：Built-in Render Pipeline と URP に対応しています（[Material](/univrm1/material/)）

導入の手順は [Install](/univrm1/install/) を見てください。

## 目的から選ぶ

### モデルを作る

Unity 上の人型モデル（fbx など）から、VRM-1.0 のファイルを作ります。

- 手順：[VRM-1.0 モデルを作成する](/univrm1/vrm1_tutorial/)
- 終わったときの状態：Meta（利用条件）・表情・視線・一人称表示・揺れ物・マテリアルを設定した `.vrm` を書き出し、取り込み直して Play で動きを確かめられている

### アプリに組み込む

アプリの実行中に VRM を読み込み、表情や視線などを動かします。

- 入口：[UniVRM API](/api/)（ロードの関数は [UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)）
- 動く例：サンプル [VRM10Viewer](/api/sample/vrm10/VRM10Viewer/)（取り込み方は [Install UniVRM Sample](/api/sample/sample_install/)）
- ビルドの設定：[プロジェクトに含めるシェーダーについて](/api/project/include_shaders/)
- 終わったときの状態：`Vrm10.LoadPathAsync` で `.vrm` を読み込み、`Vrm10Instance.Runtime` から表情などを操作できている。ビルドしたアプリでもマテリアルが正しく表示されている

### VRM-0.x から移行する

VRM-0.x のモデルやアプリを、VRM-1.0 に移行します。

- モデルを変換する：[Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/)
- 変換で変わる点：[アップグレードの互換性](/univrm1/migrate_vrm0/feature/)
- アプリのコードを移行する：[0.x to 1.0](/api/api_update/)
- 全体の流れ：[VRM-0.x モデルを VRM-1.0 モデルにアップグレードする](/univrm1/migrate_vrm0/)

## VRM-1.0 の仕様

UniVRM の使い方ではなく、VRM-1.0 そのものの変更点は [VRM-1.0](/vrm1/) と [VRM-1.0の変更点](/vrm1/changed/) を見てください。

## 関連資料（外部）

VRM-1.0 と UniVRM の解説動画です。UniVRM v0.131.5 とは画面や手順が異なる場合があります。

- [VRM1.0を使ってみよう！新しくなったVRMのポイント解説](https://www.youtube.com/watch?v=7ZuEbzE7Hew)
- [UniVRM 利用アプリケーションの VRM 1.0 への移行について](https://www.youtube.com/watch?v=iWucttIioRk&t=5274s)
