---
title: "VRM10Viewer"
sourcePath: "docs/api/sample/vrm10/VRM10Viewer.md"
---
VRM-1.0 のランタイムロード（アプリの実行中に VRM を読み込む）のサンプルです。
モデルを読み込み、モーションを流し、表情・視線・揺れもの・Meta を画面から確かめられます。

:::note[照合した版]
このページの内容は UniVRM `v0.131.5` のソースで確認しています。Unity での動作確認はしていません。
:::

- フォルダー：[Packages/VRM10/Samples~/VRM10Viewer](https://github.com/vrm-c/UniVRM/tree/v0.131.5/Packages/VRM10/Samples~/VRM10Viewer)（UniVRM のリポジトリでは `Assets/VRM10_Samples/VRM10Viewer` と同じ内容）
- シーン：`VRM10Viewer.unity`
- [WebGL 版](https://vrm-c.github.io/UniVRM/VRM10Viewer/)（ブラウザーで試せます）

## 導入

`com.vrmc.vrm`（VRM-1.0）パッケージの Samples に `VRM10Viewer` として登録されています。
Package Manager からのインポート、または `VRM_Samples-0.XXX.X-YYYY.unitypackage` からのインポートは、[サンプルのインストール](/api/sample/sample_install/) を見てください。

## 使い方

1. `VRM10Viewer.unity` を開いて Play します。
2. 画面左の `Open Model` を押してモデルを選びます。
3. `Open Motion` を押してモーションを選びます（読み込まなくても、同梱の BVH モーションが最初から入っています）。

読み込めるファイルは次のとおりです。

| ボタン | 拡張子 | 内容 |
| --- | --- | --- |
| `Open Model` | `.vrm` | VRM-1.0。VRM-0.x のファイルは VRM-1.0 に変換して読み込む（`canLoadVrm0X: true`） |
| `Open Model` | `.glb` / `.gltf` / `.zip` | VRM として読めなかったときは、glTF として読み込む（`GltfUtility.LoadBytesAsync`） |
| `Open Motion` | `.vrma` / `.glb` / `.gltf` | VRM Animation |
| `Open Motion` | `.bvh` | BVH |

- ファイルを選ぶダイアログは、Editor では `EditorUtility.OpenFilePanel`、Windows のビルドでは Win32 のダイアログを使います。それ以外のビルドでは `Application.dataPath` の `default.vrm`（モーションは `default.bvh`）を読みます。WebGL 版の `Open Model` はブラウザーのファイル選択を使います。
- 起動時のコマンドライン引数に `.vrm` / `.glb` / `.gltf` / `.zip` のパスがあると、そのファイルを最初に読み込みます。

## 画面でできること

画面左のパネル（UI Toolkit の `MainView`）に、次の項目があります。

- Model：`Use CustomPbr` / `Use CustomMToon`（サンプル同梱の簡易マテリアルに差し替えて読み込む）、`Open Model`
- ImportOption：`Use Async`（オフにすると `ImmediateCaller`、オンにすると `RuntimeOnlyAwaitCaller`（WebGL では `RuntimeOnlyNoThreadAwaitCaller`）で読み込む）
- Motion：`Open Motion`、`Paste Pose`（クリップボードにある VRMA の glTF JSON テキストをポーズとして読む）、`T-Pose` / `BVH` の切り替え（`BVH` を選ぶと読み込んだモーションを流す）
- SpringBone：`Singelton`、`Pause`、`Support Scaling`、外力（`ExternalX` / `ExternalY` / `ExternalZ`）、`Reset Spring`、`ReconstructSpring`
- Expression：感情（Happy など 5 種）、口（Aa など 5 種）、まばたき。`AutoEmotions` / `AutoLipSync` / `AutoBlink` をオンにすると自動で動かし、オフにするとスライダーの値を使う
- LookAt：`Lookat Target` をオンにすると注視点の方を向き、オフにすると `Yaw` / `Pitch` のスライダーの値を使う

画面右には、読み込んだモデルの Meta（名前・作者・サムネイル・利用条件など）と、顔を映すカメラの映像を表示します。
`Tab` キーでパネルの表示・非表示を切り替え、`Esc` キーで読み込みを取り消します。

![vrm10viewer](./vrm10viewer.jpg)

（旧版の画面です。v0.131.5 の画面とは異なります。）

## 主なコード

| ファイル | 内容 |
| --- | --- |
| `VRM10ViewerController.cs` | 読み込みの本体。`LoadModelBytes` で `Vrm10.LoadBytesAsync` を呼び、`OnOpenMotionClicked` で VRMA / BVH を読む |
| `UIToolkit/VRM10MainView.cs` | 画面のパネル。毎フレーム、表情・視線の値を `Vrm10Runtime` に渡す |
| `MaterialImporter/` | `Use CustomPbr` / `Use CustomMToon` で使うマテリアルの差し替え（`IMaterialDescriptorGenerator`） |
| `uGui/VRM10ViewerUI.cs` | uGUI 版の画面（シーンの `Canvas` は無効になっています） |

モデルを読む部分は、次の呼び出しです（`VRM10ViewerController.cs` から抜粋）。

```cs
var vrm10Instance = await Vrm10.LoadBytesAsync(bytes,
    canLoadVrm0X: true,
    showMeshes: false,
    awaitCaller: GetIAwaitCaller(opts.UseAsync),
    materialGenerator: GetMaterialDescriptorGenerator(opts),
    vrmMetaInformationCallback: RaiseUpdateMeta,
    ct: cancellationToken,
    springboneRuntime: opts.UseSpringboneSingelton ? new Vrm10FastSpringboneRuntime() : new Vrm10FastSpringboneRuntimeStandalone());

var instance = vrm10Instance.GetComponent<RuntimeGltfInstance>();
instance.ShowMeshes();
instance.EnableUpdateWhenOffscreen();
```

自分のアプリに組み込むときは、まず最小のロード例から始めてください。

- ロードの関数と引数：[UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)
- 読み込みの非同期制御：[UniGLTF.IAwaitCaller](/api/runtime-import/UniGLTF_IAwaitCaller/)
- 表情・視線の操作：[UniVRM10.Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/)
- VRMA の読み込み：[SimpleVrma](/api/sample/vrm10/SimpleVrma/)、[Runtime Vrma](/api/humanoid/runtime_vrma/)
- マテリアルの差し替え：[CustomMaterial の作り方](/api/material/make_custom_material/)

VRM-0.x 向けの同様のサンプル（旧版）は [SimpleViewer](/api/sample/vrm0x/SimpleViewer/) です。
