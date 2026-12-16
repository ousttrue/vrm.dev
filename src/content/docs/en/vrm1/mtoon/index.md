---
title: "VRMC_materials_mtoon"
sourcePath: "docs/vrm1/mtoon.md"
---
`VRMC_materials_mtoon` defines "MToon", a toon shader for VRM, as a glTF material extension.
It aims to give toon-style shading while blending in with the lighting of PBR scenes.

This page summarizes the key points of the specification.
The normative document is the specification [VRMC_materials_mtoon-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md) (Status: Complete).
The types and defaults of the fields are in the [JSON Schema](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/schema/VRMC_materials_mtoon.schema.json).

## Where to write it

Write it in the `extensions` of a glTF material.
In legacy VRM 0.x, it was written together in `VRM.materialProperties`, but in VRM 1.0 it became an independent extension.

```json
{
  "materials": [
    {
      "name": "Body",
      "pbrMetallicRoughness": {
        "baseColorFactor": [1.0, 1.0, 1.0, 1.0],
        "baseColorTexture": { "index": 0 }
      },
      "alphaMode": "OPAQUE",
      "doubleSided": false,
      "extensions": {
        "KHR_materials_unlit": {},
        "VRMC_materials_mtoon": {
          "specVersion": "1.0",
          "shadeColorFactor": [0.8, 0.7, 0.7],
          "shadingToonyFactor": 0.9,
          "shadingShiftFactor": 0.0
        }
      }
    }
  ]
}
```

Only `specVersion` (value `"1.0"`) is required; other fields take their defaults when omitted.

## Relationship with standard glTF materials

MToon uses the standard glTF material fields as they are, and defines only what is missing in the extension.

| Purpose | Fields used | Defined by |
| --- | --- | --- |
| Base color (color of lit areas) | `pbrMetallicRoughness.baseColorFactor`, `baseColorTexture` | glTF standard |
| Transparency | `alphaMode`, `alphaCutoff` | glTF standard |
| Double-sided rendering | `doubleSided` | glTF standard |
| Normal map | `normalTexture` | glTF standard |
| Emission | `emissiveFactor`, `emissiveTexture` | glTF standard |
| Shade color, shading boundary, rim light, outline, UV animation, etc. | Fields of `VRMC_materials_mtoon` | MToon |

- Colors and textures are handled in linear color space, as in glTF.
- MToon materials ignore vertex colors.
- If `KHR_materials_unlit` is also attached, `VRMC_materials_mtoon` takes priority. In environments that cannot implement MToon, the material is treated as `KHR_materials_unlit` (fallback). So if you attach both as in the example above, viewers that do not support MToon can still display it as unlit.
- Emission with a strength greater than 1 is expressed with `KHR_materials_emissive_strength` ([emission](/en/vrm1/emission/)).

## Main parameters

### Shading (lighting)

MToon is an extension of Lambert reflection, and mixes the base color and the shade color depending on how the light hits.

| Field | Default | Description |
| --- | --- | --- |
| `shadeColorFactor` | [0, 0, 0] | Shade color |
| `shadeMultiplyTexture` | None | Texture multiplied with the shade color |
| `shadingShiftFactor` | 0.0 | Value that shifts the position of the shading boundary |
| `shadingShiftTexture` | None | Texture that shifts the position of the shading boundary per area (R channel). Adjust its effect with `scale` |
| `shadingToonyFactor` | 0.9 | How blurred the shading boundary is. The closer to 1, the sharper the boundary |
| `giEqualizationFactor` | 0.9 | How much ambient light (IBL, SH, etc.) is made uniform across directions. The closer to 1, the weaker the shading |

### Transparency and render order

Transparency is determined by the glTF standard `alphaMode` (`OPAQUE`, `MASK`, `BLEND`). MToon adds the following two.

| Field | Default | Description |
| --- | --- | --- |
| `transparentWithZWrite` | false | With `BLEND`, also write to depth (Z buffer) |
| `renderQueueOffsetNumber` | 0 | Render order offset for `BLEND`. The larger, the later it is drawn |

The render order is `OPAQUE` → `MASK` → `BLEND` (writes depth) → `BLEND` (does not write depth).
`renderQueueOffsetNumber` is 0 to +9 for `BLEND` that writes depth, -9 to 0 for `BLEND` that does not, and 0 otherwise.

### Rim light

| Field | Default | Description |
| --- | --- | --- |
| `matcapTexture`, `matcapFactor` | None, [1, 1, 1] | MatCap (maps a texture using the normal in view direction). Added to the result |
| `parametricRimColorFactor` | [0, 0, 0] | Color of the rim light that lights up the edges. Added to the result |
| `parametricRimFresnelPowerFactor` | 5.0 | Spread of the rim light (Fresnel power) |
| `parametricRimLiftFactor` | 0.0 | Lift of the rim light (additive term) |
| `rimMultiplyTexture` | None | Texture multiplied with the rim light (for example, to remove it in some areas) |
| `rimLightingMixFactor` | 1.0 | How much the rim light is affected by light sources. At 0 it looks self-illuminated |

### Outline

| Field | Default | Description |
| --- | --- | --- |
| `outlineWidthMode` | `"none"` | `"none"` (not drawn), `"worldCoordinates"` (width in meters), `"screenCoordinates"` (width as a ratio of the screen height; constant regardless of distance) |
| `outlineWidthFactor` | 0.0 | Outline width |
| `outlineWidthMultiplyTexture` | None | Texture that changes the width per area (G channel) |
| `outlineColorFactor` | [0, 0, 0] | Outline color |
| `outlineLightingMixFactor` | 1.0 | How much the surface shading is applied to the outline color. At 0 it is always the `outlineColorFactor` color |

Outlines are always drawn with front-face culling (faces facing front are not drawn), regardless of `doubleSided`.
In environments where drawing a mesh in multiple passes is difficult, outlines may be omitted.

### UV animation

Automatically scrolls and rotates textures over time.

| Field | Default | Description |
| --- | --- | --- |
| `uvAnimationScrollXSpeedFactor` | 0.0 | Scroll speed in the U direction (UV per second) |
| `uvAnimationScrollYSpeedFactor` | 0.0 | Scroll speed in the V direction (UV per second) |
| `uvAnimationRotationSpeedFactor` | 0.0 | Rotation speed around (0.5, 0.5) (radians per second) |
| `uvAnimationMaskTexture` | None | Area to animate (B channel). The value is multiplied with the speed |

The targets include `baseColorTexture`, `emissiveTexture`, `normalTexture`, and MToon's `shadeMultiplyTexture`, `rimMultiplyTexture`, and `outlineWidthMultiplyTexture`. `matcapTexture` is not a target.
When used together with `KHR_texture_transform`, the UV animation is applied first.

:::tip[Combine mask textures into one]
`shadingShiftTexture` uses the R channel, `outlineWidthMultiplyTexture` the G channel, and `uvAnimationMaskTexture` the B channel.
You can combine the three masks into a single RGB texture.
:::

## Examples

In all examples, fields other than `VRMC_materials_mtoon` are omitted. The values are examples for explanation.

### Semi-transparent hair tips (writing depth)

```json
{
  "alphaMode": "BLEND",
  "extensions": {
    "VRMC_materials_mtoon": {
      "specVersion": "1.0",
      "transparentWithZWrite": true,
      "renderQueueOffsetNumber": 1
    }
  }
}
```

### Outline with constant thickness on screen

```json
{
  "extensions": {
    "VRMC_materials_mtoon": {
      "specVersion": "1.0",
      "outlineWidthMode": "screenCoordinates",
      "outlineWidthFactor": 0.005,
      "outlineColorFactor": [0.1, 0.05, 0.05],
      "outlineLightingMixFactor": 1.0
    }
  }
}
```

### Sharp shading boundary with slightly lit edges

```json
{
  "extensions": {
    "VRMC_materials_mtoon": {
      "specVersion": "1.0",
      "shadeColorFactor": [0.6, 0.5, 0.55],
      "shadingToonyFactor": 0.95,
      "shadingShiftFactor": -0.1,
      "parametricRimColorFactor": [0.2, 0.2, 0.2],
      "parametricRimFresnelPowerFactor": 5.0
    }
  }
}
```

### Flowing pattern (UV scroll)

```json
{
  "extensions": {
    "VRMC_materials_mtoon": {
      "specVersion": "1.0",
      "uvAnimationScrollXSpeedFactor": 0.1,
      "uvAnimationMaskTexture": { "index": 3 }
    }
  }
}
```

The formulas (pseudocode) are in each section of the specification: [Lighting](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md#lighting), [Global Illumination](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md#global-illumination), [Rim Lighting](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md#rim-lighting), [Outline](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md#outline), [UV Animation](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.md#uv-animation).

## Settings in Unity (UniVRM)

In UniVRM (checked against the v0.131.5 source), MToon materials use the shader `VRM10/MToon10` (`VRM10/Universal Render Pipeline/MToon10` in URP).
For the shaders for each render pipeline, see [Material](/en/univrm1/material/).

The Inspector fields correspond to the fields above as follows.
Set `Edit Mode` in `Editor Settings` to `Advanced` to show all fields (some fields are hidden in `Basic`).

| Inspector section | Main fields | Corresponding fields |
| --- | --- | --- |
| Rendering | `Alpha Mode` (`Opaque`, `Cutout`, `Transparent`), `Transparent With ZWrite Mode`, `Cutoff`, `Double Sided`, `RenderQueue Offset` | `alphaMode` (`OPAQUE`, `MASK`, `BLEND`), `transparentWithZWrite`, `alphaCutoff`, `doubleSided`, `renderQueueOffsetNumber` |
| Lighting | `Lit Color, Alpha`, `Shade Color`, `Normal Map`, `Shading Toony`, `Shading Shift`, `Additive Shading Shift` | Base color, `shadeColorFactor`, `shadeMultiplyTexture`, `normalTexture`, `shadingToonyFactor`, `shadingShiftFactor`, `shadingShiftTexture` |
| Global Illumination | `GI Equalization` | `giEqualizationFactor` |
| Emission | `Emission` | `emissiveFactor`, `emissiveTexture` |
| Rim Lighting | `Mask`, `LightingMix`, `Matcap`, `Parametric Rim` (`Color`, `Fresnel Power`, `Lift`) | `rimMultiplyTexture`, `rimLightingMixFactor`, `matcapTexture`, `matcapFactor`, `parametricRim…` |
| Outline | `Outline Mode` (`None`, `World`, `Screen`), `Outline Width`, `Outline Color`, `Outline LightingMix` | `outlineWidthMode`, `outlineWidthFactor`, `outlineWidthMultiplyTexture`, `outlineColorFactor`, `outlineLightingMixFactor` |
| UV Animation | `Mask`, `Translate X`, `Translate Y`, `Rotation` | `uvAnimationMaskTexture`, `uvAnimationScrollXSpeedFactor`, `uvAnimationScrollYSpeedFactor`, `uvAnimationRotationSpeedFactor` |

When UniVRM exports an MToon material, it also attaches `KHR_materials_unlit`.

## Related pages

- [VRM-1.0](/en/vrm1/): List of VRM 1.0 extensions
- [Material](/en/univrm1/material/): UniVRM shader support
- [emission](/en/vrm1/emission/): Emission strength greater than 1
- [MToon](/en/univrm/shaders/shader_mtoon/): How to use legacy (VRM-0.x) MToon
