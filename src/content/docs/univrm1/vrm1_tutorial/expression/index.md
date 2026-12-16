---
title: "Expression の設定"
sourcePath: "docs/univrm1/vrm1_tutorial/expression.md"
---
Expression は、MorphTarget（BlendShape）・マテリアルの色・テクスチャの UV の組み合わせに、「喜」「あ」「まばたき」などの意味を付ける機能です。
項目の定義は正式仕様の [VRMC_vrm.expressions](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/expressions.ja.md) にあります。

画面の項目名と計算方法は UniVRM v0.131.5 のソースと照合しています。画像は旧版の画面です。

:::note[旧版：BlendShape]

VRM-0.x の BlendShape（`BlendShapeClip`）は、VRM-1.0 では Expression（`VRM10Expression`）という名前になりました。

:::

## weight と値の範囲

Expression には、次の 2 種類の値があります。混同しないようにしてください。

| 値 | 範囲 | 意味 |
|----|------|------|
| Expression の weight | 0〜1 | その表情をどれだけ強く出すか。アプリケーションやまばたき・視線・リップシンクの処理が、実行時に与える値です |
| MorphTarget に設定する値（bind の weight） | 0〜1 | weight が 1 のときに、その MorphTarget をどこまで動かすか。Expression アセットに保存します |

Unity の `SkinnedMeshRenderer` の BlendShape の値は 0〜100 ですが、UniVRM の Expression の画面では MorphTarget の値を 0〜1 で扱います。
実行時に Unity へ渡すときに 100 倍します。

```txt
Unity の BlendShape の値 = MorphTarget に設定する値 × Expression の weight × 100
```

:::note[旧版：0〜100]

VRM-0.x の BlendShapeClip では、MorphTarget の値を 0〜100 で持っていました。
VRM-1.0 では 0〜1 です。

:::

## Expression の割り当て

`VRM10Object` アセットの Inspector で、`Select GUI` を `Expression` にすると、プリセットの Expression とカスタムの Expression のアセットを割り当てられます（[VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/)）。

![img](/images/vrm10/tutorial/vrm_expression_settings.jpg)

プリセットは次のとおりです。すべて省略できます。

| 区分 | プリセット |
|------|-----------|
| 感情 | `happy`, `angry`, `sad`, `relaxed`, `surprised` |
| リップシンク | `aa`, `ih`, `ou`, `ee`, `oh` |
| まばたき | `blink`, `blinkLeft`, `blinkRight` |
| 視線 | `lookUp`, `lookDown`, `lookLeft`, `lookRight` |
| その他 | `neutral`（後方互換のために残されている） |

プリセットに無い表情は、カスタムの Expression として追加します。プリセットと同じ名前のカスタム Expression は使えません。

## 個別の Expression の設定

Expression は 1 つずつ独立したアセット（`VRM10Expression`）です。

![img](/images/vrm10/tutorial/expression_asset.jpg)
![img](/images/vrm10/tutorial/expression.jpg)

### MorphTarget

BlendShape を持つ `SkinnedMeshRenderer` が一覧になり、BlendShape ごとのスライダー（0〜1）で値を設定できます。
0 より大きい値にした BlendShape が、この Expression の MorphTarget として記録されます。

### List

設定内容を種類ごとの一覧で表示・編集します。

#### MorphTarget

MorphTarget の一覧です。値は 0〜1 です。

#### MaterialColor

マテリアルの色を、Expression の weight（0〜1）に応じて目標の色に近づけます。
対象にできる色は次のとおりです。

* `color`
* `emissionColor`
* `shadeColor`（MToon）
* `matcapColor`（MToon）
* `rimColor`（MToon）
* `outlineColor`（MToon）

色の初期値は 0 とは限らないため、初期値との差分を weight に応じて加えます。

#### TextureTransform

マテリアルのテクスチャの scale と offset を、Expression の weight（0〜1）に応じて変えます。
対象のマテリアルで UV を使うテクスチャには、すべて同じ値が使われます。

#### NodeTransform

UniVRM 独自の実験的な機能です。正式仕様の Expression には含まれません。ここでは説明しません。

### Option

#### IsBinary

有効にすると、weight が 0.5 より大きいときは 1、0.5 以下のときは 0 として扱い、中間の値を取らなくなります。
漫画風の表現などで、中間の値を見せたくない場合に使います。

#### Override Blink / Override Look At / Override Mouth

まばたき・視線・リップシンクは、アプリケーションが自動で weight を作ることが多い Expression です（プロシージャルな Expression）。

| 対象 | 設定 | 含まれるプリセット | weight の作り方の例 |
|------|------|------------------|-------------------|
| まばたき | `Override Blink` | `blink`, `blinkLeft`, `blinkRight` | ランダム |
| 視線 | `Override Look At` | `lookUp`, `lookDown`, `lookLeft`, `lookRight` | [LookAt](/univrm1/vrm1_tutorial/lookat/) による生成 |
| リップシンク | `Override Mouth` | `aa`, `ih`, `ou`, `ee`, `oh` | 音声やテキストの解析 |

これらが他の Expression と同時に有効になると、見た目が破綻することがあります。

:::caution[Expression の組み合わせで起こる問題の例]

* 口が開く `happy` と同時に `aa` が適用される => 口が開きすぎて変になる
* 目を閉じる `sad` と同時に `blink` が適用される => 目が 2 回閉じて瞼が頬を貫通してしまう
* `blink` と同時に `lookRight` が適用される => 目が瞼を貫通してしまう

:::

Override は、この Expression の weight が 0 より大きいときに、対象のプロシージャルな Expression の weight を抑える設定です。
たとえば `happy` の `Override Mouth` を設定すると、`happy` の間はリップシンクを抑えられます。

| 設定 | 効果 |
|------|------|
| `None` | 何もしない |
| `Block` | この Expression の weight が 0 より大きければ、対象の weight を 0 にする |
| `Blend` | この Expression の weight に応じて、対象の weight を減らす |

UniVRM での計算は次のとおりです（まばたきの場合。視線・リップシンクも同じ）。

```txt
抑える量 = Block の Expression のうち weight > 0 のものは 1、
          Blend の Expression は その weight、
          を足し合わせ、0〜1 に収めた値

blink の最終 weight = blink の元の weight × (1 - 抑える量)
```

Blend は「対象の weight を `1 - expression.weight` にする」のではなく、対象の元の weight に `1 - 抑える量` を掛けます。
たとえば `happy`（Blend）の weight が 0.3、`blink` の元の weight が 0.8 なら、`blink` の最終 weight は 0.8 × (1 - 0.3) = 0.56 です。

補足：

- 同じ種類同士（`blink` の `Override Blink` など）の設定は無視されます。
- `IsBinary` の Expression が Override を与える場合は、二値化した後の weight（0 か 1）で計算します。
- `IsBinary` の Expression が Override を受ける場合は、少しでも抑えられると weight が 0 になります。
- 視線の `Override Look At` は、LookAt の種類が Bone の場合も、目のボーンの回転を同じ割合で弱めます。

### Preview

Expression アセットの Inspector の下部に、頭部のプレビューが表示されます。

* `Preview Prefab`：プレビューに使うモデル
* `Preview Weight`：スライダーで weight を 0〜1 で動かし、変化を確認できます。`Option` の `IsBinary` の効果も確認できます

## 複数の Expression を同時に使う場合

複数の Expression が同じ MorphTarget を動かす場合、値は足し合わされます（UniVRM は上限で切り詰めません）。

例として、次の 2 つの Expression があるとします（MorphTarget の値は 0〜1）。

| Expression | MorphTarget に設定する値 |
|------------|------------------------|
| `aa` | `head` の `lip_a` => 1.0 |
| `happy` | `head` の `lip_a` => 0.4、`head` の `eye_smile` => 1.0 |

`happy` の weight が 1、`aa` の weight が 0.5 のとき（Override を設定していない場合）、Unity の BlendShape の値は次のようになります。

```txt
lip_a     = (1.0 × 0.5 + 0.4 × 1.0) × 100 = 90
eye_smile = 1.0 × 1.0 × 100 = 100
```

`happy` の `Override Mouth` を `Block` にすると、`happy` の weight が 0 より大きい間は `aa` の weight が 0 になり、`lip_a` は 40 になります。
`Blend` にすると、`aa` の最終 weight は 0.5 × (1 - 1.0) = 0 になります。`happy` の weight が 0.5 なら、`aa` の最終 weight は 0.5 × (1 - 0.5) = 0.25 です。

## 作業例

口の「あ」を作る場合：

| asset | MorphTarget |
|-------|-------------|
| `aa` | `head` の `lip_a` => 1.0（Unity の BlendShape の値で 100 に相当） |
