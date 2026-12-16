---
title: "SpringBone の設定"
sourcePath: "docs/univrm1/vrm1_tutorial/springbone/index.md"
---
SpringBone は、髪・服・アクセサリーなどを揺らす機能です。
項目の定義は正式仕様の [VRMC_springBone](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.ja.md) にあります。仕様の解説は [VRMC_springBone](/vrm1/springbone/) を見てください。

:::note[照合した版]

コンポーネント名・画面の項目名・初期値は UniVRM v0.131.5 のソースと照合しています。
画像は旧版の画面です。v0.131.5 では、Springs と ColliderGroups の一覧は `Vrm10Instance` の Inspector ではなく、別のウィンドウで編集します（下記）。

:::

## 構成

VRM-1.0 の SpringBone は、次の要素でできています。

| 要素 | UniVRM での持ち方 | 内容 |
|------|-----------------|------|
| Joint | 揺らすノードに付ける `VRM10SpringBoneJoint` | 揺れ方のパラメーター |
| Spring | `Vrm10Instance` の Springs の 1 項目 | 親から子へ連続する Joint の並び（`Joints`）、衝突する ColliderGroup（`ColliderGroups`）、`Center` |
| Collider | 当たり判定を置くノードに付ける `VRM10SpringBoneCollider` | 球・カプセルなどの当たり判定 |
| ColliderGroup | モデル内のオブジェクトに付ける `VRM10SpringBoneColliderGroup` | Collider をまとめたもの。Spring はこの単位で衝突相手を指定する |

Joint・Collider・ColliderGroup はコンポーネントとして付け、どの Joint をどの順で 1 本の Spring にするか、どの ColliderGroup を書き出すかは `Vrm10Instance` に登録します。

## Spring の設定場所

VRM-1.0 のモデルのルートに付いている `Vrm10Instance` の Inspector の、`SpringBone` の下に 2 つのボタンがあります。

| ボタン | 開くウィンドウ | 編集するもの |
|--------|-------------|------------|
| `Springs` | `VRM10Springs` | Spring の一覧 |
| `ColliderGroups` | `VRM10ColliderGroups` | 書き出す ColliderGroup の一覧 |

どちらのウィンドウも、左に一覧、右に選んだ項目の内容が表示されます。一覧の下の `+`・`-` で追加・削除します。
`VRM10Springs` で Spring を選ぶと、その Spring の Joint を結ぶ線が Scene ビューに赤で表示されます。

## Springs に Spring を追加する

![spring_empty](./vrm1_spring_empty.jpg)

`VRM10Springs` ウィンドウの一覧の下の `+` を押して、Spring を追加します。
右側に、選んだ Spring の `Name`・`Collider Groups`・`Joints`・`Center` が表示されます。
`Name` には、`前髪`・`スカート前` のように、どこの揺れ物かが分かる名前を付けておくと、後で探しやすくなります。

![spring_add](./vrm1_spring_add.jpg)

この画像は旧版の画面（`Vrm10Instance` の Inspector の中の一覧）です。

### Joint コンポーネントをアタッチする

![spring_add_joint](./vrm1_spring_add_component_joint.jpg)

1. 揺らしたい鎖の根元のボーンを選び、`Add Component` で `VRM10SpringBoneJoint` を付けます
2. 付けた `VRM10SpringBoneJoint` の右上の ⋮ メニュー（コンポーネントのコンテキストメニュー）から `Add joints` を選ぶと、そのボーンから先頭の子（`GetChild(0)`）をたどって、末端まで `VRM10SpringBoneJoint` を付けます。パラメーターは根元の Joint の値がコピーされます

子が複数ある場合、`Add joints` がたどるのは先頭の子だけです。枝分かれする部分は、別の Spring にします。

### Spring に Joint を追加する

Spring の `Joints` に、根元から末端へ順に Joint を並べます。
`Joints[n]` は `Joints[n+1]` の親（または祖先）でなければなりません。

根元の Joint を `Joints` に入れた後で、その Joint の `Add joints` を実行すると、その Joint の後ろに、子孫の Joint が順に追加されます。

:::caution[Spring に登録されていない Joint]

![spring_joint_isolated](./vrm1_spring_isolated_joint.jpg)

`VRM10SpringBoneJoint` を付けても、どの Spring の `Joints` にも入っていなければ揺れません。
このとき、Joint の Inspector に `This joint not belongs any spring` と表示されます（画像は旧版の表示です）。
`VRM10Springs` ウィンドウで、Spring の `Joints` に入れてください。

![spring_register_joint](./vrm1_spring_register_joint.jpg)

:::

:::note[末端の Joint]

Spring の最後の Joint は、1 つ前の Joint の回転を決めるための「先端」としてだけ使われ、自身のパラメーターは使われません。
Inspector には `末端 joint です。下記の設定は使用されません。` と表示されます。
いちばん先のボーンも揺らしたい場合は、その先に空のノードを追加し、それを最後の Joint にします。

:::

同じ Joint を複数の Spring に入れてはいけません（仕様で禁止されています）。

### Spring に Center を設定する

Spring には `Center` という項目があり、設定すると、揺れの計算の基準をそのノードからの相対位置にできます。
モデル全体が移動したときに揺れすぎるのを抑えるときに使います。
詳しくは [centerで揺れを抑制する](/univrm1/vrm1_tutorial/springbone/center/) を参照してください。

## SpringBone の Collider

### Collider コンポーネントをアタッチする

![spring_add_collider](./vrm1_spring_add_component_collider.jpg)

頭・胸・腕・脚など、揺れ物が貫通してほしくない部位のボーンに `VRM10SpringBoneCollider` を付けます。

| 項目 | 内容 |
|------|------|
| `Collider Type` | `Sphere`（球）、`Capsule`（カプセル）。ほかに `Plane`（平面）、`SphereInside`・`CapsuleInside`（内側に閉じ込める）がある |
| `Offset` | 球の中心・カプセルの始点。ボーンのローカル座標 |
| `Radius` | 半径（0〜1） |
| `Tail` | カプセルの終点。ボーンのローカル座標（`Capsule`・`CapsuleInside` のとき） |
| `Normal` | 平面の法線（`Plane` のとき） |

`Plane`・`SphereInside`・`CapsuleInside` は、拡張 [VRMC_springBone_extended_collider](/vrm1/springbone/extended_collider/) として書き出されます。
拡張に対応していないアプリケーション向けに、UniVRM（v0.131.5）は代わりの形（フォールバック）も書き出します。`Plane` は平面の裏側に置いた半径 1000 の球になりますが、`SphereInside`・`CapsuleInside` は当たらない位置に置いた半径 0 の球になるため、対応していないアプリケーションでは当たり判定がありません。

Inspector の `Drag offset`・`Drag tail` ボタンを押すと、Scene ビューのハンドルで位置を動かせます（`Drag end` で終了）。
`utility` の `Fit head-tail capsule` は、このボーンから先頭の子ボーンまでを覆うカプセルにします。

### ColliderGroup コンポーネントをアタッチする

![spring_add_collidergroup](./vrm1_spring_add_component_collidergroup.jpg)

モデルの中のオブジェクトに `VRM10SpringBoneColliderGroup` を付け、`Name` と、まとめる Collider を `Colliders` に入れます。
「頭」「体」「左腕」のように、揺れ物ごとに当てたい範囲でまとめます。

### ColliderGroups に登録する

![spring_collidergroups](./vrm1_spring_collidergroups.jpg)

`Vrm10Instance` の `ColliderGroups` ボタンで開く `VRM10ColliderGroups` ウィンドウの一覧に、ColliderGroup を登録します。

- VRM を取り込んだときは、VRM にある ColliderGroup が自動で登録されます（取り込んだ ColliderGroup は、ルートの下の `secondary` に付いています）
- 自分で新しく作った ColliderGroup は、この一覧に `+` で追加してください。書き出すときは、この一覧にある ColliderGroup だけが書き出され、一覧に無い ColliderGroup は Spring から参照していても無視されます

### Spring に ColliderGroup を追加する

![spring_spring_collidergroups](./vrm1_spring_spring_collidergroups.jpg)

`VRM10Springs` ウィンドウで Spring を選び、`Collider Groups` に、その Spring が衝突する ColliderGroup を入れます。

## Joint のパラメーター

`VRM10SpringBoneJoint` の Inspector の `Joint Settings` で設定します。

| 項目 | 仕様の名前 | 初期値 | 内容 |
|------|-----------|-------|------|
| `Stiffness Force` | `stiffness` | 1.0 | 元の向きに戻ろうとする力（剛性）。0 以上。大きいほど揺れにくく、すぐ戻る |
| `Gravity Power` | `gravityPower` | 0 | 重力の強さ。大きいほど `Gravity Dir` の方向に垂れる |
| `Gravity Dir` | `gravityDir` | (0, -1, 0) | 重力の方向 |
| `Drag Force` | `dragForce` | 0.4 | 減速（0〜1）。大きいほど揺れがすぐ収まる。小さいほど慣性で揺れ続ける |
| `Joint Radius` | `hitRadius` | 0.02 | 当たり判定の半径（メートル） |

`Stiffness Force` のスライダーは 0〜4、`Gravity Power` は 0〜2、`Joint Radius` は 0〜0.5 の範囲ですが、右の数値欄には範囲を超える値も入れられます。

仕様の計算（参考実装）では、次のフレームの先端の位置は「慣性（`1 - dragForce` 倍）+ 元の向きに戻る力（`stiffness`）+ 重力（`gravityDir × gravityPower`）」で決まります。
当たり判定は、Joint の先端（次の Joint）の位置で、`Joint Radius` の球と Collider の重なりを調べます。
Joint を選ぶと、Scene ビューのその位置に、1 つ前の Joint の `Joint Radius` の大きさの黄色の球が表示されます。

`AngleLimit Settings (1.0-draft)` は、Joint の回転できる範囲を制限する設定です（`VRMC_springBone_limit`）。
Inspector に表示されるとおり draft の仕様で、変更される可能性があります。

## 調整の順番と確認方法

Play 中に Joint や Collider の Inspector で値を変えると、その場で揺れに反映されます。
ただし、Play 中の変更は Play を止めると元に戻るので、決めた値は Play を止めてから入れ直してください。

次の順番で調整すると、原因を切り分けやすくなります。

1. **構成を確認する**：`VRM10Springs` で Spring を選び、Scene ビューに表示される線が、意図した鎖になっているかを確認する。登録漏れの Joint（`This joint not belongs any spring`）が無いかも確認する
2. **重力 0 で揺れ方を決める**：`Gravity Power` を 0 のまま Play し、Scene ビューでモデルのルートを動かしたり回したりして、`Stiffness Force`（戻る強さ）と `Drag Force`（収まる速さ）を調整する
3. **垂れ方を決める**：髪やスカートが重力で垂れてほしい場合は、`Gravity Power` を少しずつ上げる。垂れすぎる場合は `Stiffness Force` との釣り合いを見直す
4. **当たり判定を調整する**：Collider の位置と `Radius`、Joint の `Joint Radius` を調整し、Spring に ColliderGroup を入れる。体を動かして、揺れ物が体に食い込まないか、逆に浮きすぎないかを確認する
5. **移動したときの揺れを確認する**：モデル全体を素早く移動させたときに揺れすぎる場合は、`Center` を設定する（[centerで揺れを抑制する](/univrm1/vrm1_tutorial/springbone/center/)）

最後に `VRM1` - `Export VRM 1.0...` で書き出し、取り込み直した prefab で同じように揺れることを確認します。
実行時に読み込んだモデルでは、[VRM10Viewer](/api/sample/vrm10/VRM10Viewer/) でも確認できます。

## 関連

- [VRMC_springBone（正式仕様）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.ja.md)
- [VRMC_springBone](/vrm1/springbone/)
- [centerで揺れを抑制する](/univrm1/vrm1_tutorial/springbone/center/)
- [IVrm10SpringBoneRuntime](/api/springbone/vrm1/IVrm10SpringBoneRuntime/)（実行時に SpringBone を操作する API）
