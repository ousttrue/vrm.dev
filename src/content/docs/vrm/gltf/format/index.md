---
title: "VRMフォーマット"
sourcePath: "docs/vrm/gltf/format.md"
---
VRM は、[Khronos](https://www.khronos.org/) の開発している 3D Format である [glTF](https://www.khronos.org/Gltf) の version `2.0` をベースにしています。

:::note[VRM file]
VRM は、glTF の バイナリーバージョンである glb のファイル拡張子を `.vrm` に変更します。

`.vrm` を `.glb` に戻すことで `vrm` 未対応の `glTF` 対応アプリケーションでも、3D Model としてロードできることが期待できます。
:::

- https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html

## vrm-0.x

- https://github.com/vrm-c/vrm-specification/tree/master/specification/0.0

## vrm-1.0

- https://github.com/vrm-c/vrm-specification/tree/master/specification/VRMC_vrm-1.0
- https://github.com/vrm-c/vrm-specification/tree/master/specification/VRMC_materials_mtoon-1.0
- https://github.com/vrm-c/vrm-specification/tree/master/specification/VRMC_springBone-1.0
- https://github.com/vrm-c/vrm-specification/tree/master/specification/VRMC_node_constraint-1.0
- https://github.com/vrm-c/vrm-specification/tree/master/specification/VRMC_springBone_extended_collider-1.0

VRM と 並用することが想定される他の glTF extension

- [KHR_materials_unlit](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_unlit/README.md)
- KHR_texture_transform
- KHR_materials_emissive_strength

## vrma

- https://github.com/vrm-c/vrm-specification/tree/master/specification/VRMC_vrm_animation-1.0

## VRM 1.0 と VRM 0.x（旧版）の見分け方

どちらも glb 形式で、拡張子は `.vrm` です。JSON チャンクの `extensions` で見分けます。

| 版 | `extensionsUsed` に含まれる名前 | 判定に使う値 |
| --- | --- | --- |
| VRM 1.0 | `VRMC_vrm` | `extensions.VRMC_vrm.specVersion` が `"1.0"`（[VRMC_vrm の仕様バージョン](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/README.ja.md#vrmc_vrm-の仕様バージョン)） |
| VRM 0.x（旧版） | `VRM` | `extensions.VRM` がある（[0.x の Json拡張](https://github.com/vrm-c/vrm-specification/blob/master/specification/0.0/README.ja.md#json拡張)）。`extensions.VRM.specVersion` は `"0.0"` だが必須ではない |

VRM 1.0 の変更点は [VRM-1.0の変更点](/vrm1/changed/) を参照してください。

## glb フォーマット概説

:::note[仕様]
https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#glb-file-format-specification
:::

シーンヒエラルキーをJSONで記述するテキスト部と、画像や頂点配列を記録するバイナリ部の２つの部分からなります。

`glTFヘッダ + JSON CHUNK + BINARY CHUNK`という構成です。
数値はすべてリトルエンディアンです。最初のチャンクは JSON で、BINARY チャンクは無い場合もあります。

### glTFヘッダ部

| 長さ | 内容           | 型    | 値     |
| :--- | :------------- | :---- | :----- |
| 4    | magic          | ascii | "glTF" |
| 4    | gltfバージョン | uint32 | 2      |
| 4    | file size      | uint32 | ヘッダとすべてのチャンクを合わせた長さ |

### チャンク部

| 長さ       | 内容       | 型       | 値                  |
| :--------- | :--------- | :------- | :------------------ |
| 4          | chunk size | uint32   | chunk body の長さ   |
| 4          | chunk type | ascii    | "JSON" or "BIN\x00" |
| chunk size | chunk body | バイト列 |                     |

```python title="python3によるパース例"
import json
import struct
import sys


def parse_glb(data: bytes):
    """glb を JSON（dict）と BIN チャンク（bytes または None）に分ける"""
    if len(data) < 12:
        raise ValueError('glb header not found')
    magic, version, length = struct.unpack_from('<4sII', data, 0)
    if magic != b'glTF':
        raise ValueError(f'magic not found: {magic!r}')
    if version != 2:
        raise ValueError(f'version {version} is not 2')
    if length > len(data):
        raise ValueError(f'length {length} exceeds data size {len(data)}')

    json_chunk = None
    bin_chunk = None
    pos = 12
    while pos < length:
        if pos + 8 > length:
            raise ValueError('chunk header is truncated')
        chunk_length, chunk_type = struct.unpack_from('<I4s', data, pos)
        pos += 8
        if pos + chunk_length > length:
            raise ValueError('chunk data is truncated')
        chunk = data[pos:pos + chunk_length]
        pos += chunk_length

        if chunk_type == b'JSON' and json_chunk is None:
            json_chunk = chunk
        elif chunk_type == b'BIN\x00' and bin_chunk is None:
            bin_chunk = chunk
        # ほかのチャンクは読み飛ばす

    if json_chunk is None:
        raise ValueError('JSON chunk not found')
    return json.loads(json_chunk), bin_chunk


def vrm_version(gltf: dict):
    """VRM 1.0 なら specVersion（"1.0"）、VRM 0.x なら "0.x"、どちらでもなければ None"""
    extensions = gltf.get('extensions', {})
    if 'VRMC_vrm' in extensions:
        return extensions['VRMC_vrm'].get('specVersion')
    if 'VRM' in extensions:
        return '0.x'
    return None


with open(sys.argv[1], 'rb') as f:
    gltf, bin_chunk = parse_glb(f.read())
print(vrm_version(gltf))
```

`python3 parse_glb.py model.vrm` のように実行すると、VRM の版を表示します。
ヘッダとチャンクの長さがデータの範囲に収まっているかは確かめますが、JSON の中身（glTF として正しいか）は検証しません。
厳密に検証する場合は [glTF Validator](https://github.com/KhronosGroup/glTF-Validator) などを使ってください。
