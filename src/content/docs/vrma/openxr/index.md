---
title: "OpenXR"
sourcePath: "docs/vrma/openxr.md"
---
OpenXR の `XR_EXT_hand_tracking`, `XR_FB_body_tracking` 拡張は Humanoid です。
また、`T-Pose` のときの各関節の回転が決まっています。

`OpenXR` をモーション入力として `vrm-1.0` の ControlRig と接続することができます。

https://github.com/ousttrue/OpenXR_VRM1

:::caution[実験的な例]
このページは、OpenXR のトラッキングで VRM-1.0 のモデルを動かす実験的な接続例の紹介です。VRM の仕様や VRM Animation の仕様には、OpenXR についての決まりはありません。
UniVRM（v0.131.5）が持っているのは、下に挙げる各関節の初期回転の表だけで、OpenXR からトラッキングの値を取得する処理は含まれていません。取得はアプリケーション側で行います。
:::

## 対象の拡張と UniVRM 側の対応

UniVRM の `Packages/VRM10/Runtime/ControlRig/InitialRotations/` に、拡張ごとの表があります。
どちらも、その拡張の関節を VRM-1.0 の [T-Pose](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.ja.md) に当てはめたときの、各ボーンの回転（`IReadOnlyDictionary<HumanBodyBones, Quaternion>`）です。

| 拡張 | UniVRM の表 | 表にあるボーン |
| --- | --- | --- |
| `XR_EXT_hand_tracking` | `UniVRM10.XR_EXT_hand_tracking.InitialRotations` | 左右の `Hand` と各指 |
| `XR_FB_body_tracking` | `UniVRM10.XR_FB_body_tracking.InitialRotations` | `Hips`〜`Head`、左右の肩・上腕・前腕・`Hand`・各指（脚は無い） |

- OpenXR は右手系、Unity は左手系です。表は、OpenXR の関節の値を **Z 軸の反転** で Unity の座標に変換した値に対するものです。
- OpenXR の関節と `HumanBodyBones` の対応付けは、UniVRM には含まれていません。アプリケーション側で用意します。

## ControlRig への設定

[ControlRig](/api/humanoid/Vrm10RuntimeControlRig/) のコントロールボーンは、T-Pose で回転を持たない（単位回転の）ボーンです。
そのため、関節の回転（Z 軸を反転したもの）から表の初期回転を取り除いた（初期回転の逆を右から掛けた）回転が、コントロールボーンに設定する回転になります。
コントロールボーンの `localRotation` に設定する場合は、親のコントロールボーンの回転の逆を左から掛けてローカルに直します。

- ControlRig は、ランタイムロードで `ControlRigGenerationOption.Generate`（既定）を指定した場合だけ作られます。コントロールボーンは `vrm.Runtime.ControlRig.GetBoneTransform(bone)` で取得します。
- 設定した回転は、`Vrm10Runtime.Process()`（既定は `Vrm10Instance` の `LateUpdate`）の中でモデルのボーンに転送されます（[Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/)）。
- 基準の空間（OpenXR の参照空間と、モデルの root の位置・向き）を合わせる処理は、アプリケーション側で行います。

:::note[照合した版]
UniVRM v0.131.5 のソース（`Runtime/ControlRig/InitialRotations/XR_EXT_hand_tracking.cs`・`XR_FB_body_tracking.cs`、`Runtime/Components/Vrm10Runtime/ControlRig/Vrm10ControlBone.cs`）と照合しました。OpenXR の実行環境（対応するランタイム・機器）と、上の外部リポジトリの内容は確認していません。使う前に、各拡張の対応状況を OpenXR のランタイムの配布元で確認してください。
:::

## 関連ページ

- [Vrm10RuntimeControlRig](/api/humanoid/Vrm10RuntimeControlRig/)：ControlRig の仕組みと、ポーズのコピーの例
- [Humanoid](/api/humanoid/)：ポーズを操作する方法の使い分け
- [VRM Animation](/vrma/)
