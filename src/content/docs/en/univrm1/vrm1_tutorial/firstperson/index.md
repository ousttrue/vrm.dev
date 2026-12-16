---
title: "FirstPerson settings"
sourcePath: "docs/univrm1/vrm1_tutorial/firstperson.md"
---
FirstPerson is a setting that, when the model is used as an avatar in VR, separates how meshes are shown between the first-person camera (HMD) and other cameras.
The fields are defined in [VRMC_vrm.firstPerson](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/firstPerson.md) in the official specification. For an explanation of the specification, see [lookat & firstperson](/en/vrm1/lookat_firstperson/).

:::note[Verified version]

The field names on screen and the runtime processing are checked against the UniVRM v0.131.5 source. The images show the legacy screen.

:::

## What it is for

It is a setting for VR applications, used to specify the parts that are not drawn from the user's own viewpoint when the model is used as a VR avatar.

:::caution[Parts you do not want visible in VR]

In VR, the first-person camera is placed in the avatar's head.
Parts of the avatar that should not be visible may become visible.

* Teeth are visible because they are too close
* Things hidden in the head with MorphTargets become visible
* Hair is in the way and you cannot see ahead
* etc...

:::

The position where the first-person camera is placed is also the LookAt origin (the Head bone + `Offset From Head`) ([LookAt settings](/en/univrm1/vrm1_tutorial/lookat/)).

## Where to configure

In the Inspector of the `VRM10Object` asset, set `Select GUI` to `First Person` ([VrmObject and Extract](/en/univrm1/vrm1_tutorial/vrm_object/)).

![img](/images/vrm10/tutorial/vrm_firstperson_settings.jpg)

- `Renderers` lists the display mode for each Renderer. The left is the Renderer (recorded as a relative path from the model's root), and the right is the display mode
- Choose the Renderer from a dropdown. The candidates are the Renderers in the model in the `Prefab` field of the `VRM10Object`. If `Prefab` is empty, you cannot choose one and an error (`required !`) is shown
- Pressing the `set default` button clears the list and re-registers all Renderers of the `Prefab` as `auto`

When a VRM is imported, Renderers that have no setting in the VRM are added to the list as `auto`.
The specification also says that meshes without a setting are treated as `auto`.

## The four display modes

In the UniVRM screen, there are four display modes: `auto`, `both`, `thirdPersonOnly`, and `firstPersonOnly`.

| Mode | First-person camera | Other cameras | Example use |
|------|------------|--------------|--------|
| `thirdPersonOnly` | Not shown | Shown | Things attached to the head that block the view, such as the face, eyes, hair, hats, or glasses |
| `firstPersonOnly` | Shown | Not shown | Things shown only to the user. Do not use unless there is a special purpose |
| `both` | Shown | Shown | Things that do not need separate rendering, such as a mesh of only the torso and limbs |
| `auto` | Shown except the head | Shown | A single mesh that contains both the head and the torso |

### Auto

Automatically separates the head from the rest within a single mesh.
UniVRM processes it as follows (for a `SkinnedMeshRenderer`).

1. Create a headless copy of the mesh (`_headless_` + the original name) that excludes triangles containing vertices weighted to the Head bone or its descendant bones, and place it as a child of the original Renderer
2. Put the original Renderer on the third-person layer (`VRMThirdPersonOnly`), and the copy on the first-person layer (`VRMFirstPersonOnly`)

For a mesh with no head vertices, no copy is made and it behaves the same as `both`.
For a `MeshRenderer`, it behaves the same as `thirdPersonOnly` if it is a descendant of the Head bone, and the same as `both` otherwise.

Copying meshes is expensive at runtime, so for meshes whose mode is clear, it is recommended to specify it explicitly instead of leaving it as `auto`.

### Both

Shown in all cameras. UniVRM does nothing to this Renderer.
Use it for meshes that do not include the head.

### ThirdPersonOnly

Not shown in the first-person camera. Puts the Renderer's object on the `VRMThirdPersonOnly` layer.
Use it for meshes that are entirely on the head, such as hair, hats, or glasses.

### FirstPersonOnly

Shown only in the first-person camera. Puts the Renderer's object on the `VRMFirstPersonOnly` layer.
Do not use it unless the application has a special purpose.

### Examples of choosing a mode

| Mesh composition | Mode |
|--------------|------|
| Face, hair, and body in a single mesh | `auto` |
| A mesh of only the face (head) | `thirdPersonOnly` |
| A mesh of only hair, or only a hat or glasses | `thirdPersonOnly` |
| A body or clothing mesh that does not include the head | `both` |
| A mesh where part is attached to the Head bone, such as a body with a collar or hood | `auto` (only the part attached to the head disappears in the first-person camera) |

## Preparing Unity layers

UniVRM separates display using two layers: one for first person and one for third person.

| Layer name | Default number | Applied to |
|-----------|----------|---------|
| `VRMFirstPersonOnly` | 9 | Things shown only in the first-person camera |
| `VRMThirdPersonOnly` | 10 | Things not shown in the first-person camera |

Create layers with these two names in `Project Settings` - `Tags and Layers`.
If layers with these names exist, their numbers are used; otherwise 9 and 10 are used.
You can also specify the numbers from a script with the `firstPersonOnlyLayer` and `thirdPersonOnlyLayer` arguments of `SetupAsync`.

More details on the setup are also in [`vrm-1.0` FirstPerson](/en/api/firstperson/vrm1_firstperson/).

## Applying the settings at runtime

The FirstPerson settings are not applied just by loading the model.
When the application calls `VRM10Object.FirstPerson.SetupAsync`, the layer settings above are applied and the headless meshes are created.

```csharp
using System.Threading.Tasks;
using UniGLTF;
using UniVRM10;

async Task<Vrm10Instance> LoadAsync(string path)
{
    var awaitCaller = new RuntimeOnlyAwaitCaller();
    var instance = await Vrm10.LoadPathAsync(path, showMeshes: false, awaitCaller: awaitCaller);

    // VR 用の FirstPerson 設定。auto のメッシュはここで複製される
    await instance.Vrm.FirstPerson.SetupAsync(instance.gameObject, awaitCaller);

    instance.GetComponent<RuntimeGltfInstance>().ShowMeshes();
    return instance;
}
```

The `awaitCaller` of `SetupAsync(GameObject go, IAwaitCaller awaitCaller, bool isSelf = true, int? firstPersonOnlyLayer = default, int? thirdPersonOnlyLayer = default)` cannot be omitted.
`SetupAsync` assumes the model has a `RuntimeGltfInstance`, so call it on a model loaded at runtime (a prefab imported in the Editor does not have a `RuntimeGltfInstance`; see [Prefab structure](/en/univrm1/vrm1_tutorial/vrm_object/#prefab-structure)).

If you set `isSelf` to `false`, the model is treated as someone else's avatar: the layers are not changed, and the `firstPersonOnly` Renderers are only hidden.

## Checking with two cameras

Place the first-person camera and another camera side by side, and check that the display is separated.

1. Create the two layers above
2. Place a first-person camera (in place of the HMD) and remove `VRMThirdPersonOnly` from its `Culling Mask`. Place the camera at the model's head position (the LookAt origin)
3. Place another camera where it shows the model from the front, and remove `VRMFirstPersonOnly` from its `Culling Mask`
4. Make both cameras visible at the same time, for example by splitting their `Viewport Rect` into left and right halves
5. Press Play, load the model as in the code above, and call `SetupAsync`
6. In the first-person camera, check that the face, hair, hat, and so on are not shown, and that the torso and hands are shown
7. In the other camera, check that the whole model is shown

The UniVRM sample [VRM10FirstPersonSample](/en/api/sample/vrm10/VRM10FirstPersonSample/) (`Assets/VRM10_Samples/VRM10FirstPersonSample`) is a scene with this setup prepared.
The first-person camera (`FirstPerson`) removes layer 10 from its `Culling Mask`, and the other cameras (`OutPov`, `OutFace`) remove layer 9 (checked in v0.131.5).
The `Load VRM` button loads the selected VRM and calls `SetupAsync`.

## Related

- [VRMC_vrm.firstPerson (official specification)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/firstPerson.md)
- [lookat & firstperson](/en/vrm1/lookat_firstperson/)
- [`vrm-1.0` FirstPerson](/en/api/firstperson/vrm1_firstperson/)
