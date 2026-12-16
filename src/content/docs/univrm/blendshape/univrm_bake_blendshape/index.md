---
title: "エクスポート時にBlendShapeの状態をベイクする"
sourcePath: "docs/univrm/blendshape/univrm_bake_blendshape.md"
---
UniVRM ではエクスポートするときに、 `SkinnedMeshRenderer` のスライダーを上げておくとその状態を基本状態にすることができます。

![figure](/images/vrm/blendshape_value.jpg)

`Pose Freeze` のチェックボックスを有効にする必要があります。

![figure](/images/vrm/check_freeze.jpg)

エクスポートすると・・・

![figure](/images/vrm/bake_blink.gif)

基本状態(blendShape が 0 の状態)が変更されます。
