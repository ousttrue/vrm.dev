---
title: "emission"
sourcePath: "docs/vrm1/emission.md"
---
KHR_materials_emissive_strength is supported.

[Emission and glow](/en/gltf/emission_glow/)

:::note
Like KHR_materials_unlit, vrm-1.0 can be used together with KHR_materials_emissive_strength.
:::

:::note
UniVRM supports reading and writing KHR_materials_emissive_strength for gltf and vrm-1.
:::

:::note[mtoon-0.x]
In vrm-0.x, out-of-range emission is recorded by mtoon-0.x instead of KHR_materials_emissive_strength.
:::

## Related pages

- [VRMC_materials_mtoon](/en/vrm1/mtoon/): MToon emission (`emissiveFactor`, `emissiveTexture`)
- [Changes in VRM-1.0](/en/vrm1/changed/): List of changes from legacy (VRM-0.x)
- [Upgrade compatibility](/en/univrm1/migrate_vrm0/feature/): How emission color is handled when a legacy (VRM-0.x) model is upgraded with UniVRM
- [Emission and glow](/en/gltf/emission_glow/)
