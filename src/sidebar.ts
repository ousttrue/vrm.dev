// サイドバーと上部メニューの定義。日英で共通に使い、ラベルだけ言語ごとに持つ。
// ページ（文字列）は新サイトの URL（urls/url-map.tsv の new。ロケールの接頭辞なし、末尾 /）。ラベルはページの title を使う。
// 旧 sidebars.ts の vrmSidebar・vrm1Sidebar などを、上部メニューの 4 区分に組み替えたもの。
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

export const sections: Section[] = [
  {
    id: 'about',
    label: { ja: 'VRM について', en: 'About VRM' },
    link: '/vrm1/',
    items: [
      {
        label: { ja: 'VRM 1.0 仕様解説', en: 'VRM 1.0 specification' },
        link: '/vrm1/',
        items: [
          '/vrm1/changed/',
          '/vrm1/meta/',
          '/vrm1/humanoid/',
          '/vrm1/expression/',
          '/vrm1/lookat_firstperson/',
          { label: { ja: 'VRMC_springBone', en: 'VRMC_springBone' }, link: '/vrm1/springbone/', items: ['/vrm1/springbone/extended_collider/'] },
          '/vrm1/emission/',
          '/vrm1/mtoon/',
          '/vrm1/constraint/',
        ],
      },
    ],
  },
  {
    id: 'univrm1',
    label: { ja: 'UniVRM の使い方（VRM-1.0）', en: 'UniVRM for VRM-1.0' },
    link: '/univrm1/',
    items: [
      '/univrm1/',
      '/univrm1/install/',
      { label: { ja: 'マテリアル', en: 'Material' }, link: '/univrm1/material/', items: [] },
      {
        label: { ja: 'VRM-1.0 を作る', en: 'Make VRM-1.0' },
        link: '/univrm1/vrm1_tutorial/',
        items: [
          '/univrm1/vrm1_tutorial/first_export_from_fbx/',
          '/univrm1/vrm1_tutorial/vrm_object/',
          '/univrm1/vrm1_tutorial/meta/',
          '/univrm1/vrm1_tutorial/expression/',
          '/univrm1/vrm1_tutorial/lookat/',
          '/univrm1/vrm1_tutorial/firstperson/',
          { label: { ja: 'SpringBone の設定', en: 'SpringBone' }, link: '/univrm1/vrm1_tutorial/springbone/', items: ['/univrm1/vrm1_tutorial/springbone/center/'] },
          '/univrm1/vrm1_tutorial/material/',
          '/univrm1/vrm1_tutorial/constraint/',
        ],
      },
      {
        label: { ja: 'VRM-0.x からの移行', en: 'Migrate from VRM-0.x' },
        link: '/univrm1/migrate_vrm0/',
        items: ['/univrm1/migrate_vrm0/feature/', '/univrm1/migrate_vrm0/migrate_editor/'],
      },
      '/univrm1/prefab/',
    ],
  },
  {
    id: 'univrm0',
    label: { ja: 'UniVRM の使い方（VRM-0.x）', en: 'UniVRM for VRM-0.x' },
    link: '',
    items: [],
  },
  {
    id: 'dev',
    label: { ja: 'UniVRM を使った開発', en: 'Developing with UniVRM' },
    link: '/api/material/urp/',
    items: [
      {
        label: { ja: 'マテリアル', en: 'Material' },
        items: ['/api/material/urp/', '/api/material/make_custom_material/IMaterialDescriptorGenerator/'],
      },
      { label: { ja: 'リリース（GitHub）', en: 'Releases (GitHub)' }, href: 'https://github.com/vrm-c/UniVRM/releases' },
    ],
  },
];

/** ページの URL（ロケールの接頭辞なし）から、それを含む区分を返す。どの区分にも無ければ undefined。 */
export function sectionOf(id: string): Section | undefined {
  const contains = (items: SidebarItem[]): boolean =>
    items.some((it) =>
      typeof it === 'string' ? it === id : 'items' in it ? it.link === id || contains(it.items) : false,
    );
  return sections.find((s) => s.link === id || contains(s.items));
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
