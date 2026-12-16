---
title: "Humanoid"
sourcePath: "docs/api/humanoid/index.md"
---
UniVRM でモデルのポーズ（ヒューマノイドボーンの回転）を操作する方法の入口です。
目的に合わせて、次のページを読んでください。

:::note[照合した版]
このページの内容は UniVRM `v0.131.5` のソースで確認しています。
:::

## 目的別の案内

| やりたいこと | 方法 | ページ |
| --- | --- | --- |
| Unity の Humanoid のアニメーション（AnimatorController、Mecanim のリターゲット）で動かす | `Animator` | [VRM を Animator コンポーネントで使う](/api/humanoid/useAnimator/) |
| スクリプトからボーンの回転を直接設定する（VRM-1.0） | ControlRig | [Vrm10RuntimeControlRig](/api/humanoid/Vrm10RuntimeControlRig/) |
| VRM Animation（`.vrma`）を再生する（VRM-1.0） | `Vrm10Runtime.VrmAnimation` | [Runtime Vrma](/api/humanoid/runtime_vrma/) |
| BVH のモーションを読み込む | UniHumanoid | [UniHumanoid](/api/humanoid/UniHumanoid/) |
| VRM-0.x（旧版）のモデル同士でボーンの回転をコピーする | — | [`vrm-0.x` humanoid bone の回転をコピーする](/api/humanoid/vrm0_copy_rotation/) |

## 使い分け

- **Animator**：VRM-0.x・VRM-1.0 とも、ロードしたモデルの `Animator` には Humanoid の Avatar が設定されています。Unity の Humanoid アニメーションの仕組みをそのまま使えます。
- **ControlRig**：VRM-1.0 では、モデルのボーンの初期姿勢（回転）がモデルごとに違うことがあります。ControlRig は、初期姿勢の違いを吸収した「正規化されたボーン」を用意し、そこに設定した回転をモデルのボーンに転送します。ランタイムロードで `ControlRigGenerationOption.Generate`（既定）を指定した場合だけ作られます。
- **VRM Animation**：`.vrma` をロードし、`Vrm10Runtime.VrmAnimation` に設定すると、毎フレームのポーズ（と表情・視線）がモデルに転送されます。転送には ControlRig を使います。

ControlRig を作った VRM-1.0 のモデルでは、`Animator` は ControlRig のボーンを動かします。
`Animator` で動かす場合も、ControlRig で直接動かす場合も、モデルへの反映は `Vrm10Runtime.Process()` の中で行われます（[Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/)）。

## 規格上の Humanoid の定義

- [VRMC_vrm: humanoid](/vrm1/humanoid/)：VRM 1.0 のヒューマノイドボーンの解説
- [VRM 1.0 の humanoid（正式仕様）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/humanoid.ja.md)
- [VRM 1.0 の T-Pose（正式仕様）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.ja.md)
- [VRM Animation](/vrma/) と [VRMC_vrm_animation-1.0（正式仕様）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/README.ja.md)

UniVRM でモデルを作るときの Humanoid の設定は [Humanoid の概要](/univrm/humanoid/humanoid_overview/) を見てください。
