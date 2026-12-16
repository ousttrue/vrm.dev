---
title: "VRMC_vrm: expression"
sourcePath: "docs/vrm1/expression.md"
---
`VRMC_vrm.expressions` は、表情（Expression）を定義する項目です。
1 つの Expression は、モーフターゲット・マテリアルの色・テクスチャーの UV を、0〜1 の値（weight）に応じて変化させます。

正式仕様：[VRMC_vrm.expressions（expressions.ja.md）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/expressions.ja.md)、
JSON Schema：[VRMC_vrm.expressions.expression.schema.json](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/schema/VRMC_vrm.expressions.expression.schema.json)

UniVRM での設定方法は [Expression の設定](/univrm1/vrm1_tutorial/expression/) を参照してください。

## preset と custom

Expression は `expressions.preset`（決まった名前の表情）と `expressions.custom`（モデルごとに名前を付ける表情）に分けて格納します。
preset の表情はすべて任意です。custom には preset と同じ名前を付けられません。

| 分類 | preset の名前 |
| --- | --- |
| 感情 | `happy`、`angry`、`sad`、`relaxed`、`surprised` |
| リップシンク | `aa`、`ih`、`ou`、`ee`、`oh` |
| 瞬き | `blink`、`blinkLeft`、`blinkRight` |
| 視線 | `lookUp`、`lookDown`、`lookLeft`、`lookRight`（[LookAt](/vrm1/lookat_firstperson/) の `type` が `expression` のモデル向け） |
| その他 | `neutral`（後方互換のため） |

リップシンク・瞬き・視線は「プロシージャル」に分類されます。アプリケーションが自動で weight を作ることを想定した表情です。

## Expression の項目

| 名前 | 内容 | 既定値 |
| --- | --- | --- |
| `morphTargetBinds` | モーフターゲットとの対応（後述）のリスト | |
| `materialColorBinds` | マテリアルの色との対応（後述）のリスト | |
| `textureTransformBinds` | テクスチャーの scale・offset との対応（後述）のリスト | |
| `isBinary` | `true` のとき、0.5 より大きい値は 1.0、それ以下は 0.0 にする | `false` |
| `overrideBlink` | この表情の weight が 0 でないときに、瞬きの weight を操作する | `none` |
| `overrideLookAt` | この表情の weight が 0 でないときに、視線の weight を操作する | `none` |
| `overrideMouth` | この表情の weight が 0 でないときに、リップシンクの weight を操作する | `none` |

アプリケーションが表情に与える値は 0〜1 です。範囲外の値は、VRM の実装がクランプします。

### morphTargetBind

| 名前 | 内容 |
| --- | --- |
| `node` | 対象のメッシュを持つノードのインデックス |
| `index` | モーフターゲットのインデックス |
| `weight` | 表情の値が 1 のときのモーフターゲットの値（0〜1） |

`node`・`index`・`weight` はすべて必須です。

### materialColorBind

| 名前 | 内容 |
| --- | --- |
| `material` | 対象のマテリアルのインデックス |
| `type` | 変化させる色。`color`、`emissionColor`、`shadeColor`、`matcapColor`、`rimColor`、`outlineColor` |
| `targetValue` | 表情の値が 1 のときの色（4 要素。宛先に 4 つ目の成分が無い場合は無視） |

`type` ごとの対応先（`baseColorFactor`、`emissiveFactor`、MToon の各色）は正式仕様の [MaterialColorBind](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/expressions.ja.md#materialcolorbind) を参照してください。

### textureTransformBind

| 名前 | 内容 | 既定値 |
| --- | --- | --- |
| `material` | 対象のマテリアルのインデックス（必須） | |
| `scale` | 表情の値が 1 のときの UV の scale | `[1, 1]` |
| `offset` | 表情の値が 1 のときの UV の offset | `[0, 0]` |

対象のマテリアルで UV を使うテクスチャーは、すべて同じ値を使います。

## override

プロシージャルな表情は自動で作られるため、ほかの表情と同時に効いて見た目が崩れることがあります。

- 口が開く `happy` と同時に `aa` が効く → 口が開きすぎる
- 目を閉じる `sad` と同時に `blink` が効く → 瞼が頬を貫通する
- `blink` と同時に `lookRight` が効く → 目が瞼を貫通する

これを防ぐため、表情ごとに `overrideBlink`・`overrideLookAt`・`overrideMouth` を設定できます。

| プロパティ | 対象の表情 |
| --- | --- |
| `overrideBlink` | `blink`、`blinkLeft`、`blinkRight` |
| `overrideLookAt` | `lookUp`、`lookDown`、`lookLeft`、`lookRight` |
| `overrideMouth` | `aa`、`ih`、`ou`、`ee`、`oh` |

| 値 | 効果 |
| --- | --- |
| `none` | 何もしない |
| `block` | この表情の weight が 0 より大きいとき、対象の weight を 0 にする |
| `blend` | この表情の weight に応じて、対象の weight を線形に減らす（weight が 1 で対象は 0） |

`blink` に対する `overrideBlink` のように、同じ種類への設定は無効です。
custom の表情に override が効くかどうかは、仕様では定めていません。

### 設定の例

| 表情 | 設定 | 効果 |
| --- | --- | --- |
| `happy`（口が開く） | `overrideMouth: "block"` | `happy` が出ている間はリップシンクを止める |
| `sad`（目を閉じる） | `overrideBlink: "blend"` | `sad` が強くなるほど瞬きを弱める |
| `blink` | `overrideLookAt: "block"` | 瞬きの間は視線の表情を止める |

```json
"happy": {
  "morphTargetBinds": [{ "node": 2, "index": 5, "weight": 1.0 }],
  "isBinary": false,
  "overrideBlink": "none",
  "overrideLookAt": "none",
  "overrideMouth": "block"
}
```

### isBinary と override の組み合わせ

正式仕様の [オーバーライドとisBinaryの相互作用について](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/expressions.ja.md#%E3%82%AA%E3%83%BC%E3%83%90%E3%83%BC%E3%83%A9%E3%82%A4%E3%83%89%E3%81%A8isbinary%E3%81%AE%E7%9B%B8%E4%BA%92%E4%BD%9C%E7%94%A8%E3%81%AB%E3%81%A4%E3%81%84%E3%81%A6) で、次のように決められています（どちらも MUST）。

- override を与える側が `isBinary` のとき：二値化した後の値で override する。
  例：`happy` が `isBinary: true` で `overrideBlink` が `block` か `blend` なら、`happy` の値が 0.5 より大きいときは `blink` を完全に止め、0.5 以下のときは `blink` は `happy` の影響を受けない。
- override を受ける側が `isBinary` のとき：受ける影響が 0 より大きければ、完全に止める。
  例：`happy` の `overrideBlink` が `block` か `blend` で、`blink` が `isBinary: true` なら、`happy` が少しでも影響していれば `blink` は 0 になる。

正式仕様のリポジトリに、この組み合わせを確かめるサンプルモデルがあります（[VRMC_vrm_expressions_isBinary_Overrides](https://github.com/vrm-c/vrm-specification/tree/master/samples/VRMC_vrm_expressions_isBinary_Overrides)、[VRMC_vrm_expressions_isBinary_Overridden](https://github.com/vrm-c/vrm-specification/tree/master/samples/VRMC_vrm_expressions_isBinary_Overridden)）。

## VRM 0.x（旧版）からの変更

VRM 0.x の BlendShape（`blendShapeMaster`）は、VRM 1.0 では Expression に名前が変わりました。
BlendShape は MorphTarget と同じものを指す言葉で、区別しにくかったためです。

preset の名前は次のように変わりました。

|     | VRM 0.x | VRM 1.0 |
| --- | ------- | ------- |
| 喜  | `joy`（`joy` と `fun` が曖昧） | `happy` |
| 怒  | `angry` | `angry` |
| 哀  | `sorrow`（文語） | `sad` |
| 楽  | `fun`（`joy` と `fun` が曖昧） | `relaxed` |
| 驚  | （なし） | `surprised`（新規） |
| あ  | `a` | `aa` |
| い  | `i` | `ih` |
| う  | `u` | `ou` |
| え  | `e` | `ee` |
| お  | `o` | `oh` |

ほかの変更点です。

- `overrideBlink`・`overrideLookAt`・`overrideMouth` を追加しました。
- VRM 0.x の `materialValues` は、`materialColorBinds` と `textureTransformBinds` に分かれました。
- モーフターゲットの weight の範囲は、VRM 0.x の 0〜100 から 0〜1 になりました。
