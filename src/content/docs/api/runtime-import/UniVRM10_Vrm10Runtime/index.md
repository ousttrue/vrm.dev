---
title: "UniVRM10.Vrm10Runtime"
sourcePath: "docs/api/runtime-import/UniVRM10_Vrm10Runtime.md"
---
:::tip[MonoBehaviourではありません]

`Vrm10Instance.Runtime` からアクセスします

:::

Play 中の VRM-1.0 モデルの表情・視線・揺れもの・ポーズを操作するためのクラスです。

`Packages/VRM10/Runtime/Components/Vrm10Runtime/Vrm10Runtime.cs`

このページの署名と動作は UniVRM `v0.131.5` のソースで確認しています。

```cs
// 抜粋
public class Vrm10Runtime : IDisposable
{
    public Vrm10RuntimeControlRig ControlRig { get; }
    public IVrm10Constraint[] Constraints { get; }
    public Vrm10RuntimeExpression Expression { get; }
    public Vrm10RuntimeLookAt LookAt { get; }
    public IVrm10SpringBoneRuntime SpringBone { get; }
    public IVrm10Animation VrmAnimation { get; set; }

    public void Process();
}
```

## 操作のタイミング

`Vrm10Instance` は、`UpdateType`（既定は `LateUpdate`）に従って毎フレーム `Vrm10Runtime.Process()` を呼びます。
`Vrm10Instance` には `DefaultExecutionOrder(11000)` が付いているので、既定の実行順のスクリプトの `Update` や `LateUpdate` で値を設定すれば、同じフレームの `Process()` で適用されます。

`Process()` の中では、ControlRig → Constraint → LookAt → Expression → SpringBone の順に処理します。
詳しい順番と、正式仕様の推奨順との違いは [0.x to 1.0](/api/api_update/) を見てください。

`UpdateType` を `Vrm10Instance.UpdateTypes.None` にすると、`Process()` は自動では呼ばれません。自分で呼んでください。

## 最小の例

```cs
using UniVRM10;
using UnityEngine;

public class Vrm10RuntimeExample : MonoBehaviour
{
    public Vrm10Instance Vrm;
    public Transform LookTarget;

    void Start()
    {
        // 視線は Transform を追う
        Vrm.LookAtTargetType = VRM10ObjectLookAt.LookAtTargetTypes.SpecifiedTransform;
        Vrm.LookAtTarget = LookTarget;
    }

    void Update()
    {
        // 表情のウェイトを設定する。適用は Vrm10Instance の LateUpdate で行われる
        var w = Mathf.PingPong(Time.time, 1.0f);
        Vrm.Runtime.Expression.SetWeight(ExpressionKey.CreateFromPreset(ExpressionPreset.happy), w);
    }
}
```

## Expression

```cs
public Vrm10RuntimeExpression Expression { get; }
```

表情のウェイトを設定・取得します。

```cs
// 抜粋
public sealed class Vrm10RuntimeExpression : IDisposable
{
    public IReadOnlyList<ExpressionKey> ExpressionKeys { get; }
    public IReadOnlyDictionary<ExpressionKey, float> ActualWeights { get; }

    public void SetWeight(ExpressionKey expressionKey, float weight);
    public void SetWeights(IEnumerable<KeyValuePair<ExpressionKey, float>> weights);
    public void SetWeightsNonAlloc(Dictionary<ExpressionKey, float> weights);
    public float GetWeight(ExpressionKey expressionKey);
    public IDictionary<ExpressionKey, float> GetWeights();
}
```

- キーは `ExpressionKey.CreateFromPreset(ExpressionPreset.aa)` や `ExpressionKey.CreateCustom("name")` で作ります。
- モデルに無いキーを `SetWeight` しても無視されます。
- `GetWeight` は設定した入力値を返します。`ActualWeights` は、Override の処理などを経て実際にモデルに適用されたウェイトです。

```cs
vrm.Runtime.Expression.SetWeight(ExpressionKey.CreateFromPreset(ExpressionPreset.blink), 1.0f);
vrm.Runtime.Expression.SetWeight(ExpressionKey.CreateCustom("custom_expression"), 0.5f);
```

## LookAt

```cs
public Vrm10RuntimeLookAt LookAt { get; }
```

視線を制御します。入力の種類は `Vrm10Instance.LookAtTargetType` で切り替えます。

| `LookAtTargetType` | 入力 |
| --- | --- |
| `SpecifiedTransform` | `Vrm10Instance.LookAtTarget` に指定した Transform の位置を見る。`LookAtTarget` が `null` のときは `LookAt.LookAtInput` を使う |
| `YawPitchValue` | `LookAt.LookAtInput`（`SetYawPitchManually` で設定）に従う |

```cs
// 抜粋
public sealed class Vrm10RuntimeLookAt
{
    public LookAtInput LookAtInput { get; set; }
    public float Yaw { get; }
    public float Pitch { get; }
    public Transform LookAtOriginTransform { get; }

    public void SetYawPitchManually(float yaw, float pitch);
    public (float Yaw, float Pitch) CalculateYawPitchFromLookAtPosition(Vector3 lookAtWorldPosition);
}
```

```cs
// Yaw / Pitch（度）を直接指定する
vrm.LookAtTargetType = VRM10ObjectLookAt.LookAtTargetTypes.YawPitchValue;
vrm.Runtime.LookAt.SetYawPitchManually(yaw, pitch);

// ワールド座標を指定する
vrm.LookAtTargetType = VRM10ObjectLookAt.LookAtTargetTypes.YawPitchValue;
vrm.Runtime.LookAt.LookAtInput = new LookAtInput { WorldPosition = worldPosition };
```

視線の向きは、`Process()` の中で Expression の適用と一緒に、目のボーンまたは視線用の Expression に反映されます。

## SpringBone

```cs
public IVrm10SpringBoneRuntime SpringBone { get; }
```

揺れものの再構築、初期姿勢への復帰、外力・一時停止などの設定を行います。

```cs
// 初期姿勢に戻す
vrm.Runtime.SpringBone.RestoreInitialTransform();
```

[IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/)

## ControlRig

```cs
public Vrm10RuntimeControlRig ControlRig { get; }
```

モデルの初期姿勢の違いを吸収して、正規化されたボーンとしてポーズを付けるための仕組みです。
ロード時に `ControlRigGenerationOption.Generate`（既定）を指定した場合だけ生成されます。`None` を指定した場合は `null` です。

ControlRig を生成すると、ルートの `Animator` の `avatar` は ControlRig 用のものに差し替わり、Animator は ControlRig のボーンを動かします。
ControlRig のボーンの回転は、`Process()` の中でモデル本体のボーンに転送されます。

```cs
// 抜粋
public sealed class Vrm10RuntimeControlRig : IDisposable
{
    public IReadOnlyDictionary<HumanBodyBones, Vrm10ControlBone> Bones { get; }
    public Animator ControlRigAnimator { get; }

    public Transform GetBoneTransform(HumanBodyBones bone);
}
```

```cs
// ControlRig の頭のボーンを回す。モデル本体への反映は Process() で行われる
var head = vrm.Runtime.ControlRig?.GetBoneTransform(HumanBodyBones.Head);
if (head != null)
{
    head.localRotation = Quaternion.Euler(0, 30, 0);
}
```

[Vrm10RuntimeControlRig](/api/humanoid/Vrm10RuntimeControlRig/)
