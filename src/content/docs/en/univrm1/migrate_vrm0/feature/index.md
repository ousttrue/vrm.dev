---
title: "Upgrade Compatibility"
sourcePath: "docs/univrm1/migrate_vrm0/feature.md"
---
This page summarizes, for each feature, what is carried over, what changes, and what is lost when you convert (upgrade) a VRM-0.x model to VRM-1.0.
For the conversion steps, see [Upgrade in the Editor](/en/univrm1/migrate_vrm0/migrate_editor/); for the overall flow, see [Upgrade a VRM-0.x Model to a VRM-1.0 Model](/en/univrm1/migrate_vrm0/).

:::note[Verified version]

The content of this page is checked against the conversion process of UniVRM v0.131.5 (`Packages/VRM10/Runtime/Migration`).
The same conversion process is used for import in the Editor and for runtime loading (`canLoadVrm0X` of `Vrm10.LoadPathAsync` and similar methods).

:::

The Unity components also differ between VRM-0.x and VRM-1.0.
A VRM-1.0 model has `Vrm10Instance`, and does not have VRM-0.x components such as `VRMBlendShapeProxy` ([0.x to 1.0](/en/api/api_update/)).

## Summary

| Feature | Carried over | Changed | Lost |
| --- | --- | --- | --- |
| Coordinates | — | The model orientation is converted to the VRM-1.0 +Z direction | — |
| Meta | Name, version, author, contact information, reference, thumbnail, avatar users, violent usage, sexual usage | Commercial use, other license URL | License type (`licenseName`). Items with no counterpart get the most restrictive value |
| Humanoid | Bone assignments | Thumb bone names | Helper data for Unity (`min`, `max`, `center`, `axisLength`, `useDefaultValues`) |
| Expressions (BlendShape → Expression) | MorphTarget bindings, `isBinary`, color and texture UV changes | Names (preset names), weight range | Material value changes other than color and UV |
| LookAt | Type (bone, expression), angle range | — | Curves (becomes a linear mapping) |
| FirstPerson | Per-mesh visibility settings | Viewpoint position (becomes `offsetFromHeadBone` of LookAt) | Parent bone of the viewpoint (fixed to the head bone) |
| SpringBone | Spring parameters, colliders, `center` | Unit of SpringBone (bone group → a Spring per branch) | — |
| Materials | PBR, `KHR_materials_unlit` | MToon → MToon10, old Unlit | Some MToon properties, vertex colors of models that contain old Unlit |

## Meta

Corresponding items are copied. Items with no counterpart get the most restrictive value.

| VRM-0.x | VRM-1.0 |
| --- | --- |
| `title` | `name` |
| `version` | `version` |
| `author` | `authors` (1 entry) |
| `contactInformation` | `contactInformation` |
| `reference` | `references` (1 entry) |
| `texture` (texture index) | `thumbnailImage` (image index) |
| `allowedUserName`: `OnlyAuthor` / `ExplicitlyLicensedPerson` / `Everyone` | `avatarPermission`: `onlyAuthor` / `onlySeparatelyLicensedPerson` / `everyone` |
| `violentUssageName` | `allowExcessivelyViolentUsage` |
| `sexualUssageName` | `allowExcessivelySexualUsage` |
| `commercialUssageName`: `Allow` / `Disallow` | `commercialUsage`: `personalProfit` / `personalNonProfit` |
| `otherLicenseUrl`, `otherPermissionUrl` | `otherLicenseUrl` (if the two URLs differ, a string with both) |
| `licenseName` | Not carried over |
| (no item) | `licenseUrl`: `https://vrm.dev/licenses/1.0/` |
| (no item) | `allowPoliticalOrReligiousUsage`: disallowed, `allowRedistribution`: disallowed, `creditNotation`: `required`, `modification`: `prohibited` |

When you convert in the Editor, check and fix the meta before exporting ([Upgrade in the Editor](/en/univrm1/migrate_vrm0/migrate_editor/)).

When a model is converted and loaded at runtime, the converted meta does not necessarily represent the usage terms of the original model.
The application should judge the usage terms by the VRM-0.x meta before conversion. The meta before conversion (`vrm0Meta`) is passed to `vrmMetaInformationCallback` of `Vrm10.LoadPathAsync` ([UniVRM10.Vrm10](/en/api/runtime-import/UniVRM10_Vrm10/)).

## Humanoid

Bone assignments (glTF nodes) are carried over as is.
The thumb bones were renamed in VRM-1.0, so they are mapped as follows.

| VRM-0.x | VRM-1.0 |
| --- | --- |
| `leftThumbProximal` / `rightThumbProximal` | `leftThumbMetacarpal` / `rightThumbMetacarpal` |
| `leftThumbIntermediate` / `rightThumbIntermediate` | `leftThumbProximal` / `rightThumbProximal` |
| `leftThumbDistal` / `rightThumbDistal` | `leftThumbDistal` / `rightThumbDistal` |

The per-bone `min`, `max`, `center`, `axisLength`, and `useDefaultValues` are Unity-dependent values that were not used by VRM, so they are removed.

## Expressions (BlendShape → Expression)

VRM-0.x BlendShapes become VRM-1.0 Expressions. Presets map as follows.

| VRM-0.x | VRM-1.0 |
| --- | --- |
| `joy` / `angry` / `sorrow` / `fun` / `surprised` | `happy` / `angry` / `sad` / `relaxed` / `surprised` |
| `a` / `i` / `u` / `e` / `o` | `aa` / `ih` / `ou` / `ee` / `oh` |
| `blink` / `blink_l` / `blink_r` | `blink` / `blinkLeft` / `blinkRight` |
| `lookup` / `lookdown` / `lookleft` / `lookright` | `lookUp` / `lookDown` / `lookLeft` / `lookRight` |
| `neutral` | `neutral` |
| `unknown` | Custom Expression (uses the BlendShape name) |

- Even if the preset is `unknown`, if the name matches a preset name (for example `Joy`), it is treated as that preset (to match the behavior of UniVRM for VRM-0.x)
- If there are multiple entries with the same preset, or multiple customs with the same name, only the first one is used
- MorphTarget weights are converted from 0 to 100 to 0 to 1
- MorphTarget bindings are converted from mesh indices to node indices. Bindings for which no node using the mesh is found are discarded
- Of the material value changes (`materialValues`), only colors (`_Color`, `_EmissionColor`, `_RimColor`, `_ShadeColor`, `_OutlineColor`) and texture UVs (such as `_MainTex_ST`) are carried over
- In the VRM-1.0 specification, `neutral` is a preset kept for backward compatibility ([expressions](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/expressions.md))

## LookAt

- Type: `Bone` becomes `bone`, and `BlendShape` becomes `expression`
- Angle range: `xRange` of each VRM-0.x curve becomes `inputMaxValue`, and `yRange` becomes `outputScale`
- The curve shape is not carried over; it becomes a linear mapping
- If no range is specified, `inputMaxValue` is 90, and `outputScale` is 10 for bones and 1 for expressions

## FirstPerson

- Per-mesh visibility settings (`Auto`, `Both`, `ThirdPersonOnly`, `FirstPersonOnly`) are carried over. The mesh index is converted to the index of the first node that uses the mesh. Settings whose mesh is not found are discarded
- The VRM-0.x parent bone of the viewpoint (`firstPersonBone`) is removed, and the head bone is always used
- The viewpoint position (`firstPersonBoneOffset`) becomes `offsetFromHeadBone` of LookAt. If a bone other than the head was set as `firstPersonBone` in VRM-0.x, the viewpoint position shifts

## SpringBone

- Spring parameters (`stiffiness` → `stiffness`, `gravityPower`, `gravityDir`, `dragForce`, `hitRadius`) are copied to each joint
- A VRM-0.x bone group is split into Springs, one per branch, following the first child from the root bone. The second and later children become separate Springs
- At the end of each branch, a node named `<ボーン名>_end` is added 7 cm beyond the tip (because VRM-1.0 does not automatically add a point beyond the tip)
- The `comment` of the bone group is used as the Spring name. If it is empty, the name of the root bone is used
- Colliders are carried over as sphere colliders. The mapping of collider group indices is also kept
- `center` is carried over

VRM-1.0 can express SpringBone with more freedom ([SpringBone settings](/en/univrm1/vrm1_tutorial/springbone/)).

## Materials

### PBR and Unlit

- PBR materials are carried over as is. However, for models exported with UniVRM earlier than v0.107.0 (determined by `exporterVersion` of the VRM extension), the emissive color (`emissiveFactor`) is converted to a linear value, and the part above 1 is put in `KHR_materials_emissive_strength`
- Unlit materials of `KHR_materials_unlit` are carried over as is
- Unlit materials expressed with the VRM extension (`Unlit/Color`, `Unlit/Texture`, and so on), exported with UniVRM v0.43 or earlier, are converted to `KHR_materials_unlit`

:::caution[Vertex colors of models that contain old Unlit]

If there is even one old Unlit or `VRM/UnlitTransparentZWrite` material, the vertex colors of all meshes in the model are discarded.

:::

### `VRM/UnlitTransparentZWrite`

`VRM/UnlitTransparentZWrite` of UniVRM v0.43 or earlier is converted to MToon10 (`VRMC_materials_mtoon`).
To keep the look, the base color is set to black, the original color is put in the emissive color, and the material is made semi-transparent with ZWrite, with a black shade color and no outline.

### MToon

`VRM/MToon` is converted to MToon10 (`VRMC_materials_mtoon`).
Most properties are carried over, but the following properties change.

| Property | Conversion |
| --- | --- |
| Shade Texture | If there is a Lit Texture and no Shade Texture, the Lit Texture is also used as the Shade Texture (see below) |
| Lighting Mix of rim light | Set to 1.0 |
| Sphere Add (additive sphere map) | Becomes the MatCap texture (factor 1) |
| Culling `Front` | Double-sided rendering (because glTF has no front-face culling) |
| Outline width | World coordinates: converted from cm to m. Screen coordinates: converted from a value where half the screen height is 100% to a value where the height is 1 |
| UV animation rotation | Converted from rotations/second to radians/second |
| UV animation vertical scroll | Direction is reversed |
| Render queue offset | To keep the original draw order as much as possible, reassigned to -9 to 0 for semi-transparent and 0 to +9 for semi-transparent with ZWrite |

The following properties are removed, because they had little effect and were rarely used ([vrm-specification#161](https://github.com/vrm-c/vrm-specification/issues/161)).

| Property | VRM-0.x property |
| --- | --- |
| Shadow Receive Multiplier | `_ReceiveShadowRate`, `_ReceiveShadowTexture` |
| Lit & Shade Mixing Multiplier | `_ShadingGradeRate`, `_ShadingGradeTexture` |
| LightColorAttenuation | `_LightColorAttenuation` |
| WidthScaledMaxDistance | `_OutlineScaledMaxDistance` |

#### When no Shade Texture is specified

The legacy `VRM/MToon` had a flaw in its Global Illumination implementation.
This is fixed in `VRM10/MToon10`, and scene lighting is now reflected more correctly.

As a result, the look of models with no Shade Texture specified changes significantly.
In the legacy `VRM/MToon`, because of the implementation flaw, models without a Shade Texture appeared to render correctly under normal lighting.
In `VRM10/MToon10`, the missing Shade Texture is now visible in the look.

Therefore, to get a look closer to the model creator's intent, the Shade Texture is rewritten during conversion as follows.

- Condition: a Lit Texture is specified and no Shade Texture is specified
- Conversion: the same texture as the Lit Texture is set as the Shade Texture

## What to check after conversion

Check the following points of the converted model.

- **Meta**: whether the usage terms are as the rights holder intends, especially commercial use, redistribution, modification, and credit notation
- **Look**: MToon shade color, rim light, MatCap, outline width, and the overlap order of semi-transparent parts. For models that contain old Unlit, vertex colors
- **Expressions**: preset mapping, names of custom Expressions, and expressions that change material colors or UVs
- **Look at**: the range of eye movement (if curves were used, the motion changes)
- **First-person**: the viewpoint position (if a bone other than the head was specified)
- **SpringBone**: how it sways and how it collides with colliders

For the check steps, see "Import again and check" in [Upgrade in the Editor](/en/univrm1/migrate_vrm0/migrate_editor/).
