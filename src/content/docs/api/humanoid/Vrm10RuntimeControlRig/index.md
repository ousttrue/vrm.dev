---
title: "Vrm10RuntimeControlRig"
sourcePath: "docs/api/humanoid/Vrm10RuntimeControlRig.md"
---
VRM-1.0 のモデルを、初期姿勢の違いを気にせずにポーズ付けするための仕組み（ControlRig）です。

`Packages/VRM10/Runtime/Components/Vrm10Runtime/ControlRig/Vrm10RuntimeControlRig.cs`

このページの署名と動作は UniVRM `v0.131.5` のソースで確認しています。

## なぜ必要か

VRM-0.x では、モデルを「正規化」してから保存していました。
正規化とは、ヒエラルキーから回転とスケールを取り除き、その状態でバインド行列を作り直すことです。
そのため、すべてのボーンの回転が 0 の状態が初期姿勢（T-Pose）になり、どのモデルにも同じ回転を代入すれば同じポーズになりました。

VRM-1.0 では正規化が仕様から外れ、ボーンが初期姿勢で回転を持っていてもよくなりました（[VRM 1.0 の T-Pose](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.ja.md)）。
このため、正規化を前提にした回転をそのままモデルのボーンに代入すると、意図したポーズになりません。

ControlRig は、回転とスケールを取り除いた T-Pose のボーン（コントロールボーン）をモデルとは別に作ります。
コントロールボーンに設定した回転は、モデルのボーンの初期回転を加味してモデルのボーンに転送されます。

:::note[ControlRig を使わなくてよい場合]

- モーションの元とモデルの両方が、正規化された T-Pose のヒエラルキー（VRM-0.x と同じ形）であれば、回転をそのままコピーしても動きます。
- モーションの元とモデルの両方に Humanoid の Avatar があれば、Unity の Humanoid（Mecanim）のリターゲットに任せることもできます（[VRM を Animator コンポーネントで使う](/api/humanoid/useAnimator/)）。

:::

## 生成される条件

ControlRig は、ランタイムロードで `ControlRigGenerationOption.Generate`（既定）を指定した場合だけ作られます。
`ControlRigGenerationOption.None` を指定した場合は作られず、`Vrm10Runtime.ControlRig` は `null` です。

```cs
// 生成する（既定）
Vrm10Instance vrm = await Vrm10.LoadPathAsync(path);

// 生成しない
Vrm10Instance vrm = await Vrm10.LoadPathAsync(path,
    controlRigGenerationOption: ControlRigGenerationOption.None);
```

[UniVRM10.Vrm10 の controlRigGenerationOption](/api/runtime-import/UniVRM10_Vrm10/)

:::caution[ランタイムロード専用]

Editor でインポートしたモデル（Prefab をシーンに配置したもの）では、ControlRig は作られません。
ControlRig を作るかどうかはロード時に指定する値で、Prefab には保存されないためです。

:::

ControlRig は、`Vrm10Instance.Runtime`（`Vrm10Runtime`）が作られるとき（`Vrm10Instance` の `Start`、またはそれより前に `Runtime` を読んだとき）に、その時点のモデルの姿勢から作られます。
モデルが T-Pose の状態で作られる必要があるので、`Runtime` が作られる前にモデルのボーンを動かさないでください。

## 元のボーンとコントロールボーンの区別

ControlRig を作ると、次のようになります。

- モデルの root の下に `Runtime Control Rig` という GameObject ができ、その下にコントロールボーン（`Vrm10ControlBone:Hips` などの名前）が並びます。
- root の `Animator` の `avatar` が、コントロールボーンから作った Avatar に差し替わります。このため `Animator.GetBoneTransform` はコントロールボーンを返し、Animator のアニメーションはコントロールボーンを動かします。

| 取得のしかた | 返すボーン |
| --- | --- |
| `Animator.GetBoneTransform(bone)` | コントロールボーン |
| `vrm.Runtime.ControlRig.GetBoneTransform(bone)` | コントロールボーン |
| `vrm.Humanoid.GetBoneTransform(bone)`、`vrm.TryGetBoneTransform(bone, out t)` | モデルの元のボーン |

ポーズを付けるときはコントロールボーンの `localRotation` を設定します。
元のボーンの回転を直接書き換えても、次の `Process()` でコントロールボーンの回転で上書きされます。

```cs
// 抜粋
public sealed class Vrm10RuntimeControlRig : IDisposable
{
    public IReadOnlyDictionary<HumanBodyBones, Vrm10ControlBone> Bones { get; }
    public Animator ControlRigAnimator { get; }

    public Transform GetBoneTransform(HumanBodyBones bone);
}
```

## 処理の順番

1. アプリケーション（または `Animator`）がコントロールボーンの回転と hips の位置を設定する
2. `Vrm10Instance` が `Vrm10Runtime.Process()` を呼ぶ（既定は `LateUpdate`）
3. `Process()` の中で、hips の位置を元のボーンにコピーし、各ボーンの回転を初期回転を加味して元のボーンに転送する
4. その後で Constraint・視線・表情・SpringBone が処理される

`Vrm10Instance` には `DefaultExecutionOrder(11000)` が付いているので、既定の実行順のスクリプトの `Update` や `LateUpdate` で設定すれば、同じフレームで反映されます。
詳しくは [Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/) を見てください。

## ポーズのコピーの例

正規化された（回転とスケールを持たない T-Pose の）ヒエラルキーの `Animator src`（BVH を読み込んだものなど）のポーズを、VRM-1.0 のモデルにコピーする例です。

各ボーンの `localRotation` を代入します。
hips の位置は、モーションの元とモデルの体格の違いに合わせて縮尺を変えます。
ここでは、T-Pose での hips の高さの比を使っています（UniVRM が VRM Animation の転送で使っている `Vrm10Retarget.Retarget` と同じ考え方です）。

```cs
using UniGLTF.Utils;
using UniVRM10;
using UnityEngine;

public class CopyPose : MonoBehaviour
{
    public Animator Src;        // 正規化されたヒエラルキー
    public Vrm10Instance Vrm;   // ControlRig を生成してロードしたモデル

    Vector3 m_srcInitialHips;
    Vector3 m_dstInitialHips;

    void Start()
    {
        // どちらも T-Pose の状態で、hips の初期位置を記録する
        m_srcInitialHips = Src.GetBoneTransform(HumanBodyBones.Hips).localPosition;
        m_dstInitialHips = Vrm.Runtime.ControlRig.GetBoneTransform(HumanBodyBones.Hips).localPosition;
    }

    void Update()
    {
        var rig = Vrm.Runtime.ControlRig;
        foreach (HumanBodyBones bone in CachedEnum.GetValues<HumanBodyBones>())
        {
            if (bone == HumanBodyBones.LastBone)
            {
                continue;
            }

            var dst = rig.GetBoneTransform(bone);
            var src = Src.GetBoneTransform(bone);
            if (dst == null || src == null)
            {
                continue;
            }

            // 正規化されたローカル回転をそのまま代入する
            dst.localRotation = src.localRotation;

            if (bone == HumanBodyBones.Hips)
            {
                // T-Pose の hips の高さの比で移動量を縮尺する
                var scaling = m_dstInitialHips.y / m_srcInitialHips.y;
                dst.localPosition = m_dstInitialHips + (src.localPosition - m_srcInitialHips) * scaling;
            }
        }
        // 元のボーンへの反映は、この後の Vrm10Runtime.Process() で行われる
    }
}
```

- この例は、`Src` と ControlRig の hips の `localPosition` が、どちらも足元を原点とする位置であることを前提にしています。`Runtime Control Rig` は、ControlRig を作った時点のワールド原点の位置に、モデルの root の子として作られます（モデルの root を原点に置いたまま作れば、root と同じ位置になります）。
- VRM Animation を再生する場合は、この処理を自分で書く必要はありません。[Runtime Vrma](/api/humanoid/runtime_vrma/) を見てください。
