---
title: "VRMC_vrm: humanoid"
sourcePath: "docs/vrm1/humanoid.md"
---
`VRMC_vrm.humanoid` は、人体の部位（ヒューマノイドボーン）を glTF のノードに割り当てる項目です。
VRM 1.0 のモデルでは必須です。
表情・視線・アニメーション（[VRM Animation](/vrma/)）などは、この割り当てを手がかりにモデルを動かします。

このページは正式仕様の要点をまとめたものです。
規範となるのは正式仕様の [humanoid.ja.md](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/humanoid.ja.md) と [tpose.ja.md](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.ja.md) です。

## 書き方

`humanBones` に、ボーン名をキーとして、対応するノードの index を書きます。

```json
{
  "extensions": {
    "VRMC_vrm": {
      "specVersion": "1.0",
      "humanoid": {
        "humanBones": {
          "hips": { "node": 1 },
          "spine": { "node": 2 },
          "head": { "node": 5 }
          // 省略
        }
      }
    }
  }
}
```

- 同じヒューマノイドボーンを複数のノードに割り当ててはいけません。
- 座標の単位はメートルです（glTF に準拠）。モデルの前方は +Z です（[vrm-1.0 glTF 格納詳細](/vrm/gltf/vrm10_details/)）。

## 必須ボーンと任意ボーン

VRM 1.0 の必須ボーンは次の 15 個です。

| 部位 | 必須ボーン |
| --- | --- |
| 胴 | `hips`、`spine` |
| 頭 | `head` |
| 脚 | `leftUpperLeg`、`leftLowerLeg`、`leftFoot`、`rightUpperLeg`、`rightLowerLeg`、`rightFoot` |
| 腕 | `leftUpperArm`、`leftLowerArm`、`leftHand`、`rightUpperArm`、`rightLowerArm`、`rightHand` |

それ以外は任意です。

| 部位 | 任意ボーン |
| --- | --- |
| 胴 | `chest`、`upperChest`、`neck` |
| 頭 | `leftEye`、`rightEye`、`jaw` |
| 脚 | `leftToes`、`rightToes` |
| 腕 | `leftShoulder`、`rightShoulder` |
| 指 | 親指 `Metacarpal`・`Proximal`・`Distal`、人差し指・中指・薬指・小指 `Proximal`・`Intermediate`・`Distal`（左右とも。例：`leftThumbMetacarpal`、`rightIndexIntermediate`） |

`leftEye`・`rightEye` は、視線をボーンで動かすモデル（[lookAt](/vrm1/lookat_firstperson/) の `type` が `bone`）で使います。

## 階層の制約

ヒューマノイドボーンは親ボーンが決まっています。
`hips` を根とする次の親子関係になります（括弧は任意ボーン）。

```txt
root（ヒューマノイドボーンではないノード）
└ hips
   ├ spine
   │  └ (chest)
   │     └ (upperChest)
   │        ├ (neck)
   │        │  └ head
   │        │     ├ (leftEye)、(rightEye)、(jaw)
   │        ├ (leftShoulder)
   │        │  └ leftUpperArm ─ leftLowerArm ─ leftHand ─ (指)
   │        └ (rightShoulder)
   │           └ rightUpperArm ─ rightLowerArm ─ rightHand ─ (指)
   ├ leftUpperLeg ─ leftLowerLeg ─ leftFoot ─ (leftToes)
   └ rightUpperLeg ─ rightLowerLeg ─ rightFoot ─ (rightToes)
```

- 任意の親ボーンが無いときは、そのさらに親のボーンが親になります。たとえば `chest`・`upperChest` が無ければ、`neck` や `leftShoulder` の親は `spine` です。
- いくつかのボーンは、親ボーンがある場合にだけ置けます。`upperChest` は `chest` があるときだけ置けます。指の 2 番目・3 番目の関節（親指の `Proximal`・`Distal`、ほかの指の `Intermediate`・`Distal`）も、それぞれの親の関節が必要です。
- ヒューマノイドボーンの間に、ヒューマノイドボーンでないノードが入ってもかまいません（`UpperLeg` と `LowerLeg` の間に別のノードがある、など）。
- 通常、`hips` だけが移動し、ほかのボーンは回転だけします。

各ボーンの位置の目安（`hips` は股間、`leftLowerLeg` は膝、など）は、正式仕様の [ヒューマノイドボーンの一覧](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/humanoid.ja.md#ヒューマノイドボーンの一覧) にあります。

## 初期姿勢（VRM T-pose）

VRM 1.0 のモデルは、正式仕様の [VRM T-pose](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.ja.md) で定める姿勢で格納します。
真っすぐに立った姿勢から、腕だけを真横に上げて T の字にした姿勢です。
主な決まりは次のとおりです（軸はすべてグローバル空間の軸）。

- 見た目上 +Z 方向を向き、X: 0 を中心に左右対称に真っすぐ立つ。足先も +Z に向ける
- 見た目上の接地面（靴底など）を Y: 0 に合わせる
- 腕と手は X 軸に沿って伸ばし、地面と平行にする。手のひらは -Y、4 本の指の爪は +Y に向ける
- 親指は X 軸と +Z 軸の中間（45 度）の方向に、地面と平行に伸ばす
- 肩ボーンがある場合、肩はリラックスして一番下がった状態にする
- すべてのノードのスケールは、正のユニフォームスケール（3 軸とも同じ正の値）にする

## 正規化が不要になった

VRM 0.x（旧版）では、T-pose のときすべてのボーンが無回転（レスト回転が無回転）であることを求めていました。
UniVRM は VRM 0.x を書き出すとき、ヒエラルキーから回転とスケールを取り除いてメッシュを作り直していました。これを「正規化」と呼んでいます。

VRM 1.0 では、このレスト回転の制約がなくなりました。
上の VRM T-pose を満たしていれば、各ノードはレスト状態で任意の回転を持ってかまいません。
モデリングツールで作ったボーンの向きのまま格納できます。

その代わり、ボーンのローカル回転の値をモデル間でそのまま写すと、同じ姿勢になりません。
レスト回転が違うモデル間でポーズをやり取りするときは、T-pose からの差分に変換します。
変換の方法は正式仕様の [ポーズデータの互換性について](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/how_to_transform_human_pose.ja.md) にあります。
UniVRM では ControlRig がこの変換をします（[Vrm10RuntimeControlRig](/api/humanoid/Vrm10RuntimeControlRig/)）。

## VRM 0.x（旧版）からの変更点

### 必須ボーン

| ボーン | VRM 0.x | VRM 1.0 |
| --- | --- | --- |
| neck | 必須 | 任意 |
| chest | 必須 | 任意 |
| head、hips、spine | 必須 | 必須 |
| left/right UpperArm・LowerArm・Hand | 必須 | 必須 |
| left/right UpperLeg・LowerLeg・Foot | 必須 | 必須 |

### 親指のボーン名

親指の関節の名前が変わりました。
UniVRM は VRM 0.x を VRM 1.0 に変換するとき、次のように読み替えます。

| VRM 0.x | VRM 1.0 |
| --- | --- |
| `leftThumbProximal` | `leftThumbMetacarpal` |
| `leftThumbIntermediate` | `leftThumbProximal` |
| `leftThumbDistal` | `leftThumbDistal` |

右手（`rightThumb…`）も同じです。

### 廃止した項目

次の項目が廃止になりました（VRM 0.x の `VRMHumanoidDescription` に記録されていましたが、使われていませんでした）。

- armStretch
- legStretch
- upperArmTwist
- lowerArmTwist
- upperLegTwist
- lowerLegTwist
- feetSpacing
- hasTranslationDoF

## 関連ページ

- [VRM-1.0](/vrm1/)：VRM 1.0 の拡張の一覧
- [VRM-1.0の変更点](/vrm1/changed/)
- [vrm-1.0 glTF 格納詳細](/vrm/gltf/vrm10_details/)：モデルの向き（+Z 前方）と、VRM 0.x からの向きの変換
- [VRM Animation](/vrma/)：ヒューマノイドボーンに対するアニメーション
