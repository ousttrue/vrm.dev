---
title: "VRM-0.x の EidtorImport 動作"
sourcePath: "docs/api/editor-import/vrm0x.md"
---
[vrmAssetPostprocessor](https://github.com/vrm-c/UniVRM/blob/master/Assets/VRM/Editor/Format/vrmAssetPostprocessor.cs) を起点に、
vrm の prefab を生成します。

:::note
`alicia.vrm` から `alicia.prefab` を生成します。
:::

## step1

[TextureExtractor](https://github.com/vrm-c/UniVRM/blob/master/Assets/UniGLTF/Editor/UniGLTF/ScriptedImporter/TextureExtractor.cs) で texture の画像ファイルを書き出します。

## step2

prefab を構築します。

:::note[調査中]
[\[URP\] UrpでVrm0のEditorImportがエラーになる · Issue #2286 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/issues/2286)
:::
