---
title: "SpringBone settings"
sourcePath: "docs/univrm1/vrm1_tutorial/springbone/index.md"
---
SpringBone is a feature that makes hair, clothes, accessories, and so on sway.
The fields are defined in [VRMC_springBone](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.md) in the official specification. For an explanation of the specification, see [VRMC_springBone](/en/vrm1/springbone/).

:::note[Verified version]

Component names, field names on screen, and default values are checked against the UniVRM v0.131.5 source.
The images show the legacy screen. In v0.131.5, the Springs and ColliderGroups lists are edited in separate windows, not in the `Vrm10Instance` Inspector (see below).

:::

## Structure

VRM-1.0 SpringBone consists of the following elements.

| Element | How UniVRM holds it | Description |
|------|-----------------|------|
| Joint | `VRM10SpringBoneJoint` attached to the node to sway | Parameters for how it sways |
| Spring | One item in the Springs of `Vrm10Instance` | A sequence of Joints continuing from parent to child (`Joints`), the ColliderGroups it collides with (`ColliderGroups`), and `Center` |
| Collider | `VRM10SpringBoneCollider` attached to the node where the collision shape is placed | Collision shape such as a sphere or capsule |
| ColliderGroup | `VRM10SpringBoneColliderGroup` attached to an object in the model | A group of Colliders. A Spring specifies what it collides with in units of these |

Joints, Colliders, and ColliderGroups are attached as components, while which Joints form a single Spring and in what order, and which ColliderGroups are exported, are registered in `Vrm10Instance`.

## Where to configure Springs

In the Inspector of the `Vrm10Instance` attached to the root of a VRM-1.0 model, there are two buttons under `SpringBone`.

| Button | Window it opens | What it edits |
|--------|-------------|------------|
| `Springs` | `VRM10Springs` | The list of Springs |
| `ColliderGroups` | `VRM10ColliderGroups` | The list of ColliderGroups to export |

Both windows show the list on the left and the contents of the selected item on the right. Use `+` and `-` below the list to add and remove items.
When you select a Spring in `VRM10Springs`, a line connecting that Spring's Joints is shown in red in the Scene view.

## Adding a Spring to Springs

![spring_empty](../../../../univrm1/vrm1_tutorial/springbone/vrm1_spring_empty.jpg)

Press `+` below the list in the `VRM10Springs` window to add a Spring.
The right side shows the `Name`, `Collider Groups`, `Joints`, and `Center` of the selected Spring.
Giving `Name` a name that tells which swaying part it is, such as `前髪` (bangs) or `スカート前` (front of skirt), makes it easier to find later.

![spring_add](../../../../univrm1/vrm1_tutorial/springbone/vrm1_spring_add.jpg)

This image shows the legacy screen (the list inside the `Vrm10Instance` Inspector).

### Attaching Joint components

![spring_add_joint](../../../../univrm1/vrm1_tutorial/springbone/vrm1_spring_add_component_joint.jpg)

1. Select the root bone of the chain you want to sway, and attach `VRM10SpringBoneJoint` with `Add Component`
2. From the ⋮ menu at the top right of the attached `VRM10SpringBoneJoint` (the component's context menu), choose `Add joints`. It follows the first child (`GetChild(0)`) from that bone and attaches `VRM10SpringBoneJoint` down to the end. The parameters are copied from the root Joint

If there are multiple children, `Add joints` follows only the first child. Make branching parts separate Springs.

### Adding Joints to a Spring

In the Spring's `Joints`, list the Joints in order from the root to the end.
`Joints[n]` must be the parent (or an ancestor) of `Joints[n+1]`.

After putting the root Joint in `Joints`, running `Add joints` on that Joint adds its descendant Joints in order after it.

:::caution[Joints not registered in a Spring]

![spring_joint_isolated](../../../../univrm1/vrm1_tutorial/springbone/vrm1_spring_isolated_joint.jpg)

Even if you attach `VRM10SpringBoneJoint`, it does not sway unless it is in the `Joints` of some Spring.
In this case, the Joint's Inspector shows `This joint not belongs any spring` (the image shows the legacy display).
Add it to a Spring's `Joints` in the `VRM10Springs` window.

![spring_register_joint](../../../../univrm1/vrm1_tutorial/springbone/vrm1_spring_register_joint.jpg)

:::

:::note[The last Joint]

The last Joint of a Spring is used only as the "tip" that determines the rotation of the Joint before it, and its own parameters are not used.
The Inspector shows `末端 joint です。下記の設定は使用されません。` (This is the end joint. The settings below are not used.).
If you also want the last bone to sway, add an empty node beyond it and make that the last Joint.

:::

Do not put the same Joint in multiple Springs (the specification prohibits it).

### Setting Center on a Spring

A Spring has a field called `Center`. When set, the sway is calculated relative to that node.
Use it to keep the model from swaying too much when the whole model moves.
For details, see [Suppressing sway with center](/en/univrm1/vrm1_tutorial/springbone/center/).

## SpringBone Colliders

### Attaching Collider components

![spring_add_collider](../../../../univrm1/vrm1_tutorial/springbone/vrm1_spring_add_component_collider.jpg)

Attach `VRM10SpringBoneCollider` to the bones of body parts that swaying parts should not pass through, such as the head, chest, arms, and legs.

| Field | Description |
|------|------|
| `Collider Type` | `Sphere`, `Capsule`. There are also `Plane`, and `SphereInside` and `CapsuleInside` (which confine to the inside) |
| `Offset` | Center of the sphere or start point of the capsule. In the bone's local coordinates |
| `Radius` | Radius (0–1) |
| `Tail` | End point of the capsule. In the bone's local coordinates (for `Capsule` and `CapsuleInside`) |
| `Normal` | Normal of the plane (for `Plane`) |

`Plane`, `SphereInside`, and `CapsuleInside` are exported as the extension [VRMC_springBone_extended_collider](/en/vrm1/springbone/extended_collider/).
For applications that do not support the extension, UniVRM (v0.131.5) also exports a substitute shape (fallback). `Plane` becomes a sphere of radius 1000 placed behind the plane, but `SphereInside` and `CapsuleInside` become a sphere of radius 0 placed where it does not collide, so applications that do not support the extension have no collision for them.

Pressing the `Drag offset` or `Drag tail` button in the Inspector lets you move the position with a handle in the Scene view (finish with `Drag end`).
`Fit head-tail capsule` under `utility` makes a capsule that covers this bone up to its first child bone.

### Attaching ColliderGroup components

![spring_add_collidergroup](../../../../univrm1/vrm1_tutorial/springbone/vrm1_spring_add_component_collidergroup.jpg)

Attach `VRM10SpringBoneColliderGroup` to an object in the model, and set `Name` and the Colliders to group in `Colliders`.
Group them by the area each swaying part should collide with, such as "head", "body", and "left arm".

### Registering in ColliderGroups

![spring_collidergroups](../../../../univrm1/vrm1_tutorial/springbone/vrm1_spring_collidergroups.jpg)

Register ColliderGroups in the list of the `VRM10ColliderGroups` window, opened with the `ColliderGroups` button of `Vrm10Instance`.

- When you import a VRM, the ColliderGroups in the VRM are registered automatically (imported ColliderGroups are attached to `secondary` under the root)
- Add ColliderGroups you create yourself to this list with `+`. On export, only the ColliderGroups in this list are exported; ColliderGroups not in the list are ignored even if a Spring references them

### Adding ColliderGroups to a Spring

![spring_spring_collidergroups](../../../../univrm1/vrm1_tutorial/springbone/vrm1_spring_spring_collidergroups.jpg)

Select a Spring in the `VRM10Springs` window, and put the ColliderGroups that Spring collides with in `Collider Groups`.

## Joint parameters

Set them in `Joint Settings` in the `VRM10SpringBoneJoint` Inspector.

| Field | Name in the specification | Default | Description |
|------|-----------|-------|------|
| `Stiffness Force` | `stiffness` | 1.0 | Force that returns to the original direction (stiffness). 0 or more. The larger it is, the less it sways and the faster it returns |
| `Gravity Power` | `gravityPower` | 0 | Strength of gravity. The larger it is, the more it hangs in the `Gravity Dir` direction |
| `Gravity Dir` | `gravityDir` | (0, -1, 0) | Direction of gravity |
| `Drag Force` | `dragForce` | 0.4 | Deceleration (0–1). The larger it is, the sooner the sway settles. The smaller it is, the longer it keeps swaying from inertia |
| `Joint Radius` | `hitRadius` | 0.02 | Radius of the collision sphere (meters) |

The sliders range from 0 to 4 for `Stiffness Force`, 0 to 2 for `Gravity Power`, and 0 to 0.5 for `Joint Radius`, but you can enter values beyond these ranges in the number field on the right.

In the specification's calculation (reference implementation), the tip position in the next frame is determined by "inertia (`1 - dragForce` times) + the force returning to the original direction (`stiffness`) + gravity (`gravityDir × gravityPower`)".
Collision is checked at the position of the Joint's tip (the next Joint), by testing whether a sphere of `Joint Radius` overlaps a Collider.
When you select a Joint, a yellow sphere the size of the previous Joint's `Joint Radius` is shown at that position in the Scene view.

`AngleLimit Settings (1.0-draft)` limits the range in which a Joint can rotate (`VRMC_springBone_limit`).
As the Inspector shows, it is a draft specification and may change.

## Adjustment order and how to check

If you change values in a Joint or Collider Inspector during Play, the change is reflected in the sway immediately.
However, changes made during Play are reverted when you stop Play, so enter the values you decided on again after stopping Play.

Adjusting in the following order makes it easier to isolate causes.

1. **Check the structure**: select a Spring in `VRM10Springs` and check that the line shown in the Scene view is the intended chain. Also check that there are no unregistered Joints (`This joint not belongs any spring`)
2. **Decide the sway with gravity at 0**: press Play with `Gravity Power` left at 0, move and rotate the model's root in the Scene view, and adjust `Stiffness Force` (how strongly it returns) and `Drag Force` (how quickly it settles)
3. **Decide how it hangs**: if you want hair or a skirt to hang under gravity, raise `Gravity Power` little by little. If it hangs too much, revisit the balance with `Stiffness Force`
4. **Adjust collision**: adjust the Collider positions and `Radius`, and the Joint `Joint Radius`, and put ColliderGroups in the Spring. Move the body and check that swaying parts do not sink into the body, or conversely float too far from it
5. **Check the sway when moving**: if the model sways too much when the whole model moves quickly, set `Center` ([Suppressing sway with center](/en/univrm1/vrm1_tutorial/springbone/center/))

Finally, export with `VRM1` - `Export VRM 1.0...` and check that the re-imported prefab sways the same way.
For models loaded at runtime, you can also check with [VRM10Viewer](/en/api/sample/vrm10/VRM10Viewer/).

## Related

- [VRMC_springBone (official specification)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.md)
- [VRMC_springBone](/en/vrm1/springbone/)
- [Suppressing sway with center](/en/univrm1/vrm1_tutorial/springbone/center/)
- [IVrm10SpringBoneRuntime](/en/api/springbone/vrm1/IVrm10SpringBoneRuntime/) (API for operating SpringBone at runtime)
