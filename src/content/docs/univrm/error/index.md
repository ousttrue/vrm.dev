---
title: "エラー情報"
sourcePath: "docs/univrm/error/index.md"
---
- 既知のエラー
- UniVRM の特定のバージョンのエラー
- Unity の特定のエラーメッセージ

このページは、UniVRM の版ごとの既知の不具合と、修正された版の記録です。
まず使っている UniVRM の版を確かめ、修正された版より古ければ更新を検討してください。
各版の変更内容は [UniVRM の GitHub Releases](https://github.com/vrm-c/UniVRM/releases) にあります。

個別のエラーの説明は次のページにあります。

- Export：[Export時にBlendShapeが乱れる](/univrm/error/0_115_0_BlendshapeCollapse/)、[Export時にBoneWeightが無くなる](/univrm/error/0_124_0_NoBoneWeight/)、[AvatarBuilder duplicate human bone 'Hips'](/univrm/error/0_124_1_AvatarBuilderDupBone/)、[NullReferenceExeption(MeshAttachInfo)](/univrm/error/0_124_1_NullReferenceExceptionMeshAttachInfo/)、[Renderer.materials に null が含まれる](/univrm/error/0_123_0_NullMaterial/)
- SpringBone：[CapsuleCollider の 当たり判定の修正](/univrm/error/0_123_0_CapsuleCollider/)、[SpringBone と正規化の組み合わせ問題](/univrm/error/spring_bake/)
- その他：[Multiple scripted importers](/univrm/error/0_100_1_multiple_scripted_importers/)、[Couldn't open include file](/univrm/error/0_124_2_could_not_include/)、[SkinnedMeshRenderer.rootBone](/univrm/error/skinnedmeshrenderer_rootbone/)、[CS1061](/univrm/error/cs1061/)

ここに無いエラーは [エラーの報告](/univrm/error/report_error/) を見てください。
VRM-1.0 の SpringBone を実行時に扱うときの注意は [VRMC_springBone-1.0](/api/springbone/vrm1/) にまとめています。

## export

:::caution[`0.x` export 時に blendshape の bake が無い]

[\[0.x\]\[export\] 正規化時にBlendShapeをベイクするチェックボックスが無かった by ousttrue · Pull Request #2512 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/pull/2512)

- fixed `v0.128.1`

:::

:::caution[NullReferenceException: at Assets/VRM/Runtime/IO/VrmGeometryBackup.cs:76]

[NullReferenceException: Object reference not set to an instance of an object · Issue #2479 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2479)

- fixed `v0.128.0`

:::

:::caution[IndexOutOfRangeException: at Assets/UniGLTF/Runtime/UniGLTF/IO/MeshIO/MeshExporter_SharedVertexBuffer.cs:134]

[Cannot Export Model as a VRM \[maybe lines topology\] · Issue #2472 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2472)

- fixed `v0.128.0`

:::

:::caution[`0.x`, `1.0` PoseFreeze + blendshape 焼き付けバグ]

[Pose Freeze によって BlendShape を ベイクすると他の BlendShape が壊れる · Issue #2465 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2465)

- fixed `v0.127.2`

:::

## runtime

:::caution[`0.x` springbone center bug]

[\[0.x\]\[springbone\]\[center\] Imported VRM hair and clothes goes to the left no matter the position · Issue #2440 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2440)

- fixed `v0.127.2`

:::
