---
title: "VRM10RuntimeExporterSample"
sourcePath: "docs/api/sample/vrm10/VRM10RuntimeExporterSample.md"
---
アプリの実行中に、読み込んだモデルを VRM-1.0 のファイルとして書き出す（ランタイムエクスポート）サンプルです。
`UniVRM10.ModelExporter` と `UniVRM10.Vrm10Exporter` の使い方の例になっています。

:::note[照合した版]
このページの内容は UniVRM `v0.131.5` のソースで確認しています。Unity での動作確認はしていません。
:::

- フォルダー：[Assets/VRM10_Samples/VRM10RuntimeExporterSample](https://github.com/vrm-c/UniVRM/tree/v0.131.5/Assets/VRM10_Samples/VRM10RuntimeExporterSample)
- シーン：`RuntimeExporterSample.unity`
- 主なコード：`VRM10RuntimeExporter.cs`

## 導入

このサンプルは `com.vrmc.vrm` の `package.json` の Samples に登録されていないため、Package Manager の Samples からはインポートできません。
`VRM_Samples-0.XXX.X-YYYY.unitypackage`（`Assets/VRM10_Samples` 一式）からインポートするか、UniVRM のリポジトリから取得してください。
unitypackage の入手とインポートは [サンプルのインストール](/api/sample/sample_install/) を見てください。

## 使い方

1. `RuntimeExporterSample.unity` を開きます。
2. Hierarchy の `VRM10RuntimeExporter` を選び、Inspector の `Meta` に書き出すモデルの情報を入れます（下の「Meta」を参照）。
3. Play して、画面左上の `Load` を押し、`.vrm` を選びます。
4. `Export` を押します（モデルを読み込むまでは押せません）。

### 入力

- `Load` は `Vrm10.LoadPathAsync(path)` でモデルを読み込みます。既定の引数のままなので、VRM-0.x のファイルも VRM-1.0 に変換して読み込みます（`canLoadVrm0X` の既定値は `true`）。
- ファイルを選ぶダイアログは、Windows のビルドでは Win32 のダイアログ、Editor では `EditorUtility.OpenFilePanel` を使います。それ以外のビルドでは `Application.dataPath` の `default.vrm` を読みます。
- 読み込み直すと、前に読み込んだモデルは破棄します。

### 保存先

`Export` は、ダイアログを出さずに `Application.dataPath + "/../export.vrm"` に書き出します。
Editor では、プロジェクトのフォルダー（`Assets` の 1 つ上）の `export.vrm` です。同じ名前のファイルがあれば上書きします。
書き出したパスは `export to ...` としてログに出ます。

### Meta

書き出す Meta には、読み込んだモデルの Meta ではなく、`VRM10RuntimeExporter` コンポーネントの Inspector にある `Meta`（`VRM10ObjectMeta`）を使います。
シーンの初期値は名前・作者などが空です。
VRM-1.0 の仕様では `name` と `authors`（1 件以上）が必須なので、`Export` の前に Inspector で入れてください。
各項目の意味は [Meta（仕様）](/vrm1/meta/) と [Meta（UniVRM の設定）](/univrm1/vrm1_tutorial/meta/) を見てください。

`Export` の書き出し設定は、同じ Inspector の `Settings`（`GltfExportSettings`）で変えられます。

## 主なコード

`VRM10RuntimeExporter.cs` の書き出し部分です。

```cs
static byte[] ExportSimple(GltfExportSettings settings, GameObject root, VRM10ObjectMeta meta)
{
    using (var arrayManager = new NativeArrayManager())
    {
        var converter = new UniVRM10.ModelExporter();
        var model = converter.Export(settings, arrayManager, root);

        // 右手系に変換
        model.ConvertCoordinate(VrmLib.Coordinates.Vrm1, ignoreVrm: false);

        // export vrm-1.0
        var exporter = new Vrm10Exporter(settings);
        exporter.Export(root, model, converter, new VrmLib.ExportArgs
        {
        }, meta);

        return exporter.Storage.ToGlbBytes();
    }
}
```

- `ModelExporter.Export` で Unity のヒエラルキーを中間の形式（`VrmLib.Model`）にし、VRM-1.0 の座標系に変換してから、`Vrm10Exporter.Export` で glTF を組み立てます。
- `Vrm10Exporter.Export` の最後の引数 `vrmMeta` を `null` にすると、`root` の `Vrm10Instance` が持つ Meta（`Vrm10Instance.Vrm.Meta`）を使います。読み込んだモデルの Meta をそのまま使いたいときは、この引数を省いてください。
- `root` に `Vrm10Instance` があれば、表情・視線・一人称表示・揺れものなども、その設定から書き出します。

## 書き出したファイルを確かめる

書き出した `export.vrm` を読み込み直して、内容を確かめます。

- [VRM10Viewer](/api/sample/vrm10/VRM10Viewer/) で `Open Model` から `export.vrm` を開くと、モデルと Meta（名前・作者・利用条件など）を画面で確かめられます。
- スクリプトから読むときは [UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/) の `Vrm10.LoadPathAsync` を使います。

VRM-0.x として書き出すサンプル（旧版）は [RuntimeExporterSample](/api/sample/vrm0x/RuntimeExporterSample/) です。
