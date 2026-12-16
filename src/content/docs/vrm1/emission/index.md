---
title: "emission"
sourcePath: "docs/vrm1/emission.md"
---
KHR_materials_emissive_strength をサポートします。

[Emission と グロー(発光)](/gltf/emission_glow/)

:::note
vrm-1.0 は KHR_materials_unlit のように KHR_materials_emissive_strength と併用できます。
:::

:::note
UniVRM は、gltf と vrm-1 に対する KHR_materials_emissive_strength 読み書きをサポートします。
:::

:::note[mtoon-0.x]
vrm-0.x は、KHR_materials_emissive_strength ではなく mtoon-0.x が 範囲外の emission を記録します。
:::

## 関連ページ

- [VRMC_materials_mtoon](/vrm1/mtoon/)：MToon の発光（`emissiveFactor`・`emissiveTexture`）
- [VRM-1.0の変更点](/vrm1/changed/)：VRM-0.x（旧版）から変わった点の一覧
- [アップグレードの互換性](/univrm1/migrate_vrm0/feature/)：VRM-0.x（旧版）のモデルを UniVRM でアップグレードしたときの発光色の扱い
- [Emission と グロー(発光)](/gltf/emission_glow/)
