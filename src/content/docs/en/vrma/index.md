---
title: "VRM Animation"
sourcePath: "docs/vrma/index.md"
---
## What is "VRM Animation"?

VRM Animation (VRMA) is a format for describing animations of the humanoid models defined by VRM.

- A single VRM Animation file **can be applied to a variety of VRM models** (for the conditions, see [Compatibility with models](#compatibility-with-models)).
- The format is written in **glTF** and can be handled **across platforms**.
- Through UniVRM, **a standard implementation for reading and writing VRM Animation in Unity is provided.**

The specification is [VRMC_vrm_animation-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/README.md) (Status: Complete).

## Stored information

- **Information that maps each VRM feature to the glTF nodes targeted by the animation** is written in the `VRMC_vrm_animation` extension at the root of the glTF.
  - The actual animation data uses the glTF standard `animations`.
  - This extension is for standalone glTF files that contain only animation, not VRM models. Including this extension in a VRM model (`VRMC_vrm`) file is not intended.
- **Humanoid bone animation** can be described.
  - The extension describes which Humanoid bone each glTF node corresponds to.
  - Implementations are expected to convert rotations so that the bone rotations defined in the animation are properly applied to the target VRM.
- **Expression animation** can be described.
  - Expression weights are stored as the X component of the translation of a glTF node.
  - In addition to the preset expressions defined by VRM, custom expressions can also be applied if an expression with the same name is defined in the target VRM.
- **Look at animation** can be described.
  - The extension specifies a glTF node that holds the look at direction as a rotation.

```json
{
  "extensionsUsed": ["VRMC_vrm_animation"],
  "extensions": {
    "VRMC_vrm_animation": {
      "specVersion": "1.0",
      "humanoid": {
        "humanBones": {
          "hips": { "node": 0 },
          "spine": { "node": 1 }
          // ...
        }
      },
      "expressions": {
        "preset": {
          "aa": { "node": 59 },
          "blink": { "node": 61 }
        }
      },
      "lookAt": {
        "node": 64,
        "offsetFromHeadBone": [0.0, 0.06, 0.0]
      }
    }
  },
  "animations": [
    // glTF 標準のアニメーション
  ]
}
```

`humanoid`, `expressions`, and `lookAt` can all be omitted.

## How to identify files of the final version

- In a final version (1.0) file, `extensions.VRMC_vrm_animation.specVersion` at the root of the glTF is `"1.0"`.
- While the specification was being developed, there were applications that supported the draft specification ([VRMA supported applications](/en/showcase/?flags=2)). Applications that support the draft may behave differently from the final version.
- The specification does not define a file extension. UniVRM (checked against the v0.131.5 source) uses `.vrma` and exports in glb format.

## Compatibility with models

VRM Animation is intended to be applied to VRM models expressed with `VRMC_vrm` (VRM 1.0).
So that it can be applied to any model, the specification defines the following.

| Target | Rule |
| --- | --- |
| Humanoid structure | Bone names and structure follow [humanoid](/en/vrm1/humanoid/) in `VRMC_vrm`. VRM's required bones are also required on the animation side |
| Initial pose | Humanoid bone nodes are in the [VRM T-pose](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.md) when no animation is applied |
| Bone animation | Must not include scale. Translation only for `hips` |
| Eye bones | `leftEye` and `rightEye` cannot have animation (look at is expressed with LookAt) |
| Expressions | Follow the expression definitions of `VRMC_vrm`. `lookUp`, `lookDown`, `lookLeft`, and `lookRight` cannot have animation. Weights are handled within 0 to 1 |
| Look at | The rotation of the specified node is converted to yaw (around the Y axis) and pitch (around the X axis) |
| Multiple animations | In principle, the first animation in `animations` is used (supporting multiple is not required) |

If the bone rotations in the T-pose (rest rotations) or the presence of optional bones differ between the animation and the model, copying the bone rotation values as is does not produce the same pose.
Because VRM 1.0 allows any rest rotation, the implementation that applies the animation converts the pose.
The conversion method is in [About pose data compatibility](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/how_to_transform_human_pose.md) in the specification.

![img](../../api/humanoid/ControlRig.png)

:::tip[You can convert non-normalized skeletons and motions]

In UniVRM, the ControlRig performs this conversion ([Vrm10RuntimeControlRig](/en/api/humanoid/Vrm10RuntimeControlRig/)).

:::

## What you can do with VRM Animation

With VRM Animation, animations for humanoid models can be **used across applications and models.**

For example, the following uses are envisioned.

- Create animations with authoring tools that support VRM Animation
- Use animations recorded with motion capture in various applications
- Play created animations in streaming apps and photo/video apps
- Bring created animations into the metaverse and play them, and share them with other users to use together
- Load VRM Animation files in a game engine and use them in game development and the like

## Using it in UniVRM

UniVRM's VRM-1.0 (`com.vrmc.vrm`) supports VRM Animation.

| What you want to do | Page |
| --- | --- |
| Load a VRM Animation and play it on a VRM model (minimal example) | [Runtime Vrma](/en/api/humanoid/runtime_vrma/) |
| Import `.vrma` into the Unity editor, or load it at runtime | [VRM-Animation import](/en/vrma/univrm-vrma/vrma-import/) |
| Create `.vrma` from BVH and the like | [VRM-Animation export](/en/vrma/univrm-vrma/vrma-export/) |
| See a sample | [SimpleVrma](/en/api/sample/vrm10/SimpleVrma/) |

For supported applications, see [VRMA supported applications (ShowCase filter)](/en/showcase/?flags=2).

## Specification

- [VRMC_vrm_animation-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/README.md)
- [About pose data compatibility](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/how_to_transform_human_pose.md)
