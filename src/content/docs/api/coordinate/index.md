---
title: "座標系の変換"
sourcePath: "docs/api/coordinate.md"
---
Unity と glTF・VRM は座標系が違うため、UniVRM はインポート・エクスポートのたびに座標を変換しています。
このページでは、まず座標系の違いを整理し、次に UniVRM がどの軸を反転しているか、位置・回転・行列をどう変換するかを説明します。

:::note[照合した版]
このページのコードと動作は UniVRM `v0.131.5` のソース（`Packages/UniGLTF/Runtime/Extensions/UnityExtensions.cs`、`Packages/UniGLTF/Runtime/UniGLTF/IO/Axes.cs` など）で確認しています。
:::

## 座標系の違い

「右」「前」は、モデルから見た向きです（モデルが向いている方向が「前」）。

|       | 右 | 上 | 前 | 掌性 | UV 原点 |
|-------|----|----|----|------|---------|
| Unity | +X | +Y | +Z | 左手 | 左下 |
| VRM-1.0 | -X | +Y | +Z | 右手 | 左上 |
| VRM-0.x（旧版） | +X | +Y | -Z | 右手 | 左上 |

- VRM-1.0 のモデルは +Z の方向を向いて立ちます（[VRM 1.0 の T-Pose の定義](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/tpose.ja.md)）。モデルの左手が +X 側にあるので、モデルから見た右は -X です。
- VRM-0.x のモデルは -Z の方向を向きます（[VRM 0.x の仕様](https://github.com/vrm-c/vrm-specification/blob/master/specification/0.0/README.ja.md)）。
- glTF は右手系・+Y が上で、単位はメートルです（[glTF 2.0 の Coordinate System and Units](https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#coordinate-system-and-units)）。VRM はこれに従います。

## UniVRM が反転する軸

右手系と左手系の変換は、どれか 1 つの軸を反転すれば済みます。
どの軸を反転するかは glTF 自体では決まっておらず、UniVRM が形式ごとに選んでいます。
UniVRM では、反転する軸を `UniGLTF.Axes`（`Z` または `X`）で表します。

| 形式 | 反転する軸 | 結果 |
| --- | --- | --- |
| VRM-1.0（`.vrm`） | X | VRM-1.0 で +Z を向いたモデルは、Unity でも +Z を向く |
| VRM Animation（`.vrma`） | X | VRM-1.0 と同じ |
| VRM-0.x（`.vrm`、旧版） | Z | VRM-0.x で -Z を向いたモデルは、Unity では +Z を向く |
| glTF（`.glb` / `.gltf`、UniGLTF） | 既定は Z。X も選べる | 下の「glTF の場合」を参照 |

- VRM-1.0 のインポートは常に X 反転です（`Vrm10Importer` は `new ImporterContextSettings(false, Axes.X)` で動作します）。エクスポートも X 反転です。
- VRM Animation も、インポート（`VrmAnimationImporter`）とエクスポート（`VrmAnimationExporter`）の両方で X 反転です。
- VRM-0.x は Z 反転です。`VRMExporter` は、エクスポート設定の反転軸が `Z` でないと警告を出します。
- VRM-0.x のファイルを VRM-1.0 としてロードする（マイグレーションする）場合は、VRM-0.x の座標系から VRM-1.0 の座標系に変換してからロードします（`Packages/VRM10/Runtime/Migration/MigrationVrm.cs`）。

### glTF の場合

UniGLTF で glTF をインポート・エクスポートするときの反転軸は、既定では `Z` です。次の箇所で変えられます。

- Editor の既定値：`Edit` - `Preferences` - `UniGLTF` の `Default Invert axis`。glb / glTF のインポートとエクスポートの既定値になります。
- glb / glTF のアセットごと：ScriptedImporter の反転軸（`Default` / `Z` / `X`）。`Default` のときは上の既定値を使います。
- ランタイムのインポート：`ImporterContext` に渡す `ImporterContextSettings` の `invertAxis`。省略すると `Axes.Z` です。
- エクスポート：`GltfExportSettings.InverseAxis`（既定は `Axes.Z`）。

```cs
using UniGLTF;

// X 反転で glb をランタイムロードする
using (GltfData data = new AutoGltfFileParser(path).Parse())
using (var loader = new ImporterContext(data, settings: new ImporterContextSettings(invertAxis: Axes.X)))
{
    RuntimeGltfInstance instance = await loader.LoadAsync(new RuntimeOnlyAwaitCaller());
}
```

`GltfUtility.LoadAsync` は `ImporterContextSettings` を指定できないので、常に既定の `Z` 反転になります。

## 変換の具体例

UniVRM は、`UnityExtensions.cs` の拡張メソッド `ReverseX` / `ReverseZ` で変換しています。
同じ処理を `IAxisInverter`（`Axes.X.Create()` / `Axes.Z.Create()` で作る）経由でも呼べます。

反転は自分自身が逆変換です。Unity → VRM と VRM → Unity は同じ関数で変換できます。

### 位置・方向（Vector3）

位置だけでなく、法線や方向ベクトルも同じように変換します。

```cs
public static Vector3 ReverseX(this Vector3 v)
{
    return new Vector3(-v.x, v.y, v.z);
}

public static Vector3 ReverseZ(this Vector3 v)
{
    return new Vector3(v.x, v.y, -v.z);
}
```

| Unity | VRM-1.0（X 反転） | VRM-0.x（Z 反転） |
| --- | --- | --- |
| (1, 2, 3) | (-1, 2, 3) | (1, 2, -3) |

### 回転（Quaternion）

回転軸を反転し、回転の向き（角度の符号）を逆にします。

```cs
public static Quaternion ReverseX(this Quaternion q)
{
    float angle;
    Vector3 axis;
    q.ToAngleAxis(out angle, out axis);
    return Quaternion.AngleAxis(-angle, ReverseX(axis));
}

public static Quaternion ReverseZ(this Quaternion q)
{
    float angle;
    Vector3 axis;
    q.ToAngleAxis(out angle, out axis);
    return Quaternion.AngleAxis(-angle, ReverseZ(axis));
}
```

成分で書くと、次の計算と同じ結果になります。

| | 成分 (x, y, z, w) |
| --- | --- |
| Unity | (x, y, z, w) |
| X 反転（VRM-1.0） | (x, -y, -z, w) |
| Z 反転（VRM-0.x） | (-x, -y, z, w) |

例：Unity で Y 軸まわりに 90 度回す回転は、X 反転でも Z 反転でも Y 軸まわりに -90 度回す回転になります。

```cs
var q = Quaternion.Euler(0, 90, 0);
var vrm1 = q.ReverseX(); // Quaternion.Euler(0, -90, 0) と同じ回転
```

### 行列（Matrix4x4）

位置・回転・スケールに分解し、位置と回転を反転してから組み立て直します。スケールはそのまま使います。
スキンメッシュの bindposes（glTF の `inverseBindMatrices`）の変換に使われています。

```cs
public static Matrix4x4 ReverseX(this Matrix4x4 m)
{
    m.SetTRS(m.ExtractPosition().ReverseX(), m.ExtractRotation().ReverseX(), m.ExtractScale());
    return m;
}

public static Matrix4x4 ReverseZ(this Matrix4x4 m)
{
    m.SetTRS(m.ExtractPosition().ReverseZ(), m.ExtractRotation().ReverseZ(), m.ExtractScale());
    return m;
}
```

:::caution[スケールを含む行列]

- 各軸に正のスケールが掛かった行列（平行移動・回転・スケールの組み合わせ）は、この方法で正しく変換できます。
- `ExtractScale` は各列の長さをスケールとして取り出すため、スケールは常に正の値になります。負のスケール（鏡像）を含む行列は、このままでは正しく変換できません。
- せん断を含む行列も、平行移動・回転・スケールに分解できないため正しく変換できません。

:::

## インポート・エクスポートで変換されるもの

- ノード：各ノードのワールド位置と回転を反転します（`NodeImporter.FixCoordinate`）。ノードのスケールは変換しません。
- メッシュ：頂点の位置・法線と、モーフターゲット（BlendShape）を反転します。
- 三角形の頂点の並び順（表裏）を入れ替えます。
- スキン：bindposes を行列として反転します。
- VRM-1.0 の拡張の値：視線の `offsetFromHeadBone`、SpringBone の重力の向き・コライダーの位置、Constraint の軸なども X 反転します。

## UV

UV の V を反転します。

```cs
public static Vector2 ReverseUV(this Vector2 v)
{
    return new Vector2(v.x, 1.0f - v.y);
}
```
