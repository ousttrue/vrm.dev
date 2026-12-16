---
title: "Suppressing sway with center"
sourcePath: "docs/univrm1/vrm1_tutorial/springbone/center.md"
---
SpringBone has a property called Center, and setting it lets you control the sway.

Center is a property that can be set for each Spring (the unit of swaying parts in SpringBone) and indicates the relative origin used when calculating the sway.
In the official specification, it is defined as [Center Space](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.md#center-space).
When Center is not set, SpringBone calculates the sway relative to the origin of world coordinates.
Depending on the application's implementation, the sway may be calculated relative to a specific object in the scene or the root of the VRM model instead of the world origin.

## Suppressing sway from translation

![Comparison of sway without and with SpringBone Center set](../../../../../univrm1/vrm1_tutorial/springbone/center/center_comparison.gif)

To suppress sway when the VRM model is translated within the application, set a GameObject placed at the root position of the VRM model as Center.

:::caution
Because of how UniVRM works, you cannot set the GameObject that is the root of the VRM model as Center.
This is because the root of the VRM model is not treated as a node in glTF.
For details, see [Root Node specification](/en/gltf/root_node/).
:::

Create an empty GameObject to serve as Center directly under the root of the VRM model.

![Create an empty GameObject to serve as Center directly under the model's root](../../../../../univrm1/vrm1_tutorial/springbone/center/center_root_empty.jpg)

In the Inspector of the `Vrm10Instance` component on the root of the VRM model, press the `Springs` button to open the `VRM10Springs` window.
Select a Spring and set the empty GameObject created above to `Center`. Set it for each Spring.
For details of the operation, see [SpringBone settings](/en/univrm1/vrm1_tutorial/springbone/).

![Set the empty GameObject to Center for each Spring (legacy screen)](../../../../../univrm1/vrm1_tutorial/springbone/center/center_root_specify.jpg)

:::note[Verified version]
This was checked against the UniVRM v0.131.5 source (`Vrm10InstanceEditor.cs`, `Vrm10SpringsWindow.cs`, `Vrm10InstanceSpringBone.cs`). The images show the legacy screen; in v0.131.5, the Springs list is edited in the `VRM10Springs` window, not in the `Vrm10Instance` Inspector.
:::

## Related pages

- [VRMC_springBone](/en/vrm1/springbone/): how Center works in the specification (the "Center" section)
- [SpringBone settings](/en/univrm1/vrm1_tutorial/springbone/): settings for Spring, Joint, and Collider, and "Adjustment order and how to check"
