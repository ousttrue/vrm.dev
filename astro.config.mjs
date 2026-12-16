// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import vue from '@astrojs/vue';
import { satteri } from '@astrojs/markdown-satteri';
import { calloutPlugin } from './src/markdown/callout.mjs';
import { figurePlugin } from './src/markdown/figure.mjs';
import { codeTitlePlugin } from './src/markdown/code-title.mjs';
import redirects from './src/integrations/redirects.mjs';

export default defineConfig({
  site: 'https://vrm.dev',
  trailingSlash: 'always',
  // redirects は urls/url-map.tsv から旧 URL のリダイレクト HTML を作る（ビルドの最後に実行）
  integrations: [mdx(), vue(), redirects()],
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
