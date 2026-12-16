---
title: "Changes in VRM-1.0"
sourcePath: "docs/vrm1/changed.md"
---
## Changes from VRM-0.X

What was combined in a single extension `VRM` in legacy VRM 0.x is split into separate glTF extensions for each feature in VRM 1.0.
For details on each item, see the linked pages and the [official specification](https://github.com/vrm-c/vrm-specification/tree/master/specification).

| Item | VRM 0.x (legacy) | VRM 1.0 | Guide |
| --- | --- | --- | --- |
| Model orientation | Facing -Z | Facing +Z | [vrm-1.0 glTF storage details](/en/vrm/gltf/vrm10_details/) |
| Model information | `VRM.meta` | `VRMC_vrm.meta` | [meta](/en/vrm1/meta/) |
| Humanoid | `VRM.humanoid` | `VRMC_vrm.humanoid` | [humanoid](/en/vrm1/humanoid/) |
| Expression | `VRM.blendShapeMaster` | `VRMC_vrm.expressions` | [expression](/en/vrm1/expression/) |
| Look at | Part of `VRM.firstPerson` | `VRMC_vrm.lookAt` | [lookat & firstperson](/en/vrm1/lookat_firstperson/) |
| First-person | `VRM.firstPerson` | `VRMC_vrm.firstPerson` | [lookat & firstperson](/en/vrm1/lookat_firstperson/) |
| SpringBone | `VRM.secondaryAnimation` | `VRMC_springBone` | [VRMC_springBone](/en/vrm1/springbone/) |
| MToon | `VRM.materialProperties` | `VRMC_materials_mtoon` | [VRMC_materials_mtoon](/en/vrm1/mtoon/) |
| Emission strength (emissive above 1) | — | Use together with `KHR_materials_emissive_strength` (a Khronos extension) | [emission](/en/vrm1/emission/) |
| Constraint | None | `VRMC_node_constraint` (new) | [VRMC_node_constraint](/en/vrm1/constraint/) |

In addition, there are `VRMC_springBone_extended_collider` and `VRMC_springBone_limit`, extensions that depend on `VRMC_springBone` ([list of extensions](/en/vrm1/#list-of-extensions)).

:::note[VRMC_materials_hdr_emissiveMultiplier is not used]
[VRMC_materials_hdr_emissiveMultiplier-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_hdr_emissiveMultiplier-1.0/README.md) was created as an extension for emission strength above 1 (a multiplier on emissiveFactor), but it has not been adopted.
The Status of its specification is Archived, and it has been replaced by the Khronos [KHR_materials_emissive_strength](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_emissive_strength/README.md), which serves the same purpose (Superseded).
`KHR_materials_emissive_strength` is also listed among the extensions that `VRMC_vrm` expects to be used together with.
:::

:::note[UniVRM vertex buffer output]
UniVRM (checked with v0.131.5), when exporting VRM 0.x, shares vertex buffers between primitives by default (you can also choose to divide them in the export settings).
When exporting VRM 1.0, it divides them per primitive so that general glTF loaders can read them.
This is UniVRM's implementation, not a requirement of the official specification. For details, see [vrm-1.0 glTF storage details](/en/vrm/gltf/vrm10_details/).
:::

## Migration steps

For the steps to turn a VRM 0.x model into VRM 1.0 with UniVRM, see the following pages.

- [Upgrade a VRM-0.x model to a VRM-1.0 model](/en/univrm1/migrate_vrm0/)
- [Upgrade compatibility](/en/univrm1/migrate_vrm0/feature/)
