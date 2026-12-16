---
title: "Prefab の構成"
sourcePath: "docs/univrm1/prefab.md"
---
VRM-1.0 のモデルを UniVRM で取り込んだときに作られるアセットと、モデルに付くコンポーネントの構成です。

:::note[照合した版]

UniVRM v0.131.5 のソース（`Vrm10Importer`、`VrmScriptedImporter` など）と照合しています。

:::

## Editor で取り込んだ場合のアセット

`XXX.vrm` を `Assets` に置くと、次のアセットができます。

```txt
XXX.vrm                 VRM-1.0 ファイル。取り込むと prefab になる
  ├ (prefab)            モデル本体
  ├ mesh / material / texture
  ├ humanoid            Animator 用の Humanoid の Avatar
  ├ _vrm1_              VRM10Object（Meta・Expression の割り当て・LookAt・FirstPerson）
  └ Expression          VRM10Expression。Expression ごとに 1 つ
```

これらは `.vrm` のサブアセットで、そのままでは編集できません。
取り出し（Extract）をすると、`.vrm` と同じフォルダに次のフォルダができます。

| フォルダ | 中身 | 取り出すボタン |
|---------|------|--------------|
| `XXX.vrm1.Assets` | `VRM10Object`（`_vrm1_.asset`）と Expression | `Vrm` タブの `Extract Meta And Expressions ...` |
| `XXX.vrm1.Materials` | material | `Materials` タブの `Extract Materials And Textures ...` |
| `XXX.vrm1.Textures` | texture | 同上 |

取り出しの手順と、取り出した後の編集・取り込み直しの扱いは [VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/) を見てください。

## コンポーネント構成

取り込んだモデルのヒエラルキーと、付くコンポーネントは次のとおりです。

```txt
(ルート)                     Animator, Humanoid, Vrm10Instance
│                            （実行時に読み込んだ場合は RuntimeGltfInstance も）
├ (glTF のノード)
│   ├ メッシュを持つノード    SkinnedMeshRenderer、または MeshFilter + MeshRenderer
│   ├ 揺れ物のノード          VRM10SpringBoneJoint
│   ├ 当たり判定のノード      VRM10SpringBoneCollider
│   └ Constraint のノード     Vrm10RollConstraint / Vrm10AimConstraint / Vrm10RotationConstraint
└ secondary                  VRM10SpringBoneColliderGroup（コライダーグループの数だけ）
```

`secondary` は、VRM にコライダーグループがある場合に作られます。

実行時に ControlRig を作る設定で読み込んだ場合（`Vrm10.LoadPathAsync` などの既定）は、ルートの下に `Runtime Control Rig` というオブジェクトも作られ、`Animator` の Avatar がそれ用のものに差し替わります。
詳しくは [Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/) を見てください。

### ルートのコンポーネント

| コンポーネント | 役割 |
|--------------|------|
| `Animator` | Humanoid の Avatar（サブアセットの `humanoid`）を持つ |
| `Humanoid`（`UniHumanoid`） | Humanoid のボーンの割り当て |
| `Vrm10Instance` | VRM-1.0 の機能の入口。`Vrm` 欄で `VRM10Object` を参照し、SpringBone の構成（Springs と ColliderGroups）を持つ。実行時は `Runtime`（`Vrm10Runtime`）から Expression・LookAt・SpringBone などを操作する |
| `RuntimeGltfInstance`（`UniGLTF`） | 実行時に読み込んだ場合だけ付く。読み込んだリソースを持ち、破棄の窓口になる。Editor で取り込んだ prefab には付かない |

`Vrm10Instance` の Inspector の主な項目は次のとおりです。

| 項目 | 内容 |
|------|------|
| `Vrm` | `VRM10Object` |
| `Update Type` | 実行時の更新のタイミング（`None`・`Update`・`LateUpdate`。初期値は `LateUpdate`） |
| `Draw Look At Gizmo`、`Look At Target`、`Look At Target Type` | 視線の設定（[LookAt の設定](/univrm1/vrm1_tutorial/lookat/)） |
| `SpringBone` の `Springs`・`ColliderGroups` ボタン | 揺れ物の設定画面を開く（[SpringBone の設定](/univrm1/vrm1_tutorial/springbone/)） |

`Vrm` が空のときは、`Create new VRM10Object and default Expressions. select target folder` ボタンで、新しい `VRM10Object` とプリセットの Expression を作れます。

### 設定の置き場所

| 設定 | 置き場所 |
|------|---------|
| Meta、Expression、LookAt、FirstPerson | `VRM10Object` アセット（[VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/)） |
| Humanoid | ルートの `Animator`・`Humanoid` |
| SpringBone | 各ノードの `VRM10SpringBoneJoint`・`VRM10SpringBoneCollider`・`VRM10SpringBoneColliderGroup` と、`Vrm10Instance` の SpringBone の構成（[SpringBone の設定](/univrm1/vrm1_tutorial/springbone/)） |
| Constraint | 各ノードの Constraint コンポーネント（[Constraint の設定](/univrm1/vrm1_tutorial/constraint/)） |

SpringBone・Constraint・Humanoid はヒエラルキー上のオブジェクトを参照するため、アセットの `VRM10Object` ではなく、prefab 上のコンポーネントとして持ちます。

## 旧版の名前

以前のこのページや画像に出てくる名前と、v0.131.5 の名前の対応です。

| 旧版 | v0.131.5 |
|------|----------|
| `VrmController`（`VRM10Controller`） | `Vrm10Instance` |
| `VrmObject` | `VRM10Object` |
| `VrmSpringBone` | `VRM10SpringBoneJoint` など（上記）と、`Vrm10Instance` の SpringBone の構成 |
| `VrmConstraint` | `Vrm10RollConstraint`・`Vrm10AimConstraint`・`Vrm10RotationConstraint` |
| `RuntimeInstance` | `RuntimeGltfInstance` |
| `XXX.vrm_assets` | `XXX.vrm1.Assets` など（上記） |

## 関連

- [VRM-1.0 モデルを作成する](/univrm1/vrm1_tutorial/)
- [VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/)
- [RuntimeGltfInstance](/api/runtime-import/UniGLTF_RuntimeGltfInstance/)
- [Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/)
