---
title: "Upgrade in the Editor"
sourcePath: "docs/univrm1/migrate_vrm0/migrate_editor.md"
---
UniVRM can upgrade (migrate) a VRM-0.x model to a VRM-1.0 model.
This page describes the steps in the Unity Editor.

Steps, menu names, and property names are checked against the UniVRM v0.131.5 source. The images show the legacy UI (around UniVRM 0.103.0).

## Required packages

Upgrading is a feature of the VRM-1.0 package `com.vrmc.vrm`. Install the following two packages.

- `com.vrmc.gltf`
- `com.vrmc.vrm`

For the unitypackage, `VRM-0.XXX.X_YYYY.unitypackage` (see [Installation](/en/univrm1/install/)) contains both.
For details, see [Install](/en/univrm1/install/).

:::note[Legacy package names]

`com.vrmc.univrm1` and `VRM-0.XXX.0_faa1.unitypackage` in older materials are outdated names.
In v0.131.5, the VRM-1.0 package is `com.vrmc.vrm`.
`com.vrmc.univrm` is the package for VRM-0.x and is not needed for upgrading.

:::

## Overview of the steps

1. Put the VRM-0.x `.vrm` file in `Assets`
2. Check in the Inspector that migration is enabled
3. Extract the `VRM10Object`, and check and fix the meta (license and so on)
4. Export as VRM-1.0
5. Import the exported `.vrm` again and check it

## 1. Put the VRM-0.x file

Put the VRM-0.x `.vrm` file under `Assets`.
The import process of `com.vrmc.vrm` first tries to load the file as VRM-1.0, and if it is not VRM-1.0, tries to convert it from VRM-0.x to VRM-1.0.
If the conversion succeeds, the `.vrm` asset is imported as a VRM-1.0 prefab with a `Vrm10Instance` component.

:::note[If com.vrmc.univrm is also installed]

In a project that also has `com.vrmc.univrm` for VRM-0.x installed, the VRM-0.x import process also runs, and a VRM-0.x `<ファイル名>.prefab` is created in the same folder.
The VRM-1.0 model is the `.vrm` asset itself.

:::

## 2. Check the migration setting

Select the `.vrm` and look at the `Model` tab in the Inspector.
For a VRM-0.x file, a message with the conversion result and a checkbox for whether to migrate (setting name `MigrateToVrm1`) are shown.

![Migrate to Vrm1](/images/vrm10/editor_migration.jpg)

This checkbox is enabled by default.
If it is disabled, check it and press `Apply`.

![Migrated](/images/vrm10/editor_migrated.jpg)

If the conversion succeeds, the message is `vrm0: migrated`. If it cannot be converted, the reason is shown.
The same message is also output to the Console.

## 3. Check and fix the meta

Right after import, the `VRM10Object` (settings such as meta and expressions) is a sub-asset of the `.vrm` and cannot be edited.
Press `Extract Meta And Expressions ...` in the `Vrm` tab of the Inspector to extract it to an external asset.
The extracted asset is created in `<ファイル名>.vrm1.Assets` in the same folder as the `.vrm`.

In the `VRM10Object` Inspector, set `Select GUI` to `Meta` and check the license and other items.
For the meaning of each item, see [Meta settings](/en/univrm1/vrm1_tutorial/meta/).

:::caution[Items that are not carried over or that change in the conversion]

Items that correspond between VRM-0.x and VRM-1.0 are copied, but items with no counterpart get the most restrictive value.
In the UniVRM v0.131.5 conversion, the result is as follows.

- The VRM-0.x license type (`licenseName`) is not carried over. Credit notation becomes `required`, redistribution becomes disallowed, and modification becomes `prohibited`
- Use for political or religious purposes, and use in content that includes antisocial or hate expressions, become disallowed
- Commercial use becomes `personalProfit` (up to commercial use by individuals) if it was `Allow` in VRM-0.x, and `personalNonProfit` if it was `Disallow`. To allow use by corporations, change it to `corporation`
- `otherLicenseUrl` and `otherPermissionUrl` of VRM-0.x are combined into `Other License Url` of VRM-1.0. If the two have different URLs, the result is a string with both URLs
- The VRM-0.x author (`author`) and reference (`reference`) each become a single entry in `Authors` and `References`

Fix the necessary items to match the rights holder's intent.
When you convert and distribute a VRM-0.x model, also check that the usage terms of the original model allow modification and redistribution.

:::

## 4. Export as VRM-1.0

1. Put the `.vrm` asset (the VRM-1.0 prefab) in the scene
2. Open the export window with `VRM1` - `Export VRM 1.0...` in the menu
3. Set `ExportRoot` to the model in the scene
4. Check the content of the `Meta` tab. If `Name` and `Authors` are missing, an error is shown and you cannot press the `Export` button
5. Press `Export` and specify the save location

If you have not extracted the `VRM10Object`, the `Meta` tab of the export window shows a copy of its content, and changes made there are not saved to the asset.

## 5. Import again and check

Import the exported `.vrm` into `Assets` again (with a different name so that you do not overwrite the original file), and check the following.

- No migration message appears in the `Model` tab (it is loaded as a VRM-1.0 file)
- The meta of the `VRM10Object` is as intended
- When you put it in the scene and press Play, expressions, look at, and SpringBone work

For conversion differences by feature, see [Upgrade compatibility](/en/univrm1/migrate_vrm0/feature/).
