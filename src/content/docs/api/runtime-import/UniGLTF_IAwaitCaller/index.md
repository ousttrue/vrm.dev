---
title: "UniGLTF.IAwaitCaller"
sourcePath: "docs/api/runtime-import/UniGLTF_IAwaitCaller.md"
---
ロード時の処理を分割して、フレームをまたいで少しずつ実行するための仕組みです。
1 フレームに処理が集中してフレームレートが落ちる（スパイク）のを抑えられます。

`Packages/UniGLTF/Runtime/Utils/AwaitCaller/`

このページの署名と動作は UniVRM `v0.131.5` のソースで確認しています。

:::caution[VRMShadersからUniGLTFに移動しました]

`v0.125.0`

namespace も変わりました（`UniGLTF`）。

https://github.com/vrm-c/UniVRM/pull/2377

:::

```cs
public interface IAwaitCaller
{
    Task NextFrame();
    Task Run(Action action);
    Task<T> Run<T>(Func<T> action);
    Task NextFrameIfTimedOut();
}
```

ロード関数の `awaitCaller` 引数に渡します。
`Vrm10.LoadPathAsync` などでは引数が多いので、名前付き引数で渡してください。

```cs
using UniGLTF;
using UniVRM10;

Vrm10Instance vrm = await Vrm10.LoadPathAsync(path, awaitCaller: new RuntimeOnlyAwaitCaller());
```

## 実装の選び方

| 実装 | フレームの待ち | `Run` の実行 | 使える場所 |
| --- | --- | --- | --- |
| `ImmediateCaller` | 待たない | その場で実行 | どこでも（Play していない Editor、UnitTest を含む） |
| `RuntimeOnlyAwaitCaller` | 次のフレームまで待つ | `Task.Run`（別スレッド） | Play 中のみ |
| `RuntimeOnlyNoThreadAwaitCaller` | 次のフレームまで待つ | その場で実行 | Play 中のみ。WebGL などスレッドが使えない環境向け |

`RuntimeOnlyAwaitCaller` と `RuntimeOnlyNoThreadAwaitCaller` は、Play 中でないとコンストラクタで `NotSupportedException` を投げます。

### 既定値

`awaitCaller` に `null`（既定）を渡した場合に使われる実装は、ロード関数によって違います。

| ロード関数 | 既定 |
| --- | --- |
| `Vrm10.LoadPathAsync` / `Vrm10.LoadBytesAsync`（VRM-1.0） | Play 中は `RuntimeOnlyAwaitCaller`、それ以外は `ImmediateCaller` |
| `VrmUtility.LoadAsync`（VRM-0.x、旧版） | `ImmediateCaller` |
| `GltfUtility.LoadAsync` | `ImmediateCaller` |

## ImmediateCaller

即時に処理します。
フレームを待たないので、ロードの処理は 1 フレームの中でまとめて実行されます。

UnityEditor や UnitTest など、Unity のフレームが進まない環境でも動くように作られています。

```cs
Vrm10Instance vrm = await Vrm10.LoadPathAsync(path, awaitCaller: new ImmediateCaller());
```

## RuntimeOnlyAwaitCaller

Unity の `yield return null` に近い動作です。
後続の処理を次のフレームに先送りします。
`Run` に渡した処理は `Task.Run` で別スレッドで実行します。

```cs
public RuntimeOnlyAwaitCaller(float timeOutInSeconds = 1f / 1000f);
```

`timeOutInSeconds` は `NextFrameIfTimedOut()` が「時間切れ」とみなす時間（秒）です。
前にフレームを待ってからこの時間が過ぎていれば次のフレームまで待ち、過ぎていなければ待たずに続けます。

:::tip[フレーム落ちを抑えたい場合はこのクラスを指定してください]

Play 中に `Vrm10` でロードする場合は既定でこのクラスが使われます。
VRM-0.x の `VrmUtility` や `GltfUtility` では既定ではないので、明示的に指定してください。

:::

:::tip[スパイクは減るがトータルで必要な時間は長くなります]

処理を複数のフレームに分けるため、1 フレームあたりの負荷は下がりますが、ロードが終わるまでの合計の時間は `ImmediateCaller` より長くなります。

:::

## RuntimeOnlyNoThreadAwaitCaller

`RuntimeOnlyAwaitCaller` と同じく後続の処理を次のフレームに先送りしますが、`Run` に渡した処理を別スレッドを使わずにその場で実行します。
WebGL などスレッドが使えない環境向けです。

```cs
public RuntimeOnlyNoThreadAwaitCaller(float timeoutInSeconds = 1f / 1000f);
```
