---
title: "`v0.63.2` glTF拡張の実装"
sourcePath: "docs/api/gltf/how_to_impl_extension.md"
---
`UniVRM-0.63.2` から `UniGLTF` の構成が変わって、 `extensions` / `extras` の実装方法が変わりました。

このページのクラス名・ファイルの場所は UniVRM `v0.131.5` のソースで確認しています。
`v0.131.5` では、ソースは `Packages/UniGLTF`、`Packages/VRM`（VRM-0.x）、`Packages/VRM10`（VRM-1.0）の下にあります。

## GLTF 拡張とは

`glTF` は各所に `extensions`, `extras` が定義してありその中身を拡張できます。

* `extensions` (またはextras)
* `asset.extensions` (またはextras)
* `meshes[*].extensions` (またはextras)
* `materials[*].extensions` (またはextras)

など。

`extensions` はオフィシャルに仕様を策定して `JsonSchema` として公開します。

* https://github.com/KhronosGroup/glTF/tree/master/extensions

`extensions` は、`{ベンダー名}_{拡張名}` という命名規則です。
ベンダー名は、 https://github.com/KhronosGroup/glTF に申し込んで登録できます。

`extras` は登録せずにアプリケーション独自に拡張する場合に用います。仕組みは同じです。

> This enables glTF models to contain application-specific properties without creating a full glTF extension

## UniGLTF の extensions

`v0.63.0` 以前は、`GLTF 型` の `extensions` フィールドに、`GLTFExtensions` 型を定義して、`VRM` フィールドを定義するという方法をとっていました。

```csharp
class VRM
{

}

class GLTFExtensions
{
    public VRM VRM;
}

class GLTF
{
    // すべての拡張の型をコンパイル時に知っている必要がある。動的に拡張できない
    public GLTFExtensions extensions;
}
```

この設計だと GLTF と拡張を別ライブラリとして分離することができませんでした。

`v0.63.1` から設計を変更して、すべての `extensions/extras` に同じ型の入れ物を使うように変更しました。
UniGLTF は `import/export` の具体的な内容を知らずに中間データの入れ物として扱います。

```csharp
// Packages/UniGLTF/Runtime/UniGLTF/Format/ExtensionsAndExtras/gltfExtension.cs
// extensions / extras の入れ物として使う型
public abstract class glTFExtension { }

// import 時。パース済みの JSON の部分を保持する
public class glTFExtensionImport : glTFExtension
{
    public IEnumerable<KeyValuePair<JsonNode, JsonNode>> ObjectItems();
}

// export 時。キーごとに UTF-8 の JSON を保持する
public class glTFExtensionExport : glTFExtension
{
    public glTFExtensionExport Add(string key, ArraySegment<byte> raw);
    public static glTFExtensionExport GetOrCreate(ref glTFExtension extension);
}
```

```csharp
// Packages/UniGLTF/Runtime/UniGLTF/Format/glTF.cs（抜粋）
public class glTF
{
    // UniGLTFは具体的な型を知らない。利用側が処理(serialize/deserialize)する
    public glTFExtension extensions;
    public glTFExtension extras;
}
```

## UniGLTF の拡張の書き方

拡張は、以下の部品要素から作れます。

* 名前(JsonPath)。例: `extensions.VRMC_vrm`, `materials[*].extensions.KHR_materials_unlit`
* 拡張の型。`T型`
* デシリアライザー(import)。 `JsonNode => T型`
* シリアライザー(export)。`T型 => jsonバイト列`

### JSONPATH と 型を決める

```csharp
// 型
class GoodMaterial
{
    // `materials[*].extensions.CUSTOM_materials_good`
    public const string EXTENSION_NAME = "CUSTOM_materials_good";

    public int GoodValue;
}
```

### import

```csharp
using System;
using UniGLTF;
using UniJSON;

GoodMaterial DeserializeGoodMaterial(JsonNode json)
{
    // デシリアライズ。手で書くかコード生成する(後述)
}

// ユーティリティ関数例
bool TryGetExtension<T>(glTFExtension extension, string key, Func<JsonNode, T> deserializer, out T value)
{
    if (extension is glTFExtensionImport import)
    {
        // null check 完了
        foreach (var kv in import.ObjectItems())
        {
            if (kv.Key.GetString() == key)
            {
                value = deserializer(kv.Value);
                return true;
            }
        }
    }

    value = default;
    return false;
}

void ImportMaterial(glTFMaterial material)
{
    // material の処理に割り込んで
    if (TryGetExtension(material.extensions, GoodMaterial.EXTENSION_NAME, DeserializeGoodMaterial, out GoodMaterial good))
    {
        // good material 独自の処理
    }
}
```

### export

```csharp
using System;
using UniGLTF;
using UniJSON;

void SerializeGoodMaterial(JsonFormatter f, GoodMaterial value)
{
    // シリアライズ。手で書くかコード生成する(後述)
}

void ExportGoodMaterial(glTFMaterial material, GoodMaterial good)
{
    var f = new JsonFormatter();
    SerializeGoodMaterial(f, good);
    ArraySegment<byte> bytes = f.GetStoreBytes();

    // material の処理に割り込んで。無ければ新規作成する
    glTFExtensionExport.GetOrCreate(ref material.extensions).Add(GoodMaterial.EXTENSION_NAME, bytes);
}
```

## 実装例

### GLTF: GLTF全体
`C#の型からコード生成`

* `Packages/UniGLTF/Runtime/UniGLTF/Format/GltfSerializer.g.cs`
* `Packages/UniGLTF/Runtime/UniGLTF/Format/GltfDeserializer.g.cs`

ジェネレーターの呼び出しコード

* `Packages/UniGLTF/Editor/UniGLTF/Serialization/SerializerGenerator.cs`
* `Packages/UniGLTF/Editor/UniGLTF/Serialization/DeserializerGenerator.cs`
* メニュー：`UniGLTF/Development/Generate Serialization Code`（`Packages/UniGLTF/Editor/TopMenu.cs`。`VRM_DEVELOP` を定義したときだけ表示）

生成コードの呼び出し

* `Packages/UniGLTF/Runtime/UniGLTF/IO/Parser/GlbLowLevelParser.cs`（`GltfDeserializer.Deserialize`）
* `Packages/UniGLTF/Runtime/UniGLTF/IO/ExportingGltfData.cs`（`GltfSerializer.Serialize`）

### GLTF: `meshes[*].extras.targetNames`
`コード生成せずに手書き`

* `Packages/UniGLTF/Runtime/UniGLTF/Format/ExtensionsAndExtras/gltf_mesh_extras_targetNames.cs`

### GLTF: `materials[*].extensions.KHR_materials_unlit`
`コード生成せずに手書き`

* `Packages/UniGLTF/Runtime/UniGLTF/Format/ExtensionsAndExtras/KHR_materials_unlit.cs`

### GLTF: `materials[*].extensions.KHR_texture_transform`
`コード生成せずに手書き`

* `Packages/UniGLTF/Runtime/UniGLTF/Format/ExtensionsAndExtras/KHR_texture_transform.cs`

生成コードの呼び出し

* `Packages/UniGLTF/Runtime/UniGLTF/IO/TextureIO/Import/GltfTextureImporter.cs`（`glTF_KHR_texture_transform.TryGet`）
* `Packages/UniGLTF/Runtime/UniGLTF/IO/MaterialIO/Export/GltfMaterialExportUtils.cs`（`glTF_KHR_texture_transform.Serialize`）

### VRM0: `extensions.VRM`（旧版）
`C#の型からコード生成`

* `Packages/VRM/Runtime/Format/VRMSerializer.g.cs`
* `Packages/VRM/Runtime/Format/VRMDeserializer.g.cs`

ジェネレーターの呼び出しコード

* `Packages/VRM/Editor/AOT/VRMSerializerGenerator.cs`
* `Packages/VRM/Editor/AOT/VRMDeserializerGenerator.cs`
* メニュー：`Packages/VRM/Editor/VrmTopMenu.cs` の `Development/Generate Serialization Code`（`VRM_DEVELOP` を定義したときだけ表示）

生成コードの呼び出し

* `Packages/VRM/Runtime/Format/glTF_VRM_extensions.cs`（`VrmDeserializer.Deserialize`）
* `Packages/VRM/Runtime/IO/VRMExporter.cs`（`VRMSerializer.Serialize`）

### VRM1: `extensions.VRMC_vrm` など
`JsonSchemaからコード生成`

VRM-1.0 は、拡張ごとに分かれています。
拡張ごとに、JSON の中で置かれる場所（JsonPath）が違うのに注意してください。
JsonPath は正式仕様（[vrm-specification](https://github.com/vrm-c/vrm-specification/tree/master/specification)）の各拡張の README に従っています。

| 拡張 | JSON の場所 | 生成コードの場所 |
| --- | --- | --- |
| `VRMC_vrm` | `extensions.VRMC_vrm` | `Packages/VRM10/Runtime/Format/Vrm` |
| `VRMC_springBone` | `extensions.VRMC_springBone` | `Packages/VRM10/Runtime/Format/SpringBone` |
| `VRMC_node_constraint` | `nodes[*].extensions.VRMC_node_constraint` | `Packages/VRM10/Runtime/Format/Constraints` |
| `VRMC_materials_mtoon` | `materials[*].extensions.VRMC_materials_mtoon` | `Packages/VRM10/Runtime/Format/MaterialsMToon` |
| `VRMC_springBone_extended_collider` | `extensions.VRMC_springBone.colliders[*].extensions.VRMC_springBone_extended_collider` | `Packages/VRM10/Runtime/Format/SpringBoneExtendedCollider` |
| `VRMC_springBone_limit` | `extensions.VRMC_springBone.springs[*].joints[*].extensions.VRMC_springBone_limit` | `Packages/VRM10/Runtime/Format/SpringBoneLimit` |
| `VRMC_vrm_animation` | `extensions.VRMC_vrm_animation`（`.vrma` ファイル） | `Packages/VRM10/Runtime/Format/Animation` |
| `VRMC_materials_hdr_emissiveMultiplier` | `materials[*].extensions.VRMC_materials_hdr_emissiveMultiplier` | `Packages/UniGLTF/Runtime/UniGLTF/Format/ExtensionsAndExtras/EmissiveMultiplier` |

- 揺れものの当たり判定（コライダー）は `VRMC_springBone` の `colliders` に、コンストレイントは各 node の `VRMC_node_constraint` に入ります。`VRMC_node_collider`・`VRMC_vrm_constraints` という拡張はありません。
- `VRMC_materials_hdr_emissiveMultiplier` は、正式仕様のリポジトリで Status が `Archived` です。
- `v0.131.5` のジェネレーターは、このほかに実験的な拡張 `VRMC_vrm_expressions_node_transform`（`Packages/VRM10/Runtime/Format/ExpressionsNodeTransform`）も生成します。正式仕様のリポジトリには入っていません。

各フォルダに、型（`Format.g.cs`）、シリアライザー（`Serializer.g.cs`）、デシリアライザー（`Deserializer.g.cs`）が生成されます。
namespace は `UniGLTF.Extensions.{拡張名}` です。

#### ジェネレーターの呼び出しコード

* `Packages/VRM10/Editor/Vrm10SerializerGenerator.cs`：JsonSchema と出力先の対応表を持ち、生成を実行する
* `Packages/VRM10/Editor/Vrm10TopMenu.cs`：メニュー `VRM1/Development/Generate from JsonSchema`（`VRM_DEVELOP` を定義したときだけ表示）
* `Packages/UniGLTF/Editor/Generator/`：JsonSchema から C# を生成する本体（namespace `GenerateUniGLTFSerialization`）

以前の版にあった `Assets\VRM10\Editor\GeneratorMenu.cs` は、`v0.131.5` にはありません。

#### 生成コードの呼び出し

生成された `GltfDeserializer.TryGet` と `GltfSerializer.SerializeTo` を使います。

```csharp
// import（Packages/VRM10/Runtime/IO/Vrm10Importer.cs）
if (UniGLTF.Extensions.VRMC_node_constraint.GltfDeserializer.TryGet(gltfNode.extensions, out UniGLTF.Extensions.VRMC_node_constraint.VRMC_node_constraint ext))
{
    // ...
}

// export（Packages/VRM10/Runtime/IO/Vrm10Exporter.cs）
UniGLTF.Extensions.VRMC_node_constraint.GltfSerializer.SerializeTo(ref gltfNode.extensions, vrmConstraint);
```

* `Packages/VRM10/Runtime/IO/Vrm10Data.cs`（`VRMC_vrm` の読み込み）
* `Packages/VRM10/Runtime/IO/Vrm10Importer.cs`（`VRMC_springBone`、`VRMC_node_constraint`、`VRMC_springBone_extended_collider`、`VRMC_springBone_limit` などの読み込み）
* `Packages/VRM10/Runtime/IO/Vrm10Exporter.cs`（書き出し）
* `Packages/VRM10/Runtime/IO/VrmAnimationImporter.cs`、`Packages/VRM10/Runtime/IO/VrmAnimationExporter.cs`（`VRMC_vrm_animation`）

## コード生成
JSON と C# の型との シリアライズ/デシリアライズは定型コードになるので、ジェネレーターがあります。
C# の型から生成するものと、JsonSchema から C# の型とともに生成するものがあります。

### C# の型から生成

#### シリアライザー・デシリアライザー

ジェネレーターを呼び出すコードを作成します。

* 元になる型
* 出力先

の２つを決めます。static関数を生成するので、namespace と static class で囲ってあげます。

例：`Packages/UniGLTF/Editor/UniGLTF/Serialization/SerializerGenerator.cs`（抜粋）

```csharp
public static class SerializerGenerator
{
    static string OutPath
    {
        get
        {
            return Path.Combine(UnityEngine.Application.dataPath,
            "UniGLTF/Runtime/UniGLTF/Format/GltfSerializer.g.cs");
        }
    }

    public static void GenerateSerializer()
    {
        var info = new ObjectSerialization(typeof(glTF), "gltf", "Serialize_");
        UniGLTFLogger.Log($"{info}");

        using (var s = File.Open(OutPath, FileMode.Create))
        using (var w = new StreamWriter(s, new UTF8Encoding(false)))
        {
            w.Write(Begin);
            info.GenerateSerializer(w, "Serialize");
            w.Write(End);
        }

        UniGLTFLogger.Log($"write: {OutPath}");
        UnityPath.FromFullpath(OutPath).ImportAsset();
    }
}
```

デシリアライザーは `Packages/UniGLTF/Editor/UniGLTF/Serialization/DeserializerGenerator.cs` で、同じ形で `info.GenerateDeserializer(w, "Deserialize")` を呼びます。

:::note
`OutPath` は `Application.dataPath`（`Assets` フォルダ）からの相対パスで書かれています。
`v0.131.5` では生成先のファイルは `Packages/UniGLTF/...` にあるため、出力先がそのとおりになるかは確認が要ります。
:::

#### キー出力の抑制

`index` に無効な値として `-1` を入れる場合に、JSONではキーを出力しないとしたいことがあります。

```csharp
[JsonSchema(Minimum = 0)]
int index = -1;
```

のようにすることで、キーの出力を抑制できます。

```csharp
    // 生成コードのキー出力例
    if(value.index>=0){
```

何も付けないと

```csharp
    // 出力制御無し
    if(true){
```

#### enum のエンコーディング

enumの値の名前を文字列で使う、enumの値の数値を使うの2種類がありえます。
enumの場合はデフォルト値が無いので必須です。

```csharp
[JsonSchema(EnumSerializationType = EnumSerializationType.AsInt)]
public glBufferTarget target;

[JsonSchema(EnumSerializationType = EnumSerializationType.AsLowerString)]
public ProjectionType type;
```

`EnumSerializationType` には `AsInt`、`AsString`、`AsLowerString`、`AsUpperString` があります。

### JsonSchemaから生成

VRM-1.0 の拡張は、正式仕様の JsonSchema から型とシリアライザー・デシリアライザーをまとめて生成します。

`Vrm10SerializerGenerator.Run` は、プロジェクトのルートから次の JsonSchema を読みます。

* glTF の JsonSchema：`glTF/specification/2.0/schema/glTF.schema.json`
* VRM の JsonSchema：`vrm-specification/specification/{拡張名}-1.0/schema/{拡張名}.schema.json` など

`glTF` と `vrm-specification` は UniVRM リポジトリの git submodule です。生成する前に `git submodule update --init` を実行してください。

生成の手順：

1. Scripting Define Symbols に `VRM_DEVELOP` を追加する
2. メニュー `VRM1/Development/Generate from JsonSchema` を実行する
3. 上の表の生成コードの場所に、`Format.g.cs`・`Serializer.g.cs`・`Deserializer.g.cs` が書き出される

拡張を追加する場合は、`Vrm10SerializerGenerator.cs` の `GenerateInfo` の配列に、JsonSchema と出力先の組を追加します。

```csharp
// Packages/VRM10/Editor/Vrm10SerializerGenerator.cs（抜粋）
private const string Vrm10SpecDir = "vrm-specification/specification";
private const string Vrm10FormatGeneratedDir = "Packages/VRM10/Runtime/Format";

new GenerateInfo(
    $"{Vrm10SpecDir}/VRMC_node_constraint-1.0/schema/VRMC_node_constraint.schema.json",
    $"{Vrm10FormatGeneratedDir}/Constraints"
),
```
