---
title: "Constraint の設定"
sourcePath: "docs/univrm1/vrm1_tutorial/constraint.md"
---
Constraint は、あるノード（Source）の回転に合わせて、別のノード（Destination）を回転させる機能です。
腕のツイストボーンや袖など、Humanoid ボーンの動きに合わせて補助ボーンを動かす用途を想定しています。
項目の定義は正式仕様の [VRMC_node_constraint](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.ja.md) にあります。

コンポーネント名と項目名は UniVRM v0.131.5 のソースと照合しています。

## 3 種類の Constraint

VRM-1.0 の Constraint は次の 3 種類です。UniVRM では、それぞれ別のコンポーネントになっています。

| 種類 | コンポーネント | 動き | 想定する用途 |
|------|--------------|------|------------|
| Roll | `Vrm10RollConstraint` | Source の回転のうち、1 つの軸まわりの回転だけを伝える | 腕・脚のツイストボーン |
| Aim | `Vrm10AimConstraint` | Destination の指定した軸を、Source の方向に向ける | 衣服の袖 |
| Rotation | `Vrm10RotationConstraint` | Source の回転（ローカル）をそのまま伝える | サブアーム |

コンポーネントは、制約される側（Destination）のオブジェクトに付けます。
仕様上、1 つのノードに付けられる Constraint は 1 つだけです。種類の違う Constraint を同じオブジェクトに重ねて付けないでください。

## 共通の項目

| 項目 | 内容 |
|------|------|
| `Source` | 回転の元になるノード。必須です |
| `Weight` | 0〜1。Destination のレスト時の回転から、Constraint で決まる回転までの補間（slerp）の割合です。初期値は 1 |

`Source` には、次の条件があります。

- Destination 自身ではないこと
- 他の Constraint と組み合わせて、循環する依存関係を作らないこと
- モデル（`Vrm10Instance` を付けたオブジェクト）の配下のノードであること。書き出す VRM の中でノードを指すためです

`Source` が空のままだと、実行時はその Constraint が処理されず、書き出しは失敗します（v0.131.5 では例外になります）。

## 最小の設定

### Roll Constraint（ツイストボーン）

正式仕様の例と同じ、次の構造を想定します。

```txt
- LowerArm
  - Hand
  - Twist1 (Vrm10RollConstraint, Source は LowerArm)
  - Twist2 (Vrm10RollConstraint, Source は LowerArm)
```

1. `Twist1` に `Vrm10RollConstraint` を追加する
2. `Source` に `LowerArm` を指定する
3. `Roll Axis` に、ねじれを伝える軸（`X`・`Y`・`Z` のどれか）を指定する。腕の長さ方向の軸を選びます
4. `Weight` を設定する。1 で、その軸まわりの回転をそのまま伝えます

`Roll Axis` は Destination のローカル軸です。Source がレスト状態から回転した量のうち、この軸まわりの回転を Destination に伝えます。

### Aim Constraint（袖）

正式仕様の例と同じ、次の構造を想定します。

```txt
- UpperArm
  - LowerArm
- Aim (Vrm10AimConstraint, Source は LowerArm)
```

1. `Aim` に `Vrm10AimConstraint` を追加する
2. `Source` に `LowerArm` を指定する
3. `Aim Axis` に、Source の方向へ向ける Destination の軸（`PositiveX`・`NegativeX`・`PositiveY`・`NegativeY`・`PositiveZ`・`NegativeZ` のどれか）を指定する
4. `Weight` を設定する

`Aim Axis` は Unity 上のローカル軸で指定します。glTF（右手系）との X 軸の向きの違いは、UniVRM が書き出し・読み込みのときに変換します。

### Rotation Constraint（サブアーム）

1. サブアームのボーンに `Vrm10RotationConstraint` を追加する
2. `Source` に、動きを写したいボーン（たとえば本来の腕のボーン）を指定する
3. `Weight` を設定する

Source がレスト状態からローカルでどれだけ回転したかを、Destination のレスト状態に加えます（Blender の Local-Local の Copy Rotation に相当）。

## 循環を避ける

次のような設定は循環する依存関係になるので、作ってはいけません。

```txt
A (Vrm10RotationConstraint, Source は B)
B (Vrm10RotationConstraint, Source は A)
```

Destination を別の Constraint の Source にする（Constraint を連鎖させる）ことは循環ではありませんが、処理の順番に注意が必要です。
UniVRM v0.131.5 は Constraint を依存関係で並べ替えず、ヒエラルキーの順（`GetComponentsInChildren` で得られる順）に処理します。
Source 側の Constraint が後から処理される位置にあると、そのフレームの結果が反映されないことがあります。
連鎖させる場合は、Source 側の Constraint がヒエラルキー上で先になるように配置するか、連鎖させない構成にしてください。

## 動作確認

Constraint は Play 中に、`Vrm10Instance` の処理（`Update Type` で指定したタイミング）の中で動きます。編集中のシーンでは動きません。
回転の基準（レスト状態）は、Play を開始したときの姿勢です。

1. モデルをシーンに置き、T-Pose のまま Play する
2. Source のボーン（`LowerArm` など）を Scene ビューで回転させ、Destination が意図どおりに回転することを確認する
3. `Weight` を変えて、回転の量が変わることを確認する
4. `VRM1` - `Export VRM 1.0...` で書き出し、取り込み直した prefab に同じ Constraint のコンポーネントが付いていることを確認する

`Vrm10AimConstraint` は、オブジェクトを選択すると Scene ビューに Source への線を表示します。

## 関連

- [VRMC_node_constraint（正式仕様）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_node_constraint-1.0/README.ja.md)
- [VRMC_node_constraint](/vrm1/constraint/)
