---
title: "ClothSample"
sourcePath: "docs/api/sample/vrm10/ClothSample.md"
---
UniVRM の布（cloth）表現の、実験的な実装のサンプルです。
VRM の仕様には含まれない、UniVRM 独自の開発中の機能で、作り方や API は今後の版で変わることがあります。

:::caution[実験的な機能]
`package.json` の説明は「Experimental cloth implementation」で、同梱の README も「cloth の開発版」としています。
このサンプルで設定した布の情報は、VRM ファイルには書き出されません（VRM-1.0 の正式な揺れものは [VRMC_springBone](/vrm1/springbone/) です）。
:::

## 導入

Package Manager で `VRM-1.0`（`com.vrmc.vrm`）の Samples から `ClothSample` を取り込みます。
手順は [Install UniVRM Sample](/api/sample/sample_install/) を参照してください。
ソースは [Packages/VRM10/Samples~/ClothSample](https://github.com/vrm-c/UniVRM/tree/v0.131.5/Packages/VRM10/Samples~/ClothSample) にあります。

## 中身

| フォルダ | 内容 |
| --- | --- |
| `ClothWarp` | 布の実装。縦糸（Warp）を横につないだ四角格子（Grid）で布を表し、格子ごとにバネと当たり判定を持たせて、Collider が糸の間をすり抜けないようにする |
| `ClothViewer` | 布を試すためのビューアー（`ClothViewer.unity`） |

`ClothWarp` の主なコンポーネントは次のとおりです。

| コンポーネント | 役割 |
| --- | --- |
| `ClothWarpRoot` | 揺れものの根元に付ける。子孫の Transform を自動で登録し、既定の設定を当てる（個別に無効化・カスタム設定ができる） |
| `ClothGrid` | 縦糸を横につないで四角格子にする |
| `ClothWarpRuntimeProvider` | `IVrm10SpringBoneRuntimeProvider` を実装し、SpringBone の代わりに布の計算（`ClothWarpRuntime`）を使わせる |

`ClothWarpRuntime` は [IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/) の実装です。
SpringBone のランタイムを差し替える仕組みの例としても読めます。

設定項目（stiffness、force、dragforce など）と未実装の項目の一覧は、同梱の [ClothWarp/README.md](https://github.com/vrm-c/UniVRM/blob/v0.131.5/Packages/VRM10/Samples~/ClothSample/ClothWarp/README.md) にあります。

## 確認の手順

`ClothViewer/ClothViewer.unity` を開いて Play し、画面のボタンから `.vrm` を読み込みます。

- 読み込みは `Vrm10.LoadPathAsync` の `springboneRuntime` 引数に `ClothWarpRuntime`（または Job 版の `ClothWarpJobRuntime`）を渡して行います。揺れものの計算が、通常の SpringBone から布の実装に差し替わります。
- モデルに Spring があれば、各 Spring の最初の Joint に `ClothWarpRoot` を付けます。Spring が無いモデルでは、ボーンの名前（`skirt` など）から布の候補を推測し、ColliderGroup も無ければ Humanoid のボーンに Collider を追加します。
- モーションは BVH を読み込めます（Windows のビルドでは `.vrma` なども選べます）。

関連：[SpringBone のランタイムの差し替え（IVrm10SpringBoneRuntime）](/api/springbone/vrm1/IVrm10SpringBoneRuntime/)、[Vrm10.LoadPathAsync](/api/runtime-import/UniVRM10_Vrm10/)

:::note[照合した版]
UniVRM v0.131.5 の `Packages/VRM10/package.json`、`Samples~/ClothSample` 以下のソースと README と照合しました。Unity での動作は確認していません。
:::

関連：[サンプル一覧](/api/sample/)
