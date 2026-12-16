---
title: "Upgrade a VRM-0.x Model to a VRM-1.0 Model"
sourcePath: "docs/univrm1/migrate_vrm0/index.md"
---
UniVRM can convert (upgrade, migrate) a VRM-0.x model to a VRM-1.0 model.
Depending on your goal, go to one of the following.

| Goal | Page to read |
| --- | --- |
| You want to remake a VRM-0.x model (`.vrm`) as a VRM-1.0 file | [Upgrade in the Editor](/en/univrm1/migrate_vrm0/migrate_editor/) |
| You want to move an application built with UniVRM for VRM-0.x to the VRM-1.0 API | [0.x to 1.0](/en/api/api_update/) |

:::note[Verified version]

The content of this page is checked against the UniVRM v0.131.5 source (`Packages/VRM10/Runtime/Migration`).

:::

## Convert a model

In the Unity Editor, import a VRM-0.x `.vrm` as VRM-1.0 and export it again.
The conversion requires `com.vrmc.gltf` and `com.vrmc.vrm` ([Install](/en/univrm1/install/)).

Proceed in the following order.

1. **Check the usage terms**: Check that the usage terms of the original model allow modification and redistribution (if you distribute the converted file). Do not convert or distribute a model you do not hold the rights to without permission from the rights holder
2. **Keep the original file**: The conversion does not overwrite the original `.vrm`, but save a copy of the original file elsewhere so that you do not overwrite it at the export destination
3. **Check what the conversion changes**: In [Upgrade compatibility](/en/univrm1/migrate_vrm0/feature/), check how meta, expressions, look at, SpringBone, and materials change
4. **Convert and export**: Follow the steps in [Upgrade in the Editor](/en/univrm1/migrate_vrm0/migrate_editor/) to import, fix the meta, and export as VRM-1.0
5. **Check the exported model**: Import the exported `.vrm` again and check the items in [Upgrade compatibility](/en/univrm1/migrate_vrm0/feature/#what-to-check-after-conversion)

:::caution[Some meta items are not carried over automatically]

VRM-0.x and VRM-1.0 have different usage terms (meta) items.
Items with no counterpart get the most restrictive value. Before exporting, fix the meta to match the rights holder's intent.
For details, see "Check and fix the meta" in [Upgrade in the Editor](/en/univrm1/migrate_vrm0/migrate_editor/).

:::

## Load VRM-0.x files in an application

When you load a VRM-0.x file while an application is running, `Vrm10.LoadPathAsync` and similar methods convert the VRM-0.x file to VRM-1.0 before loading it by default (`canLoadVrm0X: true`).
The conversion is the same as the upgrade in the Editor.

Judge the usage terms of a converted model by the VRM-0.x meta before conversion.
The VRM-0.x meta before conversion is passed to `vrmMetaInformationCallback` ([UniVRM10.Vrm10](/en/api/runtime-import/UniVRM10_Vrm10/)).

For migrating application code (operating expressions, look at, SpringBone, and so on), see [0.x to 1.0](/en/api/api_update/).
