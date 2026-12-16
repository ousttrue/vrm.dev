---
title: "`vrm-1.0` FirstPerson"
sourcePath: "docs/api/firstperson/vrm1_firstperson.md"
---
VRM-1.0 のモデルを VR アバターとして使うときに、一人称視点で自分の頭のメッシュが視界をふさがないようにする機能です。
ヘッドマウントディスプレイ（HMD）のカメラ（一人称）と、それ以外のカメラ（三人称）で、メッシュの見え方をレイヤーで切り替えます。

- 各 Renderer の設定（`auto` / `both` / `firstPersonOnly` / `thirdPersonOnly`）の意味：[視線と一人称](/vrm1/lookat_firstperson/)
- 設定ごとの表示の一覧：[自分と他人のアバターでの見え方](#自分と他人のアバターでの見え方)
- モデルへの設定のしかた（UniVRM の Inspector）：[FirstPerson の設定](/univrm1/vrm1_tutorial/firstperson/)
- VRM-0.x（旧版）の `VRMFirstPerson` を使う場合：[`vrm-0.x` VRMFirstPersonの使い方](/api/firstperson/)

:::note[照合した版]
このページの署名と動作は UniVRM `v0.131.5` のソース（`Packages/VRM10/Runtime/Components/VRM10Object/VRM10ObjectFirstPerson.cs`）で確認しています。
:::

## 全体の流れ

1. レイヤーを 2 つ用意する（一人称専用・三人称専用）
2. カメラの `Culling Mask` を設定する
3. モデルを `showMeshes: false` でロードする
4. `Vrm10Instance.Vrm.FirstPerson.SetupAsync` を呼ぶ
5. `RuntimeGltfInstance.ShowMeshes()` で表示する

## レイヤーを用意する

| レイヤー名 | 既定の番号 | このレイヤーの GameObject が見えなくなるカメラ | 使われ方 |
| --- | --- | --- | --- |
| `VRMFirstPersonOnly` | 9 | HMD 以外のカメラ | 頭を取り除いた一人称用のメッシュ。`firstPersonOnly` の Renderer |
| `VRMThirdPersonOnly` | 10 | HMD のカメラ | 頭を含む元のメッシュ（`auto` で分割した場合）。`thirdPersonOnly` の Renderer |

`Project Settings` - `Tags and Layers` に、`VRMFirstPersonOnly` と `VRMThirdPersonOnly` を追加してください。

![Tags & Layers](./tags_layers.jpg)

`SetupAsync` は、使うレイヤーを次の順で決めます。

1. 引数 `firstPersonOnlyLayer` / `thirdPersonOnlyLayer` で指定した番号
2. `VRMFirstPersonOnly` / `VRMThirdPersonOnly` という名前のレイヤーがあれば、その番号
3. どちらも無ければ 9 / 10

:::caution[レイヤーの競合]

名前のレイヤーが無く、引数も指定しない場合、UniVRM は 9 番と 10 番を使います。
プロジェクトで 9 番・10 番をほかの用途に使っていると、その GameObject の見え方と競合します。
空いている番号に上の名前のレイヤーを作るか、引数で番号を指定してください。

:::

## カメラを設定する

### HMD のカメラ

XR Origin などの、HMD と連動するカメラです。通常は Main Camera です。
`Culling Mask` で `VRMFirstPersonOnly` を有効に、`VRMThirdPersonOnly` を無効にします。

![FirstPerson](./check_firstperson.jpg)

### それ以外のカメラ

鏡や配信用の RenderTexture に描くカメラなどです。
`Culling Mask` で `VRMThirdPersonOnly` を有効に、`VRMFirstPersonOnly` を無効にします。

![ThirdPerson](./check_thirdperson.jpg)

スクリプトで設定する場合の例です。

```cs
using UniVRM10;
using UnityEngine;

int firstPersonOnly = Vrm10FirstPersonLayerSettings.GetFirstPersonOnlyLayer(null);
int thirdPersonOnly = Vrm10FirstPersonLayerSettings.GetThirdPersonOnlyLayer(null);

// HMD のカメラは三人称専用のレイヤーを描かない
hmdCamera.cullingMask = (hmdCamera.cullingMask | (1 << firstPersonOnly)) & ~(1 << thirdPersonOnly);

// それ以外のカメラは一人称専用のレイヤーを描かない
otherCamera.cullingMask = (otherCamera.cullingMask | (1 << thirdPersonOnly)) & ~(1 << firstPersonOnly);
```

`GetFirstPersonOnlyLayer(null)` は、`SetupAsync` で引数を省略したときと同じ番号を返します。

## ロードして初期化する

```cs
public async Task SetupAsync(
    GameObject go,
    IAwaitCaller awaitCaller,
    bool isSelf = true,
    int? firstPersonOnlyLayer = default,
    int? thirdPersonOnlyLayer = default)
```

- `go`：モデルの root（`Vrm10Instance` と `RuntimeGltfInstance` が付いている GameObject）
- `awaitCaller`：必須です。`null` を渡すと `ArgumentNullException` になります。頭を取り除いたメッシュを作る重い処理の分割に使います（[UniGLTF.IAwaitCaller](/api/runtime-import/UniGLTF_IAwaitCaller/)）。
- `isSelf`：自分のアバターなら `true`、ほかの人のアバターなら `false`。`false` の場合は、`firstPersonOnly` の Renderer を描かないようにするだけで、メッシュの分割やレイヤーの変更はしません。
- `firstPersonOnlyLayer` / `thirdPersonOnlyLayer`：使うレイヤーの番号。省略時は上の「レイヤーを用意する」の順で決まります。

```cs
using System.Threading.Tasks;
using UniGLTF;
using UniVRM10;

async Task<Vrm10Instance> LoadAsync(string path)
{
    var awaitCaller = new RuntimeOnlyAwaitCaller();

    // 1. 表示しないでロードする
    Vrm10Instance vrm = await Vrm10.LoadPathAsync(path,
        showMeshes: false,
        awaitCaller: awaitCaller);

    // 2. FirstPerson を初期化する（自分のアバター）
    await vrm.Vrm.FirstPerson.SetupAsync(vrm.gameObject, awaitCaller);

    // 3. 表示する
    vrm.GetComponent<RuntimeGltfInstance>().ShowMeshes();

    return vrm;
}
```

VRM10FirstPersonSample の `VRM10RuntimeLoader.LoadAsync` も同じ手順です。

### 実行順の注意

- `SetupAsync` は、`auto` の SkinnedMeshRenderer から頭を取り除いたメッシュ（`_headless_` で始まる名前の GameObject）を、非表示の状態で作ります。
  作ったメッシュは `RuntimeGltfInstance` の表示対象に追加されるので、`SetupAsync` の後に `ShowMeshes()` を呼ぶと表示されます。
  `showMeshes: true`（既定）でロードした場合も、`SetupAsync` の後に `ShowMeshes()` を呼んでください。
- 1 つのモデルに対して処理するのは最初の 1 回だけです。2 回目以降の呼び出しは何もしません。
- `RuntimeGltfInstance` が無いと `ArgumentException` になります。Editor でインポートしたモデル（Prefab）には `RuntimeGltfInstance` が付かないので、`SetupAsync` は使えません（[RuntimeGltfInstance](/api/runtime-import/UniGLTF_RuntimeGltfInstance/)）。

### auto で作られるものの破棄

- 頭を取り除いたメッシュの GameObject は、元の Renderer の子として作られます。モデルの GameObject を破棄すれば一緒に破棄されます。
- 作った Mesh は `RuntimeGltfInstance` のリソースに追加されます。`RuntimeGltfInstance.Dispose()` でモデルを破棄すると、Mesh も破棄されます。

## 自分と他人のアバターでの見え方

`SetupAsync` の `isSelf` で、自分のアバター（`true`、既定）か、自分以外のアバター（`false`）かを指定します。
FirstPerson の設定とカメラの組み合わせによって、次のように見え方が決まります。

- FP Camera：HMD と連動するカメラ
- TP Camera：それ以外のすべてのカメラ

| isSelf | FirstPerson設定 | FP Camera | TP Camera | レイヤーによる可視制御例                   |
| ------ | --------------- | --------- | --------- | ------------------------------------------ |
| true   | FirstPersonOnly | ✅        | ❌        | FIRSTPERSON                                |
| true   | ThirdPersonOnly | ❌        | ✅        | THIRDPERSON                                |
| true   | Both            | ✅        | ✅        | default                                    |
| true   | Auto            | -         | -         | 元のメッシュを ThirdPersonOnly、頭を除いたコピーを FirstPersonOnly に分ける |
| false  | FirstPersonOnly | ❌        | ❌        | 完全に描画されない。Rendererの描画を止める |
| false  | ThirdPersonOnly | ✅        | ✅        | default                                    |
| false  | Both            | ✅        | ✅        | default                                    |
| false  | Auto            | ✅        | ✅        | default。Both と同じ扱いで、メッシュ分割など特別な処理はしない |

- 自分のアバターで `auto` の SkinnedMeshRenderer から頭を除いたメッシュを作れなかった場合は、`both` と同じ扱いになります。
- 自分のアバターで `auto` の MeshRenderer は、頭ボーンの下にあれば ThirdPersonOnly のレイヤーになり、それ以外は変更しません（両方のカメラに映ります）。
- 自分以外のアバターでは、`firstPersonOnly` の Renderer を無効にし、ほかは何もしません。

（UniVRM v0.131.5 の `VRM10ObjectFirstPerson.SetupAsync`・`SetupSelfRendererAsync` と照合）

## サンプル

複数のカメラを配置したサンプルシーンがあります。

- [VRM10FirstPersonSample](/api/sample/vrm10/VRM10FirstPersonSample/)（`Assets/VRM10_Samples/VRM10FirstPersonSample`）
