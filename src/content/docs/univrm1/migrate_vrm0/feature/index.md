---
title: "アップグレードの互換性"
sourcePath: "docs/univrm1/migrate_vrm0/feature.md"
---
VRM-0.x のモデルを VRM-1.0 に変換（アップグレード）するとき、機能ごとに何が引き継がれ、何が変わり、何が失われるかをまとめます。
変換の手順は [Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/) を、全体の流れは [VRM-0.x モデルを VRM-1.0 モデルにアップグレードする](/univrm1/migrate_vrm0/) を見てください。

:::note[照合した版]

このページの内容は、UniVRM v0.131.5 の変換処理（`Packages/VRM10/Runtime/Migration`）と照合しています。
変換は、Editor での取り込みと、ランタイムロード（`Vrm10.LoadPathAsync` などの `canLoadVrm0X`）で同じ処理を使います。

:::

VRM-0.x と VRM-1.0 では、Unity のコンポーネントも異なります。
VRM-1.0 のモデルには `Vrm10Instance` が付き、VRM-0.x の `VRMBlendShapeProxy` などは付きません（[0.x to 1.0](/api/api_update/)）。

## 一覧

| 機能 | 引き継がれるもの | 変わるもの | 失われるもの |
| --- | --- | --- | --- |
| 座標 | — | モデルの向きを VRM-1.0 の +Z 向きに変換する | — |
| Meta | 名前・版・作者・連絡先・参照・サムネイル・アバターの利用者・暴力表現・性的表現 | 商用利用、その他のライセンス URL | ライセンスの種類（`licenseName`）。対応の無い項目は最も制限の強い値になる |
| Humanoid | ボーンの割り当て | 親指のボーン名 | Unity 向けの補助データ（`min`・`max`・`center`・`axisLength`・`useDefaultValues`） |
| 表情（BlendShape → Expression） | MorphTarget の割り当て、`isBinary`、色とテクスチャーの UV の変化 | 名前（プリセット名）、ウェイトの範囲 | 色・UV 以外のマテリアルの値の変化 |
| LookAt | 種類（ボーン・表情）、角度の範囲 | — | カーブ（直線の対応になる） |
| FirstPerson | メッシュごとの表示の設定 | 視点の位置（LookAt の `offsetFromHeadBone` になる） | 視点の親ボーンの指定（頭ボーン固定になる） |
| SpringBone | 揺れのパラメーター、コライダー、`center` | 揺れ物の単位（ボーングループ → 枝ごとの Spring） | — |
| マテリアル | PBR、`KHR_materials_unlit` | MToon → MToon10、古い Unlit | MToon の一部の項目、古い Unlit を含むモデルの頂点カラー |

## Meta

対応する項目はコピーされます。対応の無い項目は、最も制限の強い値になります。

| VRM-0.x | VRM-1.0 |
| --- | --- |
| `title` | `name` |
| `version` | `version` |
| `author` | `authors`（1 件） |
| `contactInformation` | `contactInformation` |
| `reference` | `references`（1 件） |
| `texture`（テクスチャーの番号） | `thumbnailImage`（画像の番号） |
| `allowedUserName`：`OnlyAuthor` / `ExplicitlyLicensedPerson` / `Everyone` | `avatarPermission`：`onlyAuthor` / `onlySeparatelyLicensedPerson` / `everyone` |
| `violentUssageName` | `allowExcessivelyViolentUsage` |
| `sexualUssageName` | `allowExcessivelySexualUsage` |
| `commercialUssageName`：`Allow` / `Disallow` | `commercialUsage`：`personalProfit` / `personalNonProfit` |
| `otherLicenseUrl`、`otherPermissionUrl` | `otherLicenseUrl`（2 つの URL が違う場合は両方を並べた文字列） |
| `licenseName` | 引き継がれない |
| （項目なし） | `licenseUrl`：`https://vrm.dev/licenses/1.0/` |
| （項目なし） | `allowPoliticalOrReligiousUsage`：不許可、`allowRedistribution`：不許可、`creditNotation`：`required`、`modification`：`prohibited` |

Editor で変換した場合は、書き出す前に Meta を確認・修正します（[Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/)）。

ランタイムで変換して読み込んだ場合は、変換後の Meta が元のモデルの利用条件を表しているとは限りません。
アプリは、変換前の VRM-0.x の Meta で利用条件を判断してください。`Vrm10.LoadPathAsync` の `vrmMetaInformationCallback` に、変換前の Meta（`vrm0Meta`）が渡されます（[UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)）。

## Humanoid

ボーンの割り当て（glTF のノード）はそのまま引き継がれます。
親指は、VRM-1.0 で名前が変わったので、次のように対応させます。

| VRM-0.x | VRM-1.0 |
| --- | --- |
| `leftThumbProximal` / `rightThumbProximal` | `leftThumbMetacarpal` / `rightThumbMetacarpal` |
| `leftThumbIntermediate` / `rightThumbIntermediate` | `leftThumbProximal` / `rightThumbProximal` |
| `leftThumbDistal` / `rightThumbDistal` | `leftThumbDistal` / `rightThumbDistal` |

ボーンごとの `min`・`max`・`center`・`axisLength`・`useDefaultValues` は、Unity に依存した値で VRM としては使っていなかったので、削除されます。

## 表情（BlendShape → Expression）

VRM-0.x の BlendShape は、VRM-1.0 の Expression になります。プリセットは次のように対応します。

| VRM-0.x | VRM-1.0 |
| --- | --- |
| `joy` / `angry` / `sorrow` / `fun` / `surprised` | `happy` / `angry` / `sad` / `relaxed` / `surprised` |
| `a` / `i` / `u` / `e` / `o` | `aa` / `ih` / `ou` / `ee` / `oh` |
| `blink` / `blink_l` / `blink_r` | `blink` / `blinkLeft` / `blinkRight` |
| `lookup` / `lookdown` / `lookleft` / `lookright` | `lookUp` / `lookDown` / `lookLeft` / `lookRight` |
| `neutral` | `neutral` |
| `unknown` | カスタムの Expression（BlendShape の名前を使う） |

- プリセットが `unknown` でも、名前がプリセット名（例 `Joy`）と一致する場合は、そのプリセットとして扱います（VRM-0.x の UniVRM の動作に合わせたもの）
- 同じプリセット、または同じ名前のカスタムが複数ある場合は、先に出てきたものだけが使われます
- MorphTarget のウェイトは、0〜100 から 0〜1 に変換されます
- MorphTarget の割り当ては、メッシュの番号からノードの番号に変換されます。メッシュを使うノードが見つからない割り当ては捨てられます
- マテリアルの値の変化（`materialValues`）は、色（`_Color`・`_EmissionColor`・`_RimColor`・`_ShadeColor`・`_OutlineColor`）とテクスチャーの UV（`_MainTex_ST` など）だけが引き継がれます
- `neutral` は、VRM-1.0 の仕様では後方互換のために残されているプリセットです（[expressions](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/expressions.ja.md)）

## LookAt

- 種類：`Bone` は `bone`、`BlendShape` は `expression` になります
- 角度の範囲：VRM-0.x の各カーブの `xRange` が `inputMaxValue`、`yRange` が `outputScale` になります
- カーブの形は引き継がれず、直線の対応になります
- 範囲の指定が無い場合は、`inputMaxValue` が 90、`outputScale` がボーンなら 10、表情なら 1 になります

## FirstPerson

- メッシュごとの表示の設定（`Auto`・`Both`・`ThirdPersonOnly`・`FirstPersonOnly`）は引き継がれます。メッシュの番号は、そのメッシュを使う最初のノードの番号に変換されます。メッシュが見つからない設定は捨てられます
- VRM-0.x の視点の親ボーン（`firstPersonBone`）は無くなり、頭ボーン固定になります
- 視点の位置（`firstPersonBoneOffset`）は、LookAt の `offsetFromHeadBone` になります。VRM-0.x で `firstPersonBone` に頭以外のボーンを指定していた場合は、視点の位置がずれます

## SpringBone

- 揺れのパラメーター（`stiffiness` → `stiffness`、`gravityPower`、`gravityDir`、`dragForce`、`hitRadius`）は、各ジョイントにコピーされます
- VRM-0.x のボーングループは、根元のボーンから最初の子をたどった枝ごとの Spring に分けられます。2 番目以降の子は、別の Spring になります
- 枝の末端には、7cm 先に `<ボーン名>_end` という名前のノードが追加されます（VRM-1.0 では末端の先を自動で補わないため）
- Spring の名前には、ボーングループの `comment` を使います。空の場合は、根元のボーンの名前になります
- コライダーは、球のコライダーとして引き継がれます。コライダーグループの番号の対応も保たれます
- `center` は引き継がれます

VRM-1.0 では、より自由度の高い SpringBone を表現できます（[SpringBone の設定](/univrm1/vrm1_tutorial/springbone/)）。

## マテリアル

### PBR・Unlit

- PBR のマテリアルは、そのまま引き継がれます。ただし UniVRM v0.107.0 より前で書き出されたモデル（VRM 拡張の `exporterVersion` で判定）では、発光色（`emissiveFactor`）をリニアの値に変換し、1 を超える分は `KHR_materials_emissive_strength` に入れます
- `KHR_materials_unlit` の Unlit は、そのまま引き継がれます
- UniVRM v0.43 以前で書き出された、VRM の拡張で表した Unlit（`Unlit/Color`、`Unlit/Texture` など）は、`KHR_materials_unlit` に変換されます

:::caution[古い Unlit を含むモデルの頂点カラー]

古い Unlit、または `VRM/UnlitTransparentZWrite` のマテリアルが 1 つでもあると、モデルのすべてのメッシュの頂点カラーが捨てられます。

:::

### `VRM/UnlitTransparentZWrite`

UniVRM v0.43 以前の `VRM/UnlitTransparentZWrite` は、MToon10（`VRMC_materials_mtoon`）に変換されます。
見た目を保つため、ベースカラーを黒にし、元の色を発光色に入れ、ZWrite 付きの半透明、影の色は黒、アウトラインなしにします。

### MToon

`VRM/MToon` は MToon10（`VRMC_materials_mtoon`）に変換されます。
ほとんどの項目は引き継がれますが、次の項目は変わります。

| 項目 | 変換 |
| --- | --- |
| Shade Texture | Lit Texture があって Shade Texture が無い場合、Lit Texture を Shade Texture にも使う（下を参照） |
| リムライトの Lighting Mix | 1.0 にする |
| Sphere Add（加算スフィアマップ） | MatCap のテクスチャーにする（係数は 1） |
| カリング `Front` | 両面描画（glTF に前面カリングが無いため） |
| アウトラインの幅 | ワールド座標：cm から m に変換。スクリーン座標：画面の高さの半分を 100% とした値から、高さを 1 とした値に変換 |
| UV アニメーションの回転 | 回転/秒 から ラジアン/秒 に変換 |
| UV アニメーションの縦スクロール | 向きを反転 |
| 描画順のオフセット | 元の描画順をなるべく保つように、半透明は -9〜0、ZWrite 付き半透明は 0〜+9 に振り直す |

次の項目は削除されます。効果が薄く、使用頻度が低いためです（[vrm-specification#161](https://github.com/vrm-c/vrm-specification/issues/161)）。

| 項目 | VRM-0.x のプロパティ |
| --- | --- |
| Shadow Receive Multiplier | `_ReceiveShadowRate`、`_ReceiveShadowTexture` |
| Lit & Shade Mixing Multiplier | `_ShadingGradeRate`、`_ShadingGradeTexture` |
| LightColorAttenuation | `_LightColorAttenuation` |
| WidthScaledMaxDistance | `_OutlineScaledMaxDistance` |

#### Shade Texture の指定が無い場合

旧来の `VRM/MToon` は、Global Illumination の実装に不備がありました。
`VRM10/MToon10` ではこれが修正され、シーンの照明がより正しく反映されるようになりました。

その結果、Shade Texture の指定が無いモデルの見た目が大きく変わります。
旧来の `VRM/MToon` では、実装の不備のため、Shade Texture が無くても通常の照明では一見正しく描画されていました。
`VRM10/MToon10` では、Shade Texture が無いことが見た目で分かるようになりました。

そこで、モデル制作者の意図に近い見た目になるよう、次のように Shade Texture を書き換えて変換します。

- 条件：Lit Texture が指定されていて、Shade Texture が指定されていないとき
- 変換：Shade Texture に Lit Texture と同じテクスチャーを指定する

## 変換後に確かめること

変換したモデルは、次の点を確かめてください。

- **Meta**：利用条件が権利者の意図どおりか。特に商用利用・再配布・改変・クレジット表記
- **見た目**：MToon の影の色、リムライト、MatCap、アウトラインの太さ、半透明の重なり順。古い Unlit を含むモデルでは頂点カラー
- **表情**：プリセットの対応、カスタムの Expression の名前、マテリアルの色や UV を変える表情
- **視線**：目の動く範囲（カーブを使っていた場合は動き方が変わる）
- **一人称**：視点の位置（頭以外のボーンを指定していた場合）
- **揺れ物**：揺れ方と、コライダーとの当たり方

確認の手順は、[Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/) の「取り込み直して確認する」を見てください。
