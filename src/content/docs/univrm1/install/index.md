---
title: "Install"
sourcePath: "docs/univrm1/install.md"
---
UniVRM をプロジェクトに導入する手順です。
UPM（Unity Package Manager）で git URL を指定する方法と、unitypackage を取り込む方法があります。

:::note[照合した版]

このページのパッケージ名・対応環境・unitypackage の構成は、UniVRM v0.131.5 のソース（`README.md`、`Packages/*/package.json`、unitypackage を作るスクリプト）と照合しています。
Unity 上で導入を試したわけではありません。

:::

## 対応する Unity

UniVRM の README では、v0.128.0 以降の UniVRM は **Unity 2022.3 LTS 以降** に対応するとされています（v0.131.5 の各パッケージの `package.json` の `unity` は `2021.3` です）。
スクリプトのバックエンドは .NET と IL2CPP の両方に対応し、テストされているビルド先は Standalone（Windows / Mac / Linux）、iOS、Android、WebGL です。

古い Unity を使う場合の版は、後の [旧版](#旧版) を見てください。

## 必要なパッケージ

UniVRM は 3 つの UPM パッケージに分かれています。

| パッケージ名 | Package Manager での表示名 | リポジトリのフォルダ | 内容 | 依存 |
| --- | --- | --- | --- | --- |
| `com.vrmc.gltf` | UniGLTF | `Packages/UniGLTF` | glTF 2.0（`.gltf`・`.glb`・`.zip`）の読み書き、UniUnlit シェーダー | — |
| `com.vrmc.vrm` | VRM-1.0 | `Packages/VRM10` | VRM-1.0 の読み書き、VRM-0.x から VRM-1.0 への変換、MToon10 シェーダー、VRM Animation（`.vrma`） | `com.vrmc.gltf` |
| `com.vrmc.univrm` | VRM | `Packages/VRM` | VRM-0.x（旧版）の読み書き、MToon（0.x）シェーダー | `com.vrmc.gltf` |

用途に合わせて、次の組み合わせで導入します。

| 用途 | 導入するパッケージ |
| --- | --- |
| VRM-1.0 を扱う（VRM-0.x のファイルも VRM-1.0 に変換して読める） | `com.vrmc.gltf`、`com.vrmc.vrm` |
| VRM-1.0 と VRM-0.x の両方を、それぞれの形式のまま扱う | `com.vrmc.gltf`、`com.vrmc.vrm`、`com.vrmc.univrm` |
| VRM-0.x（旧版）だけを扱う | `com.vrmc.gltf`、`com.vrmc.univrm` |
| glTF だけを扱う | `com.vrmc.gltf` |

新しく作るアプリやモデルでは、VRM-1.0 の構成（`com.vrmc.gltf` と `com.vrmc.vrm`）を使ってください。

3 つのパッケージは同じ版にそろえます（v0.131.5 では、`com.vrmc.vrm` と `com.vrmc.univrm` が `com.vrmc.gltf` の `0.131.5` に依存しています）。

### 各パッケージの役割

#### com.vrmc.gltf（UniGLTF）

- glTF 2.0 の import / export（ランタイムと Editor）
- `.gltf`・`.glb` の Editor import（ScriptedImporter）
- `UniGLTF/UniUnlit` シェーダー
- サンプル：`GltfViewer`

#### com.vrmc.vrm（VRM-1.0）

- VRM-1.0 の import / export（ランタイムと Editor）
- `.vrm` の Editor import（ScriptedImporter）。VRM-0.x のファイルは、VRM-1.0 への変換（マイグレーション）を試みる。詳しくは [Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/)
- MToon10 シェーダー（`VRM10/MToon10`、`VRM10/Universal Render Pipeline/MToon10`）
- VRM Animation（`.vrma`）の読み書き
- サンプル：`VRM10Viewer`、`VRM10FirstPersonSample`、`ClothSample`

#### com.vrmc.univrm（VRM、旧版）

- VRM-0.x の import / export（ランタイムと Editor）
- `.vrm` の Editor import。VRM-1.0 のファイルは読み込めません
- MToon（0.x）シェーダー（`VRM/MToon`）
- サンプル：`SimpleViewer`、`FirstPersonSample`、`RuntimeExporterSample`、`AnimationBridgeSample`

サンプルの取り込み方は [Install UniVRM Sample](/api/sample/sample_install/) を、シェーダーとビルドの設定は [プロジェクトに含めるシェーダーについて](/api/project/include_shaders/) を見てください。

## UPM（git URL）で導入する

git URL で導入するには、PC に [git](https://git-scm.com/) が入っていて、環境変数 `PATH` から `git` を実行できる必要があります（[Unity マニュアル](https://docs.unity3d.com/Manual/upm-git.html)）。

1. Unity のメニュー `Window` - `Package Manager` を開く
2. 左上の `+` から `Add package from git URL...` を選ぶ
3. パッケージの URL を入力して `Add` を押す。`com.vrmc.gltf` を先に追加し、次に `com.vrmc.vrm`（必要なら `com.vrmc.univrm`）を追加する

![add package from git URL](/images/vrm10/from_git.jpg)

UniVRM の README では、URL は [最新のリリース](https://github.com/vrm-c/UniVRM/releases/latest) のページにあるとされています。
URL は、リポジトリ内のパッケージのフォルダを `?path=` で、版のタグを `#` で指定する形です。
v0.131.5 のリポジトリでは、パッケージは `Packages/` フォルダの下にあるので、次のようになります。

```txt title="v0.131.5 の例"
https://github.com/vrm-c/UniVRM.git?path=/Packages/UniGLTF#v0.131.5
https://github.com/vrm-c/UniVRM.git?path=/Packages/VRM10#v0.131.5
https://github.com/vrm-c/UniVRM.git?path=/Packages/VRM#v0.131.5
```

3 つのパッケージは、必ず同じ版にそろえてください（`com.vrmc.vrm` と `com.vrmc.univrm` は、同じ版の `com.vrmc.gltf` に依存しています）。

`Packages/manifest.json` に直接書く場合は次のようになります。

```json title="Packages/manifest.json（v0.131.5、VRM-1.0 の構成）"
{
  "dependencies": {
    "com.vrmc.gltf": "https://github.com/vrm-c/UniVRM.git?path=/Packages/UniGLTF#v0.131.5",
    "com.vrmc.vrm": "https://github.com/vrm-c/UniVRM.git?path=/Packages/VRM10#v0.131.5"
  }
}
```

:::caution[git が見つからない場合]

git が入っていない、または `PATH` から見つからないと、Package Manager で `No 'git' executable was found.` のようなエラーになります。
git をインストールし、Unity と Unity Hub を再起動してください。
複数の git がある場合は、[git-scm.com](https://git-scm.com/) から入れた `git.exe`（既定では `C:\Program Files\Git\cmd\git.exe`）が `PATH` の中で最初に見つかるようにしてください。

:::

## unitypackage で導入する

[最新のリリース](https://github.com/vrm-c/UniVRM/releases/latest) から `.unitypackage` をダウンロードし、Unity のメニュー `Assets` - `Import Package` - `Custom Package...` で取り込みます。

| ファイル | 中身 | 取り込み先 |
| --- | --- | --- |
| `VRM-0.XXX.X_YYYY.unitypackage` | `com.vrmc.gltf` と `com.vrmc.vrm`（VRM-1.0、glTF） | `Packages/com.vrmc.gltf`、`Packages/com.vrmc.vrm` |
| `VRM_Samples-0.XXX.X_YYYY.unitypackage` | VRM-1.0 のサンプル | `Assets/VRM10_Samples` |
| `UniVRM-0.XXX.X_YYYY.unitypackage` | `com.vrmc.gltf` と `com.vrmc.univrm`（VRM-0.x、旧版） | `Packages/com.vrmc.gltf`、`Packages/com.vrmc.univrm` |
| `UniVRM_Samples-0.XXX.X_YYYY.unitypackage` | VRM-0.x のサンプル | `Assets/VRM_Samples` |

`0.XXX.X` は UniVRM の版、`YYYY` は 4 文字の英数字です（unitypackage を作るスクリプトでの名前の付け方。README では `VRM-0.XXX.X-YYYY.unitypackage` と書かれています）。
VRM-1.0 と VRM-0.x の両方を使う場合は、`VRM-…` と `UniVRM-…` の両方を取り込みます。

サンプルの導入は [Install UniVRM Sample](/api/sample/sample_install/) を見てください。

## 導入できたことを確かめる

- Package Manager の `Packages - VRM Consortium` に、導入したパッケージ（`UniGLTF`、`VRM-1.0`、`VRM`）が同じ版で並んでいる
- Unity のメニューに次が現れる
  - `UniGLTF`（`com.vrmc.gltf`）：`Export glTF...`、`Import glTF... (*.gltf|*.glb|*.zip)` など
  - `VRM1`（`com.vrmc.vrm`）：`Export VRM 1.0...` など
  - `VRM0`（`com.vrmc.univrm`）：`Version: UniVRM-0.131.5`、`Export VRM 0.x...`、`Import VRM 0.x...` など
- Console にコンパイルエラーが出ていない

次は目的に合わせて進めてください。

- モデルを作る：[VRM-1.0 モデルを作成する](/univrm1/vrm1_tutorial/)
- アプリに組み込む：[UniVRM API](/api/)。ビルドに含めるシェーダーは [プロジェクトに含めるシェーダーについて](/api/project/include_shaders/) を見てください
- VRM-0.x のモデルを変換する：[Editor でアップグレードする](/univrm1/migrate_vrm0/migrate_editor/)

## ほかの glTF インポーターと併用する

`com.vrmc.gltf` は、`.gltf` と `.glb` の Editor import を既定で受け持ちます。
UnityGLTF（`org.khronos.unitygltf`）や glTFast（`com.atteneder.gltfast`）など、ほかの glTF インポーターと同じプロジェクトで使う場合は、Scripting Define Symbols に次を加えると、UniGLTF のインポーターが既定ではなくなります（v0.131.5 の `GlbScriptedImporter.cs`・`GltfScriptedImporter.cs` で確認）。

- `UNIGLTF_DISABLE_DEFAULT_GLB_IMPORTER`：`.glb`
- `UNIGLTF_DISABLE_DEFAULT_GLTF_IMPORTER`：`.gltf`

旧サイトでは、この併用について [#2461](https://github.com/vrm-c/UniVRM/pull/2461) を案内していました。

## 旧版

ここからは、古い UniVRM・古い Unity 向けの情報です。

### 古い Unity を使う場合

UniVRM の README には、古い Unity 向けの版として次の表があります。これらの版は**サポート対象外**です。

| Unity | UniVRM | VRM-1.0 への対応 |
| --- | --- | --- |
| 2021.3 | v0.112.0 | あり |
| 2020.3 | v0.100.0 | あり |
| 2019.3 | v0.99.1 | なし |
| 2018.4 | v0.79.0 | なし |

README の表では、2021.3 と 2020.3 の行のリンク先がそれぞれ v0.127.0、v0.111.0 のリリースになっていて、表示されている版と一致していません。どちらを使うかはリリースノートで確かめてください。

### v0.125.0 より前のパッケージ構成

v0.125.0 より前は、シェーダーなどが別のパッケージ `com.vrmc.vrmshaders`（VRMShaders）に分かれていて、4 つのパッケージ構成でした。

- VRM-1.0：`com.vrmc.vrmshaders`、`com.vrmc.gltf`、`com.vrmc.vrm`
- VRM-0.x を併用する場合は、さらに `com.vrmc.univrm`

`com.vrmc.gltf`・`com.vrmc.vrm`・`com.vrmc.univrm` は `com.vrmc.vrmshaders` に依存していたので、`com.vrmc.vrmshaders` が無いと動きません。
`UniUnlit`、`MToon`、`MToon-1.0` のシェーダーはこのパッケージに入っていました。v0.125.0 で `com.vrmc.gltf` などに統合され、`com.vrmc.vrmshaders` は無くなりました（旧サイトの記載による）。個々のシェーダーの説明は [シェーダー](/univrm/shaders/)（旧版）にあります。

この頃のリポジトリでは、パッケージは `Assets/` フォルダの下にありました。
git URL は次の形です。

```json title="v0.119.0 の例"
{
  "dependencies": {
    "com.vrmc.vrmshaders": "https://github.com/vrm-c/UniVRM.git?path=/Assets/VRMShaders#v0.119.0",
    "com.vrmc.gltf": "https://github.com/vrm-c/UniVRM.git?path=/Assets/UniGLTF#v0.119.0",
    "com.vrmc.vrm": "https://github.com/vrm-c/UniVRM.git?path=/Assets/VRM10#v0.119.0",
    "com.vrmc.univrm": "https://github.com/vrm-c/UniVRM.git?path=/Assets/VRM#v0.119.0"
  }
}
```

unitypackage は次の構成でした。

- `VRM-x.y.z_XXXX.unitypackage`（`com.vrmc.vrmshaders`、`com.vrmc.gltf`、`com.vrmc.vrm`）
- `UniVRM-x.y.z_XXXX.unitypackage`（`com.vrmc.vrmshaders`、`com.vrmc.gltf`、`com.vrmc.univrm`）

VRM-0.x 向けの古い導入手順は [UniVRM パッケージをインストール](/univrm/install/univrm_install/) にあります。
