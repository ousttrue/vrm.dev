---
title: "OpenXR"
sourcePath: "docs/vrma/openxr.md"
---
OpenXR's `XR_EXT_hand_tracking` and `XR_FB_body_tracking` extensions are Humanoid.
Also, the rotation of each joint in the `T-Pose` is defined.

You can connect `OpenXR` as motion input to the ControlRig of `vrm-1.0`.

https://github.com/ousttrue/OpenXR_VRM1

:::caution[Experimental example]
This page introduces an experimental example of driving a VRM-1.0 model with OpenXR tracking. Neither the VRM specification nor the VRM Animation specification defines anything about OpenXR.
UniVRM (v0.131.5) only has the tables of initial rotations of each joint listed below; it does not include any processing to get tracking values from OpenXR. Getting them is done on the application side.
:::

## Target extensions and UniVRM support

UniVRM has a table for each extension in `Packages/VRM10/Runtime/ControlRig/InitialRotations/`.
Each is the rotation of each bone (`IReadOnlyDictionary<HumanBodyBones, Quaternion>`) when the joints of that extension are fitted to the VRM-1.0 [T-Pose](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.md).

| Extension | UniVRM table | Bones in the table |
| --- | --- | --- |
| `XR_EXT_hand_tracking` | `UniVRM10.XR_EXT_hand_tracking.InitialRotations` | Left and right `Hand` and each finger |
| `XR_FB_body_tracking` | `UniVRM10.XR_FB_body_tracking.InitialRotations` | `Hips` to `Head`, left and right shoulder, upper arm, forearm, `Hand`, and each finger (no legs) |

- OpenXR is right-handed and Unity is left-handed. The tables apply to OpenXR joint values converted to Unity coordinates by **flipping the Z axis**.
- The mapping between OpenXR joints and `HumanBodyBones` is not included in UniVRM. Provide it on the application side.

## Setting the ControlRig

The control bones of the [ControlRig](/en/api/humanoid/Vrm10RuntimeControlRig/) are bones that have no rotation (identity rotation) in the T-Pose.
Therefore, the rotation to set on a control bone is the joint rotation (with the Z axis flipped) with the table's initial rotation removed (multiplied on the right by the inverse of the initial rotation).
When setting the control bone's `localRotation`, convert it to local by multiplying on the left by the inverse of the parent control bone's rotation.

- The ControlRig is created only when `ControlRigGenerationOption.Generate` (the default) is specified for runtime loading. Get a control bone with `vrm.Runtime.ControlRig.GetBoneTransform(bone)`.
- The rotations you set are transferred to the model's bones in `Vrm10Runtime.Process()` (by default, in `LateUpdate` of `Vrm10Instance`) ([Vrm10Runtime](/en/api/runtime-import/UniVRM10_Vrm10Runtime/)).
- Aligning the reference spaces (the OpenXR reference space and the position and orientation of the model's root) is done on the application side.

:::note[Verified version]
Checked against the UniVRM v0.131.5 source (`Runtime/ControlRig/InitialRotations/XR_EXT_hand_tracking.cs`, `XR_FB_body_tracking.cs`, `Runtime/Components/Vrm10Runtime/ControlRig/Vrm10ControlBone.cs`). The OpenXR runtime environment (supported runtimes and devices) and the contents of the external repository above have not been checked. Before use, check the support status of each extension with the distributor of your OpenXR runtime.
:::

## Related pages

- [Vrm10RuntimeControlRig](/en/api/humanoid/Vrm10RuntimeControlRig/): How the ControlRig works, and an example of copying poses
- [Humanoid](/en/api/humanoid/): Choosing among ways to manipulate poses
- [VRM Animation](/en/vrma/)
