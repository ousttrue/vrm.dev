---
title: "LookAt の設定"
sourcePath: "docs/univrm1/vrm1_tutorial/lookat.md"
---
LookAt は、注視点の方向に目を向ける（視線を動かす）機能です。
項目の定義は正式仕様の [VRMC_vrm.lookAt](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/lookAt.ja.md) にあります。

画面の項目名は UniVRM v0.131.5 のソースと照合しています。画像は旧版の画面で、v0.131.5 とは項目名が異なる場合があります。

## 設定する場所

`VRM10Object` アセットの Inspector で、`Select GUI` を `LookAt` にします（[VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/)）。

![img](/images/vrm10/tutorial/vrm_lookat_settings.jpg)

| 項目 | 内容 |
|------|------|
| `Offset From Head` | LookAt の基準位置。Head ボーンからの位置で指定します |
| `Look At Type` | `bone` か `expression` |
| `HorizontalOuter`, `HorizontalInner`, `VerticalDown`, `VerticalUp` | 目の可動範囲（後述） |

## LookAt の種類

VRM-1.0 の LookAt には、`bone` と `expression` の 2 種類があります。モデルに合わせてどちらかを設定します。

| 種類 | 動かすもの | 出力の単位 |
|------|-----------|-----------|
| `bone` | Humanoid の `leftEye` ボーンと `rightEye` ボーンの回転 | 角度（度） |
| `expression` | `lookUp`, `lookDown`, `lookLeft`, `lookRight` の Expression | Expression の weight（0〜1） |

`expression` の場合、視線の Expression は MorphTarget・MaterialColor・TextureTransform のどれで作ってもかまいません。
以下では、MorphTarget で作る例と TextureTransform で作る例を示します。どちらも `Look At Type` は `expression` です。

### bone の例

`Alicia` を例に説明します。
`Look At Type` の初期値は `bone` です。

Humanoid に目のボーン（`LeftEye`・`RightEye`）が割り当てられている必要があります。

![img](/images/vrm10/tutorial/alicia_humanoid.jpg)

`Look At Type` に `bone` を指定します。

![img](/images/vrm10/tutorial/lookat_bone.jpg)

![img](/images/vrm10/tutorial/lookat_bone_anim.gif)

[動作確認](#動作確認) に進んでください。

### expression の例 1：MorphTarget で作る

`new_seedsan` を例に説明します。
目の BlendShape を使って、視線の Expression を作ります。

| preset      | expression                                              |
|-------------|---------------------------------------------------------|
| `lookLeft`  | ![img](/images/vrm10/tutorial/expression_lookleft.jpg)  |
| `lookRight` | ![img](/images/vrm10/tutorial/expression_lookright.jpg) |
| `lookUp`    | ![img](/images/vrm10/tutorial/expression_lookup.jpg)    |
| `lookDown`  | ![img](/images/vrm10/tutorial/expression_lookdown.jpg)  |

`Look At Type` に `expression` を指定し、各可動範囲の `Curve Y Range Degree` を 1 にします（[可動範囲を調整する](#可動範囲を調整する) を参照）。

![img](/images/vrm10/tutorial/lookat_expression.jpg)

![img](/images/vrm10/tutorial/lookat_expression_anim.gif)

[動作確認](#動作確認) に進んでください。

### expression の例 2：TextureTransform で作る

`unity chan` を例に説明します。
目のテクスチャの UV（offset）をずらして、視線の Expression を作ります。

> © Unity Technologies Japan/UCL

| preset      | expression                                  |
|-------------|---------------------------------------------|
| `lookLeft`  | ![img](/images/vrm10/tutorial/uv_left.jpg)  |
| `lookRight` | ![img](/images/vrm10/tutorial/uv_right.jpg) |
| `lookUp`    | ![img](/images/vrm10/tutorial/uv_up.jpg)    |
| `lookDown`  | ![img](/images/vrm10/tutorial/uv_down.jpg)  |

設定は例 1 と同じです。`Look At Type` に `expression` を指定し、各可動範囲の `Curve Y Range Degree` を 1 にします。

![img](/images/vrm10/tutorial/lookat_expression.jpg)

![img](/images/vrm10/tutorial/lookat_uv_anim.gif)

## 動作確認

LookAt は Play 中に動きます。

1. シーンに Cube を作る（scale [0.1, 0.1, 0.1]）
2. シーン上のモデルの `Vrm10Instance` の `Look At Target` に Cube をセットする
3. `Vrm10Instance` の `Look At Target Type` を `SpecifiedTransform`（初期値）にする
4. Play する
5. Cube を動かして、目が動くことを確認する

![img](/images/vrm10/tutorial/lookat_targettype.jpg)

この画像は旧版の画面です。旧版の `VrmController` は `Vrm10Instance` に、`Gaze` は `Look At Target` に、`Calc Yaw Pitch To Gaze` は `SpecifiedTransform` に名前が変わりました。

`Look At Target Type` を `YawPitchValue` にすると、`Look At Target` は使われず、スクリプトから `Vrm10Instance.Runtime.LookAt.SetYawPitchManually(yaw, pitch)` で与えた角度で目が動きます。

Play 中は、`Vrm10Instance` の Inspector の `RuntimeInfo` に、その時点の yaw（-180〜+180 度）と pitch（-90〜+90 度）が表示されます。
また、Scene ビューのツールで `vrm-1.0/LookAt` を選ぶと、注視点をハンドルで動かし、yaw・pitch を Scene ビュー上で確認できます。

## LookAt の基準位置を調整する

`Head ボーンの位置` + `Offset From Head` が LookAt の基準位置になります。
両目の間あたりを目安に設定してください。UniVRM で新しく作った場合の初期値は `[0, 0.06, 0]` です。

数値は `Offset From Head` に直接入力します。
Scene ビューのツールで `vrm-1.0/LookAt` を選ぶと、基準位置をハンドルで動かして調整することもできます（`Vrm10Instance` の `Draw Look At Gizmo` が有効な場合）。

:::note[HMD の位置との関係]

正式仕様では、この位置（`offsetFromHeadBone`）は VR 用 HMD の位置も想定しており、モデルの一人称視点の位置の取得・反映に「用いることができる」とされています。
実際にこの値を一人称視点のカメラ位置に使うかどうかは、アプリケーションによります。

:::

## 可動範囲を調整する

`HorizontalOuter`, `HorizontalInner`, `VerticalDown`, `VerticalUp` のそれぞれに、`Curve X Range Degree` と `Curve Y Range Degree` の 2 つの値があります。

LookAt は、次の 2 つの方向の角度を計算します。

* LookAt の基準位置から、Head ボーンの正面方向
* LookAt の基準位置から、注視点の方向

角度を Yaw（水平）と Pitch（垂直）に分け、その絶対値を次の式で出力に変換します。

```txt
出力 = min(|角度|, Curve X Range Degree) / Curve X Range Degree × Curve Y Range Degree
```

### Curve X Range Degree

入力の角度の上限（0〜90 度）です。初期値は 90 度です。

* 小さくすると、同じ角度に対して目が大きく（速く）動く
* 大きくすると、目がゆっくり動く

### Curve Y Range Degree（bone の場合）

入力の角度が上限のときの、目のボーンの回転角度（0〜90 度）です。初期値は 10 度です。

上限まで制限した角度をそのまま目のボーンに与えると、回りすぎる場合が多いため、この値で適当な角度に減らします。
初期値では、注視点の角度が 90 度のときに目のボーンが 10 度回転します。0〜90 度の間は比例して回転し、90 度を超えると 10 度のままです。

bone の場合、左右の目で内側・外側が分かれます。

| | `leftEye` | `rightEye` |
|-|-----------|------------|
| 左を見る | `HorizontalOuter` | `HorizontalInner` |
| 右を見る | `HorizontalInner` | `HorizontalOuter` |
| 下を見る | `VerticalDown` | `VerticalDown` |
| 上を見る | `VerticalUp` | `VerticalUp` |

### Curve Y Range Degree（expression の場合）

expression の場合、出力は角度ではなく 0〜1 の Expression の weight になります。
`1` を設定してください。

`1` だと動きが大きすぎる場合は、次のどちらかで調整します。

* `Curve Y Range Degree` を `1` より小さくする
* 視線の Expression の設定を調整する（お勧め）

expression の場合、1 つの Expression で両目が動くため、水平方向は `lookLeft`・`lookRight` のどちらにも `HorizontalOuter` を使います。`HorizontalInner` は使われません。

## 関連

- [VRMC_vrm.lookAt（正式仕様）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/lookAt.ja.md)
- [Expression の設定](/univrm1/vrm1_tutorial/expression/)
