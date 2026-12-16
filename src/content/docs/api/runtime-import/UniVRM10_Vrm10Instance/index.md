---
title: "UniVRM10.Vrm10Instance"
sourcePath: "docs/api/runtime-import/UniVRM10_Vrm10Instance.md"
---
VRM-1.0 のモデルのヒエラルキーの root に付く MonoBehaviour です。
ランタイムロードしたモデルにも、Editor でインポートしたモデル（Prefab）にも付きます。

`Packages/VRM10/Runtime/Components/Vrm10Instance/Vrm10Instance.cs`

このページの署名と動作は UniVRM `v0.131.5` のソースで確認しています。

## 3 つの役割

| メンバー | 中身 | 使う場面 |
| --- | --- | --- |
| `Vrm`（`VRM10Object`） | meta・表情・視線・FirstPerson の設定（ファイルから読んだ値） | 設定を読む。FirstPerson の初期化 |
| `SpringBone`（`Vrm10InstanceSpringBone`） | SpringBone の構成（コライダーグループと Spring） | 揺れものの構成を読む・変える |
| `Runtime`（`Vrm10Runtime`） | Play 中の状態と、毎フレームの処理 | 表情・視線・揺れもの・ポーズを操作する |

`Vrm` と `SpringBone` はシリアライズされる設定で、`Runtime` は Play 中だけ作られる実行時の状態です。

## ランタイムロードと Editor インポートの違い

| | ランタイムロード（`Vrm10.LoadPathAsync` など） | Editor インポート（Prefab をシーンに配置） |
| --- | --- | --- |
| [RuntimeGltfInstance](/api/runtime-import/UniGLTF_RuntimeGltfInstance/) | 付く | 付かない |
| リソース（Mesh、Texture など）の持ち主 | `RuntimeGltfInstance` | アセット |
| ControlRig | `ControlRigGenerationOption.Generate`（既定）なら作られる | 作られない |
| SpringBone のランタイム | ロードの中で初期化される。既定は Play 中なら `Vrm10FastSpringboneRuntime` | `Runtime` を作るときに初期化される。既定は `Vrm10FastSpringboneRuntimeStandalone` |

`RuntimeGltfInstance` が付いているかどうかで、ランタイムロードしたモデルかどうかを判別できます。
SpringBone のランタイムの選び方は [IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/) を見てください。

## 初期化と更新

```cs
// 抜粋
[DefaultExecutionOrder(11000)]
public class Vrm10Instance : MonoBehaviour
{
    public enum UpdateTypes
    {
        None,
        Update,
        LateUpdate,
    }

    public UpdateTypes UpdateType = UpdateTypes.LateUpdate;

    public Vrm10Runtime Runtime { get; }

    public void DisposeRuntime();
}
```

- `Runtime` は、`Start` で（またはそれより前に `Runtime` プロパティを読んだときに）作られます。ランタイムロードしたモデルの `Vrm10Instance` は、ロードが終わるまで `enabled = false` になっています。
- 毎フレーム、`UpdateType` に従って `Update` または `LateUpdate` で `Runtime.Process()` を呼びます。既定は `LateUpdate` です。
- `UpdateType` を `None` にすると自動では呼ばれません。自分で `Runtime.Process()` を呼んでください。
- 処理の内容と順番は [Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/) を見てください。

```cs
// 処理のタイミングを自分で決める例
vrm.UpdateType = Vrm10Instance.UpdateTypes.None;

void LateUpdate()
{
    // ポーズや表情を設定してから
    vrm.Runtime.Process();
}
```

## 破棄

- `Vrm10Instance` が破棄されると、`OnDestroy` で `DisposeRuntime()` が呼ばれ、`Runtime`（ControlRig、SpringBone のバッファなど）が破棄されます。
- ランタイムロードしたモデルは、`RuntimeGltfInstance.Dispose()` でモデルごと破棄してください。ロード時に作ったリソースも破棄されます。

```cs
vrm.GetComponent<RuntimeGltfInstance>().Dispose();
```

## Runtime

```cs
public Vrm10Runtime Runtime { get; }
```

Play 中のモデルを操作します。

```cs
vrm.Runtime.Expression.SetWeight(ExpressionKey.CreateFromPreset(ExpressionPreset.happy), 1.0f);
```

[Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/)

## Vrm

```cs
public VRM10Object Vrm;
```

`VRM10Object` は ScriptableObject で、ファイルから読んだ設定を持ちます。

```cs
// 抜粋
public class VRM10Object : PrefabRelatedScriptableObject
{
    public VRM10ObjectMeta Meta;
    public VRM10ObjectExpression Expression;
    public VRM10ObjectLookAt LookAt;
    public VRM10ObjectFirstPerson FirstPerson;
}
```

- `FirstPerson` の使い方は [FirstPerson](/api/firstperson/vrm1_firstperson/) を見てください。
- 各項目の意味は [VRM 1.0 の meta](/vrm1/meta/)、[表情](/vrm1/expression/)、[視線と一人称](/vrm1/lookat_firstperson/) を見てください。

## SpringBone

```cs
public Vrm10InstanceSpringBone SpringBone;
```

```cs
// 抜粋
public sealed class Vrm10InstanceSpringBone
{
    public List<VRM10SpringBoneColliderGroup> ColliderGroups;
    public List<Spring> Springs;
}
```

Play 中にこの構成を変えた場合は、`vrm.Runtime.SpringBone.ReconstructSpringBone()` で反映します。

[IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/)

## ボーンの取得

```cs
public UniHumanoid.Humanoid Humanoid { get; }
public bool TryGetBoneTransform(HumanBodyBones bone, out Transform t);
```

モデルの本来のボーン（VRM ファイルに記録されたヒューマノイドボーン）を返します。
ControlRig を生成した場合、`Animator.GetBoneTransform` は ControlRig のボーンを返すので、区別してください（[Vrm10RuntimeControlRig](/api/humanoid/Vrm10RuntimeControlRig/)）。

```cs
if (vrm.TryGetBoneTransform(HumanBodyBones.Head, out var head))
{
    // head はモデル本来の頭のボーン
}
```

## 視線の入力

```cs
public Transform LookAtTarget;
public VRM10ObjectLookAt.LookAtTargetTypes LookAtTargetType;
```

視線の入力の種類と使い方は [Vrm10Runtime の LookAt](/api/runtime-import/UniVRM10_Vrm10Runtime/#lookat) を見てください。
