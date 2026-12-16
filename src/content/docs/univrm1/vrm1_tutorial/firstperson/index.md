---
title: "FirstPerson の設定"
sourcePath: "docs/univrm1/vrm1_tutorial/firstperson.md"
---
FirstPerson は、VR でモデルをアバターとして使うときに、一人称視点のカメラ（HMD）とそれ以外のカメラで、メッシュの表示を分ける設定です。
項目の定義は正式仕様の [VRMC_vrm.firstPerson](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/firstPerson.ja.md) にあります。仕様の解説は [lookat & firstperson](/vrm1/lookat_firstperson/) を見てください。

:::note[照合した版]

画面の項目名と実行時の処理は UniVRM v0.131.5 のソースと照合しています。画像は旧版の画面です。

:::

## なんのための設定か

VR アプリケーション向けの設定で、VR アバターとして使用したときに、本人の視点で描画しない部位を指定する目的で使用します。

:::caution[VRで見えてほしくない部分]

VR ではアバターの頭部に、一人称のカメラを置きます。
アバターの見えてほしくない部分が見えてしまう場合があります。

* 近すぎて歯が見える
* MorphTarget で頭部に隠してあるものが見える
* 髪が邪魔で前が見えない
* etc...

:::

一人称カメラを置く位置は、LookAt の基準位置（Head ボーン + `Offset From Head`）を兼ねます（[LookAt の設定](/univrm1/vrm1_tutorial/lookat/)）。

## 設定する場所

`VRM10Object` アセットの Inspector で、`Select GUI` を `First Person` にします（[VrmObject と Extract](/univrm1/vrm1_tutorial/vrm_object/)）。

![img](/images/vrm10/tutorial/vrm_firstperson_settings.jpg)

- `Renderers` に、Renderer ごとの表示区分を並べます。左が Renderer（モデルのルートからの相対パスで記録されます）、右が表示区分です
- Renderer はプルダウンで選びます。候補は `VRM10Object` の `Prefab` 欄のモデルにある Renderer です。`Prefab` が空だと選べず、エラー（`required !`）が表示されます
- `set default` ボタンを押すと、一覧を消して、`Prefab` のすべての Renderer を `auto` で登録し直します

VRM を取り込んだ時点で、VRM に設定の無い Renderer は `auto` として一覧に入ります。
仕様でも、設定の無いメッシュは `auto` として扱うことになっています。

## 4 つの表示区分

UniVRM の画面では、表示区分は `auto`・`both`・`thirdPersonOnly`・`firstPersonOnly` の 4 つです。

| 区分 | 一人称カメラ | その他のカメラ | 使う例 |
|------|------------|--------------|--------|
| `thirdPersonOnly` | 表示しない | 表示する | 顔・目・髪、帽子・メガネなど、頭に付いていて視界をふさぐもの |
| `firstPersonOnly` | 表示する | 表示しない | 本人だけに見せるもの。特別な用途が無ければ使わない |
| `both` | 表示する | 表示する | 胴体・手足だけのメッシュなど、描き分けの要らないもの |
| `auto` | 頭部以外を表示 | 表示する | 頭と胴体が 1 つのメッシュになっているもの |

### Auto

1 つのメッシュの中で、頭部とそれ以外を自動で分けます。
UniVRM の処理は次のとおりです（`SkinnedMeshRenderer` の場合）。

1. Head ボーンとその子孫のボーンにウェイトを持つ頂点を含む三角形を除いた、頭の無いメッシュの複製（`_headless_` + 元の名前）を作り、元の Renderer の子に置く
2. 元の Renderer を三人称用（`VRMThirdPersonOnly` レイヤー）にし、複製を一人称用（`VRMFirstPersonOnly` レイヤー）にする

頭部の頂点が無いメッシュでは複製を作らず、`both` と同じになります。
`MeshRenderer` の場合は、Head ボーンの子孫にあれば `thirdPersonOnly` と同じ、そうでなければ `both` と同じになります。

メッシュの複製は実行時の処理が重いので、どの区分にすればよいか決まっているメッシュは、`auto` のままにせず明示するのがお勧めです。

### Both

すべてのカメラで表示します。UniVRM はこの Renderer に何もしません。
頭部を含まないメッシュに使います。

### ThirdPersonOnly

一人称カメラでは表示しません。Renderer のオブジェクトを `VRMThirdPersonOnly` レイヤーにします。
髪・帽子・メガネのように、全体が頭部にあるメッシュに使います。

### FirstPersonOnly

一人称カメラでだけ表示します。Renderer のオブジェクトを `VRMFirstPersonOnly` レイヤーにします。
アプリケーションに特別な用途が無ければ使いません。

### 選び方の例

| メッシュの構成 | 区分 |
|--------------|------|
| 顔・髪・体が 1 つのメッシュ | `auto` |
| 顔（頭部）だけのメッシュ | `thirdPersonOnly` |
| 髪だけ、帽子・メガネだけのメッシュ | `thirdPersonOnly` |
| 頭部を含まない体・服のメッシュ | `both` |
| 体と襟・フードなど、一部が Head ボーンに付いているメッシュ | `auto`（頭部に付いた部分だけ一人称カメラで消える） |

## Unity のレイヤーを用意する

UniVRM は、一人称用と三人称用の 2 つのレイヤーで表示を分けます。

| レイヤー名 | 既定の番号 | 付くもの |
|-----------|----------|---------|
| `VRMFirstPersonOnly` | 9 | 一人称カメラでだけ表示するもの |
| `VRMThirdPersonOnly` | 10 | 一人称カメラでは表示しないもの |

`Project Settings` - `Tags and Layers` に、この 2 つの名前のレイヤーを作ってください。
この名前のレイヤーがあればその番号を、無ければ 9 と 10 を使います。
スクリプトから `SetupAsync` の引数 `firstPersonOnlyLayer`・`thirdPersonOnlyLayer` で番号を指定することもできます。

設定方法の詳細は [`vrm-1.0` FirstPerson](/api/firstperson/vrm1_firstperson/) にもあります。

## 実行時に設定を反映する

FirstPerson の設定は、モデルを読み込んだだけでは反映されません。
アプリケーションが `VRM10Object.FirstPerson.SetupAsync` を呼ぶと、上記のレイヤーの設定と頭の無いメッシュの作成が行われます。

```csharp
using System.Threading.Tasks;
using UniGLTF;
using UniVRM10;

async Task<Vrm10Instance> LoadAsync(string path)
{
    var awaitCaller = new RuntimeOnlyAwaitCaller();
    var instance = await Vrm10.LoadPathAsync(path, showMeshes: false, awaitCaller: awaitCaller);

    // VR 用の FirstPerson 設定。auto のメッシュはここで複製される
    await instance.Vrm.FirstPerson.SetupAsync(instance.gameObject, awaitCaller);

    instance.GetComponent<RuntimeGltfInstance>().ShowMeshes();
    return instance;
}
```

`SetupAsync(GameObject go, IAwaitCaller awaitCaller, bool isSelf = true, int? firstPersonOnlyLayer = default, int? thirdPersonOnlyLayer = default)` の `awaitCaller` は省略できません。
`SetupAsync` はモデルに `RuntimeGltfInstance` があることを前提にしているので、実行時に読み込んだモデルに対して呼びます（Editor で取り込んだ prefab には `RuntimeGltfInstance` がありません。[Prefab の構成](/univrm1/vrm1_tutorial/vrm_object/#prefab-の構成)）。

`isSelf` を `false` にすると、本人以外のアバターとして扱い、レイヤーは変えずに `firstPersonOnly` の Renderer を非表示にするだけになります。

## 2 つのカメラで確認する

一人称カメラとその他のカメラを並べて、表示が分かれているかを確認します。

1. 上記の 2 つのレイヤーを作る
2. 一人称カメラ（HMD の代わり）を置き、`Culling Mask` で `VRMThirdPersonOnly` を外す。カメラはモデルの頭の位置（LookAt の基準位置）に置く
3. もう 1 つのカメラを、モデルを正面から写す位置に置き、`Culling Mask` で `VRMFirstPersonOnly` を外す
4. 2 つのカメラの `Viewport Rect` を左右に分けるなどして、同時に見えるようにする
5. Play し、上記のコードのように読み込んで `SetupAsync` を呼ぶ
6. 一人称カメラで、顔・髪・帽子などが表示されず、胴体や手が表示されることを確認する
7. もう 1 つのカメラで、モデル全体が表示されることを確認する

UniVRM のサンプル [VRM10FirstPersonSample](/api/sample/vrm10/VRM10FirstPersonSample/)（`Assets/VRM10_Samples/VRM10FirstPersonSample`）は、この構成を用意したシーンです。
一人称用のカメラ（`FirstPerson`）は `Culling Mask` からレイヤー 10 を、ほかのカメラ（`OutPov`、`OutFace`）はレイヤー 9 を外しています（v0.131.5 で確認）。
`Load VRM` ボタンで選んだ VRM を読み込み、`SetupAsync` を呼びます。

## 関連

- [VRMC_vrm.firstPerson（正式仕様）](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/firstPerson.ja.md)
- [lookat & firstperson](/vrm1/lookat_firstperson/)
- [`vrm-1.0` FirstPerson](/api/firstperson/vrm1_firstperson/)
