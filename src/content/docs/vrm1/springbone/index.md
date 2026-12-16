---
title: "VRMC_springBone"
sourcePath: "docs/vrm1/springbone/index.md"
---
`VRMC_springBone` は、髪や衣装などを揺らすための glTF 拡張です（揺れもの）。
ノードに、慣性で動き続けようとする動きと、元の姿勢に戻ろうとするバネの動きを付けます。
剛性・減速・重力などのパラメーターで動きを調整し、当たり判定（コライダー）との衝突も設定できます。

このページは正式仕様の要点をまとめたものです。
規範となるのは正式仕様の [VRMC_springBone-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.ja.md) です（Status は Complete）。

## 構成要素

| 要素 | JSON | 内容 |
| --- | --- | --- |
| Joint（SpringJoint） | `springs[i].joints[j]` | 揺れの設定を付けた 1 つのノード |
| Spring（SpringChain） | `springs[i]` | 連続する Joint の並び。揺れものの 1 本 |
| Collider | `colliders[k]` | 当たり判定。ノードと形状（球またはカプセル） |
| ColliderGroup | `colliderGroups[l]` | Collider をまとめたもの。Spring はこの単位で衝突相手を指定する |
| Center | `springs[i].center` | 揺れを評価する座標系の基準にするノード（任意） |

```json
{
  "extensionsUsed": ["VRMC_springBone"],
  "extensions": {
    "VRMC_springBone": {
      "specVersion": "1.0",
      "colliders": [
        { "node": 2, "shape": { "sphere": { "offset": [0, 0, 0], "radius": 0.1 } } }
      ],
      "colliderGroups": [
        { "name": "head", "colliders": [0] }
      ],
      "springs": [
        {
          "name": "hair",
          "joints": [
            { "node": 10, "hitRadius": 0.02, "stiffness": 1.0, "gravityPower": 0.0, "gravityDir": [0, -1, 0], "dragForce": 0.5 },
            { "node": 11, "hitRadius": 0.02, "stiffness": 1.0, "gravityPower": 0.0, "gravityDir": [0, -1, 0], "dragForce": 0.5 },
            { "node": 12 }
          ],
          "colliderGroups": [0]
        }
      ]
    }
  }
}
```

### Joint と Spring

揺れの計算は、連続する 2 つの Joint（Head と Tail）の組ごとに行います。
Tail の位置を動かし、その動きから Head の回転を決めます。

`joints` が `a-b-c-d` なら、`a-b`・`b-c`・`c-d` の 3 組に展開され、回転するのは `a`・`b`・`c` です。

- `joints[n]` は `joints[n+1]` の親または祖先でなければなりません。直接の親子でない場合、間のノードは無視されます。
- 末尾の Joint は Tail としてだけ使うので、`node` 以外のパラメーターは使われません。末尾のノードも回転させたい場合は、その先に空のノードを足して Joint にします。
- 末尾の Joint より先の子孫ノードは、個別には揺れません。
- 1 つの Joint を複数の Spring に含めてはいけません。間を飛ばしている場合も重複と見なします。
- 枝分かれする揺れものは、別々の Spring として書きます。どちらを先に処理するかは未定義です。

### Joint のパラメーター

| 名前 | 単位・範囲 | 初期値 | 内容 |
| --- | --- | --- | --- |
| `node` | ノードの index | （必須） | 対象のノード |
| `hitRadius` | メートル、0 以上 | 0.0 | Joint の当たり判定の半径 |
| `stiffness` | 0 以上 | 1.0 | 剛性（初期の向きに戻ろうとする力） |
| `gravityPower` | 0 以上 | 0.0 | 重力の強さ |
| `gravityDir` | [x, y, z] | [0, -1, 0] | 重力の方向。下向き以外も使える |
| `dragForce` | 0〜1 | 0.5 | 減速（大きいほど速く止まる） |

初期値は正式仕様の [JSON Schema](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/schema/VRMC_springBone.joint.schema.json) の値です。

### Collider と ColliderGroup

Collider の形状は球（`sphere`）かカプセル（`capsule`）のどちらか一方です。
座標は Collider の `node` のローカル座標（単位はメートル）で書きます。

| 形状 | 項目 |
| --- | --- |
| `sphere` | `offset`（球の中心）、`radius`（半径） |
| `capsule` | `offset`（始点側の半球の中心）、`tail`（終点側の半球の中心）、`radius`（半径） |

Spring の `colliderGroups` に、衝突させる ColliderGroup の index を並べます。
Joint の当たり判定は、`hitRadius` の球として計算します。

### Center

Joint の位置は、原則としてワールド空間で評価します。
Spring に `center` を指定すると、そのノードを基準にした空間で慣性を評価します。

- `center` は、その Spring の最初の Joint、またはその祖先のノードを指定します。ほかの Spring の Joint やその子孫は指定できません。
- モデルが歩いて移動したときに揺れすぎる、頭を動かしたときだけ髪を揺らしたい、という場合に使います。
- 重力は `center` の有無にかかわらずワールド空間で計算します。

UniVRM での設定例は [SpringBone の設定](/univrm1/vrm1_tutorial/springbone/) にあります。

## 初期化と評価

正式仕様は、Verlet 積分による参考実装を示しています（この部分は non-normative で、実装ごとに細部は異なります）。
詳細は正式仕様の [SpringBoneのアルゴリズム](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.ja.md#springboneのアルゴリズム) を参照してください。

### 初期化

Joint ごとに、レスト状態（初期姿勢）から次の値を記録します。

- Tail の現在と 1 フレーム前のワールド位置
- Tail が伸びる方向（ローカル空間）と、Tail までの長さ
- Joint のノードのレスト状態のローカル行列と回転

### 毎フレームの更新

根元の Joint から先端に向かって、親を先に処理します。各 Joint について次を行います。

1. **慣性の計算**：前のフレームからの移動量 ×（1 - `dragForce`）、初期の向きに戻る力（`stiffness`）、重力（`gravityDir` × `gravityPower`）を足して、Tail の次の位置を決める。そのあと、Head から Tail までの長さを元に戻す
2. **コライダーとの衝突**：Tail と各 Collider の距離が、Collider の半径と `hitRadius` の和より小さければ、接する位置まで押し出し、長さを元に戻す
3. **回転への反映**：新しい Tail の位置に向くように Head の回転を決める

`center` がある場合、慣性は Center の空間で評価します。

### ほかの機能との順序

`VRMC_vrm` の正式仕様は、毎フレームの適用順として次を推奨しています。
SpringBone は最後です。

1. ヒューマノイドボーンの姿勢を決める
2. LookAt
3. Expression の weight を決め、適用する
4. コンストレイント（[VRMC_node_constraint](/vrm1/constraint/)）
5. SpringBone

## 依存する拡張

`VRMC_springBone` を拡張する仕様が 2 つあります。どちらも正式仕様の Status は Complete で、`VRMC_springBone` に依存します。
基本の揺れ（Joint・Spring・Collider・Center と上の評価手順）は `VRMC_springBone` で決まり、これらの拡張はその上に機能を足します。

| 拡張 | 付ける場所 | 内容 |
| --- | --- | --- |
| [VRMC_springBone_extended_collider](/vrm1/springbone/extended_collider/) | `colliders[*].extensions` | コライダーの形状を追加する。球の内部・カプセルの内部（内側に閉じ込める）と、平面（片側に制限する） |
| [VRMC_springBone_limit](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone_limit-1.0/README.ja.md) | `springs[*].joints[*].extensions` | Joint の回転範囲を制限する。コーン・ヒンジ・球面の 3 種類 |

- `VRMC_springBone_extended_collider` は、`VRMC_springBone` のコライダーに拡張として付けます。非対応のアプリケーションでも適切にフォールバックするよう、`VRMC_springBone` 側のコライダーには、無視されるか近い動きになる値（遠くに置いた半径 0 の球、大きな球など）を書くことが推奨されています。
- `VRMC_springBone_limit` は、慣性の計算の直後と、衝突が起きた直後に適用することが推奨されています。末尾の Joint には付けません（付いていても無視されます）。

UniVRM（v0.131.5 のソースで確認）は、どちらの拡張も読み込みと書き出しに対応しています。

## VRM 0.x（旧版）からの変更点

VRM 0.x では、揺れものは `VRM.secondaryAnimation` に書いていました。

| | VRM 0.x | VRM 1.0 |
| --- | --- | --- |
| 拡張 | `VRM` 拡張の一部（`secondaryAnimation`） | 独立した `VRMC_springBone` 拡張 |
| 設定単位 | 房（根元のボーンを指定し、子孫をまとめて揺らす） | 節（Joint ごとにパラメーターを持つ） |
| 子の選び方 | `children[0]` | `joints` に書いた子（どの子でもよい） |
| 末端 | 末尾から 7cm 先に自動で Tail を追加する | 追加しない（必要なら空のノードを足す） |
| コライダーの形状 | 球 | 球とカプセル |

このほか、Unity の座標系が混ざっていた値を、glTF の座標系にそろえました。

## 関連ページ

- [VRM-1.0](/vrm1/)：VRM 1.0 の拡張の一覧
- [SpringBone の設定](/univrm1/vrm1_tutorial/springbone/)：UniVRM での設定手順
- [IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/)：UniVRM の実行時 API
