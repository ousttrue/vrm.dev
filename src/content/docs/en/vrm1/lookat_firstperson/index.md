---
title: "lookat & firstperson"
sourcePath: "docs/vrm1/lookat_firstperson.md"
---
In VRM 1.0, look at control (`VRMC_vrm.lookAt`) and the first-person display settings (`VRMC_vrm.firstPerson`) became separate items.
In legacy VRM 0.x, both were combined in `firstPerson`.

## LookAt

Specification: [VRMC_vrm.lookAt (lookAt.ja.md)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/lookAt.md)

`lookAt` is the setting that points the model's eyes in a given direction.
The gaze is expressed as a horizontal angle (Yaw) and a vertical angle (Pitch) in the LookAt space. Both eyes face the same direction (cross-eyes and the like cannot be expressed).

| Name | Description |
| --- | --- |
| `type` | `bone` (rotates the `leftEye` and `rightEye` bones) or `expression` (changes the weight of the `lookUp`, `lookDown`, `lookLeft`, and `lookRight` expressions) |
| `offsetFromHeadBone` | Position of the LookAt space origin relative to the `head` bone (roughly between the eyes) |
| `rangeMapHorizontalInner` | Range of eye movement horizontally inward |
| `rangeMapHorizontalOuter` | Range of eye movement horizontally outward |
| `rangeMapVerticalDown` | Range of eye movement downward |
| `rangeMapVerticalUp` | Range of eye movement upward |

When `type` is `expression`, a single expression moves both eyes, so there is no distinction between inward and outward, and `rangeMapHorizontalOuter` is used for the horizontal direction.
For the look at expressions, see [expression](/en/vrm1/expression/).

### LookAt space and HMD position

The origin of the LookAt space is the `head` bone position offset by `offsetFromHeadBone`, and it follows the movement of the `head` bone.
The forward direction is +Z in the model space of the initial pose, regardless of how the `head` bone is rotated.

The specification states that `offsetFromHeadBone` is also intended as the position of a VR HMD, and can be used to get and apply the first-person viewpoint position.
UniVRM also uses the same setting for both the LookAt reference position and the VR HMD position ([LookAt settings](/en/univrm1/vrm1_tutorial/lookat/)).
For models without `offsetFromHeadBone`, each implementation is recommended to use an appropriate value.

### RangeMap

These settings convert Yaw and Pitch into eye rotation or expression weight. Each rangeMap has two values.

| Name | Description |
| --- | --- |
| `inputMaxValue` | Upper limit of the input angle (degrees). 0 to 180. Larger angles are treated as the upper limit |
| `outputScale` | Output when the input is `inputMaxValue`. For `bone`, the eye bone angle (degrees); for `expression`, the expression weight |

The output is proportional to the absolute value of the angle.

```
output = min(abs(角度), inputMaxValue) / inputMaxValue * outputScale
```

For example, with the `bone` type, `inputMaxValue` of 90, and `outputScale` of 10, when the target is 45 degrees from the front, the eye bones rotate 5 degrees.
For the case where `inputMaxValue` is 0, and for how rangeMaps are used for the left and right eyes, see [RangeMap](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/lookAt.md#rangemap) in the specification.

## FirstPerson

Specification: [VRMC_vrm.firstPerson (firstPerson.ja.md)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/firstPerson.md)

`firstPerson` is the setting that separates mesh display between the HMD camera (first-person camera) and other cameras when the model is used as an avatar in VR.
Because the first-person camera is placed inside the head, meshes such as the face and hair are hidden so that they do not block the view.

In `firstPerson.meshAnnotations`, specify a display type (`type`) for each node that has a mesh (`node`).

| `type` | First-person camera | Other cameras | Example use |
| --- | --- | --- | --- |
| `thirdPersonOnly` | Hidden | Shown | Things that block the view, such as the face, eyes, head, hair, and hats |
| `firstPersonOnly` | Shown | Hidden | Things shown only to the user (do not use unless you have a special purpose) |
| `both` | Shown | Shown | Things that do not need separate rendering |
| `auto` | | | Splits the mesh into the head part (`thirdPersonOnly`) and the rest (`both`) |

With `auto`, triangles that contain vertices weighted to the `head` bone or its descendant bones are separated as the head part.
Meshes not listed in `meshAnnotations`, and all meshes in models without `firstPerson`, are treated as `auto`.

For where to place the first-person camera, see [LookAt space and HMD position](#lookat-space-and-hmd-position) above.

## Implementation example in UniVRM

The following was checked with UniVRM v0.131.5.

- Look at: Set `LookAtTargetType` of `Vrm10Instance` to `SpecifiedTransform` and set a Transform to `LookAtTarget`, and the model looks at that position. With `YawPitchValue`, give the angles directly with `Vrm10Instance.Runtime.LookAt.SetYawPitchManually(yaw, pitch)`. For the settings screen, see [LookAt settings](/en/univrm1/vrm1_tutorial/lookat/).
- You can get the origin of the LookAt space (`head` bone + `offsetFromHeadBone`) with `Vrm10Instance.Runtime.LookAt.LookAtOriginTransform`.
- First-person display: [`vrm-1.0` FirstPerson](/en/api/firstperson/vrm1_firstperson/) (layer and camera settings), [VRM10FirstPersonSample](/en/api/sample/vrm10/VRM10FirstPersonSample/), [FirstPerson settings](/en/univrm1/vrm1_tutorial/firstperson/)

## Changes from legacy (VRM-0.x)

- The look at settings were separated from `firstPerson` and became `lookAt`.
- `firstPersonBone` in 0.x was removed, and the reference is now fixed to the `head` bone.
- `firstPersonBoneOffset` in 0.x became `lookAt.offsetFromHeadBone`. In 0.x, `firstPersonBone` + `firstPersonBoneOffset` served as both the first-person position and the look at reference position; in 1.0, `offsetFromHeadBone` also serves as both.
- The curve (`curve`) held by the 0.x range settings (degreeMaps such as `lookAtHorizontalInner`) was removed, and only linear conversion remains. The degreeMap's `xRange` and `yRange` correspond to the rangeMap's `inputMaxValue` and `outputScale`.
- The target of `meshAnnotations` changed from a mesh index in 0.x to the index of a node that has a mesh.
