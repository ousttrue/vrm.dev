---
title: "UniGLTF.RuntimeGltfInstance"
sourcePath: "docs/api/runtime-import/UniGLTF_RuntimeGltfInstance.md"
---
`Packages/UniGLTF/Runtime/UniGLTF/RuntimeGltfInstance.cs`

このページの署名と動作は UniVRM `v0.131.5` のソースで確認しています。

ランタイムロードした `gltf`（VRM-1.0、VRM-0.x も含む）のヒエラルキーの root にアタッチされる MonoBehaviour です。
glTF 層の情報と、ロード時に生成したリソース（Mesh、Material、Texture、AnimationClip など）を保持します。

:::note

Editor Import にはアタッチされません。

UniGLTF.RuntimeGltfInstance の有無で
runtime-import と editor-import を区別できます。

:::

## リソースの所有と破棄

ロード時に生成された Mesh・Material・Texture・AnimationClip などの `UnityEngine.Object` は、`RuntimeGltfInstance` が所有します（`RuntimeResources` に一覧があります）。
`RuntimeGltfInstance` が破棄されると、`OnDestroy` でこれらのリソースをすべて `Destroy` します。

使い終わったら、`Dispose()` でモデルを破棄してください。
`Dispose()` は `RuntimeGltfInstance` が付いている GameObject（モデルの root）を破棄します。
root の破棄に伴って `OnDestroy` が呼ばれ、リソースも破棄されます。

```cs
public void Dispose();
```

```cs
using UniGLTF;
using UniVRM10;

Vrm10Instance vrm = await Vrm10.LoadPathAsync(path);
RuntimeGltfInstance instance = vrm.GetComponent<RuntimeGltfInstance>();

// 使い終わって不要になった
instance.Dispose();
```

Play 中は、`Dispose()` の代わりに `UnityEngine.Object.Destroy(instance.gameObject)` としても同じです（`Dispose()` は Play 中でなければ `DestroyImmediate` を使います）。

:::caution[コンポーネントだけを破棄しない]

`Destroy(instance)` のように `RuntimeGltfInstance` コンポーネントだけを破棄すると、Mesh や Texture は破棄されますが、GameObject のヒエラルキーはシーンに残ります。
モデルごと破棄する場合は、`Dispose()` か `Destroy(instance.gameObject)` を使ってください。

:::

:::note[リソースを残したい場合]

`TransferOwnership` を使うと、所有しているリソースを別の持ち主に移せます。移したリソースは、`RuntimeGltfInstance` の破棄では破棄されなくなります。

```cs
public void TransferOwnership(TakeResponsibilityForDestroyObjectFunc take);
```

:::

## プロパティ

```cs
// 抜粋
public GameObject Root { get; }
public IReadOnlyList<Transform> Nodes { get; }
public IReadOnlyDictionary<Transform, TransformState> InitialTransformStates { get; }
public IReadOnlyList<(SubAssetKey, UnityEngine.Object)> RuntimeResources { get; }
public IReadOnlyList<Material> Materials { get; }
public IReadOnlyList<Texture> Textures { get; }
public IReadOnlyList<AnimationClip> AnimationClips { get; }
public IReadOnlyList<Mesh> Meshes { get; }
public IReadOnlyList<Renderer> Renderers { get; }
public IReadOnlyList<MeshRenderer> MeshRenderers { get; }
public IReadOnlyList<SkinnedMeshRenderer> SkinnedMeshRenderers { get; }
public IList<Renderer> VisibleRenderers { get; }
```

### Nodes: glTF の node の順に並んだ Transform

`Nodes[i]` が glTF の `nodes[i]` に対応します。

### InitialTransformStates: ロード時の Transform の状態

VRM の T-Pose として利用できます。
SpringBone の再初期化などに利用します。

### Materials, Textures, Meshes, AnimationClips: ロード時に生成したリソース

`RuntimeResources` のうち、それぞれの型のものです。

## ShowMeshes()

```cs
public void ShowMeshes();
```

`VisibleRenderers` に入っている Renderer をまとめて `enabled = true` にする関数です。
`VisibleRenderers` には、ロード時にヒエラルキー内の Renderer（`SkinnedMeshRenderer` と `MeshRenderer`）が入ります。

:::note
ロード関数の `showMeshes` 引数で、ロード完了時に `ShowMeshes()` を呼ぶかどうかを指定できます。
:::

## EnableUpdateWhenOffscreen()

```cs
public void EnableUpdateWhenOffscreen();
```

ヒエラルキー内の SkinnedMeshRenderer の `updateWhenOffscreen = true` をまとめてセットします。
