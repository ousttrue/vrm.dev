---
title: "lookat & firstperson"
sourcePath: "docs/vrm1/lookat_firstperson.md"
---
VRM 1.0 では、視線の制御（`VRMC_vrm.lookAt`）と一人称表示の設定（`VRMC_vrm.firstPerson`）が別の項目になりました。
VRM 0.x（旧版）では、どちらも `firstPerson` にまとまっていました。

## LookAt（視線）

正式仕様：[VRMC_vrm.lookAt（lookAt.ja.md）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/lookAt.ja.md)

`lookAt` は、モデルの目をある方向に向ける設定です。
視線は、LookAt 空間での左右の角度（Yaw）と上下の角度（Pitch）で表します。両目は同じ方向を向きます（寄り目などは表せません）。

| 名前 | 内容 |
| --- | --- |
| `type` | `bone`（`leftEye`・`rightEye` ボーンを回す）または `expression`（`lookUp`・`lookDown`・`lookLeft`・`lookRight` の表情の weight を変える） |
| `offsetFromHeadBone` | LookAt 空間の原点の、`head` ボーンからの位置（両目の間が目安） |
| `rangeMapHorizontalInner` | 水平・内側への目の可動範囲 |
| `rangeMapHorizontalOuter` | 水平・外側への目の可動範囲 |
| `rangeMapVerticalDown` | 下方向への目の可動範囲 |
| `rangeMapVerticalUp` | 上方向への目の可動範囲 |

`type` が `expression` のときは、1 つの表情で両目が動くので内側・外側の区別が無く、水平方向は `rangeMapHorizontalOuter` を使います。
視線用の表情は [expression](/vrm1/expression/) を参照してください。

### LookAt 空間と HMD の位置

LookAt 空間の原点は、`head` ボーンの位置から `offsetFromHeadBone` だけずらした位置で、`head` ボーンの動きに追従します。
前方向は、`head` ボーンがどう回転していても、初期姿勢のモデル空間の +Z です。

正式仕様では、`offsetFromHeadBone` は VR 向け HMD の位置も想定しており、一人称視点の位置の取得・反映に使えるとしています。
UniVRM でも、LookAt の基準位置と VR の HMD の位置を同じ設定で兼ねます（[LookAt の設定](/univrm1/vrm1_tutorial/lookat/)）。
`offsetFromHeadBone` が無いモデルでは、実装ごとに適切な値を使うことが推奨されています。

### 範囲マップ（RangeMap）

Yaw・Pitch を目の回転や表情の weight に変換する設定です。各 rangeMap は 2 つの値を持ちます。

| 名前 | 内容 |
| --- | --- |
| `inputMaxValue` | 入力の角度（度）の上限。0〜180。これより大きい角度は上限として扱う |
| `outputScale` | 入力が `inputMaxValue` のときの出力。`bone` では目のボーンの角度（度）、`expression` では表情の weight |

出力は、角度の絶対値に比例します。

```
output = min(abs(角度), inputMaxValue) / inputMaxValue * outputScale
```

たとえば `inputMaxValue` が 90、`outputScale` が 10 の `bone` タイプでは、注視点が正面から 45 度の方向にあるとき、目のボーンは 5 度回ります。
`inputMaxValue` が 0 の場合や、左右の目ごとの rangeMap の使い分けは、正式仕様の [範囲マップ](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/lookAt.ja.md#%E7%AF%84%E5%9B%B2%E3%83%9E%E3%83%83%E3%83%97) を参照してください。

## FirstPerson（一人称表示）

正式仕様：[VRMC_vrm.firstPerson（firstPerson.ja.md）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/firstPerson.ja.md)

`firstPerson` は、VR でモデルをアバターとして使うときに、HMD のカメラ（一人称カメラ）とそれ以外のカメラでメッシュの表示を分ける設定です。
一人称カメラは頭の中に置かれるので、顔や髪のメッシュが視界をふさがないように隠します。

`firstPerson.meshAnnotations` に、メッシュを持つノード（`node`）ごとに表示区分（`type`）を指定します。

| `type` | 一人称カメラ | その他のカメラ | 使う例 |
| --- | --- | --- | --- |
| `thirdPersonOnly` | 表示しない | 表示する | 顔・目・頭・髪、帽子など視界をふさぐもの |
| `firstPersonOnly` | 表示する | 表示しない | 本人だけに見せるもの（特別な用途が無ければ使わない） |
| `both` | 表示する | 表示する | 描き分けの要らないもの |
| `auto` | | | メッシュを頭部（`thirdPersonOnly`）とそれ以外（`both`）に分ける |

`auto` では、`head` ボーンとその子孫のボーンにウェイトを持つ頂点を含む三角形を頭部として分けます。
`meshAnnotations` に無いメッシュや、`firstPerson` 自体が無いモデルでは、すべてのメッシュを `auto` として扱います。

一人称カメラを置く位置は、上の [LookAt 空間と HMD の位置](#lookat-空間と-hmd-の位置) を参照してください。

## UniVRM での実装例

UniVRM v0.131.5 で確認した内容です。

- 視線：`Vrm10Instance` の `LookAtTargetType` を `SpecifiedTransform` にして `LookAtTarget` に Transform を設定すると、その位置を見ます。`YawPitchValue` にした場合は、`Vrm10Instance.Runtime.LookAt.SetYawPitchManually(yaw, pitch)` で角度を直接与えます。設定画面は [LookAt の設定](/univrm1/vrm1_tutorial/lookat/) を参照してください。
- LookAt 空間の原点（`head` ボーン＋`offsetFromHeadBone`）は、`Vrm10Instance.Runtime.LookAt.LookAtOriginTransform` で取得できます。
- 一人称表示：[`vrm-1.0` FirstPerson](/api/firstperson/vrm1_firstperson/)（レイヤーとカメラの設定）、[VRM10FirstPersonSample](/api/sample/vrm10/VRM10FirstPersonSample/)、[FirstPerson の設定](/univrm1/vrm1_tutorial/firstperson/)

## VRM 0.x（旧版）からの変更

- 視線の設定は `firstPerson` から独立し、`lookAt` になりました。
- 0.x の `firstPersonBone` は廃止され、基準は `head` ボーンに固定になりました。
- 0.x の `firstPersonBoneOffset` は `lookAt.offsetFromHeadBone` になりました。0.x では一人称の位置と視線の基準位置を `firstPersonBone` ＋ `firstPersonBoneOffset` で兼ねていましたが、1.0 でも `offsetFromHeadBone` が両方を兼ねます。
- 0.x の可動範囲の設定（`lookAtHorizontalInner` などの degreeMap）が持っていたカーブ（`curve`）は廃止され、線形の変換だけになりました。degreeMap の `xRange`・`yRange` は、rangeMap の `inputMaxValue`・`outputScale` に当たります。
- `meshAnnotations` の対象は、0.x のメッシュのインデックスから、メッシュを持つノードのインデックスに変わりました。
