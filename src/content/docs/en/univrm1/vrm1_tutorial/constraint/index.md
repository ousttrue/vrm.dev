---
title: "Constraint Settings"
sourcePath: "docs/univrm1/vrm1_tutorial/constraint.md"
---
A constraint rotates one node (Destination) to follow the rotation of another node (Source).
It is intended for moving helper bones along with the motion of humanoid bones, such as arm twist bones and sleeves.
The properties are defined in the official specification [VRMC_node_constraint](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.md).

Component names and property names are checked against the UniVRM v0.131.5 source.

## Three types of constraints

VRM-1.0 has the following three types of constraints. In UniVRM, each is a separate component.

| Type | Component | Behavior | Intended use |
|------|--------------|------|------------|
| Roll | `Vrm10RollConstraint` | Transfers only the part of the Source rotation around one axis | Arm and leg twist bones |
| Aim | `Vrm10AimConstraint` | Points the specified axis of the Destination toward the Source | Clothing sleeves |
| Rotation | `Vrm10RotationConstraint` | Transfers the (local) rotation of the Source as is | Sub-arms |

Add the component to the constrained object (Destination).
By specification, a node can have only one constraint. Do not add constraints of different types to the same object.

## Common properties

| Property | Description |
|------|------|
| `Source` | The node the rotation comes from. Required |
| `Weight` | 0 to 1. The interpolation (slerp) ratio from the rest rotation of the Destination to the rotation determined by the constraint. Default 1 |

`Source` has the following conditions.

- It must not be the Destination itself
- It must not create a circular dependency in combination with other constraints
- It must be a node under the model (the object with `Vrm10Instance`). This is because it refers to a node in the exported VRM

If `Source` is left empty, the constraint is not processed at runtime, and export fails (in v0.131.5 it throws an exception).

## Minimal setup

### Roll Constraint (twist bones)

Assume the following structure, the same as the example in the official specification.

```txt
- LowerArm
  - Hand
  - Twist1 (Vrm10RollConstraint, Source は LowerArm)
  - Twist2 (Vrm10RollConstraint, Source は LowerArm)
```

1. Add `Vrm10RollConstraint` to `Twist1`
2. Set `Source` to `LowerArm`
3. Set `Roll Axis` to the axis that transfers the twist (`X`, `Y`, or `Z`). Choose the axis along the length of the arm
4. Set `Weight`. With 1, the rotation around that axis is transferred as is

`Roll Axis` is a local axis of the Destination. Of the amount the Source has rotated from its rest state, the rotation around this axis is transferred to the Destination.

### Aim Constraint (sleeves)

Assume the following structure, the same as the example in the official specification.

```txt
- UpperArm
  - LowerArm
- Aim (Vrm10AimConstraint, Source は LowerArm)
```

1. Add `Vrm10AimConstraint` to `Aim`
2. Set `Source` to `LowerArm`
3. Set `Aim Axis` to the Destination axis to point toward the Source (`PositiveX`, `NegativeX`, `PositiveY`, `NegativeY`, `PositiveZ`, or `NegativeZ`)
4. Set `Weight`

Specify `Aim Axis` as a local axis in Unity. UniVRM converts the difference in X axis direction from glTF (right-handed) on export and load.

### Rotation Constraint (sub-arms)

1. Add `Vrm10RotationConstraint` to the sub-arm bone
2. Set `Source` to the bone whose motion you want to copy (for example, the actual arm bone)
3. Set `Weight`

The local rotation of the Source from its rest state is added to the rest state of the Destination (equivalent to Copy Rotation with Local-Local in Blender).

## Avoid cycles

Settings like the following create a circular dependency, so do not make them.

```txt
A (Vrm10RotationConstraint, Source は B)
B (Vrm10RotationConstraint, Source は A)
```

Using a Destination as the Source of another constraint (chaining constraints) is not a cycle, but you need to pay attention to the processing order.
UniVRM v0.131.5 does not sort constraints by dependency; it processes them in hierarchy order (the order returned by `GetComponentsInChildren`).
If the Source-side constraint is in a position that is processed later, the result for that frame may not be reflected.
When you chain constraints, place the Source-side constraint earlier in the hierarchy, or use a setup without chaining.

## Check the behavior

Constraints run during Play, within the processing of `Vrm10Instance` (at the timing specified by `Update Type`). They do not run in the scene while editing.
The reference for rotation (the rest state) is the pose when Play starts.

1. Place the model in the scene and press Play in the T-Pose
2. Rotate the Source bone (such as `LowerArm`) in the Scene view and check that the Destination rotates as intended
3. Change `Weight` and check that the amount of rotation changes
4. Export with `VRM1` - `Export VRM 1.0...` and check that the re-imported prefab has the same constraint components

When you select an object with `Vrm10AimConstraint`, a line to the Source is shown in the Scene view.

## Related

- [VRMC_node_constraint (official specification)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.md)
- [VRMC_node_constraint](/en/vrm1/constraint/)
