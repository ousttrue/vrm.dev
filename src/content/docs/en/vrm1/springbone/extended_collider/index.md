---
title: "VRMC_springBone_extended_collider"
sourcePath: "docs/vrm1/springbone/extended_collider.md"
---
Specification: [VRMC_springBone_extended_collider-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone_extended_collider-1.0/README.md)

## What is VRMC_springBone_extended_collider?

`VRMC_springBone_extended_collider` is an extension that adds collider shapes available to the [`VRMC_springBone`](/en/vrm1/springbone/) extension.

## Added collider extensions

In addition to the sphere and capsule colliders available in `VRMC_springBone`, the following collider shapes are added.

### Inside colliders

Adds a sphere inside collider and a capsule inside collider.
Whereas normal sphere and capsule colliders push SpringBones outward, inside colliders work by pushing SpringBones inward.

### Plane collider

Adds a plane collider.
A plane collider is defined as an infinite plane, and works so that the movable range of SpringBones is restricted to one side of the plane.

## Fallback

`VRMC_springBone_extended_collider` is an extension that is forward compatible with `VRMC_springBone`.
Therefore, models created with the `VRMC_springBone_extended_collider` extension can also be used in applications that support only the existing `VRMC_springBone` specification.

In many cases, including models exported with UniVRM, models with colliders defined by `VRMC_springBone_extended_collider` also have fallback colliders defined by the conventional `VRMC_springBone` specification. Therefore, they can be used in conventional applications as well. Note, however, that fallback colliders cannot fully reproduce the behavior of the inside colliders and plane colliders defined by `VRMC_springBone_extended_collider`.

### Behavior lost in applications without support

With the fallback recommended by the specification (the Exporter Implementation section, non-normative), applications that do not support the extension behave as follows.

| Shape | Recommended fallback | Behavior in applications without support |
| --- | --- | --- |
| Inside a sphere / inside a capsule | A radius-0 sphere placed far from the origin | The collision disappears. The restriction confining SpringBones inside does not work |
| Plane | A sphere with a large radius (radius 1000 in the example) centered behind the plane (`offset - normal * 半径`) | The plane is approximated by a large sphere. A restriction close to the plane works, but it is not exactly the same as the plane |

The fallback values are decided by the exporter, and not all files necessarily follow this recommendation.

## Supported implementations

| Implementation | Import | Export | Version checked |
| --- | --- | --- | --- |
| [UniVRM](https://github.com/vrm-c/UniVRM) | Yes (sphere inside, capsule inside, plane) | Yes (also exports the recommended fallback) | v0.131.5 (checked in the source on 2026-12-16) |

In UniVRM v0.131.5, this extension is exported when a collider's `Collider Type` is `SphereInside`, `CapsuleInside`, or `Plane`, and on import, if this extension is present, its shape is used instead of the fallback.
The exported fallbacks are a radius-1000 sphere placed behind the plane for `Plane`, and a radius-0 sphere placed far away for `SphereInside` and `CapsuleInside`.

The UniVRM API page on the old site stated that this extension is supported from `v0.123.0` (this has not been checked in the source history).

For the support status of other implementations and applications, check with the distributor of each implementation.

:::note[Verified version]
Checked against the UniVRM v0.131.5 source (`Packages/VRM10/Runtime/IO/Vrm10Importer.cs`, `Vrm10Exporter.cs`, `Components/SpringBone/VRM10SpringBoneCollider.cs`).
:::

## Configuration example

For how to set up colliders in UniVRM (how to choose `Collider Type` and the fallback that is exported), see "SpringBone Collider" in [SpringBone settings](/en/univrm1/vrm1_tutorial/springbone/).

## Related pages

- [VRMC_springBone](/en/vrm1/springbone/)
- [SpringBone settings](/en/univrm1/vrm1_tutorial/springbone/)
- [VRMC_springBone_extended_collider-1.0 specification (Japanese)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone_extended_collider-1.0/README.md)
