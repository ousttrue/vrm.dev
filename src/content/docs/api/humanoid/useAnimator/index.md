---
title: "VRM を Animator コンポーネントで使う"
sourcePath: "docs/api/humanoid/useAnimator.md"
---
UnityEngine.Animator に AnimationType が Humanoid の Avatar をセットします。

:::tip
`vrm-0.x` `vrm-1.0` 共に `UnityEngine.Animator` に AnimationType が Humanoid の Avatar を セットアップ済みです。
:::

詳細は Unity を参照してください。

https://docs.unity3d.com/ja/2021.3/Manual/ConfiguringtheAvatar.html

## ほかの方法との使い分け

スクリプトからボーンの回転を直接設定する場合や、VRM Animation（`.vrma`）を再生する場合は、次のページを見てください。
使い分けは [Humanoid](/api/humanoid/) の「目的別の案内」にまとめています。

- [Vrm10RuntimeControlRig](/api/humanoid/Vrm10RuntimeControlRig/)：VRM-1.0 のモデルのボーンの回転を、初期姿勢の違いを吸収して設定する
- [Runtime Vrma](/api/humanoid/runtime_vrma/)：VRM Animation（`.vrma`）を読み込んで再生する
