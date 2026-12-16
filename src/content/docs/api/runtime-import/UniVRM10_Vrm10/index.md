---
title: "UniVRM10.Vrm10"
sourcePath: "docs/api/runtime-import/UniVRM10_Vrm10.md"
---
VRM-1.0 のランタイムロード用の関数です。
VRM-0.x のファイルも、VRM-1.0 に変換（マイグレーション）してロードできます。

`Packages/VRM10/Runtime/IO/Vrm10.cs`

このページの署名と動作は UniVRM `v0.131.5` のソースで確認しています。

## LoadPathAsync

ファイルパス(文字列)からロードします。

```cs
public static async Task<Vrm10Instance> LoadPathAsync(
    string path,
    bool canLoadVrm0X = true,
    ControlRigGenerationOption controlRigGenerationOption = ControlRigGenerationOption.Generate,
    bool showMeshes = true,
    IAwaitCaller awaitCaller = null,
    ITextureDeserializer textureDeserializer = null,
    IMaterialDescriptorGenerator materialGenerator = null,
    VrmMetaInformationCallback vrmMetaInformationCallback = null,
    CancellationToken ct = default,
    ImporterContextSettings importerContextSettings = null,
    IVrm10SpringBoneRuntime springboneRuntime = null)
```

使用例

```cs
using UniVRM10;

Vrm10Instance vrm = await Vrm10.LoadPathAsync(path);
```

引数を一部だけ指定する場合は、名前付き引数を使います。

```cs
using UniGLTF;
using UniVRM10;

Vrm10Instance vrm = await Vrm10.LoadPathAsync(
    path,
    canLoadVrm0X: true,
    showMeshes: false,
    awaitCaller: new RuntimeOnlyAwaitCaller(),
    ct: cancellationToken);

// showMeshes: false にした場合は、準備ができてから表示する
vrm.GetComponent<RuntimeGltfInstance>().ShowMeshes();
```

- Unity のメインスレッドから呼んでください。
- ロードに失敗すると例外を投げます（キャンセル時の `OperationCanceledException` を含む）。

:::note[サンプルでの使用例]

VRM10Viewer サンプルの `VRM10ViewerController.LoadModelBytes` で `Vrm10.LoadBytesAsync` を使っています。

https://github.com/vrm-c/UniVRM/blob/v0.131.5/Packages/VRM10/Samples~/VRM10Viewer/VRM10ViewerController.cs

:::

### 戻り値: Vrm10Instance

[Vrm10Instance](/api/runtime-import/UniVRM10_Vrm10Instance/)

同じ GameObject に [RuntimeGltfInstance](/api/runtime-import/UniGLTF_RuntimeGltfInstance/) が付いています。
使い終わったら `RuntimeGltfInstance.Dispose()` で破棄してください。

### canLoadVrm0X: VRM-0.x をマイグレーションするか

`true`（既定）の場合、VRM-1.0 としてロードできなかったファイルを VRM-0.x として VRM-1.0 に変換してロードします。
VRM-0.x 用の `VrmUtility` でロードした場合とは、アタッチされるコンポーネントが異なります。

`false` の場合、VRM-1.0 としてロードできなければ例外を投げます。

### controlRigGenerationOption: ControlRig を生成するか

`ControlRigGenerationOption.Generate`（既定）または `ControlRigGenerationOption.None` を指定します。
Unity の Humanoid を経由せずにボーンを操作するための仕組みです。

[正規化されていないモデルを操作する](/api/humanoid/Vrm10RuntimeControlRig/)

### showMeshes: ロード完了時に表示するか

`true`（既定）の場合、ロードの最後に `RuntimeGltfInstance.ShowMeshes()` を呼びます。

[ShowMeshes](/api/runtime-import/UniGLTF_RuntimeGltfInstance/#showmeshes)

### awaitCaller: 非同期の制御

ロード中の処理をどのように分割して待つかを指定します。
`null`（既定）の場合は、Play 中（`Application.isPlaying` が `true`）なら `RuntimeOnlyAwaitCaller`、そうでなければ `ImmediateCaller` を使います。

```cs
// Editor の拡張やテストなど、Play していない場所でロードする例
Vrm10Instance vrm = await Vrm10.LoadPathAsync(path, awaitCaller: new ImmediateCaller());
```

[UniGLTF.IAwaitCaller](/api/runtime-import/UniGLTF_IAwaitCaller/)

### `advanced` textureDeserializer: テクスチャーの生成のカスタマイズ

[ktx](/api/runtime-import/import_basisu/) で使われます。

### `advanced` materialGenerator: マテリアル生成のカスタマイズ

既定とは別のマテリアルを生成することができます。
`null`（既定）の場合は、プロジェクトのレンダーパイプライン（Built-in RP または URP）に合うものが選ばれます。

[CustomMaterial の作り方](/api/material/make_custom_material/)

:::caution[URPとBuiltin-RPは自動でスイッチするようになりました]

[glTF/VRM1.0 ScriptedImporters can detect the project&#39;s RenderPipeline. or a user can select manually. by Santarh · Pull Request #2393 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/pull/2393)

:::

### vrmMetaInformationCallback: meta 情報を取得

```cs
public delegate void VrmMetaInformationCallback(
    Texture2D thumbnail,
    UniGLTF.Extensions.VRMC_vrm.Meta vrm10Meta,
    Migration.Vrm0Meta vrm0Meta);
```

モデル本体を作る前に、サムネイルと meta 情報を渡して 1 回呼ばれます。

- VRM-1.0 のファイルの場合：`vrm10Meta` に値が入り、`vrm0Meta` は `null` です。
- VRM-0.x のファイルをマイグレーションした場合：`vrm0Meta` にマイグレーション前の VRM-0.x の meta が入り、`vrm10Meta` は `null` です。

```cs
using UniVRM10;
using UnityEngine;

void OnMeta(Texture2D thumbnail, UniGLTF.Extensions.VRMC_vrm.Meta vrm10Meta, UniVRM10.Migration.Vrm0Meta vrm0Meta)
{
    if (vrm10Meta != null)
    {
        Debug.Log($"VRM-1.0: {vrm10Meta.Name}");
    }
    else if (vrm0Meta != null)
    {
        Debug.Log($"VRM-0.x: {vrm0Meta.title}");
    }
}

Vrm10Instance vrm = await Vrm10.LoadPathAsync(path, vrmMetaInformationCallback: OnMeta);
```

コールバックの中でロードを止める仕組みはありません。
meta を見てロードを中止したい場合は、コールバックの中で `CancellationTokenSource.Cancel()` を呼び、その `CancellationToken` を `ct` に渡してください。
この場合も、モデル本体はいったん最後まで生成され、その後で破棄されます（次の「ct: キャンセル」を参照）。

### ct: キャンセル

`CancellationToken` を渡すと、ロードの途中の決まった箇所でキャンセルを確認し、キャンセルされていれば `OperationCanceledException` を投げます。

- モデル本体の生成（内部の `Vrm10Importer.LoadAsync`）の途中では中断できません。
- 本体の生成が終わった後でキャンセルされていた場合は、生成したモデルを破棄してから `OperationCanceledException` を投げます。

```cs
using System;
using System.Threading;
using UniVRM10;

var cts = new CancellationTokenSource();
try
{
    Vrm10Instance vrm = await Vrm10.LoadPathAsync(path, ct: cts.Token);
}
catch (OperationCanceledException)
{
    // キャンセルされた
}
```

### `advanced` importerContextSettings: その他のオプション

```cs
public class ImporterContextSettings
{
    public bool LoadAnimation { get; }
    public Axes InvertAxis { get; }
    public ImportedTexturesAccessibility ImportedTexturesAccessibility { get; }
}
```

:::caution
`v0.131.5` のソースでは、`Vrm10.LoadPathAsync` に渡した `importerContextSettings` は `Vrm10Importer` まで渡りますが、`Vrm10Importer` は常に `new ImporterContextSettings(false, Axes.X)` で動作します。
:::

### springboneRuntime: SpringBone のランタイムの選択

`null`（既定）の場合は、Play 中なら `Vrm10FastSpringboneRuntime`、そうでなければ `Vrm10FastSpringboneRuntimeStandalone` を使います。

[SpringBone Runtime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/)

## LoadBytesAsync

バイト列からロードします。
引数は `LoadPathAsync` と同じです。

```cs
public static Task<Vrm10Instance> LoadBytesAsync(
    byte[] bytes,
    bool canLoadVrm0X = true,
    ControlRigGenerationOption controlRigGenerationOption = ControlRigGenerationOption.Generate,
    bool showMeshes = true,
    IAwaitCaller awaitCaller = null,
    ITextureDeserializer textureDeserializer = null,
    IMaterialDescriptorGenerator materialGenerator = null,
    VrmMetaInformationCallback vrmMetaInformationCallback = null,
    CancellationToken ct = default,
    ImporterContextSettings importerContextSettings = null,
    IVrm10SpringBoneRuntime springboneRuntime = null)
```

第 1 引数が `NativeArray<byte>` と `ReadOnlyMemory<byte>` の版もあります（引数はそれ以外同じ）。
これらの版では、ロードが終わるまで呼び出し側がメモリを保持してください。`NativeArray<byte>` の破棄も呼び出し側が行います。

```cs
using System.IO;
using UniVRM10;

byte[] bytes = File.ReadAllBytes(path);
Vrm10Instance vrm = await Vrm10.LoadBytesAsync(bytes, showMeshes: true);
```

## LoadGltfDataAsync

`advanced` パース済みの `GltfData` からロードします。
引数は `LoadPathAsync` から `springboneRuntime` を除いたものです。

[UniGLTF.GltfData](/api/runtime-import/UniGLTF_GltfData/)
