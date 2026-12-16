---
title: "VRM Animation"
sourcePath: "docs/vrma/index.md"
---
## 「VRM アニメーション」とは？

VRM アニメーション（VRM Animation、VRMA）は、VRM で定義された人型モデルのアニメーションを記述するための形式です。

- 1 つの VRM アニメーションファイルを、**さまざまな VRM モデルに適用できます**（条件は [モデルとの互換性](#モデルとの互換性) を参照）。
- フォーマットは **glTF** で記述され、**クロスプラットフォーム**で取り扱うことができます。
- UniVRM を通じて、**Unity で VRM アニメーションを読み書きする標準実装が提供されています。**

正式仕様は [VRMC_vrm_animation-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/README.ja.md) です（Status は Complete）。

## 格納される情報

- **VRM の各機能と、アニメーション対象の glTF ノードを対応付ける情報**を、glTF のルートの `VRMC_vrm_animation` 拡張に書きます。
  - アニメーションの実データは、glTF 標準の `animations` を使います。
  - VRM モデルではなく、アニメーションだけを持つ独立した glTF ファイルに使う拡張です。VRM モデル（`VRMC_vrm`）のファイルにこの拡張を含めることは想定していません。
- **Humanoid ボーンアニメーション**を記述できます。
  - glTF ノードがどの Humanoid ボーンに対応するかを拡張内で記述します。
  - アニメーションで定義されたボーン回転を、宛先の VRM に適切に反映するよう、回転の変換を行うことを実装に期待します。
- **表情アニメーション**を記述できます。
  - 表情のウェイトを、glTF ノードの平行移動の X 成分として保持します。
  - VRM で定義されたプリセット表情のほか、宛先の VRM に同じ名前の表情が定義されていれば、カスタム表情も反映できます。
- **視線制御アニメーション**を記述できます。
  - 視線の方向を回転として持つ glTF ノードを拡張内で指定します。

```json
{
  "extensionsUsed": ["VRMC_vrm_animation"],
  "extensions": {
    "VRMC_vrm_animation": {
      "specVersion": "1.0",
      "humanoid": {
        "humanBones": {
          "hips": { "node": 0 },
          "spine": { "node": 1 }
          // ...
        }
      },
      "expressions": {
        "preset": {
          "aa": { "node": 59 },
          "blink": { "node": 61 }
        }
      },
      "lookAt": {
        "node": 64,
        "offsetFromHeadBone": [0.0, 0.06, 0.0]
      }
    }
  },
  "animations": [
    // glTF 標準のアニメーション
  ]
}
```

`humanoid`・`expressions`・`lookAt` はどれも省略できます。

## 正式版のファイルの見分け方

- 正式版（1.0）のファイルは、glTF のルートの `extensions.VRMC_vrm_animation.specVersion` が `"1.0"` です。
- 仕様の策定中に、draft 版の仕様に対応したアプリケーションがありました（[VRMA対応アプリ](/showcase/?flags=2)）。draft 版に対応したアプリケーションでは、正式版と動作が異なる場合があります。
- 正式仕様は拡張子を定めていません。UniVRM（v0.131.5 のソースで確認）は `.vrma` を使い、glb 形式で書き出します。

## モデルとの互換性

VRM アニメーションは、`VRMC_vrm` で表現された VRM モデル（VRM 1.0）に適用することを想定しています。
任意のモデルに適用できるように、正式仕様は次のことを定めています。

| 対象 | 決まり |
| --- | --- |
| Humanoid の構成 | ボーンの名前と構造は `VRMC_vrm` の [humanoid](/vrm1/humanoid/) に従う。VRM の必須ボーンは、アニメーション側でも必須 |
| 初期姿勢 | Humanoid ボーンのノードは、アニメーションを適用しない状態で [VRM T-pose](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.ja.md) になっている |
| ボーンのアニメーション | スケールを含めない。平行移動は `hips` だけ |
| 目のボーン | `leftEye`・`rightEye` はアニメーションを持てない（視線は LookAt で表す） |
| 表情 | `VRMC_vrm` の表情の定義に従う。`lookUp`・`lookDown`・`lookLeft`・`lookRight` はアニメーションを持てない。ウェイトは 0〜1 に収めて扱う |
| 視線 | 指定したノードの回転を、yaw（Y 軸まわり）と pitch（X 軸まわり）に変換して使う |
| 複数のアニメーション | 原則として `animations` の最初のアニメーションを使う（複数への対応は必須ではない） |

アニメーション側とモデル側で、T-pose のときのボーンの回転（レスト回転）や任意ボーンの有無が違うと、ボーンの回転の値をそのまま写しても同じ姿勢になりません。
VRM 1.0 はレスト回転を自由にしているので、適用する側の実装がポーズを変換します。
変換の方法は正式仕様の [ポーズデータの互換性について](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/how_to_transform_human_pose.ja.md) にあります。

![img](../api/humanoid/ControlRig.png)

:::tip[正規化されていないスケルトン・モーションを変換できます]

UniVRM では ControlRig がこの変換を行います（[Vrm10RuntimeControlRig](/api/humanoid/Vrm10RuntimeControlRig/)）。

:::

## VRM アニメーションでできること

VRM アニメーションを利用することで、人型モデルに対するアニメーションを**アプリケーションやモデルをまたいで利用できます。**

例えば、以下のような使い方が想定されます。

- VRM アニメーションに対応したオーサリングツールを利用して、アニメーションを作成する
- モーションキャプチャで記録したアニメーションをさまざまなアプリケーションで利用する
- 作ったアニメーションを配信アプリや撮影アプリで再生する
- 作ったアニメーションをメタバースに持っていって再生するほか、他のユーザとシェアして一緒に使う
- VRM アニメーションファイルをゲームエンジンで読み込み、ゲーム等の開発で利用する

## UniVRM で使う

UniVRM の VRM-1.0（`com.vrmc.vrm`）が VRM アニメーションに対応しています。

| やりたいこと | ページ |
| --- | --- |
| VRM アニメーションを読み込んで、VRM モデルで再生する（最小の例） | [Runtime Vrma](/api/humanoid/runtime_vrma/) |
| Unity エディターに `.vrma` を取り込む・実行時に読み込む | [VRM-Animation import](/vrma/univrm-vrma/vrma-import/) |
| BVH などから `.vrma` を作る | [VRM-Animation export](/vrma/univrm-vrma/vrma-export/) |
| サンプルを見る | [SimpleVrma](/api/sample/vrm10/SimpleVrma/) |

対応しているアプリケーションは [VRMA対応アプリ（ShowCase の絞り込み）](/showcase/?flags=2) を参照してください。

## 仕様

- [VRMC_vrm_animation-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/README.ja.md)
- [ポーズデータの互換性について](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/how_to_transform_human_pose.ja.md)
