---
title: "Create a VRM-1.0 model"
sourcePath: "docs/univrm1/vrm1_tutorial/index.md"
---
This is the starting point for the steps to create a VRM-1.0 file from a humanoid model in Unity (fbx, etc.) using UniVRM.
Proceed in the following order. For details of each step, see the linked pages.

:::note[Verified version]

The menu names, component names, and Inspector field names in this tutorial were checked against the UniVRM v0.131.5 source.
Many of the images on each page show legacy screens (around UniVRM 0.80), and the field names and layout may differ from the v0.131.5 screens.

According to the UniVRM README, v0.128.0 and later supports Unity 2022.3 LTS and later.

:::

## 1. Prepare the assets

- Prepare a humanoid model (fbx, etc.) that can be set up as Humanoid, and its textures.
- Expressions are mainly made with BlendShapes (MorphTargets). They can also be made by changing material colors or moving texture UVs.
- To move the look at with bones, you need eye bones (Humanoid LeftEye and RightEye).

This tutorial uses `new_seedsan.fbx` as an example.
`Assets/VRM10_Samples/ModelSetup_SeedSan` in the UniVRM repository (GitHub) contains an example of the same model set up for VRM-1.0 (`new_seedsan_betterfbx.fbx`, a configured prefab, and Expressions) (checked in v0.131.5). It is useful for comparing settings.

## 2. Install UniVRM

To work with VRM-1.0, you need the following two packages.

- `com.vrmc.gltf` (UniGLTF)
- `com.vrmc.vrm` (VRM-1.0)

For the unitypackage, `VRM-0.XXX.X_YYYY.unitypackage` (see [Install](/en/univrm1/install/)) contains both.
For details, see [Install](/en/univrm1/install/).

Once installed, `VRM1` appears in the Unity menu.

## 3. Import the fbx and do the first export

In [Importing fbx and initial T-Pose export](/en/univrm1/vrm1_tutorial/first_export_from_fbx/), you do the following.

1. Import the fbx and textures, and check the texture assignments of the materials
2. On the fbx `Rig` tab, set `Animation Type` to `Humanoid`, and check the bone assignments (especially `Jaw`)
3. Place the model in the scene, and open the export window with `VRM1` - `Export VRM 1.0...` in the menu
4. Set the model as `ExportRoot`. If it is not in T-Pose, you can put it in T-Pose with the `T-Pose(unity internal)` button (this works only on a model in the scene)
5. Enter the minimum information (`Name` and `Authors`) on the `Meta` tab, and `Export`

If `Name` is empty, or there is no `Authors` entry (including when all of them are whitespace), an error is shown and you cannot press the `Export` button.

## 4. Import the exported VRM again

When you put the exported `.vrm` in `Assets`, UniVRM (`com.vrmc.vrm`) imports it as VRM-1.0, and it becomes a prefab with a `Vrm10Instance` component.
`Vrm10Instance` references a `VRM10Object` asset, which holds the Meta, Expression, LookAt, and FirstPerson settings.

Right after import, the `VRM10Object` and Expressions are subassets of the `.vrm` and cannot be edited as they are.
Use the `Extract Meta And Expressions ...` button on the `Vrm` tab of the `.vrm` Inspector to extract them to external assets, then edit them.
For details, see [VrmObject and Extract](/en/univrm1/vrm1_tutorial/vrm_object/).

## 5. Set up the VRM features

Set up the extracted `VRM10Object` and the model in the scene.

- [Meta settings](/en/univrm1/vrm1_tutorial/meta/): model name, authors, usage terms
- [Expression settings](/en/univrm1/vrm1_tutorial/expression/): expressions, lip sync, blinking
- [LookAt settings](/en/univrm1/vrm1_tutorial/lookat/): look at
- [FirstPerson settings](/en/univrm1/vrm1_tutorial/firstperson/): display in first-person view
- [SpringBone settings](/en/univrm1/vrm1_tutorial/springbone/): SpringBone for hair, clothes, etc.
- [Material settings](/en/univrm1/vrm1_tutorial/material/): MToon and other materials
- [Constraint settings](/en/univrm1/vrm1_tutorial/constraint/): control of auxiliary bones

## 6. Export again and check

1. Export the configured model with `VRM1` - `Export VRM 1.0...`, as in step 3
2. Import the exported `.vrm` into `Assets` again (give it a different name so you do not overwrite the original `.vrm`), and check that the settings are kept
3. Place the imported prefab in the scene, enter Play mode, and check how the expressions, look at, SpringBone, and Constraints move

In Play mode, select the `Vrm10Instance` in the scene and choose `vrm-1.0/Expression` from the Scene view tools to try expressions with a slider (0 to 1) for each Expression.
Choose `vrm-1.0/LookAt` to move the look at origin and the target with handles.

You can also check runtime loading with the [VRM10Viewer](/en/api/sample/vrm10/VRM10Viewer/) sample.

## If you have a VRM-0.x model

To convert a VRM-0.x model to VRM-1.0, see [Upgrade in the Editor](/en/univrm1/migrate_vrm0/migrate_editor/).
