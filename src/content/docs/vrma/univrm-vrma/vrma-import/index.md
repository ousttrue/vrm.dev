---
title: "VRM-Animation import"
sourcePath: "docs/vrma/univrm-vrma/vrma-import.md"
---
UniVRM で VRM アニメーション（`.vrma`）を読み込む方法です。
VRM モデルで再生するには、実行時に読み込む方法（[RuntimeImport](#runtimeimport)）が基本です。

:::note[照合した版]
クラス名・引数は UniVRM v0.131.5 のソースと照合しています。Unity 上での動作確認はしていません。
:::

## RuntimeImport

実行時に `.vrma` を読み込み、VRM モデルに適用します。
手順の全体は [Runtime Vrma](/api/humanoid/runtime_vrma/) にあります。ここでは最小の例を示します。

```cs title="VRM モデルに VRM アニメーションを適用する"
using UniGLTF;
using UnityEngine;
using UniVRM10;

public class PlayVrma : MonoBehaviour
{
    Vrm10Instance m_vrm;

    async void Start()
    {
        // VRM モデルを読み込む（ControlRig は既定で生成される）
        m_vrm = await Vrm10.LoadPathAsync("model.vrm",
            canLoadVrm0X: true,
            showMeshes: false,
            awaitCaller: new ImmediateCaller());
        m_vrm.GetComponent<RuntimeGltfInstance>().ShowMeshes();

        // VRM アニメーションを読み込む
        using GltfData data = new AutoGltfFileParser("motion.vrma").Parse();
        var vrmaData = new VrmAnimationData(data);
        using var loader = new VrmAnimationImporter(vrmaData);
        var instance = await loader.LoadAsync(new ImmediateCaller());
        var vrma = instance.GetComponent<Vrm10AnimationInstance>();

        // モデルにつなぎ、再生する
        m_vrm.Runtime.VrmAnimation = vrma;
        vrma.GetComponent<Animation>().Play();
    }
}
```

`VrmAnimationImporter` のコンストラクターには、`GltfData` を包んだ `VrmAnimationData` を渡します。
`model.vrm`・`motion.vrma` はファイルのパスに置き換えてください。

### 再生の結果

- `LoadAsync` は、`.vrma` のスケルトンを持つ GameObject を作ります。この GameObject には、アニメーション（legacy の `AnimationClip`）を持つ `Animation`、Humanoid の `Avatar` を持つ `Animator`、`Vrm10AnimationInstance` が付きます。
- `Vrm10AnimationInstance.BoxMan` は、アニメーションのスケルトンを箱で表示するメッシュです。不要なら `ShowBoxMan(false)` で隠せます。
- `Vrm10Runtime.VrmAnimation` に設定すると、`Vrm10Instance` の更新のたびに、アニメーションのポーズ・表情のウェイト・視線がモデルに写されます。ポーズは ControlRig を使って、レスト回転の違いを変換してから写します（[Vrm10RuntimeControlRig](/api/humanoid/Vrm10RuntimeControlRig/)）。

:::caution[モデルに ControlRig が必要です]
ポーズの転送にはモデル側の ControlRig を使います。
`Vrm10.LoadPathAsync` の `controlRigGenerationOption` を既定の `ControlRigGenerationOption.Generate` のままにして読み込んだモデルに使ってください。
`ControlRigGenerationOption.None` で読み込んだモデルや、エディターで取り込んだ VRM のプレハブでは、ControlRig が作られません。
:::

動くサンプルは [SimpleVrma](/api/sample/vrm10/SimpleVrma/)（`.vrm` と `.vrma` を開いて再生する最小のサンプル）と [VRM10Viewer](/api/sample/vrm10/VRM10Viewer/) にあります。

## EditorImport

`v0.128.1` から、Unity エディターで `.vrma` を取り込めるようになりました。

- [\[vrma\]\[editor\] VRMA の EditorImport by ousttrue · Pull Request #2534 · vrm-c/UniVRM · GitHub](https://github.com/vrm-c/UniVRM/pull/2534)

### 手順

1. `.vrma` ファイルを Unity プロジェクトの `Assets` フォルダー以下に置く（Project ウィンドウにドラッグ＆ドロップするなど）
2. UniVRM の ScriptedImporter（`VrmaScriptedImporter`）が自動で取り込み、アセットを作る

### 作られるアセット

:::note[vrma 拡張子からアセットを作成できます]

ファイル名の GameObject（プレハブ）がメインのアセットになり、次のサブアセットを含みます。

- `AnimationClip`（legacy）
- Humanoid の `Avatar`
- スケルトンを表示する BoxMan のメッシュ

GameObject の構成は、実行時に読み込んだ場合と同じです（`Animation`・`Animator`・`Vrm10AnimationInstance`）。
:::

取り込んだアセットを VRM モデルで再生する手順は、このページでは扱っていません。
VRM モデルでの再生には、上の [RuntimeImport](#runtimeimport) を使ってください。

## 関連ページ

- [VRM Animation](/vrma/)：形式の概要と、モデルとの互換性
- [VRM-Animation export](/vrma/univrm-vrma/vrma-export/)：`.vrma` を作る
- [Runtime Vrma](/api/humanoid/runtime_vrma/)
