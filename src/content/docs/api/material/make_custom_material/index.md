---
title: "CustomMaterial の作り方"
sourcePath: "docs/api/material/make_custom_material/index.md"
---
このページのコードは UniVRM `v0.131.5` のソースで署名を確認しています（コンパイルしての確認はしていません）。

## ShaderGraph で TinyPbr を作成

[VRM10Viewer Sample](/api/sample/vrm10/VRM10Viewer/) には、ShaderGraph で作った PBR と MToon1.0 の簡易シェーダーと、それを使ってロードするコードが入っています。

`v0.131.5` のサンプル（`Packages/VRM10/Samples~/VRM10Viewer`）の内容は次のとおりです。

| 種類 | ファイル |
| --- | --- |
| ShaderGraph | `Assets/TinyPbrOpaque.shadergraph`、`Assets/TinyPbrAlphaBlend.shadergraph`、`Assets/TinyMToonOpaque.shadergraph`、`Assets/TinyMToonAlphaBlend.shadergraph` |
| マテリアルの生成 | `MaterialImporter/TinyPbrMaterialImporter.cs`、`MaterialImporter/TinyMToonMaterialImporter.cs` |
| マテリアルのプロパティの設定 | `MaterialImporter/TinyPbrMaterialContext.cs`、`MaterialImporter/TinyMToonMaterialContext.cs` |
| 振り分け | `MaterialImporter/OrderedMaterialDescriptorGenerator.cs`（MToon → Unlit → PBR の順に試す） |

:::caution[サンプルであり、正式サポート外です]

応急処置のため Sample に入れて、正式サポート外としております。
PBR はそれなりに、MToon は簡易なものになります。

`v0.131.5` のサンプルのコードで読み込んでいる項目は次のとおりです。

- TinyPbr：アルファカットオフ、ベースカラー（係数とテクスチャー）、メタリック・ラフネス（係数とテクスチャー）、オクルージョン、法線マップ、エミッション
- TinyMToon：アルファカットオフ、ベースカラー（係数とテクスチャー）、シェードカラー（係数とテクスチャー）、`shadingToonyFactor`、法線マップ

TinyMToon では、エミッションの読み込みはコメントアウトされています。リム、MatCap、アウトライン、UV アニメーションなど、上に挙げていない MToon の項目は読み込みません。
また `shadingShiftFactor` には、`shadingToonyFactor` の値を設定しています。
両方とも、カリング（`doubleSided`）の設定はコメントアウトされています。アルファブレンドは、`alphaMode` が `BLEND` のときに AlphaBlend 用のシェーダーを選ぶことで扱います。

:::

機能が不足する場合に改造や自作できるように、 `ShaderGraph Shader` の作成と、`Vrm10.LoadPathAsync` でカスタムのシェーダーをロードするための `IMaterialDescriptorGenerator` の作成方法を説明します。

## Shader 関連の命名ガイドライン

シェーダーを中心に複数の関連ファイルを管理するので、一貫した命名にすると便利です。

TinyPbr と名付けた例。

| type                         | name                          |
| ---------------------------- | ----------------------------- |
| shader                       | TinyPbr                       |
| 補助クラス                   | TinyPbrContext.cs             |
| IMaterialDescriptorGenerator | TinyPbrDescriptorGenerator.cs |

## ShaderGraph で Shader を作成

![make shader graph asset](./create_shader_graph_menu.jpg)

`URP - Lit Shader Graph` で作成しました。

![color texure](./sg_first.jpg)

### TextureNode

最低限で動作を確認するために color texture だけを作成します。

- BaseColor に `Sample Texture 2D` を接続
- `Sample Texture 2D` に `Texture2D Asset` を接続
- `Texture2D Asset` を convert to property
- Name `BaseMap`、Reference `_BaseMap`（下のコードの `Shader.PropertyToID("_BaseMap")` と合わせる）
- check `Use Tiling and Offsset`
- check `Exposed`

![texture node settings](./texture_node_settings.jpg)

- TextureProperty に MainTexture Flag

![MainTexture Flag](./set_as_main_texture.jpg)

## IMaterialDescriptorGenerator を作成する

`IMaterialDescriptorGenerator`（namespace `UniGLTF`）は、glTF のマテリアルごとに、どのシェーダーでどう値を設定するか（`MaterialDescriptor`）を返すインタフェースです。

```cs
public interface IMaterialDescriptorGenerator
{
    MaterialDescriptor Get(GltfData data, int i);
    MaterialDescriptor GetGltfDefault(string materialName = null);
}
```

color texture だけを ShaderGraph のシェーダーに設定する最小の例です。
サンプルの `TinyPbrMaterialImporter.cs` を、1 つのクラスに縮めたものです。

```cs
using System.Threading.Tasks;
using UniGLTF;
using UnityEngine;

public sealed class TinyPbrDescriptorGenerator : IMaterialDescriptorGenerator
{
    private static readonly int BaseMapProp = Shader.PropertyToID("_BaseMap");

    private readonly Shader m_shader;
    private readonly UrpGltfDefaultMaterialImporter m_defaultImporter = new UrpGltfDefaultMaterialImporter();

    public TinyPbrDescriptorGenerator(Shader shader)
    {
        m_shader = shader;
    }

    public MaterialDescriptor Get(GltfData data, int i)
    {
        if (i < 0 || i >= data.GLTF.materials.Count)
        {
            // NOTE: Fallback to default material
            return GetGltfDefault(GltfMaterialImportUtils.ImportMaterialName(i, null));
        }

        var src = data.GLTF.materials[i];
        return new MaterialDescriptor(
            GltfMaterialImportUtils.ImportMaterialName(i, src),
            m_shader,
            new MaterialDescriptor.MaterialGenerateAsyncFunc[]
            {
                (material, getTextureAsync, awaitCaller) => GenerateMaterialAsync(data, src, material, getTextureAsync, awaitCaller),
            });
    }

    public MaterialDescriptor GetGltfDefault(string materialName = null) => m_defaultImporter.CreateParam(materialName);

    private static async Task GenerateMaterialAsync(GltfData data, glTFMaterial src, Material dst, GetTextureAsyncFunc getTextureAsync, IAwaitCaller awaitCaller)
    {
        if (src is { pbrMetallicRoughness: { baseColorTexture: { index: >= 0 } } })
        {
            if (GltfPbrTextureImporter.TryBaseColorTexture(data, src, out _, out var desc))
            {
                dst.SetTexture(BaseMapProp, await getTextureAsync(desc, awaitCaller));
                dst.SetTextureOffset(BaseMapProp, desc.Offset);
                dst.SetTextureScale(BaseMapProp, desc.Scale);
            }
        }
    }
}
```

- `MaterialDescriptor` の `(string name, Shader shader, IReadOnlyList<MaterialGenerateAsyncFunc> asyncActions)` のコンストラクタを使っています。マテリアルの生成後に `asyncActions` が呼ばれ、そこでテクスチャーや値を設定します。
- `GetGltfDefault` には、URP の `Universal Render Pipeline/Lit` を使う `UrpGltfDefaultMaterialImporter` を使っています。URP のプロジェクトを前提にしています。

:::caution
この例は、VRM の MToon マテリアル（`VRMC_materials_mtoon`）も含めて、すべてのマテリアルを TinyPbr のシェーダーで作ります。
MToon は別のシェーダーにしたい場合は、サンプルの `OrderedMaterialDescriptorGenerator` のように、マテリアルの種類で振り分けてください。
:::

## TinyPbrDescriptorGenerator を使って vrm をロードする。

`Vrm10.LoadPathAsync` の `materialGenerator` 引数に渡します。

```cs
using UniVRM10;
using UnityEngine;

Shader shaderGraphShader; // ShaderGraph で作ったシェーダー
Vrm10Instance vrm = await Vrm10.LoadPathAsync(path, materialGenerator: new TinyPbrDescriptorGenerator(shaderGraphShader));
```

[UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)
