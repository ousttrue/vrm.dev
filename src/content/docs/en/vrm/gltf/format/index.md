---
title: "VRM format"
sourcePath: "docs/vrm/gltf/format.md"
---
VRM is based on version `2.0` of [glTF](https://www.khronos.org/Gltf), a 3D format developed by [Khronos](https://www.khronos.org/).

:::note[VRM file]
VRM changes the file extension of glb, the binary version of glTF, to `.vrm`.

By changing `.vrm` back to `.glb`, you can expect the file to load as a 3D model even in `glTF`-supported applications that do not support `vrm`.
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

Other glTF extensions expected to be used together with VRM

- [KHR_materials_unlit](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_unlit/README.md)
- KHR_texture_transform
- KHR_materials_emissive_strength

## vrma

- https://github.com/vrm-c/vrm-specification/tree/master/specification/VRMC_vrm_animation-1.0

## How to tell VRM 1.0 from legacy VRM 0.x

Both are in glb format, and the extension is `.vrm`. You tell them apart by `extensions` in the JSON chunk.

| Version | Name included in `extensionsUsed` | Value used to decide |
| --- | --- | --- |
| VRM 1.0 | `VRMC_vrm` | `extensions.VRMC_vrm.specVersion` is `"1.0"` ([VRMC_vrm spec version](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/README.md#version-of-vrmc_vrm-specification)) |
| VRM 0.x (legacy) | `VRM` | `extensions.VRM` exists ([0.x JSON extension](https://github.com/vrm-c/vrm-specification/blob/master/specification/0.0/README.md#json-extension)). `extensions.VRM.specVersion` is `"0.0"` but is not required |

For the changes in VRM 1.0, see [Changes in VRM-1.0](/en/vrm1/changed/).

## Overview of the glb format

:::note[Specification]
https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#glb-file-format-specification
:::

It consists of two parts: a text part that describes the scene hierarchy in JSON, and a binary part that stores images and vertex arrays.

The structure is `glTF header + JSON CHUNK + BINARY CHUNK`.
All numbers are little-endian. The first chunk is JSON, and there may be no BINARY chunk.

### glTF header

| Length | Content        | Type   | Value  |
| :--- | :------------- | :---- | :----- |
| 4    | magic          | ascii | "glTF" |
| 4    | glTF version   | uint32 | 2      |
| 4    | file size      | uint32 | Total length of the header and all chunks |

### Chunks

| Length     | Content    | Type     | Value               |
| :--------- | :--------- | :------- | :------------------ |
| 4          | chunk size | uint32   | Length of chunk body |
| 4          | chunk type | ascii    | "JSON" or "BIN\x00" |
| chunk size | chunk body | Byte sequence |                     |

```python title="Parsing example in python3"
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

Run it like `python3 parse_glb.py model.vrm` to print the VRM version.
It checks that the header and chunk lengths fit within the data, but does not validate the JSON content (whether it is valid glTF).
For strict validation, use a tool such as [glTF Validator](https://github.com/KhronosGroup/glTF-Validator).
