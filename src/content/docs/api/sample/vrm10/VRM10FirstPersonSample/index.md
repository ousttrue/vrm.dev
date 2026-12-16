---
title: "VRM10FirstPersonSample"
sourcePath: "docs/api/sample/vrm10/VRM10FirstPersonSample.md"
---
VR アプリ向けに、VRM-1.0 の FirstPerson（一人称表示）の設定に合わせてメッシュの見え方を切り替えるサンプルです。
HMD 用のカメラとそれ以外のカメラの映像を、画面を 4 分割して並べます。

:::note[照合した版]
このページの内容は UniVRM `v0.131.5` のソースで確認しています。Unity での動作確認はしていません。
:::

- フォルダー：[Packages/VRM10/Samples~/VRM10FirstPersonSample](https://github.com/vrm-c/UniVRM/tree/v0.131.5/Packages/VRM10/Samples~/VRM10FirstPersonSample)（UniVRM のリポジトリでは `Assets/VRM10_Samples/VRM10FirstPersonSample` と同じ内容）
- シーン：`VRM10FirstPersonSample.unity`
- 主なコード：`VRM10RuntimeLoader.cs`

FirstPerson の仕組み（レイヤーとカメラの構成）は [FirstPerson](/api/firstperson/vrm1_firstperson/) を、仕様は [視線と一人称表示](/vrm1/lookat_firstperson/) を見てください。

## 導入

`com.vrmc.vrm`（VRM-1.0）パッケージの Samples に `VRM10FirstPersonSample` として登録されています。
インポートの手順は [サンプルのインストール](/api/sample/sample_install/) を見てください。

:::caution[分割表示には VRM-0.x 用のパッケージのコンポーネントを使っています]
シーンの `CameraManager` は、`com.vrmc.univrm`（VRM-0.x 用パッケージ）にある `VRM.VRMFirstPersonCameraManager` を使っています。
各カメラに RenderTexture を割り当てて画面に並べるのはこのコンポーネントです。
`com.vrmc.univrm` を入れていないプロジェクトでは、このコンポーネントが見つからないため、4 分割の映像は表示されません。
:::

## 使い方

1. `VRM10FirstPersonSample.unity` を開いて Play します。
2. 左下の `Load VRM` を押して `.vrm` を選びます。
3. `Load BVH` を押して `.bvh` を選ぶと、モデルがモーションに合わせて動きます。

ファイルを選ぶダイアログは、Windows のビルドでは Win32 のダイアログ、Editor では `EditorUtility.OpenFilePanel` を使います。
それ以外のビルドでは `Application.dataPath` の `default.vrm` / `default.bvh` を読みます。

## 4 分割の画面

| 位置 | カメラ | 表示 |
| --- | --- | --- |
| 左上 | `FirstPerson` | HMD 用のカメラ（ラベル `FirstPerson`）。Culling Mask からレイヤー 10（`VRMThirdPersonOnly`）を外している |
| 右上 | `OutPov` | HMD 以外のカメラ（ラベル `ThirdPerson`）。Culling Mask からレイヤー 9（`VRMFirstPersonOnly`）を外している |
| 右下 | `OutFace` | HMD 以外のカメラで、モデルの頭を正面から映す（ラベル `ThirdPerson(BlendShapeCheck)`）。`OutPov` と同じ Culling Mask |
| 左下 | なし | `Load VRM` / `Load BVH` のボタン |

右下の `OutFace` は、`VRM10LookTarget` で読み込んだモデルの Head ボーンの前に移動し、頭の方を向きます。

コードから読み取れる結果は次のとおりです。
`FirstPerson.SetupAsync` は、FirstPerson の設定が `auto` の SkinnedMeshRenderer について頭（Head ボーン）の部分を除いた複製を作り、元のメッシュをレイヤー `VRMThirdPersonOnly`、複製をレイヤー `VRMFirstPersonOnly` に置きます。`firstPersonOnly` / `thirdPersonOnly` のメッシュはそれぞれのレイヤーに置き、`both` は変えません（詳しくは [FirstPerson](/api/firstperson/vrm1_firstperson/)）。
そのため、左上の HMD 用カメラでは頭が映らず、右上と右下のカメラでは頭が映ります。

:::note[レイヤー番号]
`SetupAsync` はレイヤー名 `VRMFirstPersonOnly` / `VRMThirdPersonOnly` が Project Settings にあればその番号を、無ければ 9 / 10 を使います。
シーンのカメラの Culling Mask は 9 / 10 を前提にしているので、別の番号を使うときはカメラの Culling Mask も合わせて変えてください。
:::

![image](./vrm1_firstperson_sample.jpg)

（旧版の画面です。v0.131.5 の画面とは異なる場合があります。）

## 主なコード

`VRM10RuntimeLoader.cs` の読み込み部分です。

```cs
async Task<Vrm10Instance> LoadAsync(string path, IAwaitCaller awaitCaller)
{
    var instance = await Vrm10.LoadPathAsync(path, awaitCaller: awaitCaller, showMeshes: false);

    // VR用 FirstPerson 設定
    await instance.Vrm.FirstPerson.SetupAsync(instance.gameObject, awaitCaller);

    instance.GetComponent<RuntimeGltfInstance>().ShowMeshes();

    return instance;
}
```

- `showMeshes: false` で読み込み、`SetupAsync` でレイヤーを振り分けてから `ShowMeshes` でメッシュを表示します。
- `Load VRM` からは `new RuntimeOnlyAwaitCaller()` を渡しています。
- BVH は `UniHumanoid.BvhImporterContext` で読み、`UniHumanoid.HumanPoseTransfer` でモデルにポーズを渡します。

関連するページ：

- ロードの関数：[UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/)
- 一人称表示の設定（Unity の Inspector）：[FirstPerson](/univrm1/vrm1_tutorial/firstperson/)

VRM-0.x 向けの同様のサンプル（旧版）は [FirstPersonSample](/api/sample/vrm0x/FirstPersonSample/) です。
