---
title: "centerで揺れを抑制する"
sourcePath: "docs/univrm1/vrm1_tutorial/springbone/center.md"
---
SpringBoneにはCenterというプロパティが存在し、設定することで揺れを制御することができます。

Centerは、Spring（SpringBone の揺れものの単位）ごとに設定できる、揺れの計算を行う際の相対的な原点を示すプロパティです。
正式仕様では [Center Space](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_springBone-1.0/README.ja.md#center-space) として定義されています。
Centerが設定されていない場合、SpringBoneはワールド座標の原点を基準として揺れを計算します。
アプリケーションの実装によっては、ワールド原点ではなく、シーン内の特定のオブジェクトやVRMモデルのルートを基準として揺れが計算されることがあります。

## 平行移動による揺れの抑制

![SpringBoneのCenterを設定していない場合と設定した場合の揺れ方の比較](./center_comparison.gif)

アプリケーション内でVRMモデルが平行移動した際の揺れの抑制を行うには、VRMモデルのルート位置に配置したGameObjectをCenterに設定します。

:::caution
UniVRMの仕様上、VRMモデルのルートとなるGameObjectをCenterに設定することはできません。
これは、VRMモデルのルートがglTF上ではnodeとして扱われないためです。
詳しくは、 [Root Node の仕様](/gltf/root_node/) を参照してください。
:::

VRMモデルのルート直下にCenterとなる空のGameObjectを作成します。

![モデルのルート直下にCenterとなる空のGameObjectを作成](./center_root_empty.jpg)

VRMモデルのルートにある `Vrm10Instance` コンポーネントの Inspector で `Springs` ボタンを押し、`VRM10Springs` ウィンドウを開きます。
Spring を選び、`Center` に上で作成した空のGameObjectを設定します。設定は Spring ごとに行います。
操作の詳細は [SpringBone の設定](/univrm1/vrm1_tutorial/springbone/) を参照してください。

![SpringごとのCenterに空のGameObjectを設定（旧版の画面）](./center_root_specify.jpg)

:::note[照合した版]
UniVRM v0.131.5 のソース（`Vrm10InstanceEditor.cs`、`Vrm10SpringsWindow.cs`、`Vrm10InstanceSpringBone.cs`）と照合しました。画像は旧版の画面で、v0.131.5 では Springs の一覧は `Vrm10Instance` の Inspector ではなく、`VRM10Springs` ウィンドウで編集します。
:::

## 関連ページ

- [VRMC_springBone](/vrm1/springbone/)：仕様上の Center の考え方（「Center」の節）
- [SpringBone の設定](/univrm1/vrm1_tutorial/springbone/)：Spring・Joint・Collider の設定と、「調整の順番と確認方法」
