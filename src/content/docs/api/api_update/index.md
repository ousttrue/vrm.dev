---
title: "0.x to 1.0"
sourcePath: "docs/api/api_update.md"
---
VRM-0.x（旧版）では、機能ごとに別々のコンポーネントをモデルにアタッチしていました。
VRM-1.0 では、ルートの `Vrm10Instance` に機能を集め、実行時の操作は `Vrm10Instance.Runtime`（`Vrm10Runtime`）から行います。

このページの API は UniVRM `v0.131.5` のソースで確認しています。

| VRM-0.x（旧版）               | VRM-1.0                                    |
| ----------------------------- | ------------------------------------------ |
| `VRMBlendShapeProxy`          | `Vrm10Instance.Runtime.Expression`         |
| `VRMLookAtHead`               | `Vrm10Instance.Runtime.LookAt`             |
| `VRMSpringBone`（各 Spring の Root） | `Vrm10Instance.Runtime.SpringBone`  |

- [UniVRM10.Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/)
- [IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/)

## 毎フレームの更新順

### UniVRM の処理順

`Vrm10Instance` は、`UpdateType`（既定は `LateUpdate`）に従って毎フレーム `Vrm10Runtime.Process()` を呼びます。
`Vrm10Runtime.Process()` の中の順番は次のとおりです（`Packages/VRM10/Runtime/Components/Vrm10Runtime/Vrm10Runtime.cs`）。

1. VRM Animation（`Vrm10Runtime.VrmAnimation`）が設定されていれば、ポーズ・Expression のウェイト・視線の入力に反映する
2. ControlRig のポーズを本体のボーンに転送する（ControlRig を生成した場合）
3. Constraint を解決する
4. LookAt（視線）の向きを計算する
5. Expression を適用する。視線の向きもここで目のボーンまたは Expression に適用する
6. SpringBone を処理する（`SpringBone.Process(Time.deltaTime)`）

:::note[既定の SpringBone ランタイムの場合]
実行中のランタイムロードで既定になる `Vrm10FastSpringboneRuntime` では、6 の `Process` は何もしません。
SpringBone は `FastSpringBoneService` の `LateUpdate`（`DefaultExecutionOrder(11010)`）でまとめて処理され、`Vrm10Instance`（`DefaultExecutionOrder(11000)`）より後に動きます。
詳しくは [IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/) を見てください。
:::

### 正式仕様の推奨順

VRM-1.0 の正式仕様（[VRMC_vrm-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/README.ja.md) の「Expression, LookAt, SpringBone, Constraints の適用順」）では、推奨される更新の順番を次のように書いています。

1. ヒューマノイドボーンを解決
2. 頭の位置が決まるので LookAt を解決
3. ExpressionUpdate（外部入力・LipSync・AutoBlink・Expression 型の LookAt で Expression のウェイトを設定）
4. Expression を Apply する
5. コンストレイントを解決
6. SpringBone を解決

### 違い

UniVRM `v0.131.5` は、Constraint を LookAt と Expression より前に解決します。
正式仕様の推奨順では、Constraint は Expression の適用の後です。
この違いが動作に影響するかどうかは、ここでは判断していません。

### 手動で更新する

更新のタイミングをアプリケーション側で決めたい場合は、`UpdateType` を `None` にして、`Vrm10Runtime.Process()` を自分で呼びます。
`Process()` の中の順番は上のとおりで、変えられません。

```csharp
var vrm10 = root.GetComponent<Vrm10Instance>();
vrm10.UpdateType = Vrm10Instance.UpdateTypes.None;

// 毎フレーム、ポーズや入力を設定した後で
vrm10.Runtime.Process();
```

## Expression

:::note[VRMBlendShapeProxy は Vrm10Instance.Runtime.Expression になりました。]

VRM-0.x の `ImmediatelySetValue` と `AccumulateValue` に当たるものは、`SetWeight` に一本化されました。
`SetWeight` で設定した値は、次の `Vrm10Runtime.Process()` でモデルに適用されます。
:::

VRM-0.x（旧版）

```csharp
var proxy = root.GetComponent<VRMBlendShapeProxy>();
proxy.ImmediatelySetValue(BlendShapeKey.CreateFromPreset(BlendShapePreset.A), 0.5f);
```

VRM-1.0

```csharp
var vrm10 = root.GetComponent<Vrm10Instance>();
vrm10.Runtime.Expression.SetWeight(ExpressionKey.CreateFromPreset(ExpressionPreset.aa), 0.5f);
```

## LookAt

:::note[VRMLookAtHead は Vrm10Instance.Runtime.LookAt になりました。]

視線の入力は、`Vrm10Instance.LookAtTargetType` で切り替えます。

- `SpecifiedTransform`：`Vrm10Instance.LookAtTarget` に指定した Transform の位置を見る
- `YawPitchValue`：`Vrm10Instance.Runtime.LookAt` に設定した Yaw / Pitch に従う

設定した値は、次の `Vrm10Runtime.Process()` で適用されます。
旧名の `CalcYawPitchToGaze`・`SetYawPitch`、`Vrm10Instance.Gaze`、`Vrm10RuntimeLookAt.SetLookAtYawPitch` は `Obsolete` です。
:::

### 指定した位置を見る

VRM-0.x（旧版）

```csharp
var lookAt = root.GetComponent<VRMLookAtHead>();
lookAt.Target = target; // Transform
```

VRM-1.0

```csharp
var vrm10 = root.GetComponent<Vrm10Instance>();
vrm10.LookAtTargetType = VRM10ObjectLookAt.LookAtTargetTypes.SpecifiedTransform;
vrm10.LookAtTarget = target; // Transform
```

Transform を使わずにワールド座標を直接渡す場合は、`LookAtInput` を設定します。

```csharp
var vrm10 = root.GetComponent<Vrm10Instance>();
vrm10.LookAtTargetType = VRM10ObjectLookAt.LookAtTargetTypes.YawPitchValue;
vrm10.Runtime.LookAt.LookAtInput = new LookAtInput { WorldPosition = new Vector3(x, y, z) };
```

### Yaw / Pitch を指定する

VRM-0.x（旧版）

```csharp
var lookAt = root.GetComponent<VRMLookAtHead>();
lookAt.Target = null;
lookAt.RaiseYawPitchChanged(yaw, pitch);
```

VRM-1.0

```csharp
var vrm10 = root.GetComponent<Vrm10Instance>();
vrm10.LookAtTargetType = VRM10ObjectLookAt.LookAtTargetTypes.YawPitchValue;
vrm10.Runtime.LookAt.SetYawPitchManually(yaw, pitch);
```
