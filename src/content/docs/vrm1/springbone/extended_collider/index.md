---
title: "VRMC_springBone_extended_collider"
sourcePath: "docs/vrm1/springbone/extended_collider.md"
---
仕様: [VRMC_springBone_extended_collider-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone_extended_collider-1.0/README.ja.md)

## VRMC_springBone_extended_collider とは？

`VRMC_springBone_extended_collider` は、 [`VRMC_springBone`](/vrm1/springbone/) 拡張に対して、利用できるコライダー形状を追加する拡張です。

## 追加されるコライダー拡張

`VRMC_springBone` で利用できる球コライダー・カプセルコライダーに加え、以下のコライダー形状が追加されます。

### 内部コライダー

球の内部コライダー・カプセルの内部コライダーを追加します。
通常の球コライダー・カプセルコライダーが揺れものを外側に押し出すのに対し、内部コライダーは揺れものを内側に押し込むように動作します。

### 平面コライダー

平面コライダーを追加します。
平面コライダーは無限平面として定義され、揺れものの可動範囲が平面の片側に制限されるように動作します。

## フォールバック

`VRMC_springBone_extended_collider` は、 `VRMC_springBone` に対する前方互換性を持つ拡張です。
そのため、 `VRMC_springBone_extended_collider` 拡張を利用して作成されたモデルは、既存の `VRMC_springBone` 仕様しか対応しないアプリケーションでも利用することができます。

UniVRMで出力したモデルをはじめとして多くの場合、 `VRMC_springBone_extended_collider` で定義されたコライダーを持つモデルには、従来の `VRMC_springBone` 仕様で定義されたフォールバックのコライダーが設定されています。そのため、従来のアプリケーションでも利用することができます。ただし、フォールバックのコライダーは `VRMC_springBone_extended_collider` で定義された内部コライダー・平面コライダーの挙動を完全に再現できないことに注意してください。

### 非対応のアプリケーションで失われる挙動

正式仕様（Exporter Implementation の節、non-normative）が推奨するフォールバックの場合、拡張に対応していないアプリケーションでは次のようになります。

| 形状 | 推奨されるフォールバック | 非対応のアプリケーションでの挙動 |
| --- | --- | --- |
| 球の内部・カプセルの内部 | 原点から遠く離した位置に置いた半径 0 の球 | 当たり判定が無くなる。揺れものを内側に閉じ込める制限は働かない |
| 平面 | 平面の裏側（`offset - normal * 半径`）に中心を置いた、半径の大きな球（例では半径 1000） | 大きな球で平面を近似する。平面に近い制限は働くが、平面とまったく同じにはならない |

フォールバックの値は書き出す側が決めるもので、すべてのファイルがこの推奨どおりとは限りません。

## 対応している実装

| 実装 | 読み込み | 書き出し | 確認した版 |
| --- | --- | --- | --- |
| [UniVRM](https://github.com/vrm-c/UniVRM) | 〇（内部の球・内部のカプセル・平面） | 〇（推奨どおりのフォールバックも書き出す） | v0.131.5（2026-12-16 にソースで確認） |

UniVRM v0.131.5 では、コライダーの `Collider Type` が `SphereInside`・`CapsuleInside`・`Plane` のときにこの拡張を書き出し、読み込み時はこの拡張があればフォールバックの代わりにこちらの形状を使います。
書き出すフォールバックは、`Plane` が平面の裏側に置いた半径 1000 の球、`SphereInside`・`CapsuleInside` が遠くに置いた半径 0 の球です。

旧サイトの UniVRM の API ページでは、この拡張への対応を `v0.123.0` からとしていました（ソースの履歴では確認していません）。

ほかの実装・アプリケーションの対応状況は、各実装の配布元で確認してください。

:::note[照合した版]
UniVRM v0.131.5 のソース（`Packages/VRM10/Runtime/IO/Vrm10Importer.cs`、`Vrm10Exporter.cs`、`Components/SpringBone/VRM10SpringBoneCollider.cs`）と照合しました。
:::

## 設定例

UniVRM でのコライダーの設定方法（`Collider Type` の選び方と、書き出されるフォールバック）は、[SpringBone の設定](/univrm1/vrm1_tutorial/springbone/) の「SpringBone の Collider」を参照してください。

## 関連ページ

- [VRMC_springBone](/vrm1/springbone/)
- [SpringBone の設定](/univrm1/vrm1_tutorial/springbone/)
- [VRMC_springBone_extended_collider-1.0 の正式仕様（日本語）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone_extended_collider-1.0/README.ja.md)
