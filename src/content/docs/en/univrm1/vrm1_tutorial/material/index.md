---
title: "Material Settings"
sourcePath: "docs/univrm1/vrm1_tutorial/material.md"
---
This page describes how to set up the materials of a VRM-1.0 model with MToon and other shaders, and how to choose the settings.
The MToon properties are defined in the official specification [VRMC_materials_mtoon](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md).

:::note[Verified version]

Shader names, Inspector property names, and default values are checked against the UniVRM v0.131.5 source.
The values in the examples in the second half are the values used in the original work for this tutorial and the values of the materials in the UniVRM sample `Assets/VRM10_Samples/ModelSetup_SeedSan` (v0.131.5).

:::

## Materials to edit

The materials of an imported `.vrm` are sub-assets, so you cannot edit them as they are.
Press `Extract Materials And Textures ...` in the `Materials` tab of the `.vrm` Inspector to extract them, then edit them ([VrmObject and Extract](/en/univrm1/vrm1_tutorial/vrm_object/)).
You can also set up the materials extracted from the fbx ([fbx import, initial T-Pose export](/en/univrm1/vrm1_tutorial/first_export_from_fbx/)) before the first export from the fbx.

## Choose a shader

The main shaders that can be exported as VRM-1.0 are the following.

| Shader | Exported format | Suitable for |
|-----------|----------------|--------------|
| `VRM10/MToon10` (`VRM10/Universal Render Pipeline/MToon10` in URP) | `VRMC_materials_mtoon` (MToon) | Parts such as skin, hair, and clothes that should have anime-style shading |
| `Standard` (`Universal Render Pipeline/Lit` in URP) | glTF standard material (PBR) | Parts such as metal and glass whose surface should be physically based |
| `UniGLTF/UniUnlit` | `KHR_materials_unlit` | Parts that are not affected by lighting |

For materials with any other shader, the export window shows the warning `unknown shader: （シェーダー名） => export as gltf default`, and the material is exported as a glTF standard material.
To export with the intended look, switch to one of the shaders above.
For the shaders used on import, see [Material](/en/univrm1/material/).

## MToon10 Inspector

In the `VRM10/MToon10` Inspector, switch between `Basic` and `Advanced` with `Edit Mode` at the top.
The following properties are shown only in `Advanced`.

- `Transparent With ZWrite Mode`, `RenderQueue Offset` (Rendering)
- `Normal Map`, `Additive Shading Shift` (Lighting)
- `GI Equalization` (Global Illumination)
- `Mask` and `LightingMix` of Rim Lighting
- `Outline LightingMix`
- `UV Animation`

When you set `Shading Toony` and `Shading Shift` in `Basic`, you can also use the `Default` (0.95 / -0.05), `Lambert` (0.5 / -0.5), and `Cartoon` (1.0 / 0.0) buttons under `Presets`.

## How to choose the settings

### Transparency (Rendering)

| `Alpha Mode` | Example use | Caution |
|-------------|--------|------|
| `Opaque` | Most materials | Transparency is ignored |
| `Cutout` | Parts that are clearly either transparent or opaque, such as hair tips and eyelashes | Parts with alpha below `Cutoff` (default 0.5) are not drawn |
| `Transparent` | Semi-transparent parts such as eye highlights, glass, and blush | Draw-order problems are likely. Use it only where needed |

- If the front-to-back order between `Transparent` materials is wrong, adjust the draw order with `RenderQueue Offset` in `Advanced`. The range is -9 to 0 when `Transparent With ZWrite Mode` is `Off`, and 0 to +9 when it is `On`; larger values are drawn later
- When `Transparent With ZWrite Mode` is `On`, the material writes depth even though it is semi-transparent, and is drawn before normal semi-transparent materials. Try it when a semi-transparent object overlaps itself and looks broken
- When `Double Sided` is `On`, the back faces of polygons are also drawn. Use it for parts visible from the back, such as the inside of a skirt, thin cloth, and hair. Outline drawing is not affected by `Double Sided` (by specification)

### Lighting

- `Lit Color, Alpha` is the color of the lit part, and `Shade Color` is the color of the shaded part. The basic idea of MToon is to use the `Shade Color` color for shade instead of making it black. Put the texture in both, and tint the shade with the `Shade Color` color
- `Shading Toony` (0 to 1, UniVRM default 0.95) controls how soft the shade boundary is; the closer to 1, the sharper the boundary
- `Shading Shift` (-1 to 1, UniVRM default -0.05) is the position of the shade boundary. In the specification's calculation, this value is added to the dot product of the surface and light directions, so larger values widen the lit area and smaller values widen the shaded area
- Some combinations of `Shading Toony` and `Shading Shift` show the warning `The lit area includes non-lit area.`
- Bringing `GI Equalization` (`Advanced`, UniVRM default 0.9) closer to 1 flattens the shading from ambient light, giving an anime-style look where surface relief is hard to read
- `Normal Map` (`Advanced`) adds surface detail. On anime-style faces and skin, the shading can become too detailed, so it is recommended for clothes and mechanical parts
- For parts that should glow, put a color and texture in `Emission`

### Outline

| `Outline Mode` | Line width | Example use |
|---------------|---------|--------|
| `None` | No outline | Parts that do not need lines, such as the eyes, the inside of the mouth, and transparent parts |
| `World` | `Outline Width` is specified in meters. Looks thinner farther from the camera | Most parts, such as the body, clothes, and hair |
| `Screen` | `Outline Width` is specified as a ratio of the screen height. Same width regardless of distance | When you want lines of the same width even from far away |

- With an `Outline Width` texture (G channel), you can vary the line width per area. You can use it as a mask that is black where you do not want lines, such as the inner parts of the face
- `Outline Color` is the line color. Lowering `Outline LightingMix` (`Advanced`, default 1) makes the line less affected by the light brightness
- Materials with outlines need one more draw pass, so set parts that do not need them to `None`

### Rim Lighting

- `Matcap` applies a texture based on the surface direction relative to the view direction, and adds it to the lighting result. Use a texture painted with the gloss of plastic or metal
- `Parametric Rim` adds a glowing edge along the silhouette. Adjust the color with `Color`, and the shape with `Fresnel Power` (larger values make the edge thinner) and `Lift`
- Use `Mask` (`Advanced`) to control where the rim light appears, and `LightingMix` (`Advanced`) to control how it is affected by the light

## Material structure of new_seedsan

* SkinnedMeshRenderer: hair
  * Material0: hair (hair)
  * Material1: huku_bake (hair clip)
* SkinnedMeshRenderer: hair_tail
  * Material0: hair (hair; braid)
* SkinnedMeshRenderer: head
  * Material0: body_bake (head, face)
  * Material1: eye (iris)
  * Material2: eye_trans
* SkinnedMeshRenderer: robo_arm (robot arm on the back)
  * Material0: arm_mat (parts of the robot arm not covered by the white parts)
  * Material1: arm_plastic (white parts of the robot arm)
  * Material2: green_emit (green glowing parts of the robot arm)
* SkinnedMeshRenderer: wear (body, backpack)
  * Material0: body_bake (skin)
  * Material1: body_nm (clothes)
  * Material2: wear_metal (glove electrodes)
  * Material3: huku_bake (clothes)
  * Material4: armgear_plastic (white parts of the gloves)
  * Material5: robo_face (face monitor on the glove)
  * Material6: glass (face monitor on the glove)
  * Material7: backpack_metal (cylinder parts connecting the robot arm and the backpack)
  * Material8: green_emit (glowing parts of the cylinder parts connecting the robot arm and the backpack)
  * Material9: backpack_nm (light blue parts at the bottom of the backpack)
  * Material10: backpack_plastic (white parts of the backpack)
  * Material11: anim_logo (chest pattern)

## Example settings

Colors are Hex values from the Unity color picker.
The values from `hair` through `armgear_plastic` are those used in the original work for this tutorial.
Of the textures in the tables, `body_bake.png` and `nm_wear_normal.png` have different names from the textures imported in [fbx import](/en/univrm1/vrm1_tutorial/first_export_from_fbx/).
For `outlinemask_body.png` and `mat_oneside_spec.png`, textures with the same names are in the UniVRM sample (`ModelSetup_SeedSan/Texture/mask`).

## `VRM10/MToon10` newhair (hair)

`Opaque`

| property        | color    | texture  |
|-----------------|----------|----------|
| Lit Color, Alpha | 0xFFFFFF | hair.png |
| Shade Color      | 0x959595 | hair.png |

## `VRM10/MToon10` huku_bake (hair clip) (clothes)

`Opaque`

| property        | color    | texture            |
|-----------------|----------|--------------------|
| Lit Color, Alpha | 0xFFFFFF | wear.png           |
| Shade Color      | 0x7D7D7D | wear.png           |
| Normal Map       |          | nm_wear_normal.png |
| Outline Mode     | World    |                    |
| Outline Width    | 0.001    |                    |
| Outline Color    | 0x6C7A82 |                    |

## `VRM10/MToon10` body_bake (head, face) (skin)

`Opaque`

| property        | color    | texture              |
|-----------------|----------|----------------------|
| Lit Color, Alpha | 0xFFFFFF | body_bake.png        |
| Shade Color      | 0x7D7D7D | body_bake.png        |
| Outline Mode     | World    | outlinemask_body.png |
| Outline Width    | 0.001    |                      |
| Outline Color    | 0x87766E |                      |

Put `outlinemask_body.png` in the `Outline Width` texture (the line width mask).

## `VRM10/MToon10` body_nm (clothes)

`Opaque`

| property        | color    | texture             |
|-----------------|----------|---------------------|
| Lit Color, Alpha | 0xFFFFFF | robo_arm.png        |
| Shade Color      | 0xB0A9BC | robo_arm.png        |
| Normal Map       |          | nm_body_normals.png |
| Outline Mode     | World    |                     |
| Outline Width    | 0.002    |                     |
| Outline Color    | 0x25242C |                     |

## `VRM10/MToon10` eye (iris)

`Opaque`

| property        | color    | texture       |
|-----------------|----------|---------------|
| Lit Color, Alpha | 0xFFFFFF | faceparts.png |
| Shade Color      | 0xB0A9BC | faceparts.png |

## `VRM10/MToon10` eye_trans

`Opaque`

| property        | color    | texture       |
|-----------------|----------|---------------|
| Lit Color, Alpha | 0xFFFFFF | faceparts.png |
| Shade Color      | 0xFFFFFF |               |

## `VRM10/MToon10` arm_mat (parts of the robot arm not covered by the white parts)

`Opaque`

| property           | color    | texture      |
|--------------------|----------|--------------|
| Lit Color, Alpha    | 0xFFFFFF | robo_arm.png |
| Shade Color         | 0xB0A9BC | robo_arm.png |
| Color of Parametric Rim | 0x4F4F4F |              |
| Outline Mode        | World    |              |

## `VRM10/MToon10` arm_plastic (white parts of the robot arm)

`Opaque`

| property           | color    | texture              |
|--------------------|----------|----------------------|
| Lit Color, Alpha    | 0xFFFFFF | robo_arm.png         |
| Shade Color         | 0x9EA4B0 | robo_arm.png         |
| Matcap              |          | mat_oneside_spec.png |
| Color of Parametric Rim | 0x9F9F9F |                      |
| Outline Mode        | World    |                      |
| Outline Width       | 0.002    |                      |
| Outline Color       | 0x4F4F4F |                      |

## `Standard` green_emit (green glowing parts of the robot arm)

`Opaque`

| property | color                   | texture      |
|----------|-------------------------|--------------|
| Albedo   | 0xFFFFFF                | backpack.png |
| Emission | 34,191,36:intensity=1.8 |              |

## `Standard` wear_metal (glove electrodes)

`Opaque`

| property | color    | texture  |
|----------|----------|----------|
| Albedo   | 0xFFFFFF | wear.png |

## `VRM10/MToon10` armgear_plastic (white parts of the gloves)

`Opaque`

| property           | color    | texture              |
|--------------------|----------|----------------------|
| Lit Color, Alpha    | 0xFFFFFF | wear.png             |
| Shade Color         | 0xB0A9BC | wear.png             |
| Matcap              |          | mat_oneside_spec.png |
| Color of Parametric Rim | 0xB0B0B0 |                      |
| Outline Mode        | World    |                      |
| Outline Width       | 0.001    |                      |
| Outline Color       | 0x000000 |                      |

## Sample settings (remaining materials)

From here on are the settings of the materials in the UniVRM sample `Assets/VRM10_Samples/ModelSetup_SeedSan/Materials` (checked in v0.131.5).
Properties not listed are at their default values.

### `VRM10/MToon10` robo_face (face monitor on the glove)

`Opaque`

| property | color | texture |
|----------|-------|---------|
| Lit Color, Alpha | 0xFFFFFF | planekun_face.png |
| Shade Color | 0xFFFFFF | planekun_face.png |
| Emission | HDR color (R 0, G 1.72, B 0.51) | planekun_face.png |
| Shading Toony / Shading Shift | 0.9 / -0.1 | |
| Outline Mode | None | |

To make the monitor display glow, the display texture is put in `Emission`.

### `Standard` glass (face monitor on the glove)

Rendering Mode `Transparent`

| property | value | texture |
|----------|-------|---------|
| Albedo | 0x353535, alpha 141 (about 0.55) | |
| Metallic | 0 | |
| Smoothness | 1 | |

### `Standard` backpack_metal (cylinder parts connecting the robot arm and the backpack)

Rendering Mode `Opaque`

| property | value | texture |
|----------|-------|---------|
| Albedo | 0xFFFFFF | backpack.png |
| Normal Map | | nm_backpack_normals.png |
| Metallic | 1 | |
| Smoothness | 0.475 | |

### green_emit (glowing parts of the cylinder parts connecting the robot arm and the backpack)

This is the same material as `green_emit` of the robot arm above.

### `Standard` backpack_nm (light blue parts at the bottom of the backpack)

Rendering Mode `Opaque`

| property | value | texture |
|----------|-------|---------|
| Albedo | 0xFFFFFF | backpack.png |
| Normal Map | | nm_backpack_normals.png |
| Metallic | 0 | |
| Smoothness | 0.343 | |

### `Standard` backpack_plastic (white parts of the backpack)

Rendering Mode `Opaque`

| property | value | texture |
|----------|-------|---------|
| Albedo | 0xFFFFFF | backpack.png |
| Normal Map | | nm_backpack_normals.png |
| Metallic | 0 | |
| Smoothness | 0.455 | |

### `VRM10/MToon10` anim_logo (chest pattern)

`Opaque`

| property | color / value | texture |
|----------|---------------|---------|
| Lit Color, Alpha | 0xFFFFFF | gradation.png |
| Shade Color | 0xFFFFFF | gradation.png |
| Shading Toony / Shading Shift | 0.9 / -0.1 | |
| Outline Mode | None | |
| Translate Y of UV Animation | -0.15 | |

`UV Animation` (`Advanced`) scrolls the texture vertically to animate the pattern.

:::note[Differences between the sample and the original work]

Some of the sample's material settings differ from those of the original work above. For example:

- `hair`: `Outline Mode` is `World` (`Outline Width` 0.0005, with `mask_hair.png` as the width mask)
- `eye_trans`: `Alpha Mode` is `Transparent`
- `wear_metal`: `Metallic` 1, `Smoothness` 0.361

:::

## Check the result

1. In the Scene view, rotate the Directional Light and check that the shade boundary and shade color look as intended when the light direction changes. If the shaded side is too dark or too bright, revise `Shade Color`; for the position and softness of the boundary, revise `Shading Shift` and `Shading Toony`
2. Move the camera closer and farther, and check that the outline width is appropriate and that no unwanted lines appear on the eyes or the inner parts of the face
3. Look at semi-transparent materials from various angles and check that the front-to-back order is not broken
4. Export with `VRM1` - `Export VRM 1.0...` and check that no `unknown shader` warning appears in the export window
5. Import the exported `.vrm` again under a different name and check that the material settings are kept. You can also check the runtime look with [VRM10Viewer](/en/api/sample/vrm10/VRM10Viewer/)

## Related

- [VRMC_materials_mtoon (official specification)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md)
- [VRMC_materials_mtoon](/en/vrm1/mtoon/)
- [Material](/en/univrm1/material/)
