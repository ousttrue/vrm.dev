---
title: "Material の設定"
sourcePath: "docs/univrm1/vrm1_tutorial/material.md"
---
VRM-1.0 のモデルのマテリアルを、MToon などで設定する手順と、設定を選ぶときの考え方です。
MToon の項目の定義は正式仕様の [VRMC_materials_mtoon](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.ja.md) にあります。

:::note[照合した版]

シェーダー名・Inspector の項目名・初期値は UniVRM v0.131.5 のソースと照合しています。
後半の作例の数値は、このチュートリアルの元の作業での設定値と、UniVRM のサンプル `Assets/VRM10_Samples/ModelSetup_SeedSan` のマテリアル（v0.131.5）の設定値です。

:::

## 編集するマテリアル

取り込んだ `.vrm` のマテリアルはサブアセットなので、そのままでは編集できません。
`.vrm` の Inspector の `Materials` タブで `Extract Materials And Textures ...` を押して取り出してから編集します（[VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/)）。
fbx から最初に書き出す前に、fbx から取り出したマテリアル（[fbx の import, T-Pose 初期エクスポート](/univrm1/vrm1_tutorial/first_export_from_fbx/)）を設定しておくこともできます。

## シェーダーを選ぶ

VRM-1.0 として書き出せるシェーダーは、主に次のとおりです。

| シェーダー | 書き出される形式 | 向いているもの |
|-----------|----------------|--------------|
| `VRM10/MToon10`（URP では `VRM10/Universal Render Pipeline/MToon10`） | `VRMC_materials_mtoon`（MToon） | 肌・髪・服など、アニメ調の陰影にしたい部分 |
| `Standard`（URP では `Universal Render Pipeline/Lit`） | glTF の標準のマテリアル（PBR） | 金属・ガラスなど、質感を物理ベースで出したい部分 |
| `UniGLTF/UniUnlit` | `KHR_materials_unlit` | ライティングの影響を受けない部分 |

これ以外のシェーダーのマテリアルは、書き出し画面で `unknown shader: （シェーダー名） => export as gltf default` という警告が出て、glTF の標準のマテリアルとして書き出されます。
意図どおりの見た目で書き出すには、上のどれかに切り替えてください。
取り込み時に使われるシェーダーは [Material](/univrm1/material/) を見てください。

## MToon10 の Inspector

`VRM10/MToon10` の Inspector は、先頭の `Edit Mode` で `Basic` と `Advanced` を切り替えます。
次の項目は `Advanced` のときだけ表示されます。

- `Transparent With ZWrite Mode`、`RenderQueue Offset`（Rendering）
- `Normal Map`、`Additive Shading Shift`（Lighting）
- `GI Equalization`（Global Illumination）
- Rim Lighting の `Mask` と `LightingMix`
- `Outline LightingMix`
- `UV Animation`

`Basic` で `Shading Toony`・`Shading Shift` を設定するときは、`Presets` の `Default`（0.95 / -0.05）・`Lambert`（0.5 / -0.5）・`Cartoon`（1.0 / 0.0）ボタンも使えます。

## 設定を選ぶときの考え方

### 透明（Rendering）

| `Alpha Mode` | 使う例 | 注意 |
|-------------|--------|------|
| `Opaque` | 大部分のマテリアル | 透明度は無視される |
| `Cutout` | 髪の毛先、まつげなど、透明か不透明かがはっきり分かれる部分 | `Cutoff`（初期値 0.5）より小さいアルファの部分が描画されない |
| `Transparent` | 目のハイライト、ガラス、頬染めなど、半透明の部分 | 描画順の問題が起きやすい。必要な部分だけに使う |

- `Transparent` のマテリアルどうしの前後関係がおかしいときは、`Advanced` の `RenderQueue Offset` で描画順を調整します。`Transparent With ZWrite Mode` が `Off` のときは -9〜0、`On` のときは 0〜+9 の範囲で、大きいほど後に描画されます
- `Transparent With ZWrite Mode` を `On` にすると、半透明でも深度を書き込み、通常の半透明より先に描画されます。半透明の物体が自分自身と重なって見え方が崩れる場合に試します
- `Double Sided` を `On` にすると、ポリゴンの裏面も描画します。スカートの内側や薄い布・髪など、裏から見える部分に使います。輪郭線の描画は `Double Sided` の影響を受けません（仕様）

### 照明（Lighting）

- `Lit Color, Alpha` が光の当たる部分の色、`Shade Color` が陰の部分の色です。陰を黒くせず、`Shade Color` の色にするのが MToon の基本です。テクスチャを両方に入れ、`Shade Color` の色で陰の色味を付けます
- `Shading Toony`（0〜1、UniVRM の初期値 0.95）は陰の境界のぼかし具合で、1 に近いほどくっきりした境界になります
- `Shading Shift`（-1〜1、UniVRM の初期値 -0.05）は陰の境界の位置です。仕様の計算では、面とライトの向きの内積にこの値を足すので、大きいほど光の当たる範囲が広がり、小さいほど陰の範囲が広がります
- `Shading Toony` と `Shading Shift` の組み合わせによっては、`The lit area includes non-lit area.` という警告が出ます
- `GI Equalization`（`Advanced`、UniVRM の初期値 0.9）を 1 に近づけると、環境光による陰影が平らになり、凹凸が読み取りにくい、アニメ調の見た目になります
- `Normal Map`（`Advanced`）は凹凸を足します。アニメ調の顔や肌では、陰影が細かくなりすぎることがあるので、服や機械の部分に使うのがお勧めです
- 光らせたい部分は `Emission` に色とテクスチャを入れます

### 輪郭（Outline）

| `Outline Mode` | 線の太さ | 使う例 |
|---------------|---------|--------|
| `None` | 輪郭線なし | 目・口の中・透明の部分など、線が不要な部分 |
| `World` | `Outline Width` をメートルで指定。カメラから遠いほど細く見える | 体・服・髪など、多くの部分 |
| `Screen` | `Outline Width` を画面の高さに対する割合で指定。距離に関係なく同じ太さ | 遠くからでも同じ太さの線にしたい場合 |

- `Outline Width` のテクスチャ（G チャンネル）を入れると、部分ごとに線の太さを変えられます。顔の内側など、線を出したくない場所を黒にしたマスクとして使えます
- `Outline Color` は線の色です。`Outline LightingMix`（`Advanced`、初期値 1）を下げると、ライトの明るさの影響を受けにくくなります
- 輪郭線を使うマテリアルは描画が 1 回増えるので、不要な部分は `None` にします

### リムライト（Rim Lighting）

- `Matcap` は、視線に対する面の向きでテクスチャを貼り付け、ライティングの結果に加算します。プラスチックや金属の光沢を描き込んだテクスチャを使います
- `Parametric Rim` は、輪郭に沿って光る縁を加えます。`Color` で色を、`Fresnel Power`（大きいほど縁が細い）と `Lift` で形を調整します
- `Mask`（`Advanced`）でリムライトを出す場所を、`LightingMix`（`Advanced`）でライトの影響の受け方を調整します

## new_seedsan のマテリアル構成

* SkinnedMeshRenderer: hair
  * Material0: hair(頭髪)
  * Material1: huku_bake(髪留め)
* SkinnedMeshRenderer: hair_tail
  * Material0: hair(頭髪。おさげ)
* SkinnedMeshRenderer: head
  * Material0: body_bake(頭部、顔)
  * Material1: eye(瞳)
  * Material2: eye_trans
* SkinnedMeshRenderer: robo_arm(背中のロボアーム)
  * Material0: arm_mat(ロボアームの白パーツで覆われていない部分)
  * Material1: arm_plastic(ロボアームの白いパーツ)
  * Material2: green_emit(ロボアームの緑の発光部分)
* SkinnedMeshRenderer: wear(体、バックパック)
  * Material0: body_bake(肌)
  * Material1: body_nm(衣服)
  * Material2: wear_metal(グローブの電極)
  * Material3: huku_bake(衣服)
  * Material4: armgear_plastic(グローブの白いパーツ)
  * Material5: robo_face(グローブの顔モニター)
  * Material6: glass(グローブの顔モニター)
  * Material7: backpack_metal(ロボアームとバックパックをつなぐ円柱パーツ)
  * Material8: green_emit(ロボアームとバックパックをつなぐ円柱パーツの発光部分)
  * Material9: backpack_nm(バックパック下部水色のパーツ)
  * Material10: backpack_plastic(バックパックの白いパーツ)
  * Material11: anim_logo(胸の模様)

## 作例の設定値

色は Unity のカラーピッカーの Hex の値です。
`hair` から `armgear_plastic` までは、このチュートリアルの元の作業での設定値です。
表の中のテクスチャのうち、`body_bake.png`・`nm_wear_normal.png` は、[fbx の import](/univrm1/vrm1_tutorial/first_export_from_fbx/) で取り込んだテクスチャとは名前が違います。
`outlinemask_body.png`・`mat_oneside_spec.png` は、UniVRM のサンプル（`ModelSetup_SeedSan/Texture/mask`）に同じ名前のテクスチャがあります。

## `VRM10/MToon10` newhair(頭髪)

`Opaque`

| property        | color    | texture  |
|-----------------|----------|----------|
| Lit Color, Alpha | 0xFFFFFF | hair.png |
| Shade Color      | 0x959595 | hair.png |

## `VRM10/MToon10` huku_bake(髪留め)(衣服)

`Opaque`

| property        | color    | texture            |
|-----------------|----------|--------------------|
| Lit Color, Alpha | 0xFFFFFF | wear.png           |
| Shade Color      | 0x7D7D7D | wear.png           |
| Normal Map       |          | nm_wear_normal.png |
| Outline Mode     | World    |                    |
| Outline Width    | 0.001    |                    |
| Outline Color    | 0x6C7A82 |                    |

## `VRM10/MToon10` body_bake(頭部、顔)(肌)

`Opaque`

| property        | color    | texture              |
|-----------------|----------|----------------------|
| Lit Color, Alpha | 0xFFFFFF | body_bake.png        |
| Shade Color      | 0x7D7D7D | body_bake.png        |
| Outline Mode     | World    | outlinemask_body.png |
| Outline Width    | 0.001    |                      |
| Outline Color    | 0x87766E |                      |

`outlinemask_body.png` は `Outline Width` のテクスチャ（線の太さのマスク）に入れます。

## `VRM10/MToon10` body_nm(衣服)

`Opaque`

| property        | color    | texture             |
|-----------------|----------|---------------------|
| Lit Color, Alpha | 0xFFFFFF | robo_arm.png        |
| Shade Color      | 0xB0A9BC | robo_arm.png        |
| Normal Map       |          | nm_body_normals.png |
| Outline Mode     | World    |                     |
| Outline Width    | 0.002    |                     |
| Outline Color    | 0x25242C |                     |

## `VRM10/MToon10` eye(瞳)

`Opaque`

| property        | color    | texture       |
|-----------------|----------|---------------|
| Lit Color, Alpha | 0xFFFFFF | faceparts.png |
| Shade Color      | 0xB0A9BC | faceparts.png |

## `VRM10/MToon10` eye_trans

`Opaque`

| property        | color    | texture       |
|-----------------|----------|---------------|
| Lit Color, Alpha | 0xFFFFFF | faceparts.png |
| Shade Color      | 0xFFFFFF |               |

## `VRM10/MToon10` arm_mat(ロボアームの白パーツで覆われていない部分)

`Opaque`

| property           | color    | texture      |
|--------------------|----------|--------------|
| Lit Color, Alpha    | 0xFFFFFF | robo_arm.png |
| Shade Color         | 0xB0A9BC | robo_arm.png |
| Parametric Rim の Color | 0x4F4F4F |              |
| Outline Mode        | World    |              |

## `VRM10/MToon10` arm_plastic(ロボアームの白いパーツ)

`Opaque`

| property           | color    | texture              |
|--------------------|----------|----------------------|
| Lit Color, Alpha    | 0xFFFFFF | robo_arm.png         |
| Shade Color         | 0x9EA4B0 | robo_arm.png         |
| Matcap              |          | mat_oneside_spec.png |
| Parametric Rim の Color | 0x9F9F9F |                      |
| Outline Mode        | World    |                      |
| Outline Width       | 0.002    |                      |
| Outline Color       | 0x4F4F4F |                      |

## `Standard` green_emit(ロボアームの緑の発光部分)

`Opaque`

| property | color                   | texture      |
|----------|-------------------------|--------------|
| Albedo   | 0xFFFFFF                | backpack.png |
| Emission | 34,191,36:intensity=1.8 |              |

## `Standard` wear_metal(グローブの電極)

`Opaque`

| property | color    | texture  |
|----------|----------|----------|
| Albedo   | 0xFFFFFF | wear.png |

## `VRM10/MToon10` armgear_plastic(グローブの白いパーツ)

`Opaque`

| property           | color    | texture              |
|--------------------|----------|----------------------|
| Lit Color, Alpha    | 0xFFFFFF | wear.png             |
| Shade Color         | 0xB0A9BC | wear.png             |
| Matcap              |          | mat_oneside_spec.png |
| Parametric Rim の Color | 0xB0B0B0 |                      |
| Outline Mode        | World    |                      |
| Outline Width       | 0.001    |                      |
| Outline Color       | 0x000000 |                      |

## サンプルの設定値（残りのマテリアル）

ここからは、UniVRM のサンプル `Assets/VRM10_Samples/ModelSetup_SeedSan/Materials` のマテリアルの設定値です（v0.131.5 で確認）。
記載の無い項目は初期値です。

### `VRM10/MToon10` robo_face(グローブの顔モニター)

`Opaque`

| property | color | texture |
|----------|-------|---------|
| Lit Color, Alpha | 0xFFFFFF | planekun_face.png |
| Shade Color | 0xFFFFFF | planekun_face.png |
| Emission | HDR の色（R 0、G 1.72、B 0.51） | planekun_face.png |
| Shading Toony / Shading Shift | 0.9 / -0.1 | |
| Outline Mode | None | |

モニターの表示を光らせるため、`Emission` に表示用のテクスチャを入れています。

### `Standard` glass(グローブの顔モニター)

Rendering Mode `Transparent`

| property | value | texture |
|----------|-------|---------|
| Albedo | 0x353535、アルファ 141（約 0.55） | |
| Metallic | 0 | |
| Smoothness | 1 | |

### `Standard` backpack_metal(ロボアームとバックパックをつなぐ円柱パーツ)

Rendering Mode `Opaque`

| property | value | texture |
|----------|-------|---------|
| Albedo | 0xFFFFFF | backpack.png |
| Normal Map | | nm_backpack_normals.png |
| Metallic | 1 | |
| Smoothness | 0.475 | |

### green_emit(ロボアームとバックパックをつなぐ円柱パーツの発光部分)

上のロボアームの `green_emit` と同じマテリアルです。

### `Standard` backpack_nm(バックパック下部水色のパーツ)

Rendering Mode `Opaque`

| property | value | texture |
|----------|-------|---------|
| Albedo | 0xFFFFFF | backpack.png |
| Normal Map | | nm_backpack_normals.png |
| Metallic | 0 | |
| Smoothness | 0.343 | |

### `Standard` backpack_plastic(バックパックの白いパーツ)

Rendering Mode `Opaque`

| property | value | texture |
|----------|-------|---------|
| Albedo | 0xFFFFFF | backpack.png |
| Normal Map | | nm_backpack_normals.png |
| Metallic | 0 | |
| Smoothness | 0.455 | |

### `VRM10/MToon10` anim_logo(胸の模様)

`Opaque`

| property | color / value | texture |
|----------|---------------|---------|
| Lit Color, Alpha | 0xFFFFFF | gradation.png |
| Shade Color | 0xFFFFFF | gradation.png |
| Shading Toony / Shading Shift | 0.9 / -0.1 | |
| Outline Mode | None | |
| UV Animation の Translate Y | -0.15 | |

`UV Animation`（`Advanced`）でテクスチャを縦にスクロールさせ、模様を動かしています。

:::note[サンプルと元の作業の違い]

サンプルのマテリアルは、上の元の作業の設定値と一部が違います。たとえば次のとおりです。

- `hair`：`Outline Mode` が `World`（`Outline Width` 0.0005、太さのマスクに `mask_hair.png`）
- `eye_trans`：`Alpha Mode` が `Transparent`
- `wear_metal`：`Metallic` 1、`Smoothness` 0.361

:::

## 完成状態の確認

1. Scene ビューで Directional Light を回し、光の向きを変えても陰の境界と陰の色が意図どおりかを確認する。陰の側が暗すぎる・明るすぎる場合は `Shade Color` を、境界の位置・ぼけ方は `Shading Shift`・`Shading Toony` を見直す
2. カメラを近づけたり離したりして、輪郭線の太さが適切か、目や顔の内側に不要な線が出ていないかを確認する
3. 半透明のマテリアルを、いろいろな角度から見て、前後関係が崩れていないかを確認する
4. `VRM1` - `Export VRM 1.0...` で書き出し、書き出し画面に `unknown shader` の警告が出ていないことを確認する
5. 書き出した `.vrm` を別の名前で取り込み直し、マテリアルの設定が残っているかを確認する。実行時の見た目は [VRM10Viewer](/api/sample/vrm10/VRM10Viewer/) でも確認できます

## 関連

- [VRMC_materials_mtoon（正式仕様）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.ja.md)
- [VRMC_materials_mtoon](/vrm1/mtoon/)
- [Material](/univrm1/material/)
