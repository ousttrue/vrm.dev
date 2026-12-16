---
title: "VRM-0.x モデルを VRM-1.0 モデルにアップグレードする"
sourcePath: "docs/univrm1/migrate_vrm0/index.md"
---
UniVRM は、VRM-0.x のモデルを VRM-1.0 のモデルに変換（アップグレード、マイグレーション）する機能を持っています。
目的に合わせて、次のどちらかに進んでください。

| 目的 | 読むページ |
| --- | --- |
| VRM-0.x のモデル（`.vrm`）を VRM-1.0 のファイルに作り直したい | [Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/) |
| VRM-0.x 用の UniVRM で作ったアプリを、VRM-1.0 の API に移行したい | [0.x to 1.0](/api/api_update/) |

:::note[照合した版]

このページの内容は、UniVRM v0.131.5 のソース（`Packages/VRM10/Runtime/Migration`）と照合しています。

:::

## モデルを変換する

Unity Editor で、VRM-0.x の `.vrm` を VRM-1.0 として取り込み、書き出し直します。
変換には `com.vrmc.gltf` と `com.vrmc.vrm` が必要です（[Install](/univrm1/install/)）。

次の順に進めます。

1. **利用条件を確かめる**：元のモデルの利用条件で、改変と再配布（変換したファイルを配る場合）が認められているかを確かめます。自分が権利を持たないモデルは、権利者の許可なく変換・配布しないでください
2. **元のファイルを残す**：変換は元の `.vrm` を書き換えませんが、書き出し先で上書きしないよう、元のファイルを別の場所にも保存しておきます
3. **変換で変わる点を確かめる**：[アップグレードの互換性](/univrm1/migrate_vrm0/feature/) で、Meta・表情・視線・揺れ物・マテリアルの変わり方を確かめます
4. **変換して書き出す**：[Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/) の手順で取り込み、Meta を直して VRM-1.0 として書き出します
5. **書き出したモデルを確かめる**：書き出した `.vrm` を取り込み直し、[アップグレードの互換性](/univrm1/migrate_vrm0/feature/#変換後に確かめること) の項目を確かめます

:::caution[Meta は自動では引き継がれない項目があります]

VRM-0.x と VRM-1.0 では、利用条件（Meta）の項目が異なります。
対応の無い項目は、最も制限の強い値になります。書き出す前に、権利者の意図に合わせて Meta を直してください。
詳しくは [Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/) の「Meta を確認・修正する」を見てください。

:::

## アプリで VRM-0.x のファイルを読み込む

アプリの実行中に VRM-0.x のファイルを読み込む場合、`Vrm10.LoadPathAsync` などは、既定（`canLoadVrm0X: true`）で VRM-0.x のファイルを VRM-1.0 に変換してから読み込みます。
変換の内容は、Editor でのアップグレードと同じです。

変換したモデルの利用条件は、変換前の VRM-0.x の Meta で判断してください。
`vrmMetaInformationCallback` に、変換前の VRM-0.x の Meta が渡されます（[UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)）。

アプリのコード（表情・視線・揺れ物などの操作）の移行は、[0.x to 1.0](/api/api_update/) を見てください。
