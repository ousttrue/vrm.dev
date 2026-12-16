---
title: "Material"
sourcePath: "docs/univrm1/material/index.md"
---
UniVRM が import / export のときに使うシェーダーと、レンダーパイプライン（Built-in・URP）ごとの対応です。
マテリアルの対応はこのページを正本とし、ビルドの設定は [プロジェクトに含めるシェーダーについて](/api/project/include_shaders/)、URP 固有の問題は [URP 対応について](/api/material/urp/) にまとめています。

:::note[照合した版]

このページの内容は、UniVRM v0.131.5 のソース（`Packages/UniGLTF/Runtime/UniGLTF/IO/MaterialIO`、`Packages/VRM10/Runtime/IO/Material`、`Packages/VRM/Runtime/IO/MaterialIO`）と照合しています。
対応する Unity は [Install](/univrm1/install/) を見てください。

:::

## レンダーパイプラインの判定

UniVRM は `GraphicsSettings.currentRenderPipeline` を見て、使う処理を切り替えます。

- 未設定のとき：Built-in Render Pipeline
- 型名に `UniversalRenderPipeline` を含むアセットのとき：URP
- それ以外（HDRP など）：Built-in 用の処理になります。HDRP には対応していません

Editor で `.vrm`（VRM-1.0）を取り込む場合は、Inspector の `Materials` タブにある `RenderPipeline`（`Auto` / `BuiltinRenderPipeline` / `UniversalRenderPipeline`、Experimental と表示されます）で、判定を上書きできます。
既定の `Auto` は上の判定に従います。

## Import：VRM-1.0（com.vrmc.vrm）

`Vrm10.LoadPathAsync` などのランタイムロードと、`.vrm` の Editor import で使われます。
glTF のマテリアルごとに、MToon → Unlit → PBR の順に判定します。

| glTF のマテリアル | Built-in | URP |
| --- | --- | --- |
| `VRMC_materials_mtoon` | `VRM10/MToon10` | `VRM10/Universal Render Pipeline/MToon10` |
| `KHR_materials_unlit` | `UniGLTF/UniUnlit` | `UniGLTF/UniUnlit`（Built-in と同じシェーダー） |
| PBR（拡張なし） | `Standard` | `Universal Render Pipeline/Lit` |
| マテリアルの指定が無いとき | `Standard` | `Universal Render Pipeline/Lit` |

VRM-0.x のファイルを `com.vrmc.vrm` で読み込むと、先に VRM-1.0 に変換（マイグレーション）されます。
VRM-0.x の MToon は `VRMC_materials_mtoon` に変換されるので、URP でも `VRM10/Universal Render Pipeline/MToon10` で表示できます。
変換で変わる点は [アップグレードの互換性](/univrm1/migrate_vrm0/feature/) を見てください。

使うシェーダーを差し替えたい場合は、`IMaterialDescriptorGenerator` を実装して `Vrm10.LoadPathAsync` の `materialGenerator` に渡します（[CustomMaterial の作り方](/api/material/make_custom_material/)）。
Editor import では、`Project Settings` の `VRM10` で `Material Descriptor Generator Factory` を指定すると、それが優先されます。

## Export：VRM-1.0（com.vrmc.vrm）

書き出すマテリアルのシェーダー名で判定します。対応していないシェーダーは、ベースカラー（色とテクスチャー）だけを PBR として書き出します。

| Unity のシェーダー | Built-in で書き出すとき | URP で書き出すとき |
| --- | --- | --- |
| `VRM10/MToon10` | `VRMC_materials_mtoon` | ベースカラーのみ |
| `VRM10/Universal Render Pipeline/MToon10` | ベースカラーのみ | `VRMC_materials_mtoon` |
| `Standard` | PBR | ベースカラーのみ |
| `Universal Render Pipeline/Lit` | ベースカラーのみ | PBR |
| `UniGLTF/UniUnlit` | `KHR_materials_unlit` | `KHR_materials_unlit` |
| `Unlit/Color`、`Unlit/Texture`、`Unlit/Transparent`、`Unlit/Transparent Cutout` | `KHR_materials_unlit` | ベースカラーのみ |
| `Universal Render Pipeline/Unlit` | ベースカラーのみ | `KHR_materials_unlit` |
| `VRM/MToon`（0.x） | ベースカラーのみ | ベースカラーのみ |

`VRM/MToon`（0.x）のマテリアルを VRM-1.0 として書き出す前に、MToon10 に変換してください。
Project ウィンドウでマテリアルを選び、`Assets` メニュー（右クリックメニュー）の `VRM10` - `MToon -> MToon10 Material Migration` で変換できます。
変換先は Built-in 用の `VRM10/MToon10` です。

## 旧版：VRM-0.x（com.vrmc.univrm）

`com.vrmc.univrm` で VRM-0.x のまま読み書きする場合の対応です。

| 処理 | Built-in | URP |
| --- | --- | --- |
| Import：MToon（`VRM/MToon`） | `VRM/MToon` | 対応なし。UniVRM が書き出した VRM-0.x では、MToon のマテリアルに `KHR_materials_unlit` が付いているので、`UniGLTF/UniUnlit` で表示されます |
| Import：Unlit | `UniGLTF/UniUnlit` | `UniGLTF/UniUnlit` |
| Import：PBR | `Standard` | `Universal Render Pipeline/Lit` |
| Export | `VRM/MToon`・`Standard`・`UniGLTF/UniUnlit` など | 対応なし（例外になります） |

:::caution[URP で VRM-0.x の MToon を使う場合]

`com.vrmc.univrm` は、URP 用の MToon（0.x）シェーダーを持っていません。
URP で VRM-0.x のモデルを MToon で表示するには、`com.vrmc.vrm` で VRM-1.0 に変換して読み込み、`VRM10/Universal Render Pipeline/MToon10` を使ってください。
ランタイムでは `Vrm10.LoadPathAsync` の `canLoadVrm0X` を `true`（既定値）にします（[UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)）。

:::

Built-in の VRM-0.x の import では、古い UniVRM が使っていたシェーダー名を次のように読み替えます。

| 古いシェーダー名 | 読み込むシェーダー |
| --- | --- |
| `VRM/UnlitTexture` | `Unlit/Texture` |
| `VRM/UnlitTransparent` | `Unlit/Transparent` |
| `VRM/UnlitCutout` | `Unlit/Transparent Cutout` |
| `UniGLTF/StandardVColor` | `UniGLTF/UniUnlit` |
| `VRM/UnlitTransparentZWrite` | `VRM/MToon` |
