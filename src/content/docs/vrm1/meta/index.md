---
title: "VRMC_vrm: meta"
sourcePath: "docs/vrm1/meta.md"
---
`VRMC_vrm.meta` は、モデルの名前・作者などの情報と、モデルの利用条件（許諾情報）を記録する項目です。
`VRMC_vrm` では `humanoid` とともに必須です。

正式仕様：[VRMC_vrm.meta（meta.ja.md）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.ja.md)、
JSON Schema：[VRMC_vrm.meta.schema.json](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/schema/VRMC_vrm.meta.schema.json)

## 必須の項目

| 名前 | 型 | 内容 |
| --- | --- | --- |
| `name` | `string` | モデルの名前（空文字は不可） |
| `authors` | `string[]` | モデルの作者名。空でない項目が 1 つ以上必要。造形者・代表者を最初に書くことを推奨 |
| `licenseUrl` | `string` | モデルが参照するライセンス文書の URL。VRM 1.0 では `https://vrm.dev/licenses/1.0/` |

## 任意の項目（モデル情報）

| 名前 | 型 | 内容 |
| --- | --- | --- |
| `version` | `string` | モデルのバージョン |
| `copyrightInformation` | `string` | モデルの著作権者。`authors` とは区別して扱う |
| `contactInformation` | `string` | 作者（代表者）への連絡先。公開を意図しない個人情報は含めない |
| `references` | `string[]` | 「親作品」となるものがあれば、その情報 |
| `thirdPartyLicenses` | `string` | サードパーティのライセンス表記。改行を使える |
| `thumbnailImage` | `integer` | サムネイル画像（`images` のインデックス）。正方形で jpg か png。1024x1024 を推奨 |
| `otherLicenseUrl` | `string` | その他のライセンス条件があれば、その URL |

## 任意の項目（許諾情報）と既定値

許諾情報の項目は省略できます。省略した場合は既定値として扱い、既定値はいずれも許可の範囲が最も狭い値です。

| 名前 | 型 | 内容 | 値 | 既定値 |
| --- | --- | --- | --- | --- |
| `avatarPermission` | `string` | アバターとして操作し演じることを許可する人 | `onlyAuthor`（作者のみ）、`onlySeparatelyLicensedPerson`（別の文書で許諾された人）、`everyone`（誰でも） | `onlyAuthor` |
| `allowExcessivelyViolentUsage` | `boolean` | 過度の暴力表現を含むコンテンツでの利用 | `true` / `false` | `false` |
| `allowExcessivelySexualUsage` | `boolean` | 過度の性的表現を含むコンテンツでの利用 | `true` / `false` | `false` |
| `commercialUsage` | `string` | 商用利用の範囲 | `personalNonProfit`（個人の非商用のみ）、`personalProfit`（個人は商用も可）、`corporation`（法人も可） | `personalNonProfit` |
| `allowPoliticalOrReligiousUsage` | `boolean` | 政治・宗教的なコンテンツでの利用 | `true` / `false` | `false` |
| `allowAntisocialOrHateUsage` | `boolean` | 反社会的・憎悪表現を含むコンテンツでの利用 | `true` / `false` | `false` |
| `creditNotation` | `string` | クレジット表記 | `required`（必要）、`unnecessary`（不要） | `required` |
| `allowRedistribution` | `boolean` | 再配布 | `true` / `false` | `false` |
| `modification` | `string` | 改変と、改変したモデルの再配布 | `prohibited`（改変不可）、`allowModification`（改変可）、`allowModificationRedistribution`（改変と改変物の再配布が可） | `prohibited` |

## 許諾情報の読み方

- 許諾情報は、`licenseUrl` が指す [VRM パブリック・ライセンス文書 1.0](/licenses/1.0/index.html) と、上の表の個別の設定の組み合わせで成り立ちます。個別の設定は、ライセンス文書から参照されます。
- 項目が無い場合は既定値として読みます。たとえば `commercialUsage` が無いモデルは `personalNonProfit` として扱います。
- 法人のユーザーは、`commercialUsage` が `corporation` でない限り、そのモデルを利用できません。
- `modification` が `allowModification` の場合、改変はできますが、改変したモデルの再配布はできません。改変したモデルの再配布には `allowModificationRedistribution` が必要です。
- `otherLicenseUrl` がある場合は、その条件も確認してください。

各項目の意味は正式仕様が正本です。ライセンス文書の条文そのものは [VRM パブリック・ライセンス文書 1.0](/licenses/1.0/index.html) を参照してください。

## JSON の例

```json
{
  "extensions": {
    "VRMC_vrm": {
      "specVersion": "1.0",
      "meta": {
        "name": "Sample Avatar",
        "version": "1.0",
        "authors": ["Sample Author"],
        "licenseUrl": "https://vrm.dev/licenses/1.0/",
        "thumbnailImage": 0,
        "avatarPermission": "everyone",
        "commercialUsage": "personalNonProfit",
        "creditNotation": "required",
        "allowRedistribution": false,
        "modification": "prohibited"
      }
    }
  }
}
```

`meta` 以外の項目（必須の `humanoid` など）は省いています。
この例では、`allowExcessivelyViolentUsage` などの省略した許諾の項目は既定値（`false`）として扱われます。

## 関連ページ

- [Meta の設定](/univrm1/vrm1_tutorial/meta/)（UniVRM での設定）
- [ライセンス](/vrm/meta/license/)（許諾の考え方）
- [VRM-1.0の変更点](/vrm1/changed/)
