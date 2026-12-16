---
title: "VRMC_springBone"
sourcePath: "docs/vrm1/springbone/index.md"
---
`VRMC_springBone` is a glTF extension for making hair, clothing, and the like sway (SpringBone).
It gives nodes an inertial motion that tries to keep moving and a spring motion that tries to return to the original pose.
You adjust the motion with parameters such as stiffness, drag, and gravity, and you can also set up collisions with colliders.

This page summarizes the key points of the specification.
The normative document is the specification [VRMC_springBone-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.md) (Status: Complete).

## Components

| Element | JSON | Description |
| --- | --- | --- |
| Joint (SpringJoint) | `springs[i].joints[j]` | A single node with sway settings |
| Spring (SpringChain) | `springs[i]` | A sequence of consecutive Joints. One swaying strand |
| Collider | `colliders[k]` | A collision shape. A node and a shape (sphere or capsule) |
| ColliderGroup | `colliderGroups[l]` | A group of Colliders. A Spring specifies its collision targets in this unit |
| Center | `springs[i].center` | The node used as the reference of the coordinate system in which the sway is evaluated (optional) |

```json
{
  "extensionsUsed": ["VRMC_springBone"],
  "extensions": {
    "VRMC_springBone": {
      "specVersion": "1.0",
      "colliders": [
        { "node": 2, "shape": { "sphere": { "offset": [0, 0, 0], "radius": 0.1 } } }
      ],
      "colliderGroups": [
        { "name": "head", "colliders": [0] }
      ],
      "springs": [
        {
          "name": "hair",
          "joints": [
            { "node": 10, "hitRadius": 0.02, "stiffness": 1.0, "gravityPower": 0.0, "gravityDir": [0, -1, 0], "dragForce": 0.5 },
            { "node": 11, "hitRadius": 0.02, "stiffness": 1.0, "gravityPower": 0.0, "gravityDir": [0, -1, 0], "dragForce": 0.5 },
            { "node": 12 }
          ],
          "colliderGroups": [0]
        }
      ]
    }
  }
}
```

### Joint and Spring

The sway is calculated for each pair of two consecutive Joints (Head and Tail).
The Tail position is moved, and the rotation of the Head is determined from that movement.

If `joints` is `a-b-c-d`, it expands into three pairs, `a-b`, `b-c`, and `c-d`, and `a`, `b`, and `c` are rotated.

- `joints[n]` must be the parent or an ancestor of `joints[n+1]`. If they are not a direct parent and child, the nodes in between are ignored.
- The last Joint is used only as a Tail, so parameters other than `node` are not used. If you also want to rotate the last node, add an empty node beyond it and make it a Joint.
- Descendant nodes beyond the last Joint do not sway individually.
- A single Joint must not be included in multiple Springs. This is also considered a duplicate when nodes in between are skipped.
- Write branching SpringBones as separate Springs. Which one is processed first is undefined.

### Joint parameters

| Name | Unit / range | Default | Description |
| --- | --- | --- | --- |
| `node` | Node index | (required) | The target node |
| `hitRadius` | Meters, 0 or more | 0.0 | Radius of the Joint's collision sphere |
| `stiffness` | 0 or more | 1.0 | Stiffness (force returning to the initial direction) |
| `gravityPower` | 0 or more | 0.0 | Strength of gravity |
| `gravityDir` | [x, y, z] | [0, -1, 0] | Direction of gravity. Directions other than downward can be used |
| `dragForce` | 0 to 1 | 0.5 | Drag (the larger, the faster it stops) |

The defaults are the values in the specification's [JSON Schema](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/schema/VRMC_springBone.joint.schema.json).

### Collider and ColliderGroup

A Collider's shape is either a sphere (`sphere`) or a capsule (`capsule`).
Coordinates are written in the local coordinates of the Collider's `node` (in meters).

| Shape | Fields |
| --- | --- |
| `sphere` | `offset` (center of the sphere), `radius` (radius) |
| `capsule` | `offset` (center of the hemisphere at the start), `tail` (center of the hemisphere at the end), `radius` (radius) |

List the indices of the ColliderGroups to collide with in the Spring's `colliderGroups`.
The Joint's collision is calculated as a sphere with radius `hitRadius`.

### Center

Joint positions are, in principle, evaluated in world space.
When you specify `center` on a Spring, inertia is evaluated in the space relative to that node.

- For `center`, specify the first Joint of the Spring or one of its ancestor nodes. You cannot specify a Joint of another Spring or its descendants.
- Use it when the sway is too large while the model walks around, or when you want the hair to sway only when the head moves.
- Gravity is calculated in world space regardless of whether `center` is present.

An example of the settings in UniVRM is in [SpringBone settings](/en/univrm1/vrm1_tutorial/springbone/).

## Initialization and evaluation

The specification shows a reference implementation using Verlet integration (this part is non-normative, and the details differ between implementations).
For details, see [SpringBone Algorithm](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.md#springbone-algorithm) in the specification.

### Initialization

For each Joint, record the following values from the rest state (initial pose).

- The current and previous-frame world positions of the Tail
- The direction in which the Tail extends (in local space) and the length to the Tail
- The local matrix and rotation of the Joint's node in the rest state

### Per-frame update

Process from the root Joint toward the tip, parents first. For each Joint, do the following.

1. **Inertia**: Add the movement since the previous frame × (1 - `dragForce`), the force returning to the initial direction (`stiffness`), and gravity (`gravityDir` × `gravityPower`) to determine the next Tail position. Then restore the length from Head to Tail
2. **Collision with colliders**: If the distance between the Tail and each Collider is less than the sum of the Collider's radius and `hitRadius`, push the Tail out to the touching position and restore the length
3. **Apply to rotation**: Determine the Head's rotation so that it points to the new Tail position

If `center` is present, inertia is evaluated in the Center's space.

### Order with other features

The `VRMC_vrm` specification recommends the following order of application each frame.
SpringBone comes last.

1. Determine the humanoid bone pose
2. LookAt
3. Determine and apply Expression weights
4. Constraints ([VRMC_node_constraint](/en/vrm1/constraint/))
5. SpringBone

## Dependent extensions

There are two specifications that extend `VRMC_springBone`. Both have a specification Status of Complete and depend on `VRMC_springBone`.
The basic sway (Joint, Spring, Collider, Center, and the evaluation procedure above) is defined by `VRMC_springBone`, and these extensions add features on top of it.

| Extension | Where it is attached | Description |
| --- | --- | --- |
| [VRMC_springBone_extended_collider](/en/vrm1/springbone/extended_collider/) | `colliders[*].extensions` | Adds collider shapes: inside a sphere and inside a capsule (confining inward), and a plane (restricting to one side) |
| [VRMC_springBone_limit](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone_limit-1.0/README.md) | `springs[*].joints[*].extensions` | Limits the rotation range of a Joint. Three types: cone, hinge, and spherical |

- `VRMC_springBone_extended_collider` is attached as an extension to colliders of `VRMC_springBone`. To fall back properly in applications that do not support it, it is recommended to write values on the `VRMC_springBone` collider that are either ignored or produce similar motion (such as a radius-0 sphere placed far away, or a large sphere).
- It is recommended to apply `VRMC_springBone_limit` right after the inertia calculation and right after a collision occurs. Do not attach it to the last Joint (it is ignored if attached).

UniVRM (checked against the v0.131.5 source) supports both import and export of both extensions.

## Changes from legacy (VRM-0.x)

In VRM 0.x, SpringBones were written in `VRM.secondaryAnimation`.

| | VRM 0.x | VRM 1.0 |
| --- | --- | --- |
| Extension | Part of the `VRM` extension (`secondaryAnimation`) | Independent `VRMC_springBone` extension |
| Unit of settings | Bundle (specify the root bone and sway its descendants together) | Joint (each Joint has its own parameters) |
| How children are chosen | `children[0]` | The child written in `joints` (any child) |
| End | Automatically adds a Tail 7 cm beyond the last bone | Does not add one (add an empty node if needed) |
| Collider shapes | Sphere | Sphere and capsule |

In addition, values that mixed in the Unity coordinate system were aligned with the glTF coordinate system.

## Related pages

- [VRM-1.0](/en/vrm1/): List of VRM 1.0 extensions
- [SpringBone settings](/en/univrm1/vrm1_tutorial/springbone/): Setup steps in UniVRM
- [IVrm10SpringBoneRuntime](/en/api/springbone/vrm1/IVrm10SpringBoneRuntime/): UniVRM runtime API
