---
title: "IVrm10SpringBoneRuntime"
sourcePath: "docs/api/springbone/vrm1/IVrm10SpringBoneRuntime.md"
---
`v0.127`

VRM-1.0 の SpringBone を実行時に操作するためのインタフェースです。

`Packages/VRM10/Runtime/Components/Vrm10Runtime/Springbone/IVrm10SpringBoneRuntime.cs`

このページの署名と動作は UniVRM `v0.131.5` のソースで確認しています。

`Vrm10Instance.Runtime.SpringBone` からアクセスします。

```cs
Vrm10Instance vrm;
IVrm10SpringBoneRuntime springBone = vrm.Runtime.SpringBone;
```

:::note[SpringBone 関連の操作をまとめました]

```cs
vrm.Runtime.ReconstructSpringBone(); // Obsolete
// 👇
vrm.Runtime.SpringBone.ReconstructSpringBone();
```

`Vrm10Runtime.ExternalForce` も `Obsolete` です。`SetModelLevel` を使ってください。

:::

## interface 抜粋

```cs
public interface IVrm10SpringBoneRuntime : IDisposable
{
    public Task InitializeAsync(Vrm10Instance instance, IAwaitCaller awaitCaller);

    /// <summary>
    /// SpringBone の構成変更を反映して再構築する。
    /// </summary>
    public bool ReconstructSpringBone();

    /// <summary>
    /// initialTransform 状態に復帰。verlet の速度 も 0 に。
    /// </summary>
    public void RestoreInitialTransform();

    /// <summary>
    /// Joint レベルの可変情報をセットする
    /// stiffness,
    /// </summary>
    public void SetJointLevel(Transform joint, BlittableJointMutable jointSettings);

    /// <summary>
    /// Model レベルの可変情報をセットする
    /// 風, pause, scaling
    /// </summary>
    public void SetModelLevel(Transform modelRoot, BlittableModelLevel modelSettings);

    /// <summary>
    /// 毎フレーム Vrm10Runtime.Process から呼ばれる。
    /// </summary>
    public void Process(float deltaTime);

    /// <summary>
    /// from Vrm10Instance.OnDrawGizmosSelected
    /// </summary>
    public void DrawGizmos();
}
```

`InitializeAsync`・`Process`・`DrawGizmos` は UniVRM の内部（ロード時、`Vrm10Runtime.Process`、Gizmo の描画）から呼ばれます。
アプリケーションから呼ぶのは、主に次の 4 つです。

### 再構築する

SpringBone の構成が変わったり、T-Pose が変わった場合に最初から再構築します。
重い処理となります。

```cs
Vrm10Instance vrm;
vrm.Runtime.SpringBone.ReconstructSpringBone();
```

:::note
モデルのスケーリングを変更した場合は、呼び出しが必要です。
初期値の中にスケーリングの影響を受ける項目があるためで、再初期化が必要です。
:::

### 初期姿勢にする

すべての Joint の localRotation を初期化したときの値に戻し、速度も 0 にします。

```cs
Vrm10Instance vrm;
vrm.Runtime.SpringBone.RestoreInitialTransform();
```

- [SpringBoneの状態をリセットする機能 · Issue #2348 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2348)

### model level

モデル単位の設定です。第 1 引数にはモデルの root（`Vrm10Instance` が付いている Transform）を渡します。

```cs
namespace UniGLTF.SpringBoneJobs.Blittables
{
    public readonly struct BlittableModelLevel
    {
        private readonly float4 _data;

        /// <summary>
        /// World 座標系の追加の力。風など。
        /// </summary>
        public float3 ExternalForce => _data.xyz;

        /// <summary>
        /// 処理結果の Transform への書き戻しを停止する。
        /// </summary>
        public bool StopSpringBoneWriteback => ((int)_data.w & 1) != 0;

        /// <summary>
        /// スケール値に連動して SpringBone のパラメータを自動調整する。
        /// (見た目の角速度が同じになるようにする)
        /// </summary>
        public bool SupportsScalingAtRuntime => ((int)_data.w & 2) != 0;

        public BlittableModelLevel(float3 externalForce = default,
            bool stopSpringBoneWriteback = false,
            bool supportsScalingAtRuntime = false);
    }
}
```

`readonly struct` なので、値はコンストラクタで渡します。
`float3` は `Unity.Mathematics` の型で、`Vector3` から暗黙に変換できます。

```cs
using UniGLTF.SpringBoneJobs.Blittables;
using UniVRM10;
using UnityEngine;

Vrm10Instance vrm;
vrm.Runtime.SpringBone.SetModelLevel(vrm.transform, new BlittableModelLevel(
    externalForce: new Vector3(x, y, z),
    stopSpringBoneWriteback: false,
    supportsScalingAtRuntime: true));
```

`SetModelLevel` はすべての項目をまとめて上書きします。一部だけを変えたい場合も、残りの項目を含めて指定してください。

#### StopSpringBoneWriteback: 一時停止する

SpringBone の処理は継続しますが、結果を Transform に書き戻す処理を停止します。

- [SpringBoneをアバターごとに停止、再開させる機能 · Issue #2347 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2347)

#### ExternalForce: 外力

風など一時的な外からのフォースを加えます。

:::note
world座標です。
:::

:::note
gravity 設定と同じ効果です。
model 一体に対してまとめて force を加えることができます。
:::

- [\[1.0\] SpringBone の外力(重力的な)を毎フレームアプリから制御できるインタフェース · Issue #1860 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/1860)
- [【VRM1】Unity実行中にVRM10 Spring Boneの重力設定の変更をリアルタイムに画面に反映したい · Issue #1829 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/1829)
- [Wind effects · Issue #1732 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/1732)
- [\# 1863](https://github.com/vrm-c/UniVRM/pull/1868)
- [アプリケーションから動的に Spring に対する外力を作用させるインタフェース by ousttrue · Pull Request #1861 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/pull/1861)

#### SupportsScalingAtRuntime: Scaling のモード変更

モデルのスケールに合わせて SpringBone のパラメータを自動で調整し、スケールを変えても見た目の動きが変わらないようにします。

- [スケールを大きくすると、SpringBoneの動きがおかしくなる。 · Issue #2403 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2403)

### joint level

joint 単位の設定です。stiffness, dragForce などのパラメーター変更を反映します。
再構築より軽量です。

第 1 引数には joint の Transform、第 2 引数には `BlittableJointMutable` を渡します。
`VRM10SpringBoneJoint` コンポーネントの `Blittable` プロパティは、そのコンポーネントの現在の値から `BlittableJointMutable` を作ります。

```cs
using UniVRM10;

Vrm10Instance vrm;
VRM10SpringBoneJoint joint;

// VRM10SpringBoneJoint の値を書き換えてから反映する
joint.m_stiffnessForce = 0.5f;
joint.m_dragForce = 0.2f;
vrm.Runtime.SpringBone.SetJointLevel(joint.transform, joint.Blittable);
```

UniVRM の Editor（`VRM10SpringBoneJointEditor`）も、Play 中に Inspector で joint の値を変えたときに同じ呼び出しをしています。

- [VRM1.0でエディターの再生中にSpringBoneの調整ができない · Issue #2410 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2410)

## ランタイムの種類

UniVRM には、`IVrm10SpringBoneRuntime` の実装として次の 2 つがあります。

| 実装 | 動き方 | 既定になる場面 |
| --- | --- | --- |
| `Vrm10FastSpringboneRuntime` | シングルトンの `FastSpringBoneService` がシーンのすべての VRM-1.0 をまとめて処理する | Play 中のランタイムロード |
| `Vrm10FastSpringboneRuntimeStandalone` | モデルごとに `Vrm10Runtime.Process` の中で処理する | シーンに配置したモデルを Play した場合。Play していないときのランタイムロード |

どちらも Unity C# Job System で実装されています。

### ランタイムロードで選ぶ

`Vrm10.LoadPathAsync` / `Vrm10.LoadBytesAsync` の `springboneRuntime` 引数で指定します。
`null`（既定）の場合は、Play 中なら `Vrm10FastSpringboneRuntime` です。

```cs
Vrm10Instance vrm = await Vrm10.LoadPathAsync(path,
    springboneRuntime: new Vrm10FastSpringboneRuntimeStandalone());
```

### シーン配置で選ぶ

シーンに配置した VRM-1.0 の root に、次のどちらかのコンポーネントをアタッチします。
何もアタッチしない場合は `Vrm10FastSpringboneRuntimeStandalone` になります。

- `Vrm10FastSpringboneRuntimeProvider`：`Vrm10FastSpringboneRuntime` を使う
- `Vrm10FastSpringboneRuntimeStandaloneProvider`：`Vrm10FastSpringboneRuntimeStandalone` を使う

:::note[editor の scene play 時は Standalone 版がデフォルトになりました]

`v0.128`

:::

## Vrm10FastSpringboneRuntime

- Unity C# Job System
- シングルトンでシーンすべての vrm-1.0 をバッチングする

という特徴があります。

`Vrm10Runtime.Process` からの `Process(deltaTime)` では何もせず、`FastSpringBoneService` の `LateUpdate` で処理されます。

### FastSpringBoneService(singleton)

`Packages/VRM10/Runtime/FastSpringBone/FastSpringBoneService.cs`（namespace `UniVRM10.FastSpringBones`）

```cs
// 抜粋
[DefaultExecutionOrder(11010)]
public sealed class FastSpringBoneService : MonoBehaviour
{
    public enum UpdateTypes
    {
        Manual,
        LateUpdate,
    }

    public UpdateTypes UpdateType = UpdateTypes.LateUpdate;

    // 初回のアクセスで "FastSpringBone Service" という GameObject を作り、DontDestroyOnLoad にする
    public static FastSpringBoneService Instance { get; }

    public static void Free();

    public void ManualUpdate(float deltaTime);
}
```

:::tip

Vrm10Instance より後ろです。

```csharp
[DefaultExecutionOrder(11000)]
public class Vrm10Instance : MonoBehaviour
```

:::

:::caution[非play時に動作できません]

`Instance` は `DontDestroyOnLoad` を使うため、Play 中でないと動作しません。

:::

:::note
明示的に破棄を行いたい場合は `FastSpringBoneService.Free()` を呼んでください。
:::

### FastSpringBoneService(manual update)

`v0.106.0`

- `FastSpringBoneService.UpdateTypes.Manual` を追加
- `FastSpringBoneService.ManualUpdate` を追加

```cs
using System.Collections.Generic;
using UniVRM10;
using UniVRM10.FastSpringBones;
using UnityEngine;

// 管理している VRM-1.0 がすべて入っている
List<Vrm10Instance> instances;

// setup
foreach (var instance in instances)
{
    // SpringBone を手動にするために、
    // VRM-1.0 本体も手動に変更している。
    // VRM本体 => SpringBone という処理順を守る。
    instance.UpdateType = Vrm10Instance.UpdateTypes.None;
}
FastSpringBoneService.Instance.UpdateType = FastSpringBoneService.UpdateTypes.Manual;

// each frame
foreach (var instance in instances)
{
    // SpringBone よりも先に Vrm10Instance を更新
    instance.Runtime.Process();
}
// 最後に FastSpringBoneService を更新
// すべての VRM-1.0 の SpringBone がまとめて処理されます。
FastSpringBoneService.Instance.ManualUpdate(Time.deltaTime);
```

`UpdateType` が `Manual` でないときに `ManualUpdate` を呼ぶと `ArgumentException` になります。

## Vrm10FastSpringboneRuntimeStandalone

Vrm10FastSpringboneRuntime のシングルトンをやめて、モデルごとに `Vrm10Runtime.Process` から駆動するように改造した版です。
EditorPlay など小規模なシーンを想定しています。

- [UniVRM タイムライン…プレイモードとエデットモードで挙動が異なる · Issue #1971 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/1971)
- [\[1.0\] FastSpringBone Service does not disposed when I change the code while playing in editor · Issue #1567 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/1567)

- Unity job system で実装されている
- Vrm10Runtime.Process 処理の 6 番目に実行される

```cs
public class Vrm10Runtime : IDisposable
{
    public void Process()
    {
        // 1. Update From VrmAnimation
        // 2. Control Rig
        // 3. Constraints
        // 4. Gaze control
        // 5. Apply Expression
        // 6. SpringBone
        SpringBone.Process(Time.deltaTime); // 👈
    }
}
```

`Vrm10Instance.UpdateType` を `None` にして `Vrm10Runtime.Process()` を自分で呼べば、SpringBone も同じタイミングで処理されます。
