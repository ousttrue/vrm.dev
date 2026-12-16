---
title: "UniVRM API"
sourcePath: "docs/api/index.md"
---
UniVRM をスクリプトから使うための API の入口です。
目的ごとに、最初に読むページをまとめています。
VRM-1.0 の API を先に、VRM-0.x の API（旧版）を後に置いています。

クラス名・メソッド名は UniVRM `v0.131.5` のソースで確認しています。

## ロードする

アプリケーションの実行中に、ファイルやバイト列から VRM を読み込みます。

| 目的 | VRM-1.0 | VRM-0.x（旧版） |
| --- | --- | --- |
| ロードの関数 | [UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)（`Vrm10.LoadPathAsync` / `Vrm10.LoadBytesAsync`） | [VRM.VrmUtility](/api/runtime-import/VRM_VrmUtility/) |
| 非同期の制御（フレーム落ち対策） | [UniGLTF.IAwaitCaller](/api/runtime-import/UniGLTF_IAwaitCaller/) | 同左 |
| ロード結果の破棄（Mesh・Texture などの解放） | [UniGLTF.RuntimeGltfInstance](/api/runtime-import/UniGLTF_RuntimeGltfInstance/) | 同左 |
| パース済みのデータから読む | [UniGLTF.GltfData](/api/runtime-import/UniGLTF_GltfData/) | [VRM.VRMData](/api/runtime-import/VRM_VRMData/) |

- 全体の流れ：[RuntimeImport](/api/runtime-import/)、[import の手順](/api/load/)
- VRM ではない glTF / glb：[UniGLTF.GltfUtility](/api/runtime-import/UniGLTF_GltfUtility/)
- マテリアルの差し替え：[CustomMaterial の作り方](/api/material/make_custom_material/)、[IMaterialDescriptorGenerator](/api/material/make_custom_material/IMaterialDescriptorGenerator/)
- テクスチャーの読み込みの差し替え：[ITextureDeserializer](/api/material/0_76_texture_deserializer/)、[KHR_texture_basisu](/api/runtime-import/import_basisu/)

## 操作する

ロードしたモデルの表情・視線・揺れもの・ポーズを動かします。

| 目的 | VRM-1.0 | VRM-0.x（旧版） |
| --- | --- | --- |
| モデルのルート | [UniVRM10.Vrm10Instance](/api/runtime-import/UniVRM10_Vrm10Instance/) | — |
| 表情・視線・揺れもの・ControlRig | [UniVRM10.Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/) | [VRM.BlendShapeProxy](/api/runtime-import/VRM_BlendShapeProxy/) |
| 揺れもの（SpringBone） | [IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/)、[VRMC_springBone-1.0](/api/springbone/vrm1/) | [VRM.VRMSpringBone](/api/springbone/vrm0/VRM_VRMSpringBone/)、[VRM.IVrm0XSpringBoneRuntime](/api/springbone/vrm0/VRM_IVrm0XSpringBoneRuntime/) |
| ポーズ（Humanoid） | [Vrm10RuntimeControlRig](/api/humanoid/Vrm10RuntimeControlRig/)、[Runtime Vrma](/api/humanoid/runtime_vrma/) | [humanoid bone の回転をコピーする](/api/humanoid/vrm0_copy_rotation/) |
| 一人称表示 | [FirstPerson](/api/firstperson/vrm1_firstperson/) | [VRMFirstPerson の使い方](/api/firstperson/) |

- Humanoid 全般：[Humanoid](/api/humanoid/)、[VRM を Animator コンポーネントで使う](/api/humanoid/useAnimator/)

## エクスポートする

実行中のモデルを VRM として書き出す例は、サンプルにあります。

- VRM-1.0：[VRM10RuntimeExporterSample](/api/sample/vrm10/VRM10RuntimeExporterSample/)（`UniVRM10.Vrm10Exporter` を使う例）
- VRM-0.x（旧版）：[RuntimeExporterSample](/api/sample/vrm0x/RuntimeExporterSample/)（`VRM.VRMExporter` を使う例）

## VRM-0.x から VRM-1.0 へ移行する

- API の対応：[0.x to 1.0](/api/api_update/)
- VRM-0.x のファイルを VRM-1.0 としてロードする：[UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/) の `canLoadVrm0X`

## その他

- サンプル一覧：[サンプル](/api/sample/)
- パッケージ構成：[Packages](/univrm1/install/#必要なパッケージ)
- glTF 拡張の実装：[glTF拡張の実装](/api/gltf/how_to_impl_extension/)
- 座標系：[座標系の変換](/api/coordinate/)
