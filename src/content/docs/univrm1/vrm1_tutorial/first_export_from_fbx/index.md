---
title: "fbx の import, T-Pose 初期エクスポート"
sourcePath: "docs/univrm1/vrm1_tutorial/first_export_from_fbx.md"
---
fbx の人型モデルを Unity に取り込み、Humanoid の設定をして、VRM-1.0 として最初の書き出しをするまでの手順です。
全体の流れは [VRM-1.0 モデルを作成する](/univrm1/vrm1_tutorial/) を見てください。

:::note[照合した版]

書き出し画面の項目名・検証メッセージ・書き出しの処理は、UniVRM v0.131.5 のソースと照合しています。
画像は旧版の画面です。fbx の取り込み設定（`Materials`・`Model`・`Rig` タブ）は Unity の機能です。

:::

## 使用する素材

このページでは `new_seedsan.fbx` と、関連する png を例にしています。

* new_seedsan.fbx
* 関連する *.png

`new_seedsan.fbx` の入手先と利用条件は、このページでは案内していません。手元の人型モデルに読み替えて進めてください。
UniVRM のリポジトリ（GitHub）の `Assets/VRM10_Samples/ModelSetup_SeedSan` には、同じモデルを VRM-1.0 向けに設定した例（`new_seedsan_betterfbx.fbx`）が入っています（v0.131.5 で確認）。

## fbx の import

Assets に作業用のフォルダ `Assets/seedsan/fbx` を作ります。

### Texture を import

関連する png を `Assets/seedsan/fbx` に import します。

* backpack.png
* body.png
* faceparts.png
* gradation.png
* hair.png
* nm_backpack_normals.png
* nm_body_normals.png
* nm_wear.png
* planekun_face.png
* robo_arm.png
* wear.png

### fbx を import

`new_seedsan.fbx` を `Assets/seedsan/fbx` に import します。

:::note[fbx import]

`import` した fbx をシーンに出しました。

![img](/images/vrm10/tutorial/fbx_import.jpg)

テクスチャの割り当てが一部うまくいきませんでした。
次の手順で修正します。

:::

## material の調整

### extract

`import` した状態では material が SubAsset になっていて、設定を変更することができません。

:::note[subasset]

subasset というのは asset の子アセットで、ファイルとして独立していません。
また、設定を変更できないので inspector がグレーアウトしています。

![img](/images/vrm10/tutorial/embedded_subasset.jpg)

:::

subasset を取り出します。

fbx importer の `Materials` タブの `Extract Materials...` ボタンを押してください。

![img](/images/vrm10/tutorial/extract_materials.jpg)

folder 選択ダイアログが現れるので `Assets/seedsan/materials` を選択します。
fbx の subasset であった material が指定したフォルダの中に取り出され、fbx importer の `Materials` タブの `Remapped Materials` にセットされます。

![img](/images/vrm10/tutorial/extracted.jpg)

:::note[fbx reset]

fbx を初期状態に戻すには ⚙メニューから `reset` でできます。

![img](/images/vrm10/tutorial/fbx_reset.jpg)

:::

### material の修正

seedsan の各マテリアルの texture は下記のとおりです（✅ は手で割り当て直したもの）。
複数のメッシュで使われるマテリアルは、複数回出てきます。
テクスチャの割り当てを確認するだけなので Shader は `Standard` のままにします。
MToon などの設定は、[Material の設定](/univrm1/vrm1_tutorial/material/) で行います。

|                  | Albedo            | Normal Map               |
|------------------|-------------------|--------------------------|
| huku_bake        | wear.png          | ✅nm_wear.png             |
| hair             | hair.png          |                          |
| body_bake        | body.png          |                          |
| eye              | ✅faceparts.png    |                          |
| eye_trans        | ✅faceparts.png    |                          |
| arm_mat          | ✅robo_arm.png     |                          |
| arm_plastic      | ✅robo_arm.png     |                          |
| green_emit       |                   |                          |
| body_bake        | body.png          | ✅nm_body_normals.png     |
| body_nm          | body.png          | ✅nm_body_normals.png     |
| wear_metal       | wear.png          | ✅nm_wear.png             |
| huku_bake        | wear.png          |                          |
| armgear_plastic  | wear.png          |                          |
| robo_face        | planekun_face.png |                          |
| glass            |                   |                          |
| backpack_metal   | backpack.png      | ✅nm_backpack_normals.png |
| green_emit       | backpack.png      |                          |
| backpack_nm      | backpack.png      | ✅nm_backpack_normals.png |
| backpack_plastic | backpack.png      | ✅nm_backpack_normals.png |
| anim_logo        | gradation.png     |                          |

次に、法線マップの TextureType を `Normal map` に変更して、右下の `apply` ボタンを押します。

![img](/images/vrm10/tutorial/texturetype_normalmap.jpg)

## mesh の調整

### BlendShape の法線確認

head を選択して、`SkinnedMeshRenderer` のインスペクタを表示します。
`BlendShapes` を開いて、スライダーを操作して確認します。

:::note[法線確認]

blend shape の法線を確認したいので、shader は Standard のままにしています。

:::

それほど目立たないのですが、唇の陰影が付きすぎています。

![img](/images/vrm10/tutorial/blendshape_normal_aa.jpg)

fbx の import 設定を修正します。
fbx の inspector の `Model` タブの `Blend Shape Normals` から `None` を選択します。
`Apply` で適用します。

![img](/images/vrm10/tutorial/fbx_model_blendshapenormals.jpg)

修正前（上）と修正後（下）です。

![img](/images/vrm10/tutorial/blendshape_normal_aa.jpg)
![img](/images/vrm10/tutorial/blendshape_normal_none.jpg)

参考：[UniVRM #828](https://github.com/vrm-c/UniVRM/issues/828)

## humanoid の調整

### AnimationType を humanoid にする

fbx の import 設定を修正します。

`Rig` タブの AnimationType を `Humanoid` にして `Apply` します。

![img](/images/vrm10/tutorial/fbx_animation_type.jpg)

### jaw ボーンの割り当てを解除する

`Rig` タブの `Configure` ボタンを押して、Humanoid のボーン割り当て設定画面に入ります。

fbx importer の自動割り当てで `jaw` (顎) ボーンに `hair_A` が割り当てられてしまいました。

![img](/images/vrm10/tutorial/humanoid_jaw.jpg)

割り当てを削除して、右下の `Done` ボタンを押します。

:::caution[jaw ボーンにご注意]

fbx の自動割り当てで前髪などが誤って `jaw` に割り当てられることがよくあります。
前髪が変な動きをする場合、これが原因のことがあります。
UniVRM の書き出し画面も、`Jaw` が割り当てられていると警告を出します（下記）。

:::

## VRM1 としてエクスポートする

VRM の詳細なセットアップをする前に、ここで一度書き出します。
書き出した `.vrm` を取り込み直すと、VRM-1.0 のコンポーネント（`Vrm10Instance` など）が付いた prefab になり、以降の設定はこの prefab に対して行います。

### 仕様の要件と UniVRM の処理

書き出しの前に、何が正式仕様の要件で、何が UniVRM の処理なのかを区別しておきます。

正式仕様（[VRM T-pose](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.ja.md)）がモデルに求める姿勢は、次のとおりです（抜粋）。

- 見た目が +Z 方向を向き、X 軸について左右対称にまっすぐ立っている
- 足は Z 軸と平行で、見た目の接地面が Y = 0
- 腕・手・4 本の指は X 軸に沿って地面と平行。手のひらは -Y 方向を向く。肩はリラックスして下がっている
- 親指は X 軸と +Z 軸の中間（45 度）の方向に、地面と平行に伸びる
- すべてのノードのスケールは、正の均一なスケール（X・Y・Z が同じ正の値）

仕様は、ノードの回転を 0 にすることは求めていません。

UniVRM（v0.131.5）の書き出しは、次のように動きます。

- ノードの位置・回転・スケールは、そのまま書き出します。回転やスケールを取り除く処理（正規化）は、既定では行いません
- `ExportSettings` タブの `Freeze Mesh` を有効にした場合だけ、ノードの回転とスケールをメッシュに焼き込み、ノードからは取り除いてから書き出します。シーン上のモデルは変更せず、複製に対して処理します
- 座標系は Unity（左手系）から glTF（右手系）に変換します
- 書き出し画面の T-Pose の確認は、モデルの向き（+Z）と、上腕から前腕への向き（X 軸方向）だけです。手のひら・指・接地面の高さなど、仕様のほかの条件は自分で確認してください

:::note[旧版の説明]

以前のこのページでは、書き出しで「回転とスケールが除去された状態になる」と説明していました。
v0.131.5 の既定の動作は上のとおりで、回転とスケールは残ります。

:::

### prefab をシーンに出して T-Pose にする

1. fbx をシーンに置きます。ヒエラルキーの最上位（親の無い位置）に置いてください
2. メニューの `VRM1` - `Export VRM 1.0...` で書き出し画面を開きます。シーン上のモデルを選択してから開くと、`ExportRoot` にそのモデルが入ります。後から `ExportRoot` に指定することもできます
3. モデルが T-Pose でない場合は、`T-Pose(unity internal)` ボタンを押すと T-Pose にできます。このボタンはシーン上のモデルにだけ使えます（prefab アセットを指定しているときは押せません）。ボタンの後で手で直してもかまいません

### 書き出し画面で確認する

書き出し画面には、`ExportRoot` の下に検証の結果が表示されます。
エラーがあると `Export` ボタンを押せません。
特に重いエラー（下の表の「エラー（タブも非表示）」）があると、`Meta` などのタブも表示されません。

| 表示されるメッセージ（日本語表示の場合） | 重さ | 対処 |
|------------------------------|------|------|
| ExportRootをセットしてください | エラー（タブも非表示） | `ExportRoot` にモデルを指定する |
| ExportRootに親はオブジェクトは持てません | エラー（タブも非表示） | モデルをヒエラルキーの最上位に置く |
| ヒエラルキーに active なメッシュが含まれていません | エラー（タブも非表示） | 表示するメッシュがあるか確認する |
| ExportRootに Animator と Humanoid がありません / Animator に Avatar がありません / Animator.Avatar が不正です / Animator.Avatar がヒューマノイドではありません | エラー（タブも非表示） | fbx の `Rig` タブで `Humanoid` にする |
| Z+ 向きにしてください | エラー（タブも非表示） | モデルが +Z 方向を向くように置く |
| T-Pose にしてください | エラー | `T-Pose(unity internal)` ボタンか手作業で T-Pose にする |
| サブメッシュ数より少ないマテリアル | エラー | Renderer のマテリアルの数をサブメッシュの数に合わせる |
| 複数Frameを持つBlendShapeを含むMeshはエクスポートできません | エラー | BlendShape のフレームを 1 つにする |
| unknown texture type | エラー | マテリアルが使うテクスチャの `Texture Type` を `Default` か `Normal map` にする |
| Require Name. / Require at leaset one Author. / All Authors is whitespace | エラー | `Meta` タブで `Name` と `Authors` を入れる |
| Jaw(顎)ボーンが含まれています | 警告 | 意図しない割り当てなら、fbx の `Rig` で外す |
| ヒエラルキーの中に同じ名前のGameObjectが含まれている | 警告 | 書き出し時に自動で名前が変わる。気になる場合は名前を変える |
| SkinnedMeshRenderer.bones に重複する内容がある | 警告 | 書き出し時に自動で整理される |
| サブメッシュ数より多いマテリアル / レンダラーの material に null があります | 警告 | マテリアルの設定を確認する |
| unknown shader: （シェーダー名） => export as gltf default | 警告 | 書き出せないシェーダーのマテリアルは、glTF の標準のマテリアルとして書き出される。[Material の設定](/univrm1/vrm1_tutorial/material/) を参照 |

警告だけなら書き出せます。

### 最小限の meta を入力する

`Meta` タブで、少なくとも `Name`（モデルの名前）と `Authors`（作者。1 件以上の、空白でない名前）を入れます。
各項目の意味と利用条件の設定は [Meta の設定](/univrm1/vrm1_tutorial/meta/) を見てください。

:::caution[ここで入れた Meta]

fbx から最初に書き出すときは、モデルに `VRM10Object` が無いため、`Meta` タブの内容は書き出し画面の中だけにあり、保存されません。
書き出した `.vrm` には入りますが、次に書き出すときは、取り込み直した prefab の `VRM10Object` の内容が使われます。

:::

ほかのタブは次のとおりです。最初の書き出しでは既定のままでかまいません。

- `Mesh`：書き出すメッシュの一覧と、メッシュごとの検証結果
- `ExportSettings`：`Morph Target Use Sparse`（既定で有効）、`Freeze Mesh`（既定で無効。上記）、`Freeze Mesh Keep Rotation`、`Freeze Mesh Use Current Blend Shape Weight` など

### export する

`Export` ボタンを押し、保存先と名前（既定は `ExportRoot` の名前 + `.vrm`）を指定します。
書き出しが終わると、書き出し画面は閉じます。
書き出しに失敗した場合も画面は閉じ、エラーは Console に出ます。

保存先が `Assets` の中なら、書き出した `.vrm` はそのまま取り込まれます。

### 書き出した後の確認

1. Console にエラーが出ていないことを確認する
2. 取り込まれた `.vrm` の prefab のルートに `Vrm10Instance` が付き、`Vrm` に `VRM10Object` が入っていることを確認する（[Prefab の構成](/univrm1/vrm1_tutorial/vrm_object/#prefab-の構成)）
3. prefab をシーンに置き、向き・大きさ・T-Pose が意図どおりかを確認する
4. `.vrm` の Inspector の `Vrm` タブで `Extract Meta And Expressions ...` を押し、`VRM10Object` を取り出す（[VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/)）。以降の Meta・Expression などの設定は、取り出したアセットに対して行います

次は [VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/) に進んでください。
