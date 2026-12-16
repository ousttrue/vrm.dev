---
title: "vrm-1.0 glTF storage details"
sourcePath: "docs/vrm/gltf/vrm10_details.md"
---
:::note[Related pages]
The structure of VRM 1.0 (the list of extensions) is in [VRM-1.0](/en/vrm1/), and the list of changes from VRM 0.x is in [Changes in VRM-1.0](/en/vrm1/changed/).
For humanoid bones and the initial pose (T-pose), see [VRMC_vrm: humanoid](/en/vrm1/humanoid/).
This page adds notes on the points of storing VRM 1.0 in glTF that need care in implementations.
:::

:::caution
These need care when implementing import and export.
:::

## glTF: z+ forward

Store the model so that the Z+ direction is forward.

|         | VRM0 | VRM1 |
| ------- | ---- | ---- |
| forward | z-   | z+   |
| right   | x+   | x-   |

:::caution[Implementation]

When converting vrm-0.x to vrm-1.0, rotate 180 degrees around the Y axis.

```csharp
Vector3 vrm0;
var vrm1 = new Vector3(-vrm0.x, vrm0.y, -vrm0.z);
```

:::

## glTF: divided vertex buffer

Stop sharing bufferViews between primitives.

|            | VRM0                                                                                                            | VRM1                                                                                             |
| ---------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| bufferView | shared                                                                                                          | divided                                                                                          |
| Pros       | Close to the game engine memory layout, so less conversion                                                      | Can be loaded by general glTF loaders                                                            |
| Cons       | Memory usage may explode in glTF loaders other than UniVRM (it loads, but the vertex buffer gets unused regions) | Vertices may increase or be reordered on export. Extra work to concatenate on import. Handling morphTargets is cumbersome |

:::caution[Example]

|          | prim0  | prim1  |
| -------- | ------ | ------ |
| position | 100    | 100    |
| index    | 0..100 | 0..100 |

👇

|          | prim0  | prim1    |                            |
| -------- | ------ | -------- | -------------------------- |
| position | 100    | 100      | The buffers are concatenated |
| index    | 0..100 | 100..200 |                            |

:::

:::caution[Implementation]

You can drop the `Vrm`-specific loader for buffers shared between gltfPrimitives;
a general `glTF` loader works fine.

:::
