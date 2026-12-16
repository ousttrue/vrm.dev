---
title: "Material"
sourcePath: "docs/univrm1/material/index.md"
---
The shaders UniVRM uses for import / export, and their support in each render pipeline (Built-in and URP).
This page is the authoritative reference for material support. Build settings are covered in [Shaders to include in the project](/en/api/project/include_shaders/), and URP-specific issues in [URP support](/en/api/material/urp/).

:::note[Verified version]

The content of this page was checked against the UniVRM v0.131.5 source (`Packages/UniGLTF/Runtime/UniGLTF/IO/MaterialIO`, `Packages/VRM10/Runtime/IO/Material`, `Packages/VRM/Runtime/IO/MaterialIO`).
For supported Unity versions, see [Install](/en/univrm1/install/).

:::

## Render pipeline detection

UniVRM looks at `GraphicsSettings.currentRenderPipeline` to decide which processing to use.

- When it is not set: Built-in Render Pipeline
- When it is an asset whose type name contains `UniversalRenderPipeline`: URP
- Otherwise (HDRP, etc.): the Built-in processing is used. HDRP is not supported

When you import a `.vrm` (VRM-1.0) in the Editor, you can override the detection with `RenderPipeline` (`Auto` / `BuiltinRenderPipeline` / `UniversalRenderPipeline`, shown as Experimental) on the `Materials` tab in the Inspector.
The default, `Auto`, follows the detection above.

## Import: VRM-1.0 (com.vrmc.vrm)

Used for runtime loading such as `Vrm10.LoadPathAsync` and for the Editor import of `.vrm`.
Each glTF material is checked in the order MToon → Unlit → PBR.

| glTF material | Built-in | URP |
| --- | --- | --- |
| `VRMC_materials_mtoon` | `VRM10/MToon10` | `VRM10/Universal Render Pipeline/MToon10` |
| `KHR_materials_unlit` | `UniGLTF/UniUnlit` | `UniGLTF/UniUnlit` (the same shader as Built-in) |
| PBR (no extension) | `Standard` | `Universal Render Pipeline/Lit` |
| No material specified | `Standard` | `Universal Render Pipeline/Lit` |

When you load a VRM-0.x file with `com.vrmc.vrm`, it is first converted (migrated) to VRM-1.0.
VRM-0.x MToon is converted to `VRMC_materials_mtoon`, so it can be displayed with `VRM10/Universal Render Pipeline/MToon10` in URP as well.
For what changes in the conversion, see [Upgrade compatibility](/en/univrm1/migrate_vrm0/feature/).

To replace the shaders used, implement `IMaterialDescriptorGenerator` and pass it to the `materialGenerator` of `Vrm10.LoadPathAsync` ([How to make a CustomMaterial](/en/api/material/make_custom_material/)).
For Editor import, if you specify `Material Descriptor Generator Factory` under `VRM10` in `Project Settings`, it takes priority.

## Export: VRM-1.0 (com.vrmc.vrm)

The decision is based on the shader name of the material being exported. Unsupported shaders are exported as PBR with only the base color (color and texture).

| Unity shader | When exporting in Built-in | When exporting in URP |
| --- | --- | --- |
| `VRM10/MToon10` | `VRMC_materials_mtoon` | Base color only |
| `VRM10/Universal Render Pipeline/MToon10` | Base color only | `VRMC_materials_mtoon` |
| `Standard` | PBR | Base color only |
| `Universal Render Pipeline/Lit` | Base color only | PBR |
| `UniGLTF/UniUnlit` | `KHR_materials_unlit` | `KHR_materials_unlit` |
| `Unlit/Color`, `Unlit/Texture`, `Unlit/Transparent`, `Unlit/Transparent Cutout` | `KHR_materials_unlit` | Base color only |
| `Universal Render Pipeline/Unlit` | Base color only | `KHR_materials_unlit` |
| `VRM/MToon` (0.x) | Base color only | Base color only |

Convert `VRM/MToon` (0.x) materials to MToon10 before exporting them as VRM-1.0.
Select the materials in the Project window and use `VRM10` - `MToon -> MToon10 Material Migration` in the `Assets` menu (right-click menu).
The conversion target is the Built-in `VRM10/MToon10`.

## Legacy: VRM-0.x (com.vrmc.univrm)

Support when reading and writing VRM-0.x as-is with `com.vrmc.univrm`.

| Process | Built-in | URP |
| --- | --- | --- |
| Import: MToon (`VRM/MToon`) | `VRM/MToon` | Not supported. In VRM-0.x exported by UniVRM, MToon materials have `KHR_materials_unlit`, so they are displayed with `UniGLTF/UniUnlit` |
| Import: Unlit | `UniGLTF/UniUnlit` | `UniGLTF/UniUnlit` |
| Import: PBR | `Standard` | `Universal Render Pipeline/Lit` |
| Export | `VRM/MToon`, `Standard`, `UniGLTF/UniUnlit`, etc. | Not supported (throws an exception) |

:::caution[Using VRM-0.x MToon in URP]

`com.vrmc.univrm` does not have an MToon (0.x) shader for URP.
To display a VRM-0.x model with MToon in URP, load it with `com.vrmc.vrm` by converting it to VRM-1.0, and use `VRM10/Universal Render Pipeline/MToon10`.
At runtime, set `canLoadVrm0X` of `Vrm10.LoadPathAsync` to `true` (the default) ([UniVRM10.Vrm10](/en/api/runtime-import/UniVRM10_Vrm10/)).

:::

When importing VRM-0.x in Built-in, shader names used by older UniVRM are mapped as follows.

| Old shader name | Shader loaded |
| --- | --- |
| `VRM/UnlitTexture` | `Unlit/Texture` |
| `VRM/UnlitTransparent` | `Unlit/Transparent` |
| `VRM/UnlitCutout` | `Unlit/Transparent Cutout` |
| `UniGLTF/StandardVColor` | `UniGLTF/UniUnlit` |
| `VRM/UnlitTransparentZWrite` | `VRM/MToon` |
