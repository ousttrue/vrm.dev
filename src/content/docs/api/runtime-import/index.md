---
title: "RuntimeImport"
sourcePath: "docs/api/runtime-import/index.md"
---
アプリケーションの実行中に、VRM や glTF のファイルを読み込んでモデルを作る方法です（シーンにあらかじめ配置しない）。
Editor でアセットとしてインポートしたモデルとは、付くコンポーネントやリソースの持ち主が違います。

:::note[照合した版]
このページの内容は UniVRM `v0.131.5` のソースで確認しています。
:::

## 最小のロード

VRM-1.0 のファイルは `Vrm10.LoadPathAsync` でロードします。

```cs
using UniVRM10;

Vrm10Instance vrm = await Vrm10.LoadPathAsync(path);
```

引数の詳細、バイト列からのロード、キャンセルは [UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/) を見てください。

## VRM-1.0 と VRM-0.x のどちらでロードするか

| ロードの方法 | 対象のファイル | 戻り値 | 操作に使うコンポーネント |
| --- | --- | --- | --- |
| [Vrm10.LoadPathAsync](/api/runtime-import/UniVRM10_Vrm10/) | VRM-1.0。`canLoadVrm0X: true`（既定）なら VRM-0.x も VRM-1.0 に変換してロード | `Vrm10Instance` | [Vrm10Instance](/api/runtime-import/UniVRM10_Vrm10Instance/)、[Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/) |
| [VrmUtility.LoadAsync](/api/runtime-import/VRM_VrmUtility/)（旧版） | VRM-0.x | `RuntimeGltfInstance` | VRM-0.x のコンポーネント（[BlendShapeProxy](/api/runtime-import/VRM_BlendShapeProxy/) など） |
| [GltfUtility.LoadAsync](/api/runtime-import/UniGLTF_GltfUtility/) | glTF / glb | `RuntimeGltfInstance` | なし（glTF 層のみ） |

新しく作るアプリケーションでは、VRM-0.x のファイルも `Vrm10.LoadPathAsync` で VRM-1.0 としてロードし、操作を VRM-1.0 の API にそろえることができます。
VRM-0.x のコンポーネントのまま扱いたい場合だけ `VrmUtility` を使います。

## 表示と破棄

- ロードしたモデルの root には [RuntimeGltfInstance](/api/runtime-import/UniGLTF_RuntimeGltfInstance/) が付きます。ロード時に作った Mesh・Material・Texture などは、これが持っています。
- `showMeshes: false` でロードした場合は、準備ができてから `RuntimeGltfInstance.ShowMeshes()` で表示します。
- 使い終わったら `RuntimeGltfInstance.Dispose()` で破棄します。モデルの GameObject と一緒に、ロード時に作ったリソースも破棄されます。

```cs
using UniGLTF;
using UniVRM10;

Vrm10Instance vrm = await Vrm10.LoadPathAsync(path, showMeshes: false);
var instance = vrm.GetComponent<RuntimeGltfInstance>();
instance.ShowMeshes();

// 不要になったら
instance.Dispose();
```

## 読む順番

1. [UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)：ロードの関数と引数
2. [UniGLTF.RuntimeGltfInstance](/api/runtime-import/UniGLTF_RuntimeGltfInstance/)：表示とリソースの破棄
3. [UniVRM10.Vrm10Instance](/api/runtime-import/UniVRM10_Vrm10Instance/)：ロードしたモデルの root に付くコンポーネント
4. [UniVRM10.Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/)：表情・視線・揺れもの・ポーズの操作
5. 必要に応じて：[UniGLTF.IAwaitCaller](/api/runtime-import/UniGLTF_IAwaitCaller/)（ロード処理の分割）、[UniGLTF.GltfData](/api/runtime-import/UniGLTF_GltfData/)（パース済みデータからのロード）、[KHR_texture_basisu](/api/runtime-import/import_basisu/)

ロードしたモデルの使い方は、次のページも参照してください。

- [FirstPerson（VR 向けの一人称表示）](/api/firstperson/vrm1_firstperson/)
- [Humanoid（ポーズの操作、VRM Animation）](/api/humanoid/)
- [SpringBone](/api/springbone/vrm1/)

VRM-0.x（旧版）の API は [VRM.VrmUtility](/api/runtime-import/VRM_VrmUtility/) と [VRM.VRMData](/api/runtime-import/VRM_VRMData/) を見てください。
