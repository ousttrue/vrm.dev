---
title: "VRM-1.0の変更点"
sourcePath: "docs/vrm1/changed.md"
---
## VRM-0.X からの変更点

VRM 0.x（旧版）では一つの拡張 `VRM` にまとまっていた内容が、VRM 1.0 では機能ごとの glTF 拡張に分かれました。
各項目の詳細は、リンク先のページと [正式仕様](https://github.com/vrm-c/vrm-specification/tree/master/specification) を参照してください。

| 項目 | VRM 0.x（旧版） | VRM 1.0 | 解説 |
| --- | --- | --- | --- |
| モデルの向き | -Z 向き | +Z 向き | [vrm-1.0 glTF 格納詳細](/vrm/gltf/vrm10_details/) |
| モデル情報 | `VRM.meta` | `VRMC_vrm.meta` | [meta](/vrm1/meta/) |
| ヒューマノイド | `VRM.humanoid` | `VRMC_vrm.humanoid` | [humanoid](/vrm1/humanoid/) |
| 表情 | `VRM.blendShapeMaster` | `VRMC_vrm.expressions` | [expression](/vrm1/expression/) |
| 視線 | `VRM.firstPerson` の一部 | `VRMC_vrm.lookAt` | [lookat & firstperson](/vrm1/lookat_firstperson/) |
| 一人称 | `VRM.firstPerson` | `VRMC_vrm.firstPerson` | [lookat & firstperson](/vrm1/lookat_firstperson/) |
| 揺れもの | `VRM.secondaryAnimation` | `VRMC_springBone` | [VRMC_springBone](/vrm1/springbone/) |
| MToon | `VRM.materialProperties` | `VRMC_materials_mtoon` | [VRMC_materials_mtoon](/vrm1/mtoon/) |
| 発光の強さ（1 を超える emissive） | — | `KHR_materials_emissive_strength`（Khronos の拡張）を併用 | [emission](/vrm1/emission/) |
| コンストレイント | なし | `VRMC_node_constraint`（新規） | [VRMC_node_constraint](/vrm1/constraint/) |

このほか、`VRMC_springBone` に依存する拡張として `VRMC_springBone_extended_collider` と `VRMC_springBone_limit` があります（[拡張の一覧](/vrm1/#拡張の一覧)）。

:::note[VRMC_materials_hdr_emissiveMultiplier は使われていません]
1 を超える発光の強さ（emissiveFactor への乗数）を表す拡張として [VRMC_materials_hdr_emissiveMultiplier-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_hdr_emissiveMultiplier-1.0/README.ja.md) が作られましたが、採用されていません。
仕様書の Status は Archived で、同じ役割を持つ Khronos の [KHR_materials_emissive_strength](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_emissive_strength/README.md) に置き換えられました（Superseded）。
`VRMC_vrm` が併用を想定する拡張にも、`KHR_materials_emissive_strength` が挙げられています。
:::

:::note[UniVRM の頂点バッファーの出力]
UniVRM（v0.131.5 で確認）は、VRM 0.x の出力では既定で primitive 間で頂点バッファーを共有します（エクスポート設定で分割も選べます）。
VRM 1.0 の出力では primitive ごとに分割し、一般的な glTF ローダーで読める形にします。
これは正式仕様の規定ではなく UniVRM の実装です。詳しくは [vrm-1.0 glTF 格納詳細](/vrm/gltf/vrm10_details/) を参照してください。
:::

## 移行の手順

UniVRM で VRM 0.x のモデルを VRM 1.0 にする手順は、次のページを参照してください。

- [VRM-0.x モデルを VRM-1.0 モデルにアップグレードする](/univrm1/migrate_vrm0/)
- [アップグレードの互換性](/univrm1/migrate_vrm0/feature/)
