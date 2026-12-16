---
title: "SimpleVrma"
sourcePath: "docs/api/sample/vrm10/SimpleVrma.md"
---
VRM Animation（`.vrma`）を読み込み、VRM モデルに流す最小のサンプルです。
VRM と VRMA をそれぞれ 1 つずつ読み込み、VRMA のポーズをモデルに反映します。

:::note[照合した版]
このページの内容は UniVRM `v0.131.5` のソースで確認しています。Unity での動作確認はしていません。
:::

- フォルダー：[Assets/VRM10_Samples/SimpleVrma](https://github.com/vrm-c/UniVRM/tree/v0.131.5/Assets/VRM10_Samples/SimpleVrma)
- シーン：`SimpleVrma.unity`
- コード：`SimpleVrma.cs`（1 ファイル）

VRM Animation の概要は [VRM Animation](/vrma/) を、仕様は [VRMC_vrm_animation-1.0](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm_animation-1.0/README.ja.md) を見てください。

## 導入

このサンプルは `com.vrmc.vrm` の `package.json` の Samples に登録されていないため、Package Manager の Samples からはインポートできません。
`VRM_Samples-0.XXX.X-YYYY.unitypackage`（`Assets/VRM10_Samples` 一式）からインポートするか、UniVRM のリポジトリから取得してください。
unitypackage の入手とインポートは [サンプルのインストール](/api/sample/sample_install/) を見てください。

## 用意するファイル

- VRM：VRM-1.0 のファイル。VRM-0.x のファイルも VRM-1.0 に変換して読み込みます（`canLoadVrm0X: true`）。UniVRM のリポジトリにある VRM-0.x のモデル [AliciaSolid_vrm-0.51.vrm](https://github.com/vrm-c/UniVRM/blob/v0.131.5/Tests/Models/Alicia_vrm-0.51/AliciaSolid_vrm-0.51.vrm) も使えます。
- VRMA：`.vrma` のファイル。VRMA を書き出せるアプリは [VRMA対応アプリ](/vrma/vrma-application/) にあります。BVH があれば、UniVRM のメニュー `VRM1` → `Experimental` → `Convert BVH to VRM-Animation...` で VRMA に変換できます（[VRM-Animation export](/vrma/univrm-vrma/vrma-export/)）。

## 使い方

ファイルを選ぶボタンは Editor でだけ表示されます（`#if UNITY_EDITOR`）。

1. `SimpleVrma.unity` を開いて Play します。
2. 画面左上の `open vrm` を押して VRM を選びます。
3. `open vrma` を押して VRMA を選びます。VRM を読み込む前に押すと、モデルが無いため失敗します。
4. `BoxMan` のチェックで、VRMA のポーズを表す箱型の人形（BoxMan）の表示を切り替えます（初期値はオン）。

コードから読み取れる結果は次のとおりです。
VRMA の `Animation` を再生し、`Vrm10Runtime.VrmAnimation` に設定するので、以降はフレームごとに VRMA のポーズ（と、VRMA にあれば表情・視線）が VRM モデルに反映されます。

## コード

`SimpleVrma.cs` の読み込み部分です。

```cs
async void LoadVrm(string path)
{
    Vrm = await Vrm10.LoadPathAsync(path,
        canLoadVrm0X: true,
        showMeshes: false,
        awaitCaller: new ImmediateCaller());

    var instance = Vrm.GetComponent<RuntimeGltfInstance>();
    instance.ShowMeshes();
}

async void LoadVrma(string path)
{
    // load vrma
    using GltfData data = new AutoGltfFileParser(path).Parse();
    var vrmaData = new VrmAnimationData(data);
    using var loader = new VrmAnimationImporter(vrmaData);
    var instance = await loader.LoadAsync(new ImmediateCaller());

    Vrma = instance.GetComponent<Vrm10AnimationInstance>();
    Vrm.Runtime.VrmAnimation = Vrma;

    var animation = Vrma.GetComponent<Animation>();
    animation.Play();
}
```

1. `Vrm10.LoadPathAsync` で VRM を読み込みます（[UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)）。
2. `AutoGltfFileParser` で VRMA をパースし、`VrmAnimationData` に包んでから `VrmAnimationImporter` で読み込みます。結果の GameObject に `Vrm10AnimationInstance` と `Animation` が付きます。
3. `Vrm10Runtime.VrmAnimation` に `Vrm10AnimationInstance` を設定すると、`Vrm10Runtime` が毎フレーム、VRMA のポーズをモデルに移します（[UniVRM10.Vrm10Runtime](/api/runtime-import/UniVRM10_Vrm10Runtime/)）。

関連するページ：

- 同じ流れの解説：[Runtime Vrma](/api/humanoid/runtime_vrma/)
- 正規化されていない骨格への反映：[ControlRig](/api/humanoid/Vrm10RuntimeControlRig/)
- モーションの切り替えや表情の操作も含むサンプル：[VRM10Viewer](/api/sample/vrm10/VRM10Viewer/)
