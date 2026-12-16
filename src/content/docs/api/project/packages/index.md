---
title: "Packages"
sourcePath: "docs/api/project/packages.md"
---
UniVRM のパッケージ構成と、それぞれの役割です。
導入の手順（git URL、unitypackage、対応する Unity、導入できたことの確かめ方）は [Install](/univrm1/install/) にまとめています。

:::note[照合した版]

このページのパッケージ名・依存・フォルダは、UniVRM v0.131.5 のソース（`Packages/*/package.json` など）と照合しています。

:::

## パッケージの一覧

| パッケージ名 | 表示名 | リポジトリのフォルダ | 依存 |
| --- | --- | --- | --- |
| `com.vrmc.gltf` | UniGLTF | `Packages/UniGLTF` | — |
| `com.vrmc.vrm` | VRM-1.0 | `Packages/VRM10` | `com.vrmc.gltf` |
| `com.vrmc.univrm` | VRM | `Packages/VRM` | `com.vrmc.gltf` |

3 つのパッケージは同じ版にそろえます（v0.131.5 では、`com.vrmc.vrm` と `com.vrmc.univrm` が `com.vrmc.gltf` の `0.131.5` に依存しています）。

## 組み合わせ

依存を満たす範囲で組み合わせられます。

| 構成 | パッケージ | できること |
| --- | --- | --- |
| VRM-1.0（最小構成） | `com.vrmc.gltf`、`com.vrmc.vrm` | VRM-1.0 と glTF の読み書き。VRM-0.x のファイルは VRM-1.0 に変換して読み込む |
| VRM-1.0 と VRM-0.x の併用 | `com.vrmc.gltf`、`com.vrmc.vrm`、`com.vrmc.univrm` | 上に加えて、VRM-0.x のファイルを VRM-0.x のまま読み書きする |
| VRM-0.x のみ（旧版） | `com.vrmc.gltf`、`com.vrmc.univrm` | VRM-0.x と glTF の読み書き |
| glTF のみ | `com.vrmc.gltf` | glTF の読み書き |

## 各パッケージの役割

### com.vrmc.gltf（UniGLTF）

- glTF 2.0 の import / export（ランタイムと Editor）
- `.gltf`・`.glb` の Editor import（ScriptedImporter）
- `UniGLTF/UniUnlit` シェーダー
- サンプル：`GltfViewer`

### com.vrmc.vrm（VRM-1.0）

- VRM-1.0 の import / export（ランタイムと Editor）
- `.vrm` の Editor import（ScriptedImporter）。VRM-0.x のファイルは、VRM-1.0 への変換（マイグレーション）を試みる。詳しくは [Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/)
- MToon10 シェーダー（`VRM10/MToon10`、`VRM10/Universal Render Pipeline/MToon10`）
- VRM Animation（`.vrma`）の読み書き
- サンプル：`VRM10Viewer`、`VRM10FirstPersonSample`、`ClothSample`

### com.vrmc.univrm（VRM、旧版）

- VRM-0.x の import / export（ランタイムと Editor）
- `.vrm` の Editor import。VRM-1.0 のファイルは読み込めません
- MToon（0.x）シェーダー（`VRM/MToon`）
- サンプル：`SimpleViewer`、`FirstPersonSample`、`RuntimeExporterSample`、`AnimationBridgeSample`

サンプルの取り込み方は [Install UniVRM Sample](/api/sample/sample_install/) を、シェーダーとビルドの設定は [プロジェクトに含めるシェーダーについて](/api/project/include_shaders/) を見てください。

## ほかの glTF インポーターと併用する

`com.vrmc.gltf` は、`.gltf` と `.glb` の Editor import を既定で受け持ちます。
UnityGLTF（`org.khronos.unitygltf`）や glTFast（`com.atteneder.gltfast`）など、ほかの glTF インポーターと同じプロジェクトで使う場合は、Scripting Define Symbols に次を加えると、UniGLTF のインポーターが既定ではなくなります（v0.131.5 の `GlbScriptedImporter.cs`・`GltfScriptedImporter.cs` で確認）。

- `UNIGLTF_DISABLE_DEFAULT_GLB_IMPORTER`：`.glb`
- `UNIGLTF_DISABLE_DEFAULT_GLTF_IMPORTER`：`.gltf`

旧サイトでは、この併用について [#2461](https://github.com/vrm-c/UniVRM/pull/2461) を案内していました。

## 旧版：v0.125.0 より前の構成

v0.125.0 より前は、シェーダーやテクスチャー関連の機能が `com.vrmc.vrmshaders`（VRMShaders）に分かれていました。
`UniUnlit`、`MToon`、`MToon-1.0` のシェーダーはこのパッケージに入っていました。
v0.125.0 で `com.vrmc.gltf` などに統合され、`com.vrmc.vrmshaders` は無くなりました。

| パッケージ | 依存（v0.125.0 より前） |
| --- | --- |
| `com.vrmc.vrmshaders` | — |
| `com.vrmc.gltf` | `com.vrmc.vrmshaders` |
| `com.vrmc.univrm` | `com.vrmc.vrmshaders`、`com.vrmc.gltf` |
| `com.vrmc.vrm` | `com.vrmc.vrmshaders`、`com.vrmc.gltf` |

どの構成でも `com.vrmc.vrmshaders` が必要で、`com.vrmc.gltf` だけでは動きませんでした。
当時の git URL は [Install](/univrm1/install/) の旧版の節にあります。
個々のシェーダーの説明は [シェーダー](/univrm/shaders/)（旧版）にあります。
