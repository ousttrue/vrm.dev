// サイドバーと上部メニューの定義。日英で共通に使い、ラベルだけ言語ごとに持つ。
// ページ（文字列）は新サイトの URL（urls/url-map.tsv の new。ロケールの接頭辞なし、末尾 /）。ラベルはページの title を使う。
// 旧 sidebars.ts の各サイドバーを、上部メニューの 4 区分に組み替えたもの（2026-12-16 時点。区分は仮）。
// 旧サイトでリリースノートの下にあった「Error」は、「開発(UniVRM)」に入れた。
import type { Locale } from './i18n/ui';

export type Label = Record<Locale, string>;
export type SidebarItem =
  | string
  | { label: Label; link?: string; items: SidebarItem[] }
  | { label: Label; href: string };

export interface Section {
  id: string;
  label: Label;
  /** 区分の入口の URL。上部メニューとトップページのカードのリンク先。空なら上部メニューに出さない。 */
  link: string;
  items: SidebarItem[];
}

// ラベルの簡略記法
const l = (ja: string, en: string): Label => ({ ja, en });

export const sections: Section[] = [
  {
    id: 'about',
    label: l('VRMについて', 'About VRM'),
    link: '/vrm/vrm_about/',
    items: [
      { label: l('対応アプリ（ShowCase）', 'Applications (ShowCase)'), href: '/showcase/' },
      {
        label: l('VRM とは', 'What is VRM'),
        link: '/vrm/vrm_about/',
        items: [
          '/vrm/vrm_features/',
          { label: l('モデル情報', 'Model information'), link: '/vrm/meta/', items: ['/vrm/meta/license/'] },
          '/vrm/material/',
          { label: l('glTF 詳細', 'glTF details'), items: ['/vrm/gltf/format/', '/vrm/gltf/vrm10_details/'] },
        ],
      },
      {
        label: l('VRM 1.0 仕様解説', 'VRM 1.0 specification'),
        link: '/vrm1/',
        items: [
          '/vrm1/changed/',
          '/vrm1/meta/',
          '/vrm1/humanoid/',
          '/vrm1/expression/',
          '/vrm1/lookat_firstperson/',
          { label: l('VRMC_springBone', 'VRMC_springBone'), link: '/vrm1/springbone/', items: ['/vrm1/springbone/extended_collider/'] },
          '/vrm1/emission/',
          '/vrm1/mtoon/',
          '/vrm1/constraint/',
        ],
      },
      {
        label: l('VRM アニメーション（VRMA）', 'VRM Animation (VRMA)'),
        link: '/vrma/',
        items: [
          '/vrma/univrm-vrma/vrma-import/',
          '/vrma/univrm-vrma/vrma-export/',
          // VRMA 対応アプリの一覧は ShowCase の「Vrmアニメーション」タグ（flags=2）の絞り込みに統合した
          { label: l('VRMA対応アプリ', 'VRMA applications'), href: '/showcase/?flags=2' },
          '/vrma/openxr/',
        ],
      },
    ],
  },
  {
    id: 'univrm1',
    label: l('VRM-1.0(UniVRM)', 'VRM-1.0 (UniVRM)'),
    link: '/univrm1/',
    items: [
      '/univrm1/',
      '/univrm1/install/',
      { label: l('マテリアル', 'Material'), link: '/univrm1/material/', items: [] },
      {
        label: l('VRM-1.0 を作る', 'Make VRM-1.0'),
        link: '/univrm1/vrm1_tutorial/',
        items: [
          '/univrm1/vrm1_tutorial/first_export_from_fbx/',
          '/univrm1/vrm1_tutorial/vrm_object/',
          '/univrm1/vrm1_tutorial/meta/',
          '/univrm1/vrm1_tutorial/expression/',
          '/univrm1/vrm1_tutorial/lookat/',
          '/univrm1/vrm1_tutorial/firstperson/',
          { label: l('SpringBone の設定', 'SpringBone'), link: '/univrm1/vrm1_tutorial/springbone/', items: ['/univrm1/vrm1_tutorial/springbone/center/'] },
          '/univrm1/vrm1_tutorial/material/',
          '/univrm1/vrm1_tutorial/constraint/',
        ],
      },
      {
        label: l('VRM-0.x からの移行', 'Migrate from VRM-0.x'),
        link: '/univrm1/migrate_vrm0/',
        items: ['/univrm1/migrate_vrm0/feature/', '/univrm1/migrate_vrm0/migrate_editor/'],
      },
      '/univrm1/prefab/',
    ],
  },
  {
    id: 'univrm0',
    label: l('VRM-0.X(UniVRM)', 'VRM-0.X (UniVRM)'),
    link: '/univrm/',
    items: [
      '/univrm/',
      {
        label: l('インストール', 'Install'),
        link: '/univrm/install/',
        items: ['/univrm/install/unity_version/', '/univrm/install/univrm_install/', '/univrm/install/univrm_uninstall/'],
      },
      {
        label: l('VRM を作る', 'How to make VRM'),
        link: '/vrm/how_to_make_vrm/',
        items: [
          '/vrm/how_to_make_vrm/setup_unity/',
          '/vrm/how_to_make_vrm/convert_from_humanoid_model/',
          '/vrm/how_to_make_vrm/setup_vrm/',
          '/vrm/how_to_make_vrm/vrm_behavior_confirmation/',
        ],
      },
      { label: l('エクスポート', 'Export'), items: ['/univrm/export/univrm_export/', '/univrm/export/vrm_size/'] },
      { label: l('インポート', 'Import'), items: ['/univrm/import/univrm_import/', '/univrm/import/prefab_importer_behaviour/'] },
      {
        label: l('BlendShape', 'BlendShape'),
        items: [
          '/univrm/blendshape/univrm_blendshape/',
          '/univrm/blendshape/blendshape_setup/',
          '/univrm/blendshape/univrm_bake_blendshape/',
          '/univrm/blendshape/check_blendshape_normal/',
        ],
      },
      {
        label: l('マテリアル', 'Material'),
        link: '/univrm/shaders/',
        items: ['/univrm/shaders/univrm_unlit/', '/univrm/shaders/univrm_standard/', '/univrm/shaders/shader_mtoon/'],
      },
      {
        label: l('LookAt', 'LookAt'),
        items: [
          '/univrm/lookat/univrm_lookat/',
          '/univrm/lookat/lookat_bone/',
          '/univrm/lookat/lookat_blendshape/',
          '/univrm/lookat/lookat_uv/',
        ],
      },
      { label: l('SpringBone', 'SpringBone'), items: ['/univrm/springbone/univrm_secondary/'] },
      {
        label: l('Humanoid', 'Humanoid'),
        items: ['/univrm/humanoid/humanoid_overview/', '/univrm/humanoid/base_model/', '/univrm/humanoid/meshutility_humanoid/'],
      },
      { label: l('Meta', 'Meta'), items: ['/univrm/meta/univrm_meta/'] },
      { label: l('FirstPerson', 'FirstPerson'), items: ['/univrm/firstperson/univrm_firstperson/'] },
      { label: l('プログラミング', 'Programming'), link: '/univrm/programming/', items: [] },
    ],
  },
  {
    id: 'dev',
    label: l('開発(UniVRM)', 'Development (UniVRM)'),
    link: '/vrm/vrm_development/',
    items: [
      '/vrm/vrm_development/',
      '/api/api_update/',
      { label: l('プロジェクト', 'Project'), items: ['/api/project/packages/', '/api/project/include_shaders/'] },
      {
        label: l('サンプル', 'Sample'),
        link: '/api/sample/',
        items: [
          '/api/sample/sample_install/',
          {
            label: l('vrm-1.0', 'vrm-1.0'),
            items: [
              '/vrm/how_to_view_vrm/',
              '/api/sample/vrm10/VRM10Viewer/',
              '/api/sample/vrm10/VRM10RuntimeExporterSample/',
              '/api/sample/vrm10/VRM10FirstPersonSample/',
              '/api/sample/vrm10/SimpleVrma/',
              '/api/sample/vrm10/ClothSample/',
            ],
          },
          {
            label: l('vrm-0.x', 'vrm-0.x'),
            items: [
              '/api/sample/vrm0x/SimpleViewer/',
              '/api/sample/vrm0x/RuntimeExporterSample/',
              '/api/sample/vrm0x/FirstPersonSample/',
              '/api/sample/vrm0x/AnimationBridgeSample/',
            ],
          },
        ],
      },
      {
        label: l('ランタイムインポート', 'Runtime import'),
        link: '/api/runtime-import/',
        items: [
          {
            label: l('基本', 'Basic'),
            items: ['/api/runtime-import/UniVRM10_Vrm10/', '/api/runtime-import/VRM_VrmUtility/', '/api/runtime-import/UniGLTF_GltfUtility/'],
          },
          {
            label: l('応用', 'Advanced'),
            items: ['/api/runtime-import/UniGLTF_IAwaitCaller/', '/api/runtime-import/UniGLTF_GltfData/', '/api/runtime-import/VRM_VRMData/'],
          },
          {
            label: l('インスタンス', 'Instance'),
            items: [
              '/api/runtime-import/UniGLTF_RuntimeGltfInstance/',
              '/api/runtime-import/UniVRM10_Vrm10Instance/',
              '/api/runtime-import/UniVRM10_Vrm10Runtime/',
              '/api/runtime-import/VRM_BlendShapeProxy/',
            ],
          },
        ],
      },
      {
        label: l('マテリアルとテクスチャ', 'Material & Texture'),
        items: [
          '/api/runtime-import/import_basisu/',
          '/api/material/0_96_1_use_gamma_colorspace/',
          '/api/material/0_76_texture_deserializer/',
          '/api/material/texture_manipulation/',
          '/api/material/transparent_zwrite/',
          '/gltf/emission_glow/',
          {
            label: l('URP', 'URP'),
            link: '/api/material/urp/',
            items: [
              '/api/material/make_custom_material/',
              '/api/material/make_custom_material/IMaterialDescriptorGenerator/',
              '/api/material/make_custom_material/custom_pbr/',
              '/api/material/make_custom_material/custom_mtoon/',
            ],
          },
        ],
      },
      {
        label: l('FirstPerson', 'FirstPerson'),
        items: ['/api/firstperson/first_person/', '/api/firstperson/vrm1_firstperson/', '/api/firstperson/'],
      },
      {
        label: l('SpringBone', 'SpringBone'),
        items: [
          {
            label: l('vrm-1.0', 'vrm-1.0'),
            link: '/api/springbone/vrm1/',
            items: ['/api/springbone/vrm1/IVrm10SpringBoneRuntime/', '/api/springbone/vrm1/VRMC_springBone_extended_collider/'],
          },
          {
            label: l('vrm-0.x', 'vrm-0.x'),
            link: '/api/springbone/vrm0/',
            items: ['/api/springbone/vrm0/VRM_VRMSpringBone/', '/api/springbone/vrm0/VRM_IVrm0XSpringBoneRuntime/', '/api/springbone/vrm0/jobs/'],
          },
        ],
      },
      {
        label: l('Humanoid と VRMA', 'Humanoid & VRMA'),
        link: '/api/humanoid/',
        items: [
          '/api/humanoid/useAnimator/',
          '/api/humanoid/vrm0_copy_rotation/',
          '/api/humanoid/Vrm10RuntimeControlRig/',
          '/api/humanoid/runtime_vrma/',
          '/api/humanoid/UniHumanoid/',
        ],
      },
      {
        label: l('glTF', 'glTF'),
        link: '/gltf/',
        items: [
          '/gltf/glb_import/',
          '/gltf/glb_export/',
          '/gltf/animation_exporter/',
          '/gltf/root_node/',
          '/api/gltf/0_36_update/',
          '/api/gltf/how_to_impl_extension/',
          '/api/coordinate/',
        ],
      },
      {
        label: l('その他', 'Others'),
        items: ['/gltf/mesh_utility/', '/api/mesh/bake/', '/api/editor-import/vrm0x/', '/api/editor-import/scripted_importer/'],
      },
      {
        label: l('エラー', 'Errors'),
        link: '/univrm/error/',
        items: [
          {
            label: l('エクスポート', 'Export'),
            items: [
              '/univrm/error/0_115_0_BlendshapeCollapse/',
              '/univrm/error/0_124_0_NoBoneWeight/',
              '/univrm/error/0_124_1_AvatarBuilderDupBone/',
              '/univrm/error/0_124_1_NullReferenceExceptionMeshAttachInfo/',
              '/univrm/error/0_123_0_NullMaterial/',
            ],
          },
          { label: l('SpringBone', 'SpringBone'), items: ['/univrm/error/0_123_0_CapsuleCollider/'] },
          '/univrm/error/0_100_1_multiple_scripted_importers/',
          '/univrm/error/0_124_2_could_not_include/',
          '/univrm/error/skinnedmeshrenderer_rootbone/',
          '/univrm/error/cs1061/',
          '/univrm/error/report_error/',
        ],
      },
      { label: l('リリース（GitHub）', 'Releases (GitHub)'), href: 'https://github.com/vrm-c/UniVRM/releases' },
    ],
  },
];

/** ページの URL（ロケールの接頭辞なし）から、それを含む区分を返す。
 *  サイドバーに無いページは、URL の先頭が最も長く一致するページを含む区分を返す。 */
export function sectionOf(url: string): Section | undefined {
  const contains = (items: SidebarItem[]): boolean =>
    items.some((it) =>
      typeof it === 'string' ? it === url : 'items' in it ? it.link === url || contains(it.items) : false,
    );
  const exact = sections.find((s) => s.link === url || contains(s.items));
  if (exact) return exact;
  const common = (a: string, b: string) => {
    const x = a.split('/'), y = b.split('/');
    let i = 0;
    while (i < x.length && i < y.length && x[i] === y[i]) i++;
    return i;
  };
  let best: Section | undefined;
  let bestLen = 1; // 先頭の空要素だけの一致（トップ）は数えない
  for (const s of sections) {
    for (const u of flatten(s.items)) {
      const n = common(url, u);
      if (n > bestLen) { best = s; bestLen = n; }
    }
  }
  return best;
}

/** URL がグループの入口（link）になっているとき、そのグループの直下の項目を返す（目次ページの一覧に使う）。 */
export function childrenOf(url: string): SidebarItem[] | undefined {
  const find = (items: SidebarItem[]): SidebarItem[] | undefined => {
    for (const it of items) {
      if (typeof it === 'string' || !('items' in it)) continue;
      if (it.link === url) return it.items;
      const r = find(it.items);
      if (r) return r;
    }
    return undefined;
  };
  for (const s of sections) {
    const r = find(s.items);
    if (r) return r;
  }
  return undefined;
}

/** サイドバーの並び順に、ページの URL を平らに並べる（前後のページの案内に使う）。 */
export function flatten(items: SidebarItem[]): string[] {
  const out: string[] = [];
  for (const it of items) {
    if (typeof it === 'string') out.push(it);
    else if ('items' in it) {
      if (it.link) out.push(it.link);
      out.push(...flatten(it.items));
    }
  }
  return [...new Set(out)];
}
