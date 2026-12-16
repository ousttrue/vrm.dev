---
title: "Meta settings"
sourcePath: "docs/univrm1/vrm1_tutorial/meta.md"
---
Meta is the model information, such as the model's name and author, together with the model's usage terms (license settings).
The fields are defined in [VRMC_vrm.meta](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md) in the official specification.

The field names on screen are checked against the UniVRM v0.131.5 source.

## Where to configure

You can configure them in the same screen from either of these places.

- In the Inspector of the `VRM10Object` asset, set `Select GUI` to `Meta` ([VrmObject and Extract](/en/univrm1/vrm1_tutorial/vrm_object/))
- The `Meta` tab of the export window (`VRM1` - `Export VRM 1.0...`)

:::caution[VRM10Object that has not been extracted]

While the `VRM10Object` is still a sub-asset of the `.vrm`, the export window shows a copy of its contents.
Changes made there are used only for that export and are not saved to the asset.
If you want to keep the settings, first extract the `VRM10Object` with `Extract Meta And Expressions ...`.

:::

![img](/images/vrm10/tutorial/vrm_meta_settings.jpg)

This image shows the legacy screen. In v0.131.5, the three foldouts below (`Information`, the permissions for the avatar's personality, and the permissions for redistribution and modification) are listed under `Thumbnail` at the top.
The names of the usage-term fields are shown in Japanese or English, depending on UniVRM's display language setting.

## Information (basic information)

| Field | Description | Required |
|------|------|------|
| `Thumbnail` (top of the screen) | Thumbnail image. A square jpg or png; 1024x1024 is recommended | |
| `Name` | Name of the model | ✅ |
| `Version` | Version of the model | |
| `Authors` | Names of the model's authors. At least one non-blank name is required. It is recommended to put the modeler or the representative first | ✅ |
| `Copyright Information` | Copyright holder of the model. Treated separately from `Authors` | |
| `Contact Information` | Contact information for the author (representative). Intended for things like a social media account or a website. Do not enter personal information you do not intend to publish, such as a phone number or address | |
| `References` | Information about the model's "parent work", if any | |
| `Third Party Licenses` | Third-party license notices, if required | |
| `Other License Url` | URL of other license terms, if any | |

When `Name` is empty, or when `Authors` has no entries, a message saying the field is required appears below it.
In the export window, it is an error when `Name` is empty, when `Authors` has no entries, or when all `Authors` are blank, and you cannot press the `Export` button.

:::note[URL of the license document]

`licenseUrl` (the URL of the license document), which is required by the specification, is not on the screen.
UniVRM sets it to `https://vrm.dev/licenses/1.0/` on export.
The license document is the [VRM Public License 1.0](/licenses/1.0/).

:::

## Permissions for the avatar's personality

These are permissions for operating and performing as the model as an avatar.
The text in parentheses after each field name is the name written in the VRM file and the default value in the specification.

- Permission to give the avatar a personality (`avatarPermission`, default `onlyAuthor`)
  - `onlyAuthor`: only the author can operate it
  - `onlySeparatelyLicensedPerson`: people licensed in a separate document can operate it (intended for models sold for a fee, for example)
  - `everyone`: anyone can operate it
- Performing violent acts with this avatar (`allowExcessivelyViolentUsage`, default `false`): whether to allow use in content that contains excessive violence
- Performing sexual acts with this avatar (`allowExcessivelySexualUsage`, default `false`): whether to allow use in content that contains excessive sexual expression
- Commercial use (`commercialUsage`, default `personalNonProfit`)
  - `personalNonProfit`: allowed only for personal non-commercial use
  - `personalProfit`: allowed for individuals, whether commercial or non-commercial
  - `corporation`: use by corporations is also allowed. Corporations cannot use the model unless this value is set
- Political or religious use (`allowPoliticalOrReligiousUsage`, default `false`): whether to allow use in political or religious content
- Use in content with antisocial or hateful expression (`allowAntisocialOrHateUsage`, default `false`): whether to allow use in content that contains antisocial or hateful expression

## Permissions for redistribution and modification

- Credit notation (`creditNotation`, default `required`)
  - `required`: users must give credit
  - `unnecessary`: credit is not required
- Redistribution (`allowRedistribution`, default `false`): whether to allow redistribution of the model
- Modification (`modification`, default `prohibited`)
  - `prohibited`: modification is not allowed
  - `allowModification`: modification is allowed. This does not include redistribution of the modified model
  - `allowModificationRedistribution`: modification and redistribution of the modified model are allowed

UniVRM's defaults are also the same as the specification defaults above (each is the most restrictive choice).
For the exact meaning of each field, check the [VRM Public License 1.0](/licenses/1.0/) and the official specification.

## Example checklist before export

- `Name` and `Authors` are filled in
- If you set a `Thumbnail`, it is a square image
- `Contact Information` does not contain personal information you do not want to publish
- The usage terms are as intended. With the defaults, the model is "only the author can operate it", "personal non-commercial use only", and "no redistribution or modification"
- If you allow use by corporations, commercial use is set to `corporation`
- If you have your own terms of use, their URL is in `Other License Url`

## Related

- [VRMC_vrm.meta (official specification)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md)
- [VRM Public License 1.0](/licenses/1.0/)
