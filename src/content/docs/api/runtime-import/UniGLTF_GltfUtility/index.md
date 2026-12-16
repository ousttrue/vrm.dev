---
title: "UniGLTF.GltfUtility"
sourcePath: "docs/api/runtime-import/UniGLTF_GltfUtility.md"
---
glb / glTF importer

:::note[glTF形式]
glTF は テクスチャーなどが別ファイルで提供されるため、
扱いが難しい場合があります。
Platformによっては自由にファイルシステムにアクセスできないことが想定されます。
`gltf` と `glb` では、 `glb` を推奨します。
:::

## LoadAsync

ファイルパス(文字列)からロードします。

```cs
Task<RuntimeGltfInstance> GltfUtility.LoadAsync(
  string path,
  IAwaitCaller awaitCaller = null,
  IMaterialDescriptorGenerator materialGenerator = null
)
```

### awaitCaller: 非同期の制御

`awaitCaller` を省略すると、警告を出したうえで `ImmediateCaller` を使います。
Play 中は、処理を複数フレームに分ける `RuntimeOnlyAwaitCaller` の指定が推奨されています。
各実装の違いは [UniGLTF.IAwaitCaller](/api/runtime-import/UniGLTF_IAwaitCaller/) を参照してください。

```cs
RuntimeGltfInstance instance = await GltfUtility.LoadAsync(path, awaitCaller: new RuntimeOnlyAwaitCaller());
instance.ShowMeshes();
```

### materialGenerator（上級者向け）

マテリアルの作り方を差し替えるときに指定します。
例は [CustomMaterial の作り方](/api/material/make_custom_material/) を参照してください（VRM-1.0 向けの説明ですが、`IMaterialDescriptorGenerator` は共通です）。

## LoadBytesAsync

バイト列からロードします。
オプションは LoadAsync と同じです。

path には `glTF` ファイルへのパスを指定してください。
テクスチャーなど外部ファイルの相対パスの起点になります。

```cs
Task<RuntimeGltfInstance> GltfUtility.LoadBytesAsync(
  string path, byte[] bytes,
  IAwaitCaller awaitCaller = null,
  IMaterialDescriptorGenerator materialGenerator = null
)
```

:::note[照合した版]
署名と `awaitCaller` の既定値は UniVRM v0.131.5 の `Packages/UniGLTF/Runtime/UniGLTF/IO/GltfUtility.cs` と照合しました。コード例はコンパイルしていません。
:::
