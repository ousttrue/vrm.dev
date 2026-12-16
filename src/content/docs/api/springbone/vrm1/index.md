---
title: "VRMC_springBone-1.0"
sourcePath: "docs/api/springbone/vrm1/index.md"
---
UniVRM で VRM-1.0 の SpringBone（揺れもの）を実行時に扱うときの注意です。

- 正式仕様：[VRMC_springBone-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.ja.md)
- 実行時の操作（再構築、初期姿勢への復帰、外力、一時停止、スケール）：[IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/)
- モデルへの設定のしかた：[SpringBone の設定](/univrm1/vrm1_tutorial/springbone/)
- VRM-0.x（旧版）の SpringBone：[vrm-0.x の SpringBone](/api/springbone/vrm0/)

:::note[照合した版]
このページの内容は UniVRM `v0.131.5` のソースで確認しています。
:::

## 初期化のタイミング

| ロードのしかた | SpringBone を初期化するタイミング |
| --- | --- |
| ランタイムロード（`Vrm10.LoadPathAsync` など） | ロードの処理の中（`Vrm10Importer` の最後） |
| Editor でインポートしたモデルをシーンに配置して Play | `Vrm10Instance.Runtime` が作られるとき（`Vrm10Instance` の `Start`） |

初期化では、各 joint について次の値を記録します。

- 初期回転：モデルをロードしたときの joint の `localRotation`（`Vrm10Instance.DefaultTransformStates`）
- 揺れる方向と長さ：初期化した時点の、子の joint の `localPosition` に `lossyScale` を掛けたもの

正式仕様でも、初期回転と方向はレスト状態（初期姿勢）の値を使うと定めています。

### 版による違い

- `v0.126` まで：最初に SpringBone が動く直前に初期化していました。ロード → 姿勢の変更 → SpringBone の初期化、という順になると、初期化で問題が起きていました。
- `v0.127` から：ランタイムロードの処理の中で初期化します。ロードした後でポーズを変えても、初期化には影響しません。

## 症状別の対処

### スケールを変えたら揺れ方が変わった

揺れる長さは、初期化した時点のスケールで記録されます。
初期化の後でモデルのスケールを変えた場合は、次のどちらかで対処します。

- スケールを変えた後に `vrm.Runtime.SpringBone.ReconstructSpringBone()` で再構築する。重い処理なので、スケールを変えるたびに呼ぶのには向きません。
- `SetModelLevel` で `supportsScalingAtRuntime: true` を指定する。剛性（stiffness）と外力・重力に、毎フレームの joint のスケールを掛けて計算します。

詳しくは [IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/) を見てください。

次の Issue は VRM-0.x（旧版）の SpringBone での報告です。

- [After using the “FastSpringBoneReplacer.ReplaceAsync” interface, scaling the VRM model results in incorrect behavior. · Issue #2158 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2158)
- [\[0.77\]AsyncでランタイムロードしたモデルのScaleを1以上にするとSpringBoneの動作が怪しくなる · Issue #1115 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/1115)

### 揺れものの構成やパラメーターを変えたのに反映されない

- `Vrm10Instance.SpringBone` の構成（Spring、joint、コライダー）を変えた場合：`ReconstructSpringBone()` で再構築します。
- joint の stiffness・dragForce などだけを変えた場合：`SetJointLevel` で反映します。再構築より軽い処理です。

### 揺れものを初期の状態に戻したい

`RestoreInitialTransform()` で、joint の回転を初期回転に戻し、速度を 0 にします。

```cs
vrm.Runtime.SpringBone.RestoreInitialTransform();
```

### T-Pose 以外の姿勢で初期化される（v0.126 まで）

上の「版による違い」のとおり、`v0.126` までは、ロードの後に姿勢を変えてから SpringBone が初期化されると問題が起きました。
`v0.126` 以前を使っている場合は、T-Pose のうちに SpringBone の初期化が終わるようにしてください。
`v0.127` 以降のランタイムロードでは、この点に配慮する必要はありません。

### 原点以外の位置・前以外の向きでロードしたモデルで、髪や服が片側に流れる

VRM-0.x（旧版）の SpringBone の center の不具合として報告され、`v0.127.2` で修正されています（[エラー情報](/univrm/error/)）。

- [Imported VRM hair and clothes goes to the left no matter the position · Issue #2440 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2440)
