---
title: "VRMC_node_constraint"
sourcePath: "docs/vrm1/constraint.md"
---
`VRMC_node_constraint` は、あるノード（Destination）の回転を、別のノード（Source）の回転に合わせて決める glTF 拡張です。
VRM 1.0 で新しく加わりました（VRM 0.x には相当する機能がありません）。
腕のツイストボーンや袖など、ヒューマノイドボーンの動きに合わせて補助ボーンを動かす用途を想定しています。

このページは正式仕様の要点をまとめたものです。
規範となるのは正式仕様の [VRMC_node_constraint-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.ja.md) です（Status は Complete）。
正式仕様は用途に沿った意味で定義しており、実装の間で動きが完全に一致することまでは求めていません。

## 書き方

制約される側（Destination）のノードの `extensions` に書きます。
`constraint` には `roll`・`aim`・`rotation` のうち 1 つだけを書きます。そのため、1 つのノードに付けられる Constraint は 1 つです。

```json
{
  "extensionsUsed": ["VRMC_node_constraint"],
  "nodes": [
    { "name": "NodeA" },
    {
      "name": "NodeB",
      "extensions": {
        "VRMC_node_constraint": {
          "specVersion": "1.0",
          "constraint": {
            "rotation": { "source": 0, "weight": 1.0 }
          }
        }
      }
    }
  ]
}
```

この例では、`NodeB`（Destination）が `NodeA`（index 0、Source）の回転に従います。

## 共通の項目

| 項目 | 必須 | 内容 |
| --- | --- | --- |
| `source` | 必須 | 回転の元になるノードの index |
| `weight` | 任意（初期値 1.0） | 0〜1。Destination のレスト回転から、Constraint で決まる回転までを球面線形補間（slerp）する割合 |

`source` には次の条件があります。

- Destination 自身ではないこと
- ほかの Constraint と組み合わせて、循環する依存関係を作らないこと（A が B に従い、B が A に従う、など）

## 3 種類の Constraint

| 種類 | 動き | 軸の指定 | 想定する用途 |
| --- | --- | --- | --- |
| Roll | Source の回転のうち、1 つの軸まわりの回転だけを伝える | `rollAxis`（必須）：`X`・`Y`・`Z` | 腕・脚のツイストボーン |
| Aim | Destination の指定した軸を、Source の方向に向ける | `aimAxis`（必須）：`PositiveX`・`NegativeX`・`PositiveY`・`NegativeY`・`PositiveZ`・`NegativeZ` | 衣服の袖 |
| Rotation | Source のローカルの回転をそのまま伝える | なし | サブアーム |

### Roll Constraint

```txt
- LowerArm
  - Hand
  - Twist1 (Roll, source = LowerArm)
  - Twist2 (Roll, source = LowerArm)
```

`LowerArm`（前腕）がねじれると、`Twist1`・`Twist2` が `rollAxis` まわりにだけ回ります。
`weight` を `Twist1` は 0.3、`Twist2` は 0.6 のように変えると、ねじれを段階的に分けられます。

Source がレスト状態からどれだけ回転したかを、Destination のレスト状態での `rollAxis` まわりの回転として評価します。
Source がほかの軸まわりにも回っている場合は、その分を除いて、ロールの成分だけを取り出します。

### Aim Constraint

```txt
- UpperArm
  - LowerArm
- Aim (Aim, source = LowerArm)
```

`Aim` の `aimAxis` が、ワールド空間で `Aim` から `LowerArm` に向かう方向を向くように回ります。
レスト状態からの最小の回転で向きを合わせます。

### Rotation Constraint

Source がレスト状態からローカルでどれだけ回ったかを、Destination のレスト状態に同じだけ加えます（Local-Local の回転のコピー）。
Blender のボーンコンストレイントの「Copy Rotation」を Local Space どうしで使ったときと同じ動きです。

各 Constraint の擬似コードは正式仕様の [Constraints](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.ja.md#constraints) にあります。

## 評価の順序

### Constraint どうしの依存

ある Constraint の Source が、別の Constraint の Destination になっていることがあります。
まだ更新していない回転を参照しないように、依存先（Source 側）の Constraint から先に評価します。
評価中に同じ Constraint にもう一度たどり着いたら循環です。循環する設定は仕様で禁止されています。

```txt
UpperArm ──(Rotation)──▶ SubArm1 ──(Rotation)──▶ SubArm2
                         先に評価             後に評価
```

手順の例は正式仕様の [Dependency resolution between constraints](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.ja.md#dependency-resolution-between-constraints) にあります。

### ほかの機能との順序

`VRMC_vrm` の正式仕様は、毎フレームの適用順として次を推奨しています。
Constraint はヒューマノイドボーン・視線・表情の後、SpringBone の前です。

1. ヒューマノイドボーンの姿勢を決める
2. LookAt
3. Expression の weight を決め、適用する
4. コンストレイント
5. SpringBone（[VRMC_springBone](/vrm1/springbone/)）

## 作り方とサンプル

- UniVRM で Constraint を設定する手順は [Constraint の設定](/univrm1/vrm1_tutorial/constraint/) にあります。
- 正式仕様のリポジトリに、ツイストボーンのサンプルモデル [VRM1_Constraint_Twist_Sample](https://github.com/vrm-c/vrm-specification/tree/master/samples/VRM1_Constraint_Twist_Sample) があります。

## 関連ページ

- [VRM-1.0](/vrm1/)：VRM 1.0 の拡張の一覧
- [VRM-1.0の変更点](/vrm1/changed/)
- [Constraint の設定](/univrm1/vrm1_tutorial/constraint/)
