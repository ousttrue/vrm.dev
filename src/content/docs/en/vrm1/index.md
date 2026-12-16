---
title: "VRM-1.0"
sourcePath: "docs/vrm1/index.md"
---
## What is VRM 1.0?

VRM 1.0 is the current version of "VRM", a 3D avatar file format.
It fixes issues found while using legacy VRM 0.x and adds features.
The specification is published, and the Status of each extension's specification is Complete.

What was combined in a single extension `VRM` in VRM 0.x is split into separate glTF extensions for each feature in VRM 1.0.
The main differences from VRM 0.x are summarized in [Changes in VRM-1.0](/en/vrm1/changed/).

## Where to start by goal

- You want to make a VRM 1.0 model: [UniVRM-1.0](/en/univrm1/), [Create a VRM-1.0 model](/en/univrm1/vrm1_tutorial/)
- You want to turn a VRM 0.x model into VRM 1.0: [Upgrade a VRM-0.x model to a VRM-1.0 model](/en/univrm1/migrate_vrm0/)
- You want to load VRM in your application: [Developing with VRM](/en/vrm/vrm_development/), [UniVRM10.Vrm10](/en/api/runtime-import/UniVRM10_Vrm10/) (Unity)
- You want to check the specification: go to each specification from the [list of extensions](#list-of-extensions) below
- You want to find supported applications: [Applications](/en/showcase/)

## The official specification and the guides on this site

The normative specification of VRM 1.0 (the official specification) is the documents and JSON Schema in [vrm-c/vrm-specification](https://github.com/vrm-c/vrm-specification/tree/master/specification) on GitHub.
Refer to it when you implement VRM.

The VRM-1.0 pages on this site are guides that explain the key points of the official specification and the differences from VRM 0.x.
If this site and the official specification disagree, the official specification takes precedence.

## List of extensions

VRM 1.0 consists of the following glTF extensions.

| Extension | Content | Guide on this site |
| --- | --- | --- |
| [VRMC_vrm-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/README.md) | The core extension. humanoid (required), meta (required), expressions, lookAt, firstPerson | [humanoid](/en/vrm1/humanoid/), [meta](/en/vrm1/meta/), [expression](/en/vrm1/expression/), [lookat & firstperson](/en/vrm1/lookat_firstperson/) |
| [VRMC_materials_mtoon-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md) | Material for toon rendering | [VRMC_materials_mtoon](/en/vrm1/mtoon/) |
| [VRMC_springBone-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.md) | SpringBone | [VRMC_springBone](/en/vrm1/springbone/) |
| [VRMC_springBone_extended_collider-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone_extended_collider-1.0/README.md) | Additional SpringBone collider shapes (depends on `VRMC_springBone`) | [VRMC_springBone_extended_collider](/en/vrm1/springbone/extended_collider/) |
| [VRMC_springBone_limit-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone_limit-1.0/README.md) | Range of motion limits for SpringBone (depends on `VRMC_springBone`) | |
| [VRMC_node_constraint-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.md) | Node constraints (new in VRM 1.0) | [VRMC_node_constraint](/en/vrm1/constraint/) |

[VRMC_vrm_animation-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/README.md) (VRM Animation, extension `.vrma`), which describes animations, is also published.
It is an extension for glTF files that contain only animation, not a VRM model. For details, see [VRM Animation](/en/vrma/).

`VRMC_vrm` is expected to be used together with the following Khronos extensions.

- `KHR_materials_unlit`
- `KHR_texture_transform`
- `KHR_materials_emissive_strength` ([emission](/en/vrm1/emission/))

:::note[VRMC_materials_hdr_emissiveMultiplier]
[VRMC_materials_hdr_emissiveMultiplier-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_hdr_emissiveMultiplier-1.0/README.md) has not been adopted.
The Status of its specification is Archived, and it has been replaced by [KHR_materials_emissive_strength](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_emissive_strength/README.md) (Superseded).
:::

## Published documents

### VRM 1.0 specification

The VRM 1.0 specification, defined with documents and JSON Schema.

https://github.com/vrm-c/vrm-specification/tree/master/specification

### Sample models

https://github.com/vrm-c/vrm-specification/tree/master/samples

### VRM Public License 1.0

A VRM-specific license that takes into account permissions regarding the avatar's persona.
VRM 1.0 models point to this document with `meta.licenseUrl` ([meta](/en/vrm1/meta/)).

[VRM Public License 1.0](/licenses/1.0/index.html)

## Implementations

The official implementation is "UniVRM" for Unity.

- [UniVRM-1.0](/en/univrm1/)
- [UniVRM10.Vrm10](/en/api/runtime-import/UniVRM10_Vrm10/) (API for loading VRM 1.0)

For implementations other than UniVRM, see [Developing with VRM](/en/vrm/vrm_development/).

## Supported applications

- [Applications](/en/showcase/)
