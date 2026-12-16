// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import vue from '@astrojs/vue';
import { satteri } from '@astrojs/markdown-satteri';
import { calloutPlugin } from './src/markdown/callout.mjs';
import { figurePlugin } from './src/markdown/figure.mjs';
import { codeTitlePlugin } from './src/markdown/code-title.mjs';
import redirects from './src/integrations/redirects.mjs';
import basePath from './src/integrations/base-path.mjs';

export default defineConfig({
  // 公開先。GitHub Pages のテスト（https://<user>.github.io/vrm.dev/）では、環境変数 SITE（https://<user>.github.io）と
  // BASE_PATH（/vrm.dev）で上書きする
  // （.github/workflows/deploy.yml）。BASE_PATH の付け足しは base-path.mjs がビルドの最後に行う。
  site: process.env.SITE || 'https://vrm.dev',
  trailingSlash: 'always',
  // redirects は urls/url-map.tsv から旧 URL のリダイレクト HTML を作る（ビルドの最後に実行）。
  // basePath は BASE_PATH があればサイト内の URL に付ける（redirects の出力も対象なので、その後に置く）。
  integrations: [mdx(), vue(), redirects(), basePath()],
  // 開発サーバーの起動中に astro.build と通信するため止める（audit/2026-12-16-astro.md）
  devToolbar: { enabled: false },
  markdown: {
    processor: satteri({
      features: { directive: true },
      mdastPlugins: [calloutPlugin, figurePlugin, codeTitlePlugin],
    }),
  },
  i18n: {
    defaultLocale: 'ja',
    locales: ['ja'], // 英訳を始めるときに 'en' を足す
    routing: { prefixDefaultLocale: false },
  },
});
