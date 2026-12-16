---
title: "VRMC_materials_mtoon"
sourcePath: "docs/vrm1/mtoon.md"
---
`VRMC_materials_mtoon` は、VRM 向けのトゥーンシェーダー「MToon」を glTF のマテリアル拡張として定義したものです。
トゥーン調の陰影を付けつつ、PBR のシーンのライティングとなじむことを目的にしています。

このページは正式仕様の要点をまとめたものです。
規範となるのは正式仕様の [VRMC_materials_mtoon-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.ja.md) です（Status は Complete）。
項目の型と初期値は [JSON Schema](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/schema/VRMC_materials_mtoon.schema.json) にあります。

## 書く場所

glTF のマテリアルの `extensions` に書きます。
VRM 0.x（旧版）では `VRM.materialProperties` にまとめて書いていましたが、VRM 1.0 では独立した拡張になりました。

```json
{
  "materials": [
    {
      "name": "Body",
      "pbrMetallicRoughness": {
        "baseColorFactor": [1.0, 1.0, 1.0, 1.0],
        "baseColorTexture": { "index": 0 }
      },
      "alphaMode": "OPAQUE",
      "doubleSided": false,
      "extensions": {
        "KHR_materials_unlit": {},
        "VRMC_materials_mtoon": {
          "specVersion": "1.0",
          "shadeColorFactor": [0.8, 0.7, 0.7],
          "shadingToonyFactor": 0.9,
          "shadingShiftFactor": 0.0
        }
      }
    }
  ]
}
```

`specVersion`（値は `"1.0"`）だけが必須で、ほかの項目は省略すると初期値になります。

## glTF 標準のマテリアルとの関係

MToon は、glTF 標準のマテリアルの項目をそのまま使い、足りない部分だけを拡張で定義します。

| 用途 | 使う項目 | 定義 |
| --- | --- | --- |
| ベースカラー（光が当たる部分の色） | `pbrMetallicRoughness.baseColorFactor`・`baseColorTexture` | glTF 標準 |
| 透明の扱い | `alphaMode`・`alphaCutoff` | glTF 標準 |
| 両面描画 | `doubleSided` | glTF 標準 |
| 法線マップ | `normalTexture` | glTF 標準 |
| 発光 | `emissiveFactor`・`emissiveTexture` | glTF 標準 |
| 陰の色、陰の境界、リムライト、輪郭線、UV アニメーションなど | `VRMC_materials_mtoon` の各項目 | MToon |

- 色とテクスチャは、glTF と同じくリニア色空間で扱います。
- MToon のマテリアルでは頂点カラーを無視します。
- `KHR_materials_unlit` も付いている場合は、`VRMC_materials_mtoon` を優先します。MToon を実装できない環境では、`KHR_materials_unlit` として扱います（フォールバック）。そのため、上の例のように両方を付けておくと、MToon に対応しないビューアーでも unlit として表示できます。
- 1 を超える強さの発光は、`KHR_materials_emissive_strength` で表します（[emission](/vrm1/emission/)）。

## 主なパラメーター

### 陰影（ライティング）

MToon は Lambert 反射を拡張したもので、光の当たり方に応じてベースカラーと陰の色を混ぜます。

| 項目 | 初期値 | 内容 |
| --- | --- | --- |
| `shadeColorFactor` | [0, 0, 0] | 陰の色 |
| `shadeMultiplyTexture` | なし | 陰の色に掛けるテクスチャ |
| `shadingShiftFactor` | 0.0 | 陰の境界の位置をずらす値 |
| `shadingShiftTexture` | なし | 陰の境界の位置を部分ごとにずらすテクスチャ（R チャンネル）。`scale` で効き具合を調整する |
| `shadingToonyFactor` | 0.9 | 陰の境界のぼかし具合。1 に近いほど境界がくっきりする |
| `giEqualizationFactor` | 0.9 | 環境光（IBL や SH など）を方向について均一にする度合い。1 に近いほど陰影が弱くなる |

### 透明と描画順

透明の扱いは glTF 標準の `alphaMode`（`OPAQUE`・`MASK`・`BLEND`）で決めます。MToon は次の 2 つを足します。

| 項目 | 初期値 | 内容 |
| --- | --- | --- |
| `transparentWithZWrite` | false | `BLEND` のとき、深度（Z バッファー）にも書き込む |
| `renderQueueOffsetNumber` | 0 | `BLEND` のときの描画順のずらし。大きいほど後に描く |

描画順は、`OPAQUE` → `MASK` → `BLEND`（深度を書き込む）→ `BLEND`（深度を書き込まない）の順です。
`renderQueueOffsetNumber` は、深度を書き込む `BLEND` では 0〜+9、書き込まない `BLEND` では -9〜0、それ以外では 0 です。

### リムライト

| 項目 | 初期値 | 内容 |
| --- | --- | --- |
| `matcapTexture`・`matcapFactor` | なし・[1, 1, 1] | MatCap（視線方向の法線でテクスチャを貼る）。結果に加算する |
| `parametricRimColorFactor` | [0, 0, 0] | 縁を光らせるリムライトの色。結果に加算する |
| `parametricRimFresnelPowerFactor` | 5.0 | リムライトの広がり（フレネル係数） |
| `parametricRimLiftFactor` | 0.0 | リムライトの持ち上げ（加算項） |
| `rimMultiplyTexture` | なし | リムライトに掛けるテクスチャ（部分的に消すなど） |
| `rimLightingMixFactor` | 1.0 | リムライトが光源の影響を受ける割合。0 で自己発光のようになる |

### 輪郭線（アウトライン）

| 項目 | 初期値 | 内容 |
| --- | --- | --- |
| `outlineWidthMode` | `"none"` | `"none"`（描かない）・`"worldCoordinates"`（幅がメートル単位）・`"screenCoordinates"`（幅が画面の縦幅に対する割合。距離によらず一定） |
| `outlineWidthFactor` | 0.0 | 輪郭線の幅 |
| `outlineWidthMultiplyTexture` | なし | 幅を部分ごとに変えるテクスチャ（G チャンネル） |
| `outlineColorFactor` | [0, 0, 0] | 輪郭線の色 |
| `outlineLightingMixFactor` | 1.0 | 輪郭線の色に表面の陰影を掛ける割合。0 で常に `outlineColorFactor` の色 |

輪郭線は `doubleSided` にかかわらず、常に front-face culling（表を向いた面を描かない）で描きます。
メッシュを複数パスで描くのが難しい環境では、輪郭線を省いてよいとされています。

### UV アニメーション

テクスチャを時間とともに自動でスクロール・回転させます。

| 項目 | 初期値 | 内容 |
| --- | --- | --- |
| `uvAnimationScrollXSpeedFactor` | 0.0 | U 方向のスクロール速度（UV 毎秒） |
| `uvAnimationScrollYSpeedFactor` | 0.0 | V 方向のスクロール速度（UV 毎秒） |
| `uvAnimationRotationSpeedFactor` | 0.0 | (0.5, 0.5) を中心とした回転速度（ラジアン毎秒） |
| `uvAnimationMaskTexture` | なし | アニメーションさせる範囲（B チャンネル）。値が速度に掛かる |

対象は `baseColorTexture`・`emissiveTexture`・`normalTexture` と、MToon の `shadeMultiplyTexture`・`rimMultiplyTexture`・`outlineWidthMultiplyTexture` などです。`matcapTexture` は対象外です。
`KHR_texture_transform` と併用する場合は、UV アニメーションを先に適用します。

:::tip[マスクテクスチャを 1 枚にまとめる]
`shadingShiftTexture` は R、`outlineWidthMultiplyTexture` は G、`uvAnimationMaskTexture` は B チャンネルを使います。
3 つのマスクを 1 枚の RGB テクスチャにまとめることができます。
:::

## 作例

いずれも `VRMC_materials_mtoon` 以外の項目は省略しています。値は説明のための例です。

### 半透明の髪の先（深度を書き込む）

```json
{
  "alphaMode": "BLEND",
  "extensions": {
    "VRMC_materials_mtoon": {
      "specVersion": "1.0",
      "transparentWithZWrite": true,
      "renderQueueOffsetNumber": 1
    }
  }
}
```

### 画面上で一定の太さの輪郭線

```json
{
  "extensions": {
    "VRMC_materials_mtoon": {
      "specVersion": "1.0",
      "outlineWidthMode": "screenCoordinates",
      "outlineWidthFactor": 0.005,
      "outlineColorFactor": [0.1, 0.05, 0.05],
      "outlineLightingMixFactor": 1.0
    }
  }
}
```

### 陰の境界をくっきりさせ、縁を少し光らせる

```json
{
  "extensions": {
    "VRMC_materials_mtoon": {
      "specVersion": "1.0",
      "shadeColorFactor": [0.6, 0.5, 0.55],
      "shadingToonyFactor": 0.95,
      "shadingShiftFactor": -0.1,
      "parametricRimColorFactor": [0.2, 0.2, 0.2],
      "parametricRimFresnelPowerFactor": 5.0
    }
  }
}
```

### 流れる模様（UV スクロール）

```json
{
  "extensions": {
    "VRMC_materials_mtoon": {
      "specVersion": "1.0",
      "uvAnimationScrollXSpeedFactor": 0.1,
      "uvAnimationMaskTexture": { "index": 3 }
    }
  }
}
```

計算式（擬似コード）は正式仕様の各節にあります：[Lighting](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.ja.md#lighting)、[Global Illumination](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.ja.md#global-illumination)、[Rim Lighting](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.ja.md#rim-lighting)、[Outline](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.ja.md#outline)、[UV Animation](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_materials_mtoon-1.0/README.ja.md#uv-animation)。

## Unity（UniVRM）での設定

UniVRM（v0.131.5 のソースで確認）では、MToon のマテリアルはシェーダー `VRM10/MToon10`（URP では `VRM10/Universal Render Pipeline/MToon10`）になります。
レンダリングパイプラインごとのシェーダーの対応は [Material](/univrm1/material/) を参照してください。

Inspector の項目は、上の項目と次のように対応します。
`Editor Settings` の `Edit Mode` を `Advanced` にすると、すべての項目が表示されます（`Basic` では一部の項目が隠れます）。

| Inspector の区分 | 主な項目 | 対応する項目 |
| --- | --- | --- |
| Rendering | `Alpha Mode`（`Opaque`・`Cutout`・`Transparent`）、`Transparent With ZWrite Mode`、`Cutoff`、`Double Sided`、`RenderQueue Offset` | `alphaMode`（`OPAQUE`・`MASK`・`BLEND`）、`transparentWithZWrite`、`alphaCutoff`、`doubleSided`、`renderQueueOffsetNumber` |
| Lighting | `Lit Color, Alpha`、`Shade Color`、`Normal Map`、`Shading Toony`、`Shading Shift`、`Additive Shading Shift` | ベースカラー、`shadeColorFactor`・`shadeMultiplyTexture`、`normalTexture`、`shadingToonyFactor`、`shadingShiftFactor`、`shadingShiftTexture` |
| Global Illumination | `GI Equalization` | `giEqualizationFactor` |
| Emission | `Emission` | `emissiveFactor`・`emissiveTexture` |
| Rim Lighting | `Mask`、`LightingMix`、`Matcap`、`Parametric Rim`（`Color`・`Fresnel Power`・`Lift`） | `rimMultiplyTexture`、`rimLightingMixFactor`、`matcapTexture`・`matcapFactor`、`parametricRim…` |
| Outline | `Outline Mode`（`None`・`World`・`Screen`）、`Outline Width`、`Outline Color`、`Outline LightingMix` | `outlineWidthMode`、`outlineWidthFactor`・`outlineWidthMultiplyTexture`、`outlineColorFactor`、`outlineLightingMixFactor` |
| UV Animation | `Mask`、`Translate X`、`Translate Y`、`Rotation` | `uvAnimationMaskTexture`、`uvAnimationScrollXSpeedFactor`、`uvAnimationScrollYSpeedFactor`、`uvAnimationRotationSpeedFactor` |

UniVRM は MToon のマテリアルを書き出すとき、`KHR_materials_unlit` も付けます。

## 関連ページ

- [VRM-1.0](/vrm1/)：VRM 1.0 の拡張の一覧
- [Material](/univrm1/material/)：UniVRM のシェーダーの対応
- [emission](/vrm1/emission/)：1 を超える発光の強さ
- [MToon](/univrm/shaders/shader_mtoon/)：VRM 0.x（旧版）の MToon の使い方
