---
title: "VRMで開発する"
sourcePath: "docs/vrm/vrm_development.md"
---
アプリケーションで VRM を扱うための入口です。新しく作る場合は VRM 1.0 を前提にしてください。
VRM 1.0 の仕様の概要は [VRM-1.0](/vrm1/) にあります。

## エンジン・環境別の導入先

| 環境 | 実装 | 導入先 |
| --- | --- | --- |
| Unity | UniVRM（公式） | [UniVRM-1.0](/univrm1/)、[Install](/univrm1/install/) |
| Unreal Engine | VRM4U | https://github.com/ruyo/VRM4U |
| Blender | VRM Add-on for Blender | https://vrm-addon-for-blender.info/ja |
| three.js | @pixiv/three-vrm | https://github.com/pixiv/three-vrm/ |
| Babylon.js | babylon-vrm-loader | https://github.com/virtual-cast/babylon-vrm-loader/ |
| Godot | godot-vrm | https://github.com/V-Sekai/godot-vrm |

UniVRM 以外の実装が対応する VRM の版や機能は、それぞれの配布元で確認してください。
開発者向けのツール・ライブラリは [アプリケーション一覧](/showcase/?flags=8) でも探せます。

## UniVRM で VRM 1.0 を扱う

API とサンプルは UniVRM v0.131.5 で確認しています。

### ランタイムでロードする

`UniVRM10.Vrm10.LoadPathAsync` でファイルを読み込みます。
既定（`canLoadVrm0X = true`）では、VRM 0.x のファイルも VRM 1.0 に変換して読み込みます。
UniVRM は Asset（Prefab）を作らずに、シーン上に直接 GameObject を作ります。
ロードした GameObject は、Instantiate した Prefab と同様に扱えます。

```csharp
var instance = await Vrm10.LoadPathAsync(path);
```

- [UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)（ロード）
- [UniVRM10.Vrm10Instance](/api/runtime-import/UniVRM10_Vrm10Instance/)（ロード結果のルートのコンポーネント）
- [UniVRM10.Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/)（実行時の表情・視線などの操作）
- [VRM10Viewer](/api/sample/vrm10/VRM10Viewer/)（ロードのサンプル）

### 表情・視線・一人称

表情は `Vrm10Instance.Runtime.Expression.SetWeight` で操作します。

```csharp
instance.Runtime.Expression.SetWeight(ExpressionKey.Happy, 1.0f);
```

- 表情の仕様：[expression](/vrm1/expression/)
- 視線と VR の一人称表示：[lookat & firstperson](/vrm1/lookat_firstperson/)、[`vrm-1.0` FirstPerson](/api/firstperson/vrm1_firstperson/)、[VRM10FirstPersonSample](/api/sample/vrm10/VRM10FirstPersonSample/)

### モーションを適用する

- [Runtime Vrma](/api/humanoid/runtime_vrma/)、[SimpleVrma](/api/sample/vrm10/SimpleVrma/)（VRM Animation の再生）
- [VRM Animation](/vrma/)

### ランタイムでエクスポートする

ランタイムで VRM 1.0 を書き出せます。キャラクタークリエーションツールなどに使えます。

- [VRM10RuntimeExporterSample](/api/sample/vrm10/VRM10RuntimeExporterSample/)（`Assets/VRM10_Samples/VRM10RuntimeExporterSample/RuntimeExporterSample.unity`）

## VRM の特徴（開発者の視点）

VRM 0.x と 1.0 に共通する特徴です。

- 右手系・Y-UP です（[座標系の変換](/api/coordinate/)）。
- 単位はメートルです。1 が 1 メートルなのか 1 cm なのかを気にする必要がありません。
- 人型モデルで、ボーン構成が決まっています。汎用の人型モーションやモーションキャプチャーを使いやすくなっています。
- 初期姿勢が T-Pose に決まっています。向きは VRM 1.0 が +Z、VRM 0.x が -Z です。
- 表情・視線の操作が統一されています。
- 物理エンジンを使わない揺れものがセットアップ済みです。物理と干渉しないので、ゲームのギミックと干渉したり暴れたりしません。
- VR 向けの一人称表示の設定を持っています。
- ライセンス情報が定義されています（[meta](/vrm1/meta/)）。モデルの持ち主の意思にそぐわない使用を避けられます。

従来のゲーム開発のようにプロジェクトにアセットとして作り込むというよりは、ランタイムにロードして動かす用途を想定しています。

### VRM 1.0 の初期姿勢とモーションの適用

VRM 1.0 では、初期姿勢のボーンが回転やスケール（正のユニフォームスケールに限る。[T-Pose の定義](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.ja.md)）を持つことがあり、ボーンとメッシュの位置関係（スキニングの Bind 行列）にも VRM 0.x のような制限がありません。
そのため、モーションを適用するには、初期姿勢の違いを考慮したリターゲット（FK retarget）の実装が必要です。
VRM 0.x（各ボーンの回転を代入するだけ）に比べて、ランタイムの実装はやや難しくなります。
異なる初期姿勢の間でポーズを受け渡す方法は、VRM Animation の仕様で補っています。

- [ポーズデータの互換性について](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/how_to_transform_human_pose.ja.md)
- [VRM Animation](/vrma/)

## VRM 0.x（旧版）

以下は VRM 0.x だけに当てはまる内容です。

### 正規化（旧版）

VRM 0.x は、T-Pose を bake 済みの初期姿勢を介して、FK の humanoid モーションを共有する仕組みです。
この T-Pose の bake を「VRM 0.x の正規化」と呼んでいます。

- 初期姿勢でボーンに回転・スケールが無いことが保証されています。初期姿勢を考慮したコードを書く負担が減ります。
- 初期姿勢でボーンとメッシュが重なることが保証されています（スキニングの Bind 行列に移動しか含まれません）。メッシュを加工する前に bake するなどの負担が減ります。

### UniVRM の 0.x 用 API とサンプル（旧版）

VRM 0.x のコンポーネントで扱う場合の API です。VRM 1.0 では上の `UniVRM10` の API を使います。

- ロード：[VRM.VrmUtility](/api/runtime-import/VRM_VrmUtility/)
- 表情：[VRM.VRMBlendShapeProxy](/api/runtime-import/VRM_BlendShapeProxy/)（VRM 1.0 では `Vrm10Instance.Runtime.Expression`）
- 一人称：[`vrm-0.x` VRMFirstPersonの使い方](/api/firstperson/)
- ランタイムエクスポート：[RuntimeExporterSample](/api/sample/vrm0x/RuntimeExporterSample/)（`Assets/VRM_Samples/RuntimeExporterSample/RuntimeExporterSample.unity`）
