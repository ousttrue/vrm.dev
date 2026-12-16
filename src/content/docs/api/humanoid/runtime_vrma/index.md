---
title: "Runtime Vrma"
sourcePath: "docs/api/humanoid/runtime_vrma.md"
---
VRM-1.0 のモデルと VRM Animation（`.vrma`）を実行時にロードし、アニメーションをモデルに再生させる方法です。

- VRM Animation とは：[VRM Animation](/vrma/)
- Editor でのインポート：[VRM-Animation import](/vrma/univrm-vrma/vrma-import/)
- サンプル：[SimpleVrma](/api/sample/vrm10/SimpleVrma/)（最小の例）、[VRM10Viewer](/api/sample/vrm10/VRM10Viewer/)（BVH や T-Pose との切り替えを含む例）

:::note[照合した版]
このページの署名と動作は UniVRM `v0.131.5` のソースで確認しています。
:::

## 流れ

1. VRM-1.0 のモデルをロードする（ControlRig を生成する）
2. VRM Animation をロードする
3. `Vrm10Runtime.VrmAnimation` に設定して接続する
4. VRM Animation の `Animation` を再生する
5. 切り替え・破棄する

VRM Animation のポーズは ControlRig を経由してモデルに転送されます。
モデルは `ControlRigGenerationOption.Generate`（既定）でロードしてください。`None` でロードしたモデルには使えません（[Vrm10RuntimeControlRig](/api/humanoid/Vrm10RuntimeControlRig/)）。

## 最小の例

```cs
using UniGLTF;
using UniVRM10;
using UnityEngine;

public class RuntimeVrmaExample : MonoBehaviour
{
    Vrm10Instance m_vrm;
    RuntimeGltfInstance m_vrma;

    // 1. VRM-1.0 をロードする
    public async void LoadVrm(string path)
    {
        m_vrm = await Vrm10.LoadPathAsync(path,
            canLoadVrm0X: true,
            showMeshes: false,
            awaitCaller: new RuntimeOnlyAwaitCaller());
        m_vrm.GetComponent<RuntimeGltfInstance>().ShowMeshes();
    }

    // 2. ～ 4. VRM Animation をロードして再生する
    public async void LoadVrma(string path)
    {
        using GltfData data = new AutoGltfFileParser(path).Parse();
        using var loader = new VrmAnimationImporter(new VrmAnimationData(data));
        RuntimeGltfInstance vrma = await loader.LoadAsync(new RuntimeOnlyAwaitCaller());

        var animation = vrma.GetComponent<Vrm10AnimationInstance>();

        // 3. 接続する（前の VRM Animation と入れ替わる）
        m_vrm.Runtime.VrmAnimation = animation;

        // 4. 再生する
        vrma.GetComponent<Animation>().Play();

        // 5. 前の VRM Animation を破棄する
        if (m_vrma != null)
        {
            m_vrma.Dispose();
        }
        m_vrma = vrma;
    }

    // 5. 破棄する
    void OnDestroy()
    {
        if (m_vrm != null)
        {
            m_vrm.Runtime.VrmAnimation = null;
            m_vrm.GetComponent<RuntimeGltfInstance>().Dispose();
        }
        if (m_vrma != null)
        {
            m_vrma.Dispose();
        }
    }
}
```

## VRM-1.0 のロード

ロードの引数は [UniVRM10.Vrm10](/api/runtime-import/UniVRM10_Vrm10/) を見てください。
`controlRigGenerationOption` を省略すると ControlRig が生成されます。

## VRM Animation のロード

```cs
public VrmAnimationImporter(VrmAnimationData data,
    IReadOnlyDictionary<SubAssetKey, UnityEngine.Object> externalObjectMap = null,
    ITextureDeserializer textureDeserializer = null,
    IMaterialDescriptorGenerator materialGenerator = null)
```

- `AutoGltfFileParser` で `.vrma`（glb 形式）を `GltfData` にパースし、`VrmAnimationData` で包んで `VrmAnimationImporter` に渡します。
- `LoadAsync` は `RuntimeGltfInstance` を返します。root に `Vrm10AnimationInstance` と、アニメーションを再生する `Animation`（legacy）が付いています。
- ロード結果には、動きを確かめるための人形（BoxMan）が含まれます。表示しない場合は `Vrm10AnimationInstance.ShowBoxMan(false)` を呼びます。
- VRM Animation の座標は VRM-1.0 と同じく X 軸を反転して読み込みます（[座標系の変換](/api/coordinate/)）。

## 接続と再生

```cs
m_vrm.Runtime.VrmAnimation = animation; // IVrm10Animation
```

`Vrm10Instance` が毎フレーム呼ぶ `Vrm10Runtime.Process()` の最初で、VRM Animation から次の値をモデルに転送します。

- ポーズ：ControlRig を経由して転送します。hips の移動量は、T-Pose での hips の高さの比で縮尺します。
- 表情：VRM Animation の表情の値を `Expression.SetWeight` で設定します。
- 視線：VRM Animation に視線の値があれば、視線の入力に設定します。

アニメーションを動かすのは VRM Animation 側の `Animation` コンポーネントです。
一時停止や速度の変更は、`Animation` を操作してください。

## 切り替えと破棄

- 別の VRM Animation に切り替えるときは、`Runtime.VrmAnimation` に新しいものを設定し、前のものを破棄します。
- `Runtime.VrmAnimation = null` にすると転送が止まります。モデルは最後に転送されたポーズのまま残ります。
- VRM Animation は `RuntimeGltfInstance.Dispose()` で破棄します。ロード時に作ったリソース（AnimationClip など）も破棄されます。
  `Vrm10AnimationInstance.Dispose()` はコンポーネントだけを破棄し、GameObject は残ります。
- 破棄した VRM Animation を `Runtime.VrmAnimation` に設定したままにしないでください。先に別のものか `null` を設定します。

:::tip[T-Pose に戻す]

VRM10Viewer は、モーションを止めて T-Pose に戻すときに `Vrm10TPose`（`IVrm10Animation` の実装）を `Runtime.VrmAnimation` に設定しています（`VRM10ViewerController.cs`）。

:::
