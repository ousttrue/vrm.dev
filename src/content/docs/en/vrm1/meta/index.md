---
title: "VRMC_vrm: meta"
sourcePath: "docs/vrm1/meta.md"
---
`VRMC_vrm.meta` records information such as the model's name and authors, and the model's usage terms (permission information).
In `VRMC_vrm`, it is required together with `humanoid`.

Official specification: [VRMC_vrm.meta (meta.ja.md)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md),
JSON Schema: [VRMC_vrm.meta.schema.json](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/schema/VRMC_vrm.meta.schema.json)

## Required properties

| Name | Type | Description |
| --- | --- | --- |
| `name` | `string` | Name of the model (an empty string is not allowed) |
| `authors` | `string[]` | Names of the model's authors. At least one non-empty item is required. It is recommended to list the modeler or representative first |
| `licenseUrl` | `string` | URL of the license document the model refers to. In VRM 1.0, `https://vrm.dev/licenses/1.0/` |

## Optional properties (model information)

| Name | Type | Description |
| --- | --- | --- |
| `version` | `string` | Version of the model |
| `copyrightInformation` | `string` | Copyright holder of the model. Treated separately from `authors` |
| `contactInformation` | `string` | Contact information for the author (representative). Do not include personal information not intended to be public |
| `references` | `string[]` | Information about the "parent work", if any |
| `thirdPartyLicenses` | `string` | Third-party license notices. Line breaks can be used |
| `thumbnailImage` | `integer` | Thumbnail image (an index into `images`). Square, jpg or png. 1024x1024 is recommended |
| `otherLicenseUrl` | `string` | URL of other license terms, if any |

## Optional properties (permission information) and default values

Permission properties can be omitted. If omitted, they are treated as the default value, and every default value is the most restrictive one.

| Name | Type | Description | Values | Default |
| --- | --- | --- | --- | --- |
| `avatarPermission` | `string` | Who is allowed to control and perform as the avatar | `onlyAuthor` (author only), `onlySeparatelyLicensedPerson` (people licensed in a separate document), `everyone` (anyone) | `onlyAuthor` |
| `allowExcessivelyViolentUsage` | `boolean` | Use in content that includes excessive violence | `true` / `false` | `false` |
| `allowExcessivelySexualUsage` | `boolean` | Use in content that includes excessive sexual content | `true` / `false` | `false` |
| `commercialUsage` | `string` | Scope of commercial use | `personalNonProfit` (personal non-commercial only), `personalProfit` (individuals may also use commercially), `corporation` (corporations allowed too) | `personalNonProfit` |
| `allowPoliticalOrReligiousUsage` | `boolean` | Use in political or religious content | `true` / `false` | `false` |
| `allowAntisocialOrHateUsage` | `boolean` | Use in content that includes antisocial or hate expressions | `true` / `false` | `false` |
| `creditNotation` | `string` | Credit notation | `required` (required), `unnecessary` (not required) | `required` |
| `allowRedistribution` | `boolean` | Redistribution | `true` / `false` | `false` |
| `modification` | `string` | Modification, and redistribution of modified models | `prohibited` (no modification), `allowModification` (modification allowed), `allowModificationRedistribution` (modification and redistribution of modified models allowed) | `prohibited` |

## How to read the permission information

- The permission information consists of the [VRM Public License 1.0](/licenses/1.0/index.html) that `licenseUrl` points to, combined with the individual settings in the table above. The individual settings are referred to from the license document.
- If a property is missing, read it as the default value. For example, a model without `commercialUsage` is treated as `personalNonProfit`.
- Corporate users cannot use the model unless `commercialUsage` is `corporation`.
- If `modification` is `allowModification`, you can modify the model, but you cannot redistribute the modified model. Redistributing a modified model requires `allowModificationRedistribution`.
- If `otherLicenseUrl` is present, check those terms too.

The official specification is authoritative for the meaning of each property. For the text of the license document itself, see [VRM Public License 1.0](/licenses/1.0/index.html).

## JSON example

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

Properties other than `meta` (such as the required `humanoid`) are omitted.
In this example, omitted permission properties such as `allowExcessivelyViolentUsage` are treated as their default value (`false`).

## Related pages

- [Meta settings](/en/univrm1/vrm1_tutorial/meta/) (settings in UniVRM)
- [License](/en/vrm/meta/license/) (the approach to permissions)
- [Changes in VRM-1.0](/en/vrm1/changed/)
