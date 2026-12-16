---
title: "Structure of an imported VRM and Extract"
sourcePath: "docs/univrm1/vrm1_tutorial/vrm_object.md"
---
This page explains the assets and components created when you import a VRM-1.0 `.vrm` into Unity, the steps to make materials, Meta, and Expressions editable (Extract), and the `VRM10Object` asset that holds those settings.

:::note[Verified version]

Button names, folder names, and component names were checked against the UniVRM v0.131.5 source.
The images show legacy screens. The legacy `VrmController` was renamed to `Vrm10Instance`, and `VrmObject` to `VRM10Object`.

:::

## Extract the vrm-1.0 subassets

When you put a `.vrm` in `Assets`, UniVRM (`com.vrmc.vrm`) imports it and creates a prefab and its accompanying assets (mesh, material, texture, Humanoid avatar, `VRM10Object`, Expression).
Like an fbx, these assets are subassets (child assets of the `.vrm`).

```txt
XXX.vrm                 VRM-1.0 ファイル。取り込むと prefab になる
  ├ (prefab)            モデル本体
  ├ mesh / material / texture
  ├ humanoid            Animator 用の Humanoid の Avatar
  ├ _vrm1_              VRM10Object（Meta・Expression の割り当て・LookAt・FirstPerson）
  └ Expression          VRM10Expression。Expression ごとに 1 つ
```


![img](/images/vrm10/tutorial/vrm1_subasset.jpg)

In this state, the contents of the subassets cannot be changed.
Extract the subassets into separate asset files.

When you select a `.vrm`, the Inspector shows three tabs: `Model`, `Materials`, and `Vrm`.
Extraction is done separately on the `Materials` tab and the `Vrm` tab.

### Texture/Material Extract

![img](/images/vrm10/tutorial/vrm_extract_material_before.jpg)

Press `Extract Materials And Textures ...` on the `Materials` tab to extract textures and materials to external assets.

![img](/images/vrm10/tutorial/vrm_extract_material.jpg)
![img](/images/vrm10/tutorial/vrm_extract_material_assets.jpg)

They are extracted to the following folders in the same folder as the `.vrm` (`<name>` is the `.vrm` file name without the extension).

| What is extracted | Folder |
|------------|---------|
| texture | `<name>.vrm1.Textures` |
| material | `<name>.vrm1.Materials` |

After extraction, the extracted assets appear in `Remapped Materials` and `Remapped Textures`.
For material settings, see [Material settings](/en/univrm1/vrm1_tutorial/material/).

### VRM-related Extract

![img](/images/vrm10/tutorial/vrm_extract_vrm_before.jpg)

Press `Extract Meta And Expressions ...` on the `Vrm` tab to extract the `VRM10Object` and Expressions to external assets.

![img](/images/vrm10/tutorial/vrm_extract_vrm.jpg)

They are extracted to `<name>.vrm1.Assets` in the same folder as the `.vrm`.

- `_vrm1_.asset`: `VRM10Object` (Meta, Expression assignments, LookAt, and FirstPerson settings)
- An asset for each Expression (`VRM10Expression`)

The extracted `VRM10Object` is updated to reference the extracted Expressions.

### Where edits are saved, and what happens on re-import

- Edits after extraction are saved to the extracted asset files. The original `.vrm` file is not changed
- Extracting records a mapping (remap) in the `.vrm` import settings that says "use the extracted asset instead of this subasset". Even if you re-import the `.vrm`, for the extracted kinds (material and texture, or `VRM10Object` and Expression), the extracted assets are used, not the values in the `.vrm`
- Therefore, if you overwrite a `.vrm` of the same name while things are extracted, the Meta and Expressions of the new `.vrm` are not reflected in the prefab. When checking a re-exported file, export it with a different name, or clear the extraction
- To clear the extraction, press `Clear extraction` on each tab. The remap is removed, and the subassets are used again. The extracted asset files are not deleted
- To put your edits into the `.vrm` file, export again with `VRM1` - `Export VRM 1.0...`

## VRM10Object

The root of the imported prefab has a `Vrm10Instance` component, and its `Vrm` field references the `VRM10Object`.

![img](/images/vrm10/tutorial/vrm_controller.jpg)

This image shows a legacy screen (the part shown as `VRMController` is the current `Vrm10Instance`).

`VRM10Object` is an asset, not part of the scene, so changes to it are saved in the asset and are reflected in every prefab and scene model that references the same `VRM10Object`.

In the `VRM10Object` Inspector, use `Select GUI` below the `Prefab` field at the top to switch between the following four settings screens (the enum names `LookAt` and `FirstPerson` are shown as `Look At` and `First Person` on screen).

![img](/images/vrm10/tutorial/vrm_object.jpg)

| `Select GUI` | Contents | Details |
|-------------|------|------|
| `Meta` | Model name, authors, usage terms | [Meta settings](/en/univrm1/vrm1_tutorial/meta/) |
| `Expression` | Assignment of preset and custom Expressions | [Expression settings](/en/univrm1/vrm1_tutorial/expression/) |
| `Look At` | Look at origin, type, and range of motion | [LookAt settings](/en/univrm1/vrm1_tutorial/lookat/) |
| `First Person` | Mesh display categories in first-person view | [FirstPerson settings](/en/univrm1/vrm1_tutorial/firstperson/) |

The `Prefab` field is the model used for Expression previews and for choosing FirstPerson Renderers.
On the `First Person` screen, an error (`required !`) is shown if `Prefab` is empty.
The extracted `VRM10Object` has the prefab of the source `.vrm` set.

:::note[Settings not included in VRM10Object]

Humanoid bone assignments, SpringBone, and Constraints reference objects in the hierarchy, so they are not included in `VRM10Object`; they are held as components on the prefab (scene).
For the structure, see [Prefab structure](#prefab-structure).

:::

## [Meta screen](/en/univrm1/vrm1_tutorial/meta/)

![img](/images/vrm10/tutorial/vrm_meta_settings.jpg)

## [Expression screen](/en/univrm1/vrm1_tutorial/expression/)

![img](/images/vrm10/tutorial/vrm_expression_settings.jpg)

## [LookAt screen](/en/univrm1/vrm1_tutorial/lookat/)

![img](/images/vrm10/tutorial/vrm_lookat_settings.jpg)

## [FirstPerson screen](/en/univrm1/vrm1_tutorial/firstperson/)

![img](/images/vrm10/tutorial/vrm_firstperson_settings.jpg)

## Prefab structure

The hierarchy of an imported model and the components on it are as follows.

```txt
(ルート)                     Animator, Humanoid, Vrm10Instance
│                            （実行時に読み込んだ場合は RuntimeGltfInstance も）
├ (glTF のノード)
│   ├ メッシュを持つノード    SkinnedMeshRenderer、または MeshFilter + MeshRenderer
│   ├ 揺れ物のノード          VRM10SpringBoneJoint
│   ├ 当たり判定のノード      VRM10SpringBoneCollider
│   └ Constraint のノード     Vrm10RollConstraint / Vrm10AimConstraint / Vrm10RotationConstraint
└ secondary                  VRM10SpringBoneColliderGroup（コライダーグループの数だけ）
```

`secondary` is created when the VRM has collider groups.

When loaded at runtime with the setting that creates a ControlRig (the default for `Vrm10.LoadPathAsync` and others), an object called `Runtime Control Rig` is also created under the root, and the `Animator` Avatar is replaced with one for it.
For details, see [Vrm10Runtime](/en/api/runtime-import/UniVRM10_Vrm10Runtime/).

### Root components

| Component | Role |
|--------------|------|
| `Animator` | Holds the Humanoid Avatar (the `humanoid` subasset) |
| `Humanoid` (`UniHumanoid`) | Humanoid bone assignments |
| `Vrm10Instance` | Entry point for the VRM-1.0 features. References the `VRM10Object` in the `Vrm` field, and holds the SpringBone structure (Springs and ColliderGroups). At runtime, Expression, LookAt, SpringBone, and so on are controlled from `Runtime` (`Vrm10Runtime`) |
| `RuntimeGltfInstance` (`UniGLTF`) | Added only when loaded at runtime. Holds the loaded resources and is the point for disposing them. Not added to prefabs imported in the Editor |

The main fields in the `Vrm10Instance` Inspector are as follows.

| Field | Contents |
|------|------|
| `Vrm` | `VRM10Object` |
| `Update Type` | Update timing at runtime (`None`, `Update`, `LateUpdate`. The initial value is `LateUpdate`) |
| `Draw Look At Gizmo`, `Look At Target`, `Look At Target Type` | Look at settings ([LookAt settings](/en/univrm1/vrm1_tutorial/lookat/)) |
| `SpringBone` `Springs` and `ColliderGroups` buttons | Open the SpringBone settings screen ([SpringBone settings](/en/univrm1/vrm1_tutorial/springbone/)) |

When `Vrm` is empty, you can create a new `VRM10Object` and the preset Expressions with the `Create new VRM10Object and default Expressions. select target folder` button.

### Where settings are stored

| Setting | Stored in |
|------|---------|
| Meta, Expression, LookAt, FirstPerson | The `VRM10Object` asset ([VRM10Object](#vrm10object) on this page) |
| Humanoid | The root `Animator` and `Humanoid` |
| SpringBone | `VRM10SpringBoneJoint`, `VRM10SpringBoneCollider`, and `VRM10SpringBoneColliderGroup` on each node, and the SpringBone structure in `Vrm10Instance` ([SpringBone settings](/en/univrm1/vrm1_tutorial/springbone/)) |
| Constraint | The Constraint components on each node ([Constraint settings](/en/univrm1/vrm1_tutorial/constraint/)) |

SpringBone, Constraint, and Humanoid reference objects in the hierarchy, so they are held as components on the prefab, not in the `VRM10Object` asset.

### Legacy names

Mapping between the names used earlier on this page and in the images, and the names in v0.131.5.

| Legacy | v0.131.5 |
|------|----------|
| `VrmController` (`VRM10Controller`) | `Vrm10Instance` |
| `VrmObject` | `VRM10Object` |
| `VrmSpringBone` | `VRM10SpringBoneJoint`, etc. (above), and the SpringBone structure in `Vrm10Instance` |
| `VrmConstraint` | `Vrm10RollConstraint`, `Vrm10AimConstraint`, `Vrm10RotationConstraint` |
| `RuntimeInstance` | `RuntimeGltfInstance` |
| `XXX.vrm_assets` | `XXX.vrm1.Assets`, etc. (above) |
