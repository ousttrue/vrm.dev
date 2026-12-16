---
title: "VRMC_node_constraint"
sourcePath: "docs/vrm1/constraint.md"
---
`VRMC_node_constraint` is a glTF extension that determines the rotation of one node (Destination) from the rotation of another node (Source).
It is new in VRM 1.0 (VRM 0.x has no equivalent feature).
It is intended for moving auxiliary bones, such as arm twist bones and sleeves, along with the movement of humanoid bones.

This page summarizes the key points of the specification.
The normative document is the specification [VRMC_node_constraint-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.md) (Status: Complete).
The specification defines the meaning in line with the intended use, and does not require the motion to match exactly between implementations.

## How to write it

Write it in the `extensions` of the constrained node (Destination).
Write only one of `roll`, `aim`, or `rotation` in `constraint`. Therefore, only one Constraint can be attached to a node.

```json
{
  "extensionsUsed": ["VRMC_node_constraint"],
  "nodes": [
    { "name": "NodeA" },
    {
      "name": "NodeB",
      "extensions": {
        "VRMC_node_constraint": {
          "specVersion": "1.0",
          "constraint": {
            "rotation": { "source": 0, "weight": 1.0 }
          }
        }
      }
    }
  ]
}
```

In this example, `NodeB` (Destination) follows the rotation of `NodeA` (index 0, Source).

## Common fields

| Field | Required | Description |
| --- | --- | --- |
| `source` | Required | Index of the node that is the source of the rotation |
| `weight` | Optional (default 1.0) | 0 to 1. The ratio of spherical linear interpolation (slerp) from the Destination's rest rotation to the rotation determined by the Constraint |

`source` has the following conditions.

- It must not be the Destination itself
- It must not create a circular dependency in combination with other Constraints (A follows B and B follows A, and so on)

## Three types of Constraint

| Type | Motion | Axis setting | Intended use |
| --- | --- | --- | --- |
| Roll | Transfers only the rotation around one axis of the Source's rotation | `rollAxis` (required): `X`, `Y`, `Z` | Arm and leg twist bones |
| Aim | Points the specified axis of the Destination toward the Source | `aimAxis` (required): `PositiveX`, `NegativeX`, `PositiveY`, `NegativeY`, `PositiveZ`, `NegativeZ` | Clothing sleeves |
| Rotation | Transfers the Source's local rotation as is | None | Sub arms |

### Roll Constraint

```txt
- LowerArm
  - Hand
  - Twist1 (Roll, source = LowerArm)
  - Twist2 (Roll, source = LowerArm)
```

When `LowerArm` (forearm) twists, `Twist1` and `Twist2` rotate only around `rollAxis`.
By changing `weight`, for example 0.3 for `Twist1` and 0.6 for `Twist2`, you can distribute the twist in steps.

How much the Source has rotated from its rest state is evaluated as a rotation around `rollAxis` in the Destination's rest state.
If the Source is also rotated around other axes, that part is removed and only the roll component is extracted.

### Aim Constraint

```txt
- UpperArm
  - LowerArm
- Aim (Aim, source = LowerArm)
```

`Aim` rotates so that its `aimAxis` points in the direction from `Aim` to `LowerArm` in world space.
The direction is matched with the smallest rotation from the rest state.

### Rotation Constraint

How much the Source has rotated locally from its rest state is added by the same amount to the Destination's rest state (Local-Local rotation copy).
This is the same motion as Blender's "Copy Rotation" bone constraint used between Local Spaces.

The pseudocode for each Constraint is in [Constraints](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.md#constraints) in the specification.

## Evaluation order

### Dependencies between Constraints

The Source of one Constraint may be the Destination of another Constraint.
To avoid referencing a rotation that has not been updated yet, evaluate the depended-on Constraint (Source side) first.
If you reach the same Constraint again during evaluation, there is a cycle. Circular settings are prohibited by the specification.

```txt
UpperArm ──(Rotation)──▶ SubArm1 ──(Rotation)──▶ SubArm2
                         先に評価             後に評価
```

An example procedure is in [Dependency resolution between constraints](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.md#dependency-resolution-between-constraints) in the specification.

### Order with other features

The `VRMC_vrm` specification recommends the following order of application each frame.
Constraints come after humanoid bones, look at, and expressions, and before SpringBone.

1. Determine the humanoid bone pose
2. LookAt
3. Determine and apply Expression weights
4. Constraints
5. SpringBone ([VRMC_springBone](/en/vrm1/springbone/))

## How to create them and samples

- The steps for setting up Constraints in UniVRM are in [Constraint settings](/en/univrm1/vrm1_tutorial/constraint/).
- The specification repository has a twist bone sample model, [VRM1_Constraint_Twist_Sample](https://github.com/vrm-c/vrm-specification/tree/master/samples/VRM1_Constraint_Twist_Sample).

## Related pages

- [VRM-1.0](/en/vrm1/): List of VRM 1.0 extensions
- [Changes in VRM-1.0](/en/vrm1/changed/)
- [Constraint settings](/en/univrm1/vrm1_tutorial/constraint/)
