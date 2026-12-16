---
title: "VRM-Animation import"
sourcePath: "docs/vrma/univrm-vrma/vrma-import.md"
---
This page explains how to load VRM Animation (`.vrma`) in UniVRM.
To play it on a VRM model, the basic approach is to load it at runtime ([RuntimeImport](#runtimeimport)).

:::note[Verified version]
Class names and arguments are checked against the UniVRM v0.131.5 source. Behavior in Unity has not been tested.
:::

## RuntimeImport

Load a `.vrma` at runtime and apply it to a VRM model.
The full procedure is in [Runtime Vrma](/en/api/humanoid/runtime_vrma/). This section shows a minimal example.

```cs title="Apply a VRM Animation to a VRM model"
using UniGLTF;
using UnityEngine;
using UniVRM10;

public class PlayVrma : MonoBehaviour
{
    Vrm10Instance m_vrm;

    async void Start()
    {
        // VRM モデルを読み込む（ControlRig は既定で生成される）
        m_vrm = await Vrm10.LoadPathAsync("model.vrm",
            canLoadVrm0X: true,
            showMeshes: false,
            awaitCaller: new ImmediateCaller());
        m_vrm.GetComponent<RuntimeGltfInstance>().ShowMeshes();

        // VRM アニメーションを読み込む
        using GltfData data = new AutoGltfFileParser("motion.vrma").Parse();
        var vrmaData = new VrmAnimationData(data);
        using var loader = new VrmAnimationImporter(vrmaData);
        var instance = await loader.LoadAsync(new ImmediateCaller());
        var vrma = instance.GetComponent<Vrm10AnimationInstance>();

        // モデルにつなぎ、再生する
        m_vrm.Runtime.VrmAnimation = vrma;
        vrma.GetComponent<Animation>().Play();
    }
}
```

Pass a `VrmAnimationData` that wraps a `GltfData` to the `VrmAnimationImporter` constructor.
Replace `model.vrm` and `motion.vrma` with your file paths.

### Playback result

- `LoadAsync` creates a GameObject with the `.vrma` skeleton. This GameObject has an `Animation` holding the animation (a legacy `AnimationClip`), an `Animator` holding a Humanoid `Avatar`, and a `Vrm10AnimationInstance`.
- `Vrm10AnimationInstance.BoxMan` is a mesh that displays the animation skeleton as boxes. If you do not need it, hide it with `ShowBoxMan(false)`.
- When you set it to `Vrm10Runtime.VrmAnimation`, the animation's pose, expression weights, and look at are copied to the model every time `Vrm10Instance` updates. The pose is copied after converting differences in rest rotation using the ControlRig ([Vrm10RuntimeControlRig](/en/api/humanoid/Vrm10RuntimeControlRig/)).

:::caution[The model needs a ControlRig]
Pose transfer uses the model's ControlRig.
Use it with a model loaded with `controlRigGenerationOption` of `Vrm10.LoadPathAsync` left at the default `ControlRigGenerationOption.Generate`.
No ControlRig is created for models loaded with `ControlRigGenerationOption.None` or for VRM prefabs imported in the editor.
:::

Working samples are [SimpleVrma](/en/api/sample/vrm10/SimpleVrma/) (a minimal sample that opens and plays a `.vrm` and a `.vrma`) and [VRM10Viewer](/en/api/sample/vrm10/VRM10Viewer/).

## EditorImport

Since `v0.128.1`, you can import `.vrma` in the Unity editor.

- [\[vrma\]\[editor\] VRMA の EditorImport by ousttrue · Pull Request #2534 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/pull/2534)

### Steps

1. Place the `.vrma` file under the `Assets` folder of your Unity project (for example, drag and drop it into the Project window)
2. UniVRM's ScriptedImporter (`VrmaScriptedImporter`) automatically imports it and creates an asset

### Created assets

:::note[You can create assets from the vrma extension]

A GameObject (prefab) named after the file becomes the main asset, and it contains the following sub-assets.

- `AnimationClip` (legacy)
- Humanoid `Avatar`
- BoxMan mesh that displays the skeleton

The GameObject structure is the same as when loaded at runtime (`Animation`, `Animator`, `Vrm10AnimationInstance`).
:::

This page does not cover how to play the imported asset on a VRM model.
To play on a VRM model, use [RuntimeImport](#runtimeimport) above.

## Related pages

- [VRM Animation](/en/vrma/): Overview of the format and compatibility with models
- [VRM-Animation export](/en/vrma/univrm-vrma/vrma-export/): Creating `.vrma`
- [Runtime Vrma](/en/api/humanoid/runtime_vrma/)
