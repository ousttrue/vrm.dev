---
title: "VRMC_vrm: expression"
sourcePath: "docs/vrm1/expression.md"
---
`VRMC_vrm.expressions` defines expressions (Expression).
Each Expression changes morph targets, material colors, and texture UVs according to a value (weight) from 0 to 1.

Official specification: [VRMC_vrm.expressions (expressions.ja.md)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/expressions.md),
JSON Schema: [VRMC_vrm.expressions.expression.schema.json](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/schema/VRMC_vrm.expressions.expression.schema.json)

For how to set them up in UniVRM, see [Expression settings](/en/univrm1/vrm1_tutorial/expression/).

## preset and custom

Expressions are stored separately in `expressions.preset` (expressions with fixed names) and `expressions.custom` (expressions named per model).
All preset expressions are optional. A custom expression cannot have the same name as a preset.

| Category | preset names |
| --- | --- |
| Emotions | `happy`, `angry`, `sad`, `relaxed`, `surprised` |
| Lip sync | `aa`, `ih`, `ou`, `ee`, `oh` |
| Blink | `blink`, `blinkLeft`, `blinkRight` |
| Look at | `lookUp`, `lookDown`, `lookLeft`, `lookRight` (for models whose [LookAt](/en/vrm1/lookat_firstperson/) `type` is `expression`) |
| Other | `neutral` (for backward compatibility) |

Lip sync, blink, and look at are classified as "procedural". They are expressions whose weight the application is expected to generate automatically.

## Expression properties

| Name | Description | Default |
| --- | --- | --- |
| `morphTargetBinds` | List of bindings to morph targets (see below) | |
| `materialColorBinds` | List of bindings to material colors (see below) | |
| `textureTransformBinds` | List of bindings to texture scale and offset (see below) | |
| `isBinary` | When `true`, values greater than 0.5 become 1.0, and others become 0.0 | `false` |
| `overrideBlink` | Controls the blink weight while this expression's weight is not 0 | `none` |
| `overrideLookAt` | Controls the look at weight while this expression's weight is not 0 | `none` |
| `overrideMouth` | Controls the lip sync weight while this expression's weight is not 0 | `none` |

Applications give expressions values from 0 to 1. The VRM implementation clamps values outside this range.

### morphTargetBind

| Name | Description |
| --- | --- |
| `node` | Index of the node that has the target mesh |
| `index` | Index of the morph target |
| `weight` | Value of the morph target when the expression value is 1 (0 to 1) |

`node`, `index`, and `weight` are all required.

### materialColorBind

| Name | Description |
| --- | --- |
| `material` | Index of the target material |
| `type` | Color to change. `color`, `emissionColor`, `shadeColor`, `matcapColor`, `rimColor`, `outlineColor` |
| `targetValue` | Color when the expression value is 1 (4 components. Ignored if the destination has no fourth component) |

For what each `type` maps to (`baseColorFactor`, `emissiveFactor`, each MToon color), see [MaterialColorBind](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/expressions.md#materialcolorbind) in the official specification.

### textureTransformBind

| Name | Description | Default |
| --- | --- | --- |
| `material` | Index of the target material (required) | |
| `scale` | UV scale when the expression value is 1 | `[1, 1]` |
| `offset` | UV offset when the expression value is 1 | `[0, 0]` |

All textures that use UVs in the target material use the same values.

## override

Procedural expressions are generated automatically, so they may take effect at the same time as other expressions and break the appearance.

- `aa` takes effect together with `happy`, which opens the mouth → the mouth opens too wide
- `blink` takes effect together with `sad`, which closes the eyes → the eyelids go through the cheeks
- `lookRight` takes effect together with `blink` → the eyes go through the eyelids

To prevent this, you can set `overrideBlink`, `overrideLookAt`, and `overrideMouth` for each expression.

| Property | Target expressions |
| --- | --- |
| `overrideBlink` | `blink`, `blinkLeft`, `blinkRight` |
| `overrideLookAt` | `lookUp`, `lookDown`, `lookLeft`, `lookRight` |
| `overrideMouth` | `aa`, `ih`, `ou`, `ee`, `oh` |

| Value | Effect |
| --- | --- |
| `none` | Does nothing |
| `block` | While this expression's weight is greater than 0, sets the target weight to 0 |
| `blend` | Reduces the target weight linearly according to this expression's weight (the target is 0 when the weight is 1) |

A setting on the same kind, such as `overrideBlink` on `blink`, has no effect.
The specification does not define whether override works on custom expressions.

### Example settings

| Expression | Setting | Effect |
| --- | --- | --- |
| `happy` (opens the mouth) | `overrideMouth: "block"` | Stops lip sync while `happy` is shown |
| `sad` (closes the eyes) | `overrideBlink: "blend"` | Weakens blinking as `sad` gets stronger |
| `blink` | `overrideLookAt: "block"` | Stops look at expressions during a blink |

```json
"happy": {
  "morphTargetBinds": [{ "node": 2, "index": 5, "weight": 1.0 }],
  "isBinary": false,
  "overrideBlink": "none",
  "overrideLookAt": "none",
  "overrideMouth": "block"
}
```

### Combining isBinary and override

[About the interaction between override and isBinary](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/expressions.md#interaction-between-override-and-isbinary) in the official specification defines the following (both are MUST).

- When the expression that applies the override is `isBinary`: override with the value after binarization.
  Example: if `happy` is `isBinary: true` and its `overrideBlink` is `block` or `blend`, `blink` is stopped completely while the `happy` value is greater than 0.5, and `blink` is not affected by `happy` while it is 0.5 or less.
- When the expression that receives the override is `isBinary`: if the received effect is greater than 0, stop it completely.
  Example: if `happy`'s `overrideBlink` is `block` or `blend` and `blink` is `isBinary: true`, `blink` becomes 0 if `happy` has any effect at all.

The official specification repository has sample models for checking these combinations ([VRMC_vrm_expressions_isBinary_Overrides](https://github.com/vrm-c/vrm-specification/tree/master/samples/VRMC_vrm_expressions_isBinary_Overrides), [VRMC_vrm_expressions_isBinary_Overridden](https://github.com/vrm-c/vrm-specification/tree/master/samples/VRMC_vrm_expressions_isBinary_Overridden)).

## Changes from legacy VRM 0.x

The BlendShape (`blendShapeMaster`) of VRM 0.x was renamed to Expression in VRM 1.0.
This is because BlendShape refers to the same thing as MorphTarget and was hard to tell apart.

The preset names changed as follows.

|     | VRM 0.x | VRM 1.0 |
| --- | ------- | ------- |
| Joy  | `joy` (`joy` and `fun` are ambiguous) | `happy` |
| Anger  | `angry` | `angry` |
| Sorrow  | `sorrow` (literary) | `sad` |
| Fun  | `fun` (`joy` and `fun` are ambiguous) | `relaxed` |
| Surprise  | (none) | `surprised` (new) |
| A  | `a` | `aa` |
| I  | `i` | `ih` |
| U  | `u` | `ou` |
| E  | `e` | `ee` |
| O  | `o` | `oh` |

Other changes:

- `overrideBlink`, `overrideLookAt`, and `overrideMouth` were added.
- `materialValues` in VRM 0.x was split into `materialColorBinds` and `textureTransformBinds`.
- The morph target weight range changed from 0 to 100 in VRM 0.x to 0 to 1.
