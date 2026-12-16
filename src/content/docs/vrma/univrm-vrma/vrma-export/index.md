---
title: "VRM-Animation export"
sourcePath: "docs/vrma/univrm-vrma/vrma-export.md"
---
Unity 上に Humanoid のアニメーションがある場合に、
コマ送りしてポーズを記録し、VRM アニメーション（`.vrma`）として書き出すことができます。

:::note[照合した版]
メニュー・クラス名・メソッドは UniVRM v0.131.5 のソースと照合しています。Unity 上での動作確認はしていません。
:::

## BVH から変換する（メニュー）

UniVRM には、BVH ファイルを `.vrma` に変換するエディターのメニューがあります。

- `VRM1` - `Experimental` - `Convert BVH to VRM-Animation...`

1. メニューを選ぶと、BVH ファイルを選ぶダイアログが開く
2. 保存先を選ぶダイアログが開くので、`.vrma` のファイル名を指定する

実装は `Packages/VRM10/Editor/VrmAnimationMenu.cs` にあります。
次の節の例は、この実装と同じ手順を自分のスクリプトで行うものです（`VrmAnimationMenu` は `internal` なので、外から呼べません）。

:::caution[BVH の条件]
レストポーズ（初期姿勢）が T-Pose でない BVH は正しく変換できません。

BVH には Humanoid ボーンの割り当てが書かれておらず、大きさの単位も決まっていません。
UniVRM の BVH 読み込み（`BvhImporterContext.Load`）は、ボーンの名前から Humanoid の割り当てを推定し、大きさを調整します。
名前から推定できない BVH は、割り当てが足りずに失敗することがあります。
:::

## 説明

### 入力

`VrmAnimationExporter` で書き出すには、次のものが必要です。

- Humanoid の GameObject のヒエラルキー
- 書き出しを始める時点（`Prepare` を呼ぶ時点）で、そのヒエラルキーが T-Pose になっていること
- 時間ごとにヒエラルキーのポーズを変えられること（ここでは legacy の `Animation` を `Sample` する）

この例では、条件を簡単に満たすために BVH を使います。
`BvhImporterContext.Load` は、T-Pose のヒエラルキー、legacy の `AnimationClip` を設定した `Animation`、Humanoid の `Avatar` を設定した `Animator` を持つ GameObject（`Root`）を作ります。

:::tip[Unity の Humanoid（Avatar）は必須ではありません]
`VrmAnimationExporter` に渡すのは、`HumanBodyBones` と `Transform` の対応です。
この例では `Animator.GetBoneTransform` を使って対応を作っていますが、ほかの方法で対応を作ってもかまいません。
:::

### 書き出される内容

`VrmAnimationExporter`（v0.131.5）が書き出すのは、Humanoid ボーンのアニメーション（`hips` の平行移動と、各ボーンの回転）です。
表情と視線のアニメーションは書き出しません。

### 実行例

エディター用のスクリプト（`Editor` フォルダーに置く）として書いた例です。
メニュー `Tools` - `BVH to VRMA (example)` で、BVH を選び、`.vrma` を保存します。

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

- `GetParentBone` は UniVRM の公開 API ではありません。`VrmAnimationMenu.cs` にある同名の補助関数を、そのまま写したものです。
- 手順 5 の後の `bvh.Destroy(true)` は、`VrmAnimationMenu.cs` には無い後始末です。
- `VrmAnimationExporter` と `BvhImporterContext` はランタイムのアセンブリに含まれますが、実行時（ビルドしたアプリケーション）での書き出しは確認していません。

:::tip
出力は、通常の glb に `VRMC_vrm_animation` 拡張が追加されたものです。
:::

## 書き出したファイルを確かめる

1. 書き出した `.vrma` を Unity プロジェクトの `Assets` 以下に置くと、UniVRM がアセットとして取り込みます（[EditorImport](/vrma/univrm-vrma/vrma-import/#editorimport)）。取り込めれば、`VRMC_vrm_animation` を持つファイルとして読めています。
2. VRM モデルで再生するには、[VRM-Animation import](/vrma/univrm-vrma/vrma-import/) の RuntimeImport の例、または [SimpleVrma](/api/sample/vrm10/SimpleVrma/) のサンプルで、`.vrm` と `.vrma` を読み込みます。

## 関連ページ

- [VRM Animation](/vrma/)：形式の概要と、モデルとの互換性
- [VRM-Animation import](/vrma/univrm-vrma/vrma-import/)
- [VRMA対応アプリ](/vrma/vrma-application/)：ほかの変換ツール（bvh2vrma など）
