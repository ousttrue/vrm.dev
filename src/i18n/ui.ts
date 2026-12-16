// 画面上の文言。ページ本文以外の文字列は直書きせず、ここから引く。
export const locales = ['ja', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'ja';
/** 公開する言語。英訳を始めるときに 'en' を足す（astro.config.mjs の i18n.locales も合わせる）。 */
export const enabledLocales: readonly Locale[] = ['ja'];
export const localeNames: Record<Locale, string> = { ja: '日本語', en: 'English' };

export const ui = {
  ja: {
    'site.title': 'VRM',
    'site.logoAlt': 'VRM のロゴ',
    'home.tagline': 'VR向け3Dアバターファイルフォーマット',
    'home.about': '「VRM」って何？',
    'callout.note': '注記',
    'callout.tip': 'ヒント',
    'callout.caution': '注意',
    'callout.danger': '危険',
    'toc.title': 'このページの内容',
    'search.label': '検索',
    'sidebar.label': 'メニュー',
    'lang.label': '言語',
    'untranslated': 'このページはまだ翻訳されていません。日本語版を表示しています。',
    'source.label': 'ソース',
    'showcase.title': 'VRMファイルが使えるアプリケーションは？',
    'showcase.register': '登録、更新の依頼はこちらへ',
    'showcase.filters': '絞り込み',
    'showcase.tags': 'タグ',
    'showcase.platforms': 'プラットフォーム',
    'showcase.operator': 'タグをすべて含むもの（AND）',
    'showcase.search': 'アプリ名で検索',
    'showcase.count': '件',
    'showcase.noResult': '該当するアプリはありません',
    'showcase.clear': '条件をクリア',
  },
  en: {
    'site.title': 'VRM',
    'site.logoAlt': 'VRM logo',
    'home.tagline': '3D humanoid avatar file format for VR',
    'home.about': 'What is VRM?',
    'callout.note': 'Note',
    'callout.tip': 'Tip',
    'callout.caution': 'Caution',
    'callout.danger': 'Danger',
    'toc.title': 'On this page',
    'search.label': 'Search',
    'sidebar.label': 'Menu',
    'lang.label': 'Language',
    'untranslated': 'This page has not been translated yet. Showing the Japanese version.',
    'source.label': 'Source',
    'showcase.title': 'Applications that support VRM',
    'showcase.register': 'To add or update an entry, see here',
    'showcase.filters': 'Filters',
    'showcase.tags': 'Tags',
    'showcase.platforms': 'Platforms',
    'showcase.operator': 'Match all tags (AND)',
    'showcase.search': 'Search by name',
    'showcase.count': 'items',
    'showcase.noResult': 'No result',
    'showcase.clear': 'Clear filters',
  },
} as const satisfies Record<Locale, Record<string, string>>;

export type UIKey = keyof (typeof ui)['ja'];

export function t(locale: Locale, key: UIKey): string {
  return ui[locale][key] ?? ui[defaultLocale][key];
}
