---
title: "VrmObject と Extract"
sourcePath: "docs/univrm1/vrm1_tutorial/vrm_object.md"
---
VRM-1.0 の `.vrm` を Unity に取り込んだ後、マテリアルや Meta・Expression を編集できるようにする手順（Extract）と、それらの設定を持つ `VRM10Object` アセットについて説明します。

:::note[照合した版]

ボタン名・フォルダ名・コンポーネント名は UniVRM v0.131.5 のソースと照合しています。
画像は旧版の画面です。旧版の `VrmController` は `Vrm10Instance` に、`VrmObject` は `VRM10Object` に名前が変わりました。

:::

## vrm-1.0 の subasset を extract する

`.vrm` を `Assets` に置くと、UniVRM（`com.vrmc.vrm`）が取り込み、prefab と、付属するアセット（mesh、material、texture、Humanoid の avatar、`VRM10Object`、Expression）を作ります。
これらのアセットは fbx と同様に subasset（`.vrm` の子アセット）になります。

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
構成は [Prefab の構成](/univrm1/prefab/) を見てください。

:::

## [Meta 画面](/univrm1/vrm1_tutorial/meta/)

![img](/images/vrm10/tutorial/vrm_meta_settings.jpg)

## [Expression 画面](/univrm1/vrm1_tutorial/expression/)

![img](/images/vrm10/tutorial/vrm_expression_settings.jpg)

## [LookAt 画面](/univrm1/vrm1_tutorial/lookat/)

![img](/images/vrm10/tutorial/vrm_lookat_settings.jpg)

## [FirstPerson 画面](/univrm1/vrm1_tutorial/firstperson/)

![img](/images/vrm10/tutorial/vrm_firstperson_settings.jpg)
