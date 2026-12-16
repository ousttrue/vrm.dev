---
title: "サンプル"
sourcePath: "docs/api/sample/index.md"
---
UniVRM に付いているサンプルシーンの一覧です。
目的と対象の VRM のバージョンから選び、各ページで使い方とコードの入口を見てください。
VRM-1.0 のサンプルを先に、VRM-0.x のサンプル（旧版）を後に置いています。

:::note[照合した版]
この一覧は UniVRM `v0.131.5` のソースで確認しています。
:::

サンプルのインポートの手順は [サンプルのインストール](/api/sample/sample_install/) を見てください。
サンプルの入手方法は 2 通りあります。

- Package Manager：パッケージの `package.json` の Samples に登録されているサンプルだけを、Package Manager の画面からインポートできます（下の表の「Package Manager」の列）。
- unitypackage：UniVRM の Releases にある `VRM_Samples-0.XXX.X-YYYY.unitypackage`（VRM-1.0 用、`Assets/VRM10_Samples` 一式）と `UniVRM_Samples-0.XXX.X-YYYY.unitypackage`（VRM-0.x 用、`Assets/VRM_Samples` 一式）には、登録の有無にかかわらず全部のサンプルが入っています。

下の表のサンプルは、シーンを開いて Play して使います（AnimationBridgeSample にはシーンが無く、スクリプトと AnimationClip だけです）。

## VRM-1.0

前提：`com.vrmc.gltf` と `com.vrmc.vrm`（VRM-1.0）のパッケージ。導入は [UniVRM のインストール](/univrm1/install/) を見てください。

| サンプル | 目的 | 入力 | 期待される結果 | Package Manager |
| --- | --- | --- | --- | --- |
| [VRM10Viewer](/api/sample/vrm10/VRM10Viewer/) | ランタイムロードと、読み込んだモデルの操作 | `.vrm`（VRM-0.x は変換して読む）、`.glb` / `.gltf` / `.zip`、モーションに `.vrma` / `.bvh` | モデルを表示し、モーション・表情・視線・揺れもの・Meta を画面で確かめられる | 〇 |
| [VRM10FirstPersonSample](/api/sample/vrm10/VRM10FirstPersonSample/) | VR 向けの一人称表示（FirstPerson） | `.vrm`、`.bvh` | HMD 用カメラとそれ以外のカメラの映像を 4 分割で並べ、HMD 用カメラでは頭が映らない | 〇 |
| [VRM10RuntimeExporterSample](/api/sample/vrm10/VRM10RuntimeExporterSample/) | ランタイムエクスポート | `.vrm` | 読み込んだモデルを VRM-1.0 として `export.vrm` に書き出す | ― |
| [SimpleVrma](/api/sample/vrm10/SimpleVrma/) | VRM Animation の再生（最小の例） | `.vrm`、`.vrma` | VRMA のポーズがモデルに反映される | ― |
| [ClothSample](/api/sample/vrm10/ClothSample/) | 布の揺れの実験的な実装（`package.json` の説明は「Experimental cloth implementation」） | `.vrm`、`.bvh` | ― | 〇 |

## VRM-0.x（旧版）

前提：`com.vrmc.gltf` と `com.vrmc.univrm`（VRM-0.x）のパッケージ。導入は [UniVRM のインストール（VRM-0.x）](/univrm/install/univrm_install/) を見てください。

| サンプル | 目的 | 入力 | 期待される結果 | Package Manager |
| --- | --- | --- | --- | --- |
| [SimpleViewer](/api/sample/vrm0x/SimpleViewer/) | VRM-0.x のランタイムロード | `.vrm`、`.bvh` | モデルを読み込んで表示する | 〇 |
| [FirstPersonSample](/api/sample/vrm0x/FirstPersonSample/) | VR 向けの一人称表示（VRM-0.x） | `.vrm`、`.bvh` | HMD 用カメラとそれ以外のカメラの映像を 4 分割で並べる | 〇 |
| [RuntimeExporterSample](/api/sample/vrm0x/RuntimeExporterSample/) | VRM-0.x のランタイムエクスポート | `.vrm` | 読み込んだモデルを VRM-0.x として書き出す | 〇 |
| [AnimationBridgeSample](/api/sample/vrm0x/AnimationBridgeSample/) | AnimationClip で BlendShape（表情）を動かす | AnimationClip | `AnimationBridge` の値を `VRMBlendShapeProxy` に渡す | 〇 |

## 個別のページが無いサンプル

v0.131.5 には、ほかに次のサンプルのフォルダーがあります。説明のページはまだありません。

- VRM-1.0（`Assets/VRM10_Samples`）：`MToon10Showcase`、`ModelSetup_SeedSan`、`URPSample`
- VRM-0.x（`Assets/VRM_Samples`）：`BlendShapeMenu`
- glTF（`Assets/UniGLTF_Samples`）：`GltfViewer`（`com.vrmc.gltf` の Samples に「UniGLTF runtime loader sample」として登録）、`ScreenSpace`、`UniHumanoid`

フォルダーの中身は [UniVRM のリポジトリ（v0.131.5）](https://github.com/vrm-c/UniVRM/tree/v0.131.5/Assets) で見られます。

## 関連するページ

- API の入口：[UniVRM API](/api/)
- VRM-1.0 のロードの関数：[UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)
