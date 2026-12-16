// ページの id・URL・言語・キーカラーの対応。
import { defaultLocale, type Locale } from '../i18n/ui';

/** id（src/content/docs からの相対パス、拡張子なし。変換スクリプトは `<URL のパス>/index` で出力する）から、ロケール接頭辞を除いた id と言語を得る。 */
export function splitLocale(id: string): { locale: Locale; baseId: string } {
  if (id === 'en' || id.startsWith('en/')) return { locale: 'en', baseId: id.slice(3) || 'index' };
  return { locale: defaultLocale, baseId: id };
}

/** ロケールを除いた id から URL を作る。`foo/index` は `foo/`。末尾は常に `/`（旧サイトと同じ）。 */
export function urlOf(baseId: string, locale: Locale = defaultLocale): string {
  const path = baseId.replace(/(^|\/)index$/, '');
  const prefix = locale === defaultLocale ? '/' : `/${locale}/`;
  return (prefix + path + '/').replace(/\/+/g, '/');
}

/** ロケールの接頭辞なしの URL（/a/b/）を、その言語の URL にする。 */
export function localizeUrl(url: string, locale: Locale = defaultLocale): string {
  return locale === defaultLocale ? url : `/${locale}${url}`;
}

/** ビルドの出力先のパス（getStaticPaths の slug）。トップは undefined。 */
export function slugOf(baseId: string, locale: Locale = defaultLocale): string | undefined {
  const url = urlOf(baseId, locale);
  return url === '/' ? undefined : url.slice(1, -1);
}

// キーカラーの区分。CLAUDE.md「配色（キーカラー）」を参照。
export type KeyColor = 'vrm1' | 'vrm0' | 'gltf' | 'other';

// 上から順に当てはめ、最初に一致したものを使う。どれにも一致しなければグレー。
const KEY_COLOR_RULES: [RegExp, KeyColor][] = [
  [/^(vrm1|vrma|univrm1)(\/|$)/, 'vrm1'],
  [/^(univrm|vrm\/how_to_make_vrm)(\/|$)/, 'vrm0'],
  [/^(gltf|api\/gltf)(\/|$)/, 'gltf'],
];

export function keyColorOf(baseId: string): KeyColor {
  return KEY_COLOR_RULES.find(([re]) => re.test(baseId))?.[1] ?? 'other';
}
