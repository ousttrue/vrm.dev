---
title: "Importing fbx and initial T-Pose export"
sourcePath: "docs/univrm1/vrm1_tutorial/first_export_from_fbx.md"
---
The steps from importing an fbx humanoid model into Unity and setting up Humanoid, to the first export as VRM-1.0.
For the overall flow, see [Create a VRM-1.0 model](/en/univrm1/vrm1_tutorial/).

:::note[Verified version]

The field names, validation messages, and export processing of the export window were checked against the UniVRM v0.131.5 source.
The images show legacy screens. The fbx import settings (the `Materials`, `Model`, and `Rig` tabs) are Unity features.

:::

## Assets used

This page uses `new_seedsan.fbx` and its related png files as an example.

* new_seedsan.fbx
* related *.png

This page does not cover where to get `new_seedsan.fbx` or its usage terms. Follow along with your own humanoid model instead.
`Assets/VRM10_Samples/ModelSetup_SeedSan` in the UniVRM repository (GitHub) contains an example of the same model set up for VRM-1.0 (`new_seedsan_betterfbx.fbx`) (checked in v0.131.5).

## Importing the fbx

Create a working folder `Assets/seedsan/fbx` in Assets.

### Import the textures

Import the related png files into `Assets/seedsan/fbx`.

* backpack.png
* body.png
* faceparts.png
* gradation.png
* hair.png
* nm_backpack_normals.png
* nm_body_normals.png
* nm_wear.png
* planekun_face.png
* robo_arm.png
* wear.png

### Import the fbx

Import `new_seedsan.fbx` into `Assets/seedsan/fbx`.

:::note[fbx import]

The `import`ed fbx placed in the scene.

![img](/images/vrm10/tutorial/fbx_import.jpg)

Some of the texture assignments did not work.
They are fixed in the following steps.

:::

## Adjusting the materials

### Extract

As imported, the materials are SubAssets and their settings cannot be changed.

:::note[subasset]

A subasset is a child asset of an asset and is not a separate file.
Its settings cannot be changed, so the inspector is grayed out.

![img](/images/vrm10/tutorial/embedded_subasset.jpg)

:::

Extract the subassets.

Press the `Extract Materials...` button on the `Materials` tab of the fbx importer.

![img](/images/vrm10/tutorial/extract_materials.jpg)

A folder selection dialog appears; select `Assets/seedsan/materials`.
The materials that were subassets of the fbx are extracted into the selected folder and set in `Remapped Materials` on the `Materials` tab of the fbx importer.

![img](/images/vrm10/tutorial/extracted.jpg)

:::note[fbx reset]

To return the fbx to its initial state, use `reset` from the ⚙ menu.

![img](/images/vrm10/tutorial/fbx_reset.jpg)

:::

### Fixing the materials

The textures for each seedsan material are as follows (✅ marks the ones reassigned by hand).
Materials used by more than one mesh appear more than once.
Since you are only checking texture assignments, leave the Shader as `Standard`.
MToon and other settings are done in [Material settings](/en/univrm1/vrm1_tutorial/material/).

|                  | Albedo            | Normal Map               |
|------------------|-------------------|--------------------------|
| huku_bake        | wear.png          | ✅nm_wear.png             |
| hair             | hair.png          |                          |
| body_bake        | body.png          |                          |
| eye              | ✅faceparts.png    |                          |
| eye_trans        | ✅faceparts.png    |                          |
| arm_mat          | ✅robo_arm.png     |                          |
| arm_plastic      | ✅robo_arm.png     |                          |
| green_emit       |                   |                          |
| body_bake        | body.png          | ✅nm_body_normals.png     |
| body_nm          | body.png          | ✅nm_body_normals.png     |
| wear_metal       | wear.png          | ✅nm_wear.png             |
| huku_bake        | wear.png          |                          |
| armgear_plastic  | wear.png          |                          |
| robo_face        | planekun_face.png |                          |
| glass            |                   |                          |
| backpack_metal   | backpack.png      | ✅nm_backpack_normals.png |
| green_emit       | backpack.png      |                          |
| backpack_nm      | backpack.png      | ✅nm_backpack_normals.png |
| backpack_plastic | backpack.png      | ✅nm_backpack_normals.png |
| anim_logo        | gradation.png     |                          |

Next, change the TextureType of the normal maps to `Normal map`, and press the `apply` button at the bottom right.

![img](/images/vrm10/tutorial/texturetype_normalmap.jpg)

## Adjusting the mesh

### Checking BlendShape normals

Select head to show the `SkinnedMeshRenderer` inspector.
Open `BlendShapes` and move the sliders to check.

:::note[Checking normals]

The shader is left as Standard because we want to check the blend shape normals.

:::

It is not very noticeable, but the lips are shaded too strongly.

![img](/images/vrm10/tutorial/blendshape_normal_aa.jpg)

Fix the fbx import settings.
On the `Model` tab of the fbx inspector, select `None` for `Blend Shape Normals`.
Apply it with `Apply`.

![img](/images/vrm10/tutorial/fbx_model_blendshapenormals.jpg)

Before (top) and after (bottom) the fix.

![img](/images/vrm10/tutorial/blendshape_normal_aa.jpg)
![img](/images/vrm10/tutorial/blendshape_normal_none.jpg)

Reference: [UniVRM #828](https://github.com/vrm-c/UniVRM/issues/828)

## Adjusting the humanoid

### Set AnimationType to humanoid

Fix the fbx import settings.

On the `Rig` tab, set AnimationType to `Humanoid` and `Apply`.

![img](/images/vrm10/tutorial/fbx_animation_type.jpg)

### Remove the jaw bone assignment

Press the `Configure` button on the `Rig` tab to open the Humanoid bone assignment screen.

The fbx importer's automatic assignment assigned `hair_A` to the `jaw` bone.

![img](/images/vrm10/tutorial/humanoid_jaw.jpg)

Remove the assignment, and press the `Done` button at the bottom right.

:::caution[Watch out for the jaw bone]

The fbx automatic assignment often assigns bangs or similar to `jaw` by mistake.
If the bangs move strangely, this may be the cause.
The UniVRM export window also shows a warning when `Jaw` is assigned (see below).

:::

## Export as VRM1

Before doing the detailed VRM setup, export once here.
When you import the exported `.vrm` again, it becomes a prefab with the VRM-1.0 components (`Vrm10Instance`, etc.), and the rest of the setup is done on this prefab.

### Specification requirements and UniVRM processing

Before exporting, distinguish what is required by the specification and what is UniVRM's processing.

The pose that the specification ([VRM T-pose](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.md)) requires of a model is as follows (excerpt).

- It faces the +Z direction visually and stands straight, symmetric about the X axis
- The legs are parallel to the Z axis, and the visual ground contact is at Y = 0
- The arms, hands, and four fingers are along the X axis, parallel to the ground. The palms face the -Y direction. The shoulders are relaxed and lowered
- The thumbs extend parallel to the ground, in the direction halfway (45 degrees) between the X axis and the +Z axis
- The scale of every node is a positive uniform scale (X, Y, and Z are the same positive value)

The specification does not require node rotations to be zero.

UniVRM (v0.131.5) export works as follows.

- Node positions, rotations, and scales are exported as they are. By default, rotations and scales are not removed (normalize)
- Only when `Freeze Mesh` on the `ExportSettings` tab is enabled are node rotations and scales baked into the meshes and removed from the nodes before export. The model in the scene is not changed; the processing is done on a copy
- The coordinate system is converted from Unity (left-handed) to glTF (right-handed)
- The T-Pose check in the export window looks only at the model's facing (+Z) and the direction from upper arm to forearm (X axis). Check the other conditions of the specification, such as the palms, fingers, and ground contact height, yourself

:::note[Legacy explanation]

This page previously said that export "results in rotations and scales being removed".
The default behavior in v0.131.5 is as described above, and rotations and scales are kept.

:::

### Place the prefab in the scene and put it in T-Pose

1. Place the fbx in the scene. Put it at the top level of the hierarchy (with no parent)
2. Open the export window with `VRM1` - `Export VRM 1.0...` in the menu. If you select the model in the scene before opening it, that model is set in `ExportRoot`. You can also set `ExportRoot` later
3. If the model is not in T-Pose, press the `T-Pose(unity internal)` button to put it in T-Pose. This button works only on a model in the scene (it cannot be pressed when a prefab asset is specified). You may adjust the pose by hand after using the button

### Check in the export window

The export window shows validation results under `ExportRoot`.
If there are errors, you cannot press the `Export` button.
If there is a particularly severe error ("Error (tabs hidden)" in the table below), the `Meta` and other tabs are not shown either.

| Message shown (English UI) | Severity | What to do |
|------------------------------|------|------|
| Please set up a ExportRoot for model export | Error (tabs hidden) | Set the model in `ExportRoot` |
| ExportRoot must be topmost parent | Error (tabs hidden) | Put the model at the top level of the hierarchy |
| No active mesh | Error (tabs hidden) | Check that there is a mesh to display |
| No Animator and Humanoid in ExportRoot / No Avatar in ExportRoot's Animator / Animator.avatar in ExportRoot is not valid / Animator.avatar is not humanoid | Error (tabs hidden) | Set it to `Humanoid` on the fbx `Rig` tab |
| The model needs to face the positive Z-axis | Error (tabs hidden) | Place the model so that it faces the +Z direction |
| Set T-Pose | Error | Put it in T-Pose with the `T-Pose(unity internal)` button or by hand |
| Materials with fewer sub-meshes | Error | Make the number of materials on the Renderer match the number of submeshes |
| Meshes containing BlendShapes with multiple Frames cannot be exported | Error | Reduce the BlendShape to one frame |
| unknown texture type | Error | Set the `Texture Type` of the textures used by the materials to `Default` or `Normal map` |
| Require Name. / Require at leaset one Author. / All Authors is whitespace | Error | Enter `Name` and `Authors` on the `Meta` tab |
| Jaw bone is included | Warning | If the assignment is unintended, remove it in the fbx `Rig` |
| There are bones with the same name in the hierarchy | Warning | They are renamed automatically on export. Rename them if you prefer |
| There are duplicated bones in SkinnedMeshRenderer.bones | Warning | They are cleaned up automatically on export |
| Materials with more sub-meshes / Renderer has null in material | Warning | Check the material settings |
| unknown shader: (shader name) => export as gltf default | Warning | Materials with shaders that cannot be exported are exported as glTF standard materials. See [Material settings](/en/univrm1/vrm1_tutorial/material/) |

You can export if there are only warnings.

### Enter the minimum meta

On the `Meta` tab, enter at least `Name` (the model's name) and `Authors` (authors; one or more names that are not whitespace).
For the meaning of each field and the usage terms settings, see [Meta settings](/en/univrm1/vrm1_tutorial/meta/).

:::caution[The Meta entered here]

When you first export from an fbx, the model has no `VRM10Object`, so the content of the `Meta` tab exists only in the export window and is not saved.
It is included in the exported `.vrm`, but the next time you export, the content of the `VRM10Object` of the re-imported prefab is used.

:::

The other tabs are as follows. For the first export, you can leave them at their defaults.

- `Mesh`: the list of meshes to export, and validation results for each mesh
- `ExportSettings`: `Morph Target Use Sparse` (enabled by default), `Freeze Mesh` (disabled by default; see above), `Freeze Mesh Keep Rotation`, `Freeze Mesh Use Current Blend Shape Weight`, etc.

### Export

Press the `Export` button and specify the destination and name (the default is the `ExportRoot` name + `.vrm`).
When the export finishes, the export window closes.
If the export fails, the window also closes, and the error appears in the Console.

If the destination is inside `Assets`, the exported `.vrm` is imported right away.

### Checks after export

1. Check that there are no errors in the Console
2. Check that `Vrm10Instance` is on the root of the imported `.vrm` prefab and that `Vrm` holds a `VRM10Object` ([Prefab structure](/en/univrm1/vrm1_tutorial/vrm_object/#prefab-structure))
3. Place the prefab in the scene and check that the facing, size, and T-Pose are as intended
4. On the `Vrm` tab of the `.vrm` Inspector, press `Extract Meta And Expressions ...` to extract the `VRM10Object` ([VrmObject and Extract](/en/univrm1/vrm1_tutorial/vrm_object/)). The rest of the Meta, Expression, and other settings are done on the extracted assets

Next, go to [VrmObject and Extract](/en/univrm1/vrm1_tutorial/vrm_object/).
