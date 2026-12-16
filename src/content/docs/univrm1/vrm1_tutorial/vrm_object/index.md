---
title: "取り込んだ VRM の構成と Extract"
sourcePath: "docs/univrm1/vrm1_tutorial/vrm_object.md"
---
VRM-1.0 の `.vrm` を Unity に取り込んだときに作られるアセットとコンポーネントの構成、マテリアルや Meta・Expression を編集できるようにする手順（Extract）、それらの設定を持つ `VRM10Object` アセットについて説明します。

:::note[照合した版]

ボタン名・フォルダ名・コンポーネント名は UniVRM v0.131.5 のソースと照合しています。
画像は旧版の画面です。旧版の `VrmController` は `Vrm10Instance` に、`VrmObject` は `VRM10Object` に名前が変わりました。

:::

## vrm-1.0 の subasset を extract する

`.vrm` を `Assets` に置くと、UniVRM（`com.vrmc.vrm`）が取り込み、prefab と、付属するアセット（mesh、material、texture、Humanoid の avatar、`VRM10Object`、Expression）を作ります。
これらのアセットは fbx と同様に subasset（`.vrm` の子アセット）になります。

```txt
XXX.vrm                 VRM-1.0 ファイル。取り込むと prefab になる
  ├ (prefab)            モデル本体
  ├ mesh / material / texture
  ├ humanoid            Animator 用の Humanoid の Avatar
  ├ _vrm1_              VRM10Object（Meta・Expression の割り当て・LookAt・FirstPerson）
  └ Expression          VRM10Expression。Expression ごとに 1 つ
```


![img](/images/vrm10/tutorial/vrm1_subasset.jpg)

この状態では、subasset の中身を変更することができません。
extract により subasset を個別のアセットファイルに取り出します。

`.vrm` を選択すると、Inspector に `Model`・`Materials`・`Vrm` の 3 つのタブが表示されます。
取り出しは `Materials` タブと `Vrm` タブで別々に行います。

### Texture/Material の Extract

![img](/images/vrm10/tutorial/vrm_extract_material_before.jpg)

`Materials` タブの `Extract Materials And Textures ...` を押すと、texture と material を外部のアセットに取り出します。

![img](/images/vrm10/tutorial/vrm_extract_material.jpg)
![img](/images/vrm10/tutorial/vrm_extract_material_assets.jpg)

取り出し先は、`.vrm` と同じフォルダの次のフォルダです（`<名前>` は `.vrm` のファイル名から拡張子を除いたもの）。

| 取り出すもの | フォルダ |
|------------|---------|
| texture | `<名前>.vrm1.Textures` |
| material | `<名前>.vrm1.Materials` |

取り出した後は、`Remapped Materials`・`Remapped Textures` に、取り出したアセットが表示されます。
マテリアルの設定は [Material の設定](/univrm1/vrm1_tutorial/material/) を見てください。

### VRM 関連の Extract

![img](/images/vrm10/tutorial/vrm_extract_vrm_before.jpg)

`Vrm` タブの `Extract Meta And Expressions ...` を押すと、`VRM10Object` と Expression を外部のアセットに取り出します。

![img](/images/vrm10/tutorial/vrm_extract_vrm.jpg)

取り出し先は、`.vrm` と同じフォルダの `<名前>.vrm1.Assets` です。

- `_vrm1_.asset`：`VRM10Object`（Meta・Expression の割り当て・LookAt・FirstPerson の設定）
- Expression ごとのアセット（`VRM10Expression`）

取り出した `VRM10Object` は、取り出した Expression を参照するように置き換えられます。

### 編集が保存される場所と、取り込み直したときの扱い

- 取り出した後の編集は、取り出したアセットファイルに保存されます。元の `.vrm` ファイルは変更されません
- 取り出すと、`.vrm` の取り込み設定に「このサブアセットの代わりに、取り出したアセットを使う」という対応（remap）が記録されます。`.vrm` を取り込み直しても、取り出した種類（material・texture、または `VRM10Object`・Expression）は、`.vrm` の中の値ではなく、取り出したアセットが使われます
- そのため、取り出したまま同じ名前の `.vrm` を上書きすると、新しい `.vrm` の Meta や Expression は prefab に反映されません。書き出し直したファイルを確認するときは、別の名前で書き出すか、取り出しを解除してください
- 取り出しを解除するには、各タブで `Clear extraction` を押します。remap が消え、subasset が使われるようになります。取り出したアセットファイルは削除されません
- 編集した内容を `.vrm` ファイルに入れるには、`VRM1` - `Export VRM 1.0...` で書き出し直します

## VRM10Object

取り込んだ prefab のルートには `Vrm10Instance` コンポーネントが付いており、その `Vrm` 欄が `VRM10Object` を参照します。

![img](/images/vrm10/tutorial/vrm_controller.jpg)

この画像は旧版の画面です（`VRMController` と表示されている部分が、現在の `Vrm10Instance` です）。

`VRM10Object` はシーンではなくアセットなので、これに対する変更はアセットに保存され、同じ `VRM10Object` を参照するすべての prefab・シーン上のモデルに反映されます。

`VRM10Object` の Inspector では、先頭の `Prefab` 欄の下にある `Select GUI` で、次の 4 つの設定画面を切り替えます（列挙名 `LookAt`・`FirstPerson` は、画面では `Look At`・`First Person` と表示されます）。

![img](/images/vrm10/tutorial/vrm_object.jpg)

| `Select GUI` | 内容 | 説明 |
|-------------|------|------|
| `Meta` | モデルの名前・作者・利用条件 | [Meta の設定](/univrm1/vrm1_tutorial/meta/) |
| `Expression` | プリセットとカスタムの Expression の割り当て | [Expression の設定](/univrm1/vrm1_tutorial/expression/) |
| `Look At` | 視線の基準位置・種類・可動範囲 | [LookAt の設定](/univrm1/vrm1_tutorial/lookat/) |
| `First Person` | 一人称視点でのメッシュの表示区分 | [FirstPerson の設定](/univrm1/vrm1_tutorial/firstperson/) |

`Prefab` 欄は、Expression のプレビューや FirstPerson の Renderer の選択に使うモデルです。
`First Person` の画面では、`Prefab` が空だとエラー（`required !`）が表示されます。
取り出した `VRM10Object` には、取り出し元の `.vrm` の prefab が入ります。

:::note[VRM10Object に含まれない設定]

Humanoid のボーン割り当て、SpringBone、Constraint は、ヒエラルキー上のオブジェクトを参照するため `VRM10Object` には含まれず、prefab（シーン）上のコンポーネントとして持ちます。
構成は [Prefab の構成](#prefab-の構成) を見てください。

:::

## [Meta 画面](/univrm1/vrm1_tutorial/meta/)

![img](/images/vrm10/tutorial/vrm_meta_settings.jpg)

## [Expression 画面](/univrm1/vrm1_tutorial/expression/)

![img](/images/vrm10/tutorial/vrm_expression_settings.jpg)

## [LookAt 画面](/univrm1/vrm1_tutorial/lookat/)

![img](/images/vrm10/tutorial/vrm_lookat_settings.jpg)

## [FirstPerson 画面](/univrm1/vrm1_tutorial/firstperson/)

![img](/images/vrm10/tutorial/vrm_firstperson_settings.jpg)

## Prefab の構成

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
| Meta、Expression、LookAt、FirstPerson | `VRM10Object` アセット（このページの [VRM10Object](#vrm10object)） |
| Humanoid | ルートの `Animator`・`Humanoid` |
| SpringBone | 各ノードの `VRM10SpringBoneJoint`・`VRM10SpringBoneCollider`・`VRM10SpringBoneColliderGroup` と、`Vrm10Instance` の SpringBone の構成（[SpringBone の設定](/univrm1/vrm1_tutorial/springbone/)） |
| Constraint | 各ノードの Constraint コンポーネント（[Constraint の設定](/univrm1/vrm1_tutorial/constraint/)） |

SpringBone・Constraint・Humanoid はヒエラルキー上のオブジェクトを参照するため、アセットの `VRM10Object` ではなく、prefab 上のコンポーネントとして持ちます。

### 旧版の名前

以前のこのページや画像に出てくる名前と、v0.131.5 の名前の対応です。

| 旧版 | v0.131.5 |
|------|----------|
| `VrmController`（`VRM10Controller`） | `Vrm10Instance` |
| `VrmObject` | `VRM10Object` |
| `VrmSpringBone` | `VRM10SpringBoneJoint` など（上記）と、`Vrm10Instance` の SpringBone の構成 |
| `VrmConstraint` | `Vrm10RollConstraint`・`Vrm10AimConstraint`・`Vrm10RotationConstraint` |
| `RuntimeInstance` | `RuntimeGltfInstance` |
| `XXX.vrm_assets` | `XXX.vrm1.Assets` など（上記） |
