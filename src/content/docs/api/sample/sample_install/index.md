---
title: "Install UniVRM Sample"
sourcePath: "docs/api/sample/sample_install.md"
---
UniVRM のサンプルを取り込む手順です。
UniVRM 本体の導入は [Install](/univrm1/install/) を先に済ませてください。

:::note[照合した版]

サンプルの一覧と unitypackage の構成は、UniVRM v0.131.5 のソース（`Packages/*/package.json` と、unitypackage を作るスクリプト）と照合しています。
画像は v0.128.0 の Package Manager の画面です。

:::

## UPM で導入した場合

サンプルは各パッケージに含まれていて、Package Manager から取り込みます。

1. Unity のメニュー `Window` - `Package Manager` を開く
2. `Packages - VRM Consortium` から、サンプルを持つパッケージ（`VRM-1.0`、`VRM`、`UniGLTF`）を選ぶ
3. `Samples` タブを開き、使うサンプルの `Import` を押す

![PackageManager](./sample_from_upm.jpg)

v0.131.5 で Package Manager から取り込めるサンプルは次のとおりです。

| パッケージ（表示名） | サンプル | 説明 |
| --- | --- | --- |
| `com.vrmc.vrm`（VRM-1.0） | [VRM10Viewer](/api/sample/vrm10/VRM10Viewer/) | VRM-1.0 のランタイムロードの例 |
| | [VRM10FirstPersonSample](/api/sample/vrm10/VRM10FirstPersonSample/) | 複数のカメラで一人称表示のレイヤーを使う例 |
| | [ClothSample](/api/sample/vrm10/ClothSample/) | 実験的な布の実装 |
| `com.vrmc.univrm`（VRM、旧版） | [SimpleViewer](/api/sample/vrm0x/SimpleViewer/) | VRM-0.x のランタイムロードの例 |
| | [FirstPersonSample](/api/sample/vrm0x/FirstPersonSample/) | 複数のカメラで一人称表示のレイヤーを使う例 |
| | [RuntimeExporterSample](/api/sample/vrm0x/RuntimeExporterSample/) | VRM-0.x のランタイムエクスポートの例 |
| | [AnimationBridgeSample](/api/sample/vrm0x/AnimationBridgeSample/) | BlendShape をアニメーションクリップで動かす例 |
| `com.vrmc.gltf`（UniGLTF） | GltfViewer | glTF のランタイムロードの例 |

[SimpleVrma](/api/sample/vrm10/SimpleVrma/) と [VRM10RuntimeExporterSample](/api/sample/vrm10/VRM10RuntimeExporterSample/) は、v0.131.5 では Package Manager の `Samples` には出てきません。下の unitypackage（`VRM_Samples`）か、リポジトリの `Assets/VRM10_Samples` から使います。

## unitypackage で導入した場合

[最新のリリース](https://github.com/vrm-c/UniVRM/releases/latest) から、サンプルの unitypackage をダウンロードし、Unity のメニュー `Assets` - `Import Package` - `Custom Package...` で取り込みます。

| ファイル | 中身 | 取り込み先 |
| --- | --- | --- |
| `VRM_Samples-0.XXX.X_YYYY.unitypackage` | VRM-1.0 のサンプル | `Assets/VRM10_Samples` |
| `UniVRM_Samples-0.XXX.X_YYYY.unitypackage` | VRM-0.x のサンプル（旧版） | `Assets/VRM_Samples` |

サンプルの unitypackage には UniVRM 本体は入っていません。同じ版の `VRM-…unitypackage`（または `UniVRM-…unitypackage`）を先に取り込んでください。

v0.131.5 の `Assets/VRM10_Samples` には、Package Manager のサンプルのほかに `SimpleVrma`、`VRM10RuntimeExporterSample`、`MToon10Showcase`、`ModelSetup_SeedSan`、`URPSample` が入っています。

## 旧版：v0.80.0 以前

v0.80.0 以前は、サンプルを `UniVRM-samples-0.XX.X_XXXX.unitypackage` として別に配布していました。
[リリース](https://github.com/vrm-c/UniVRM/releases) から該当する版をダウンロードし、`Assets` - `Import Package` - `Custom Package` で取り込みます。

![sample_package_import](/images/vrm/sample_package_import.jpg)

v0.81.0 からは、サンプルが UniVRM のパッケージに含まれるようになりました。
VRM-0.x の古い導入手順は [UniVRM パッケージをインストール](/univrm/install/univrm_install/) にあります。
