---
title: "VRM-1.0"
sourcePath: "docs/vrm1/index.md"
---
## VRM 1.0 とは

VRM 1.0 は、3D アバターファイルフォーマット「VRM」の現行の規格です。
VRM 0.x（旧版）を使う中で分かった課題を修正し、機能を追加しています。
仕様は公開済みで、各拡張の仕様書の Status は Complete です。

VRM 0.x では一つの拡張 `VRM` にまとまっていた内容が、VRM 1.0 では機能ごとの glTF 拡張に分かれました。
VRM 0.x からの主な違いは [VRM-1.0の変更点](/vrm1/changed/) にまとめています。

## 目的別の入口

- VRM 1.0 のモデルを作りたい：[UniVRM-1.0](/univrm1/)、[VRM-1.0 モデルを作成する](/univrm1/vrm1_tutorial/)
- VRM 0.x のモデルを VRM 1.0 にしたい：[VRM-0.x モデルを VRM-1.0 モデルにアップグレードする](/univrm1/migrate_vrm0/)
- アプリケーションで VRM を読み込みたい：[VRMで開発する](/vrm/vrm_development/)、[UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)（Unity）
- 仕様を確認したい：下の [拡張の一覧](#拡張の一覧) から各仕様書へ
- 対応アプリケーションを探したい：[アプリケーション](/showcase/)

## 正式仕様と、このサイトの解説

VRM 1.0 の規範となる仕様（正式仕様）は、GitHub の [vrm-c/vrm-specification](https://github.com/vrm-c/vrm-specification/tree/master/specification) にある文書と JSON Schema です。
実装するときは、こちらを参照してください。

このサイトの VRM-1.0 のページは、正式仕様の要点や VRM 0.x との違いを説明するガイドです。
このサイトの説明と正式仕様が食い違う場合は、正式仕様が優先します。

## 拡張の一覧

VRM 1.0 は、次の glTF 拡張で構成されます。

| 拡張 | 内容 | このサイトの解説 |
| --- | --- | --- |
| [VRMC_vrm-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/README.ja.md) | コアとなる拡張。humanoid（必須）、meta（必須）、expressions、lookAt、firstPerson | [humanoid](/vrm1/humanoid/)、[meta](/vrm1/meta/)、[expression](/vrm1/expression/)、[lookat & firstperson](/vrm1/lookat_firstperson/) |
| [VRMC_materials_mtoon-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.ja.md) | トゥーン表現のマテリアル | [VRMC_materials_mtoon](/vrm1/mtoon/) |
| [VRMC_springBone-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.ja.md) | 揺れもの | [VRMC_springBone](/vrm1/springbone/) |
| [VRMC_springBone_extended_collider-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone_extended_collider-1.0/README.ja.md) | 揺れもののコライダー形状の追加（`VRMC_springBone` に依存） | [VRMC_springBone_extended_collider](/vrm1/springbone/extended_collider/) |
| [VRMC_springBone_limit-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone_limit-1.0/README.ja.md) | 揺れものの可動範囲の制限（`VRMC_springBone` に依存） | |
| [VRMC_node_constraint-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.ja.md) | ノードのコンストレイント（VRM 1.0 で新規） | [VRMC_node_constraint](/vrm1/constraint/) |

アニメーションを記述する [VRMC_vrm_animation-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/README.ja.md)（VRM Animation、拡張子 `.vrma`）も公開されています。
VRM モデルではなく、アニメーションだけを持つ glTF ファイルに使う拡張です。詳しくは [VRM Animation](/vrma/) を参照してください。

`VRMC_vrm` は、次の Khronos の拡張と併用することを想定しています。

- `KHR_materials_unlit`
- `KHR_texture_transform`
- `KHR_materials_emissive_strength`（[emission](/vrm1/emission/)）

:::note[VRMC_materials_hdr_emissiveMultiplier]
[VRMC_materials_hdr_emissiveMultiplier-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_hdr_emissiveMultiplier-1.0/README.ja.md) は採用されていません。
仕様書の Status は Archived で、[KHR_materials_emissive_strength](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_emissive_strength/README.md) に置き換えられました（Superseded）。
:::

## 公開文書

### VRM 1.0 仕様

文書および JSON Schema を用いて定義された VRM 1.0 の仕様です。

https://github.com/vrm-c/vrm-specification/tree/master/specification

### サンプルモデル

https://github.com/vrm-c/vrm-specification/tree/master/samples

### VRM パブリック・ライセンス文書 1.0

アバターの人格に関する許諾を考慮した、VRM 独自のライセンスです。
VRM 1.0 のモデルは、`meta.licenseUrl` でこの文書を指します（[meta](/vrm1/meta/)）。

[VRM パブリック・ライセンス文書 1.0](/licenses/1.0/index.html)

## 実装

公式の実装として、Unity 向けの「UniVRM」があります。

- [UniVRM-1.0](/univrm1/)
- [UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)（VRM 1.0 の読み込み API）

UniVRM 以外の実装は [VRMで開発する](/vrm/vrm_development/) を参照してください。

## 対応アプリケーション

- [アプリケーション](/showcase/)
