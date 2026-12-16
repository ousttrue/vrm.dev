---
title: "プロジェクトに含めるシェーダーについて"
sourcePath: "docs/api/project/include_shaders.md"
---
アプリの実行中に glTF や VRM のファイルを読み込む場合、読み込むファイルはビルド時には存在しません。
そのため Unity は、UniVRM がマテリアルの生成に使うシェーダーをビルドに含めることができず、そのままでは実行時にシェーダーが見つからず、モデルが正しく表示されません。

UniVRM は `Shader.Find` でシェーダーを探すので、使うシェーダーがビルドに含まれるようにしておく必要があります。
基本は、`Project Settings` - `Graphics` の `Always Included Shaders` に、下の表のシェーダーを追加します。

どのマテリアルにどのシェーダーが使われるかは、[Material](/univrm1/material/) の対応表を見てください。

:::note[照合した版]

シェーダー名とその使われ方は、UniVRM v0.131.5 のソースと照合しています。
対応する Unity は [Install](/univrm1/install/) を見てください。

:::

図：`Project Settings` の `Always Included Shaders` の設定画面。VRM-1.0 のファイルを URP で扱う場合の例です。
![Always Included Shaders](./always_included_shaders.png)

- [シェーダーのコンパイル - Unity マニュアル](https://docs.unity3d.com/ja/current/Manual/shader-compilation.html)
- [Always Included Shaders - Unity マニュアル](https://docs.unity3d.com/ja/2022.3/Manual/class-GraphicsSettings.html#Always)

## 含めるシェーダー

ランタイムロードに使うパッケージと、レンダーパイプラインごとの一覧です。

### VRM-1.0 を扱うアプリ（com.vrmc.vrm）

`Vrm10.LoadPathAsync` などで読み込む場合です。VRM-0.x のファイルを VRM-1.0 に変換して読み込む場合も同じです。

| シェーダー | Built-in | URP |
| --- | --- | --- |
| `Standard` | ✅ | — |
| `Universal Render Pipeline/Lit` | — | ✅（下の注意を参照） |
| `UniGLTF/UniUnlit` | ✅ | ✅ |
| `VRM10/MToon10` | ✅ | — |
| `VRM10/Universal Render Pipeline/MToon10` | — | ✅ |

### glTF を扱うアプリ（com.vrmc.gltf）

| シェーダー | Built-in | URP |
| --- | --- | --- |
| `Standard` | ✅ | — |
| `Universal Render Pipeline/Lit` | — | ✅（下の注意を参照） |
| `UniGLTF/UniUnlit` | ✅ | ✅ |

### 旧版：VRM-0.x を VRM-0.x のまま扱うアプリ（com.vrmc.univrm）

| シェーダー | Built-in | URP |
| --- | --- | --- |
| `Standard` | ✅ | — |
| `Universal Render Pipeline/Lit` | — | ✅（下の注意を参照） |
| `UniGLTF/UniUnlit` | ✅ | ✅ |
| `VRM/MToon` | ✅ | —（URP 用の MToon（0.x）はありません） |

`com.vrmc.univrm` は、古い UniVRM で書き出された VRM-0.x の Unlit のマテリアル（`VRM/UnlitTexture` など）を、Unity 標準の `Unlit/Texture`・`Unlit/Transparent`・`Unlit/Transparent Cutout` で読み込みます。
そのようなモデルを読む場合は、これらも含めてください。

URP で VRM-0.x のモデルを MToon で表示したい場合は、`com.vrmc.vrm` で VRM-1.0 に変換して読み込みます（[Material](/univrm1/material/) を参照）。

## URP の `Universal Render Pipeline/Lit` について

UniVRM は、URP では glTF の PBR マテリアルを `Universal Render Pipeline/Lit` で作ります（v0.131.5 の `UrpGltfPbrMaterialImporter`）。

:::caution[`Always Included Shaders` に入れるとビルドに長い時間がかかる]

`Universal Render Pipeline/Lit` を `Always Included Shaders` に入れると、初回のビルドに非常に長い時間がかかることが報告されています（[#2498](https://github.com/vrm-c/UniVRM/pull/2498)）。
2 回目以降は、キャッシュが使われるので短くなります。
Unity のフォーラムでも、`Universal Render Pipeline/Lit` は `Always Included Shaders` で使うことを想定していないと説明されています（[Unity Discussions](https://discussions.unity.com/t/urp-lit-sample-is-missing-all-shaders-in-webgl-build/863894/6)）。

:::

`Universal Render Pipeline/Lit` を使うかどうかで、次のどちらかを選びます。

| 方法 | 内容 | 制限 |
| --- | --- | --- |
| `Universal Render Pipeline/Lit` を `Always Included Shaders` に入れる | UniVRM の既定の読み込みのまま使える | 初回のビルドに長い時間がかかる |
| 簡易なシェーダーに差し替える | `IMaterialDescriptorGenerator` を実装し、`Vrm10.LoadPathAsync` の `materialGenerator` に渡して、PBR を ShaderGraph などで作った軽いシェーダーで作る | PBR の表現が簡略になる。差し替え用のシェーダーとコードは自分で用意する |

v0.131.5 の UniVRM 本体には、`Universal Render Pipeline/Lit` の代わりになるシェーダーは含まれていません。
差し替えの例は、サンプル [VRM10Viewer](/api/sample/vrm10/VRM10Viewer/) の TinyPbr にあります。作り方は [CustomMaterial の作り方](/api/material/make_custom_material/) を見てください（サンプルであり、正式サポート外です）。

URP 固有の問題は [URP 対応について](/api/material/urp/) にまとめています。

## その他のシェーダー

UniGLTF の次のシェーダーは、パッケージの `Resources` フォルダに入っているので、ビルドに含める設定は要りません。

- `Hidden/UniGLTF/NormalMapExporter`
- `Hidden/UniGLTF/StandardMapExporter`
- `Hidden/UniGLTF/StandardMapImporter`
