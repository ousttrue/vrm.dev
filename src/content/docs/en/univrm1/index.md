---
title: "VRM-1.0"
sourcePath: "docs/univrm1/index.md"
---
UniVRM is a library for working with VRM in Unity.
You can export models in Unity as VRM files, and load VRM files in the Editor or while an application is running.
This section explains how to work with VRM-1.0 files in UniVRM.

:::note[Verified version]

The pages in this section were written by checking against the UniVRM v0.131.5 source.

:::

## Prerequisites

- **Unity**: According to the UniVRM README, UniVRM v0.128.0 and later supports Unity 2022.3 LTS and later
- **Packages**: To work with VRM-1.0, install `com.vrmc.gltf` and `com.vrmc.vrm`
- **Render pipelines**: The Built-in Render Pipeline and URP are supported ([Material](/en/univrm1/material/))

For installation steps, see [Install](/en/univrm1/install/).

## Choose by goal

### Create a model

Create a VRM-1.0 file from a humanoid model in Unity (fbx, etc.).

- Steps: [Create a VRM-1.0 model](/en/univrm1/vrm1_tutorial/)
- When you are done: you have exported a `.vrm` with Meta (usage terms), expressions, look at, first-person display, SpringBone, and materials set up, imported it again, and checked how it moves in Play mode

### Integrate into an application

Load VRM while an application is running, and drive expressions, look at, and so on.

- Start here: [UniVRM API](/en/api/) (the load function is [UniVRM10.Vrm10](/en/api/runtime-import/UniVRM10_Vrm10/))
- Working example: the [VRM10Viewer](/en/api/sample/vrm10/VRM10Viewer/) sample (to import it, see [Install UniVRM Sample](/en/api/sample/sample_install/))
- Build settings: [Shaders to include in the project](/en/api/project/include_shaders/)
- When you are done: you can load a `.vrm` with `Vrm10.LoadPathAsync` and control expressions and more from `Vrm10Instance.Runtime`. Materials display correctly in the built application as well

### Migrate from VRM-0.x

Migrate VRM-0.x models and applications to VRM-1.0.

- Convert a model: [Upgrade in the Editor](/en/univrm1/migrate_vrm0/migrate_editor/)
- What changes in the conversion: [Upgrade compatibility](/en/univrm1/migrate_vrm0/feature/)
- Migrate application code: [0.x to 1.0](/en/api/api_update/)
- Overall flow: [Upgrade a VRM-0.x model to a VRM-1.0 model](/en/univrm1/migrate_vrm0/)

## The VRM-1.0 specification

For changes in VRM-1.0 itself, rather than how to use UniVRM, see [VRM-1.0](/en/vrm1/) and [Changes in VRM-1.0](/en/vrm1/changed/).

## Related material (external)

Videos explaining VRM-1.0 and UniVRM. The screens and steps may differ from UniVRM v0.131.5.

- [VRM1.0を使ってみよう！新しくなったVRMのポイント解説](https://www.youtube.com/watch?v=7ZuEbzE7Hew)
- [UniVRM 利用アプリケーションの VRM 1.0 への移行について](https://www.youtube.com/watch?v=iWucttIioRk&t=5274s)
