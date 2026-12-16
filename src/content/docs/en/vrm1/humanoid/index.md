---
title: "VRMC_vrm: humanoid"
sourcePath: "docs/vrm1/humanoid.md"
---
`VRMC_vrm.humanoid` assigns parts of the human body (humanoid bones) to glTF nodes.
It is required for VRM 1.0 models.
Expressions, look at, animation ([VRM Animation](/en/vrma/)), and so on use this assignment to move the model.

This page summarizes the key points of the official specification.
The normative documents are [humanoid.ja.md](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/humanoid.md) and [tpose.ja.md](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.md) of the official specification.

## How to write it

In `humanBones`, use the bone name as the key and write the index of the corresponding node.

```json
{
  "extensions": {
    "VRMC_vrm": {
      "specVersion": "1.0",
      "humanoid": {
        "humanBones": {
          "hips": { "node": 1 },
          "spine": { "node": 2 },
          "head": { "node": 5 }
          // 省略
        }
      }
    }
  }
}
```

- Do not assign the same humanoid bone to multiple nodes.
- Coordinates are in meters (following glTF). The model faces +Z ([vrm-1.0 glTF storage details](/en/vrm/gltf/vrm10_details/)).

## Required and optional bones

VRM 1.0 has the following 15 required bones.

| Part | Required bones |
| --- | --- |
| Torso | `hips`, `spine` |
| Head | `head` |
| Legs | `leftUpperLeg`, `leftLowerLeg`, `leftFoot`, `rightUpperLeg`, `rightLowerLeg`, `rightFoot` |
| Arms | `leftUpperArm`, `leftLowerArm`, `leftHand`, `rightUpperArm`, `rightLowerArm`, `rightHand` |

All others are optional.

| Part | Optional bones |
| --- | --- |
| Torso | `chest`, `upperChest`, `neck` |
| Head | `leftEye`, `rightEye`, `jaw` |
| Legs | `leftToes`, `rightToes` |
| Arms | `leftShoulder`, `rightShoulder` |
| Fingers | Thumb `Metacarpal`, `Proximal`, `Distal`; index, middle, ring, and little fingers `Proximal`, `Intermediate`, `Distal` (both left and right. Examples: `leftThumbMetacarpal`, `rightIndexIntermediate`) |

`leftEye` and `rightEye` are used by models that move their gaze with bones (models whose [lookAt](/en/vrm1/lookat_firstperson/) `type` is `bone`).

## Hierarchy constraints

Each humanoid bone has a fixed parent bone.
They form the following parent-child relationships with `hips` as the root (bones in parentheses are optional).

```txt
root（ヒューマノイドボーンではないノード）
└ hips
   ├ spine
   │  └ (chest)
   │     └ (upperChest)
   │        ├ (neck)
   │        │  └ head
   │        │     ├ (leftEye)、(rightEye)、(jaw)
   │        ├ (leftShoulder)
   │        │  └ leftUpperArm ─ leftLowerArm ─ leftHand ─ (指)
   │        └ (rightShoulder)
   │           └ rightUpperArm ─ rightLowerArm ─ rightHand ─ (指)
   ├ leftUpperLeg ─ leftLowerLeg ─ leftFoot ─ (leftToes)
   └ rightUpperLeg ─ rightLowerLeg ─ rightFoot ─ (rightToes)
```

- If an optional parent bone is missing, the next bone up becomes the parent. For example, if there is no `chest` or `upperChest`, the parent of `neck` and `leftShoulder` is `spine`.
- Some bones can be present only if their parent bone is present. `upperChest` can be present only when `chest` exists. The second and third finger joints (the thumb's `Proximal` and `Distal`, and the other fingers' `Intermediate` and `Distal`) also require their parent joints.
- Nodes that are not humanoid bones may sit between humanoid bones (for example, another node between `UpperLeg` and `LowerLeg`).
- Normally, only `hips` translates, and the other bones only rotate.

Guidelines for the position of each bone (`hips` at the crotch, `leftLowerLeg` at the knee, and so on) are in the [list of humanoid bones](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/humanoid.md#list-of-humanoid-bones) of the official specification.

## Initial pose (VRM T-pose)

VRM 1.0 models are stored in the pose defined by the [VRM T-pose](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.md) of the official specification.
It is a pose in which the model stands straight and raises only the arms straight out to the sides, forming a T.
The main rules are as follows (all axes are global-space axes).

- Visually face +Z and stand straight, symmetric left and right around X: 0. The toes also point toward +Z
- Align the visual ground contact (such as the soles of shoes) with Y: 0
- Extend the arms and hands along the X axis, parallel to the ground. Palms face -Y, and the nails of the four fingers face +Y
- Extend the thumb parallel to the ground, in the direction halfway (45 degrees) between the X axis and the +Z axis
- If there are shoulder bones, the shoulders are relaxed and in their lowest position
- The scale of every node is a positive uniform scale (the same positive value on all three axes)

## Normalization is no longer required

Legacy VRM 0.x required every bone to have no rotation (no rest rotation) in the T-pose.
When exporting VRM 0.x, UniVRM removed rotation and scale from the hierarchy and rebuilt the meshes. This is called "normalization".

VRM 1.0 removes this rest rotation constraint.
As long as the model satisfies the VRM T-pose above, each node may have any rotation in its rest state.
You can store the bones in the orientation created by the modeling tool.

On the other hand, if you copy local bone rotation values directly between models, they do not produce the same pose.
When exchanging poses between models with different rest rotations, convert them to differences from the T-pose.
The conversion method is in [About compatibility of pose data](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/how_to_transform_human_pose.md) of the official specification.
In UniVRM, the ControlRig performs this conversion ([Vrm10RuntimeControlRig](/en/api/humanoid/Vrm10RuntimeControlRig/)).

## Changes from legacy VRM 0.x

### Required bones

| Bone | VRM 0.x | VRM 1.0 |
| --- | --- | --- |
| neck | Required | Optional |
| chest | Required | Optional |
| head, hips, spine | Required | Required |
| left/right UpperArm, LowerArm, Hand | Required | Required |
| left/right UpperLeg, LowerLeg, Foot | Required | Required |

### Thumb bone names

The names of the thumb joints changed.
When UniVRM converts VRM 0.x to VRM 1.0, it maps them as follows.

| VRM 0.x | VRM 1.0 |
| --- | --- |
| `leftThumbProximal` | `leftThumbMetacarpal` |
| `leftThumbIntermediate` | `leftThumbProximal` |
| `leftThumbDistal` | `leftThumbDistal` |

The same applies to the right hand (`rightThumb…`).

### Removed properties

The following properties were removed (they were recorded in `VRMHumanoidDescription` in VRM 0.x but were not used).

- armStretch
- legStretch
- upperArmTwist
- lowerArmTwist
- upperLegTwist
- lowerLegTwist
- feetSpacing
- hasTranslationDoF

## Related pages

- [VRM-1.0](/en/vrm1/): list of VRM 1.0 extensions
- [Changes in VRM-1.0](/en/vrm1/changed/)
- [vrm-1.0 glTF storage details](/en/vrm/gltf/vrm10_details/): model orientation (+Z forward) and converting the orientation from VRM 0.x
- [VRM Animation](/en/vrma/): animation for humanoid bones
