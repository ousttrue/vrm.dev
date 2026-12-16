---
title: "VRアプリケーションの FirstPerson 設定による Renderer の可視制御"
sourcePath: "docs/api/firstperson/first_person.md"
---
- `isSelf==true` 自分のアバター
- `isSelf==false` 自分以外のアバター
- FP Camera: HMDと連動するカメラ
- TP Camera: それ以外のすべてのカメラ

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

:::note[照合した版]
Auto の行は UniVRM v0.131.5 の `VRM10ObjectFirstPerson.SetupAsync`（`SetupSelfRendererAsync`）と照合しました。頭を除いたメッシュが作れなかった SkinnedMeshRenderer は Both と同じ扱いになり、頭ボーンの下にある MeshRenderer は ThirdPersonOnly になります。実装の詳しい使い方は [vrm-1.0 FirstPerson](/api/firstperson/vrm1_firstperson/) を参照してください。
:::
