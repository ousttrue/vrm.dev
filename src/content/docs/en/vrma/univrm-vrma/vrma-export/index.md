---
title: "VRM-Animation export"
sourcePath: "docs/vrma/univrm-vrma/vrma-export.md"
---
If you have a Humanoid animation in Unity,
you can step through it frame by frame, record the poses, and export it as VRM Animation (`.vrma`).

:::note[Verified version]
Menus, class names, and methods are checked against the UniVRM v0.131.5 source. Behavior in Unity has not been tested.
:::

## Converting from BVH (menu)

UniVRM has an editor menu that converts BVH files to `.vrma`.

- `VRM1` - `Experimental` - `Convert BVH to VRM-Animation...`

1. When you select the menu, a dialog for choosing a BVH file opens
2. A dialog for choosing where to save opens; specify the `.vrma` file name

The implementation is in `Packages/VRM10/Editor/VrmAnimationMenu.cs`.
The example in the next section performs the same steps as this implementation in your own script (`VrmAnimationMenu` is `internal`, so it cannot be called from outside).

:::caution[BVH requirements]
BVH files whose rest pose (initial pose) is not a T-Pose cannot be converted correctly.

BVH does not describe Humanoid bone assignments, and the unit of size is not defined.
UniVRM's BVH loader (`BvhImporterContext.Load`) estimates the Humanoid assignment from bone names and adjusts the size.
BVH files whose assignment cannot be estimated from names may fail due to missing assignments.
:::

## Explanation

### Input

To export with `VrmAnimationExporter`, you need the following.

- A Humanoid GameObject hierarchy
- The hierarchy must be in a T-Pose at the time export starts (when `Prepare` is called)
- The ability to change the pose of the hierarchy over time (here, by calling `Sample` on a legacy `Animation`)

In this example, BVH is used to meet these conditions easily.
`BvhImporterContext.Load` creates a GameObject (`Root`) with a T-Pose hierarchy, an `Animation` set with a legacy `AnimationClip`, and an `Animator` set with a Humanoid `Avatar`.

:::tip[Unity's Humanoid (Avatar) is not required]
What you pass to `VrmAnimationExporter` is a mapping between `HumanBodyBones` and `Transform`.
This example builds the mapping with `Animator.GetBoneTransform`, but you can build it in other ways.
:::

### What is exported

`VrmAnimationExporter` (v0.131.5) exports Humanoid bone animation (translation of `hips` and the rotation of each bone).
It does not export expression or look at animation.

### Example

This example is written as an editor script (placed in an `Editor` folder).
From the menu `Tools` - `BVH to VRMA (example)`, choose a BVH and save the `.vrma`.

```cs title="Editor/BvhToVrmaExample.cs"
using System;
using System.Collections.Generic;
using System.IO;
using UniGLTF;
using UniHumanoid;
using UnityEditor;
using UnityEngine;
using UniVRM10;

public static class BvhToVrmaExample
{
    [MenuItem("Tools/BVH to VRMA (example)")]
    static void Run()
    {
        var path = EditorUtility.OpenFilePanel("select bvh", null, "bvh");
        if (string.IsNullOrEmpty(path))
        {
            return;
        }

        var bytes = BvhToVrma(path);

        var dst = EditorUtility.SaveFilePanel("write vrma",
            Path.GetDirectoryName(path),
            Path.GetFileNameWithoutExtension(path),
            "vrma");
        if (!string.IsNullOrEmpty(dst))
        {
            File.WriteAllBytes(dst, bytes);
        }
    }

    static byte[] BvhToVrma(string path)
    {
        // 1. BVH を読み込み、T-Pose のヒエラルキーと Animation を作る
        var bvh = new BvhImporterContext();
        bvh.Parse(path, File.ReadAllText(path));
        bvh.Load();
        try
        {
            // 2. 書き出しの準備。この時点のヒエラルキー（T-Pose）がレストポーズになる
            var data = new ExportingGltfData();
            using var exporter = new VrmAnimationExporter(data, new GltfExportSettings());
            exporter.Prepare(bvh.Root);

            exporter.Export((VrmAnimationExporter vrma) =>
            {
                // 3. HumanBodyBones と Transform の対応を作る
                var map = new Dictionary<HumanBodyBones, Transform>();
                var animator = bvh.Root.GetComponent<Animator>();
                foreach (HumanBodyBones bone in Enum.GetValues(typeof(HumanBodyBones)))
                {
                    if (bone == HumanBodyBones.LastBone)
                    {
                        continue;
                    }
                    var t = animator.GetBoneTransform(bone);
                    if (t == null)
                    {
                        continue;
                    }
                    map.Add(bone, t);
                }

                // hips の位置は Root からの相対で記録する
                vrma.SetPositionBoneAndParent(map[HumanBodyBones.Hips], bvh.Root.transform);

                // 各ボーンの回転は、Humanoid 上の親ボーンからの相対で記録する
                foreach (var kv in map)
                {
                    var vrmBone = Vrm10HumanoidBoneSpecification.ConvertFromUnityBone(kv.Key);
                    var parent = GetParentBone(map, vrmBone) ?? bvh.Root.transform;
                    vrma.AddRotationBoneAndParent(kv.Key, kv.Value, parent);
                }

                // 4. 時間を進めてフレームを登録する
                var animation = bvh.Root.GetComponent<Animation>();
                var clip = animation.clip;
                var state = animation[clip.name];

                var time = default(TimeSpan);
                for (int i = 0; i < bvh.Bvh.FrameCount; ++i, time += bvh.Bvh.FrameTime)
                {
                    state.time = (float)time.TotalSeconds;
                    animation.Sample();
                    vrma.AddFrame(time);
                }
            });

            // 5. glb のバイト列にする
            return data.ToGlbBytes();
        }
        finally
        {
            // BVH の読み込みで作った GameObject などを破棄する
            bvh.Destroy(true);
        }
    }

    /// Humanoid の定義をたどり、map にある一番近い親ボーンを返す。hips は null
    static Transform GetParentBone(Dictionary<HumanBodyBones, Transform> map, Vrm10HumanoidBones bone)
    {
        while (true)
        {
            if (bone == Vrm10HumanoidBones.Hips)
            {
                break;
            }
            var parentBone = Vrm10HumanoidBoneSpecification.GetDefine(bone).ParentBone.Value;
            var unityParentBone = Vrm10HumanoidBoneSpecification.ConvertToUnityBone(parentBone);
            if (map.TryGetValue(unityParentBone, out var found))
            {
                return found;
            }
            bone = parentBone;
        }
        return null;
    }
}
```

- `GetParentBone` is not a public UniVRM API. It is a direct copy of the helper function with the same name in `VrmAnimationMenu.cs`.
- `bvh.Destroy(true)` after step 5 is cleanup that is not in `VrmAnimationMenu.cs`.
- `VrmAnimationExporter` and `BvhImporterContext` are included in the runtime assembly, but exporting at runtime (in a built application) has not been tested.

:::tip
The output is a normal glb with the `VRMC_vrm_animation` extension added.
:::

## Checking the exported file

1. Place the exported `.vrma` under `Assets` in your Unity project, and UniVRM imports it as an asset ([EditorImport](/en/vrma/univrm-vrma/vrma-import/#editorimport)). If it imports, it has been read as a file with `VRMC_vrm_animation`.
2. To play it on a VRM model, load the `.vrm` and `.vrma` with the RuntimeImport example in [VRM-Animation import](/en/vrma/univrm-vrma/vrma-import/) or with the [SimpleVrma](/en/api/sample/vrm10/SimpleVrma/) sample.

## Related pages

- [VRM Animation](/en/vrma/): Overview of the format and compatibility with models
- [VRM-Animation import](/en/vrma/univrm-vrma/vrma-import/)
- [VRMA supported applications](/en/showcase/?flags=2): Other conversion tools (bvh2vrma, etc.)
