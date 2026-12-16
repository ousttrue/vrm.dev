---
title: "VRM features and contents"
sourcePath: "docs/vrm/vrm_features.md"
---
When handling **"(3D models of) characters and humanoid avatars"** in VR (Virtual Reality), VTubing, and so on, you previously had to develop your own system or make fine adjustments for each application and each piece of 3D model data.

- Formats for 3D model data are more complex than necessary, or lack necessary information.
  - Since they can store anything, you have to check how the data is stored in each file.
  - From the viewpoint of "using it as an avatar", necessary information is missing.
- Game engines usually assume that models are imported when building assets, and often do not expect them to be loaded at runtime.

:::note
"FBX files", which many tools support, can or cannot be read depending on the file. Many of you have probably worried about which application, and which version of it, exported a given FBX.
:::

As avatar expression in VR rapidly grows, if this situation continues, application developers and 3D model creators will have to do the same work two or three times.
To improve this situation, we narrowed the target to "**humanoid** characters and avatars", unified the differences between model data,
and defined a format that can be loaded at runtime from a single file and used right away.

:::note["VRM" proposes a **"platform-independent 3D avatar file format"**.]
:::

## Portability

- ❗ Textures and materials are in separate files. Absolute paths are written.
- ❗ It is a zip. Character encoding, folder structure.
- ✅ Everything, including textures and materials, is packed into one file and can be **easily loaded at runtime**. ➡️ It is based on [glb](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#glb-file-format-specification).

## Unify model information

- ✅ In addition to the title and author name, it can contain a thumbnail and **license information specialized for avatars, suited to the VR era**. ➡️ [Meta](/en/vrm/meta/)

## Unify the coordinate system

The "conventions" differ depending on the creator of the 3D model and the modeling tool used, so the state of the data differs in each case.

- ❗ Coordinate system (right-handed, left-handed, Z-UP, Y-UP etc)
- ❗ Scale (m, mm, cm, inch etc)
- ✅ Right-handed Y-UP
- ✅ Meters

:::note[It conforms to the glTF specification.]
[3.4. Coordinate System and Units](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#coordinate-system-and-units)
:::

## Unify model control

You can control three things: pose, expression, and look at.

:::note
➡️ Related to this, there is [VRM Animation](/en/vrma/).
It can store three things: pose, expression, and look at.
:::

### Unify motion control

- ❗ Various ways to set up bones (how bones are identified (named), parent-child relations, rigs)
- ❗ Various initial poses (A-Pose, T-Pose, facing Z-, facing Z+)
- ✅ A humanoid is defined, so you can play motions such as motion capture.
- ✅ T-Pose facing Z+

To unify motions, the skeleton also has to be unified to some extent.
The specification centers on the standard humanoid bone structure and the T-Pose initial pose.

:::note[vrm-1.0 update]
In vrm-0.x, the model faced Z- so that right is +X.
In vrm-1.0, the specification changed and the model faces Z+.

In vrm-0.x, the model had to be **normalized in the T-Pose**.
In vrm-1.0, the restriction was relaxed, and being in the T-Pose is the requirement.
:::

### Unify expression control

- ❗ How expressions are represented (Morph, Bone, TextureUV, how they are identified (named), granularity (joy, anger, sorrow, fun; deformation per face part (left mouth corner up)))
- ✅ Standard face controls such as "joy, anger, sorrow, fun", "blink", and "a, i, u, e, o" are defined, so you can do the following.
  - Select an expression by user input
  - Lip sync from voice
  - Random blinking
  - Assign facial capture
  - ➡️ [BlendShape](/en/univrm/blendshape/univrm_blendshape/)

:::note[vrm-1.0 update]
In vrm-1.0, surprise was added to joy, anger, sorrow, and fun.
:::

### Unify look at control

- ✅ Three types of look at control are supported.
  - ➡️ [Look at with bones](/en/univrm/lookat/lookat_bone/)
  - ➡️ [Look at with BlendShape](/en/univrm/lookat/lookat_blendshape/)
  - ➡️ [Look at with TextureUV](/en/univrm/lookat/lookat_uv/)

## Unify materials

- ✅ Three types of materials (shaders) are supported.
  - ➡️ [PBR](/en/univrm/shaders/univrm_standard/) (glTF compliant)
  - ➡️ [Unlit](/en/univrm/shaders/univrm_unlit/) (glTF compliant)
  - ➡️ [MToon](/en/univrm/shaders/shader_mtoon/)

## Unify automatic elements such as SpringBone

- ✅ For things like a character's hair, there is a standard "SpringBone" implementation that does not depend on a physics engine.
  - ➡️ [SpringBone](/en/univrm/springbone/univrm_secondary/)

:::note[vrm-1.0 update]
In vrm-1.0, constraint was added.
:::

## Unify VR settings

- ❗ Where exactly is the HMD on the avatar to achieve a first-person view?
- ❗ You want to hide the avatar's head from the first-person view. Specifically, which parts should be hidden?
- ✅ There is **"information for reproducing the first-person view"** for using avatars in VR.
  - ➡️ [FirstPerson](/en/univrm/firstperson/univrm_firstperson/)

:::note[vrm-1.0 update]
In vrm0.x, the look at reference position and the HMD were separate.
In vrm-1.0, they are shared (the exact HMD position cannot be specified).
:::
