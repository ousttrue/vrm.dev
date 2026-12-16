// サイトをドメインの直下でなくサブパス（GitHub Pages のプロジェクトサイト https://<user>.github.io/vrm.dev/ など）に
// 置くための Astro 連携。ビルドの最後に、dist/ の HTML の中の `/` で始まるサイト内の URL に base を付ける。
//
// - base は環境変数 BASE_PATH（例: /vrm.dev）。空（本番の vrm.dev）なら何もしない。
// - 対象は属性（href・src・srcset・component-url・renderer-url など）、meta refresh の url=、
//   リダイレクト HTML の location.replace("…")。`//` で始まる URL（プロトコル相対）は対象外。
// - Astro の `base` 設定は使わない。Astro が付けるのは自分の出力（/_astro/ など）だけで、
//   本文やサイドバーのリンクは自前で付ける必要があり、二通りになるため。
// - 必ず redirects() の後に置く（リダイレクト HTML も書き換えるため）。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function normalizeBase(base) {
  if (!base || base === '/') return '';
  return '/' + base.replace(/^\/+|\/+$/g, '');
}

export function prefixHtml(html, base) {
  if (!base) return html;
  const fix = (u) => (u.startsWith('/') && !u.startsWith('//') && !u.startsWith(base + '/') ? base + u : u);
  return html
    .replace(/(\s(?:href|src|component-url|renderer-url|poster|action|bundle-path)=")([^"]*)"/g, (_, a, u) => `${a}${fix(u)}"`)
    .replace(/(\ssrcset=")([^"]*)"/g, (_, a, v) => a + v.split(',').map((s) => s.replace(/^(\s*)(\S+)/, (m, sp, u) => sp + fix(u))).join(',') + '"')
    .replace(/(<meta http-equiv="refresh" content="0; url=)([^"]*)"/g, (_, a, u) => `${a}${fix(u)}"`)
    .replace(/(location\.replace\()"([^"]*)"/g, (_, a, u) => `${a}"${fix(u)}"`);
}

export default function basePath() {
  const base = normalizeBase(process.env.BASE_PATH);
  return {
    name: 'vrm-base-path',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        if (!base) return;
        const out = fileURLToPath(dir);
        const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
          .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
        let n = 0;
        for (const f of walk(out).filter((f) => f.endsWith('.html'))) {
          const s = fs.readFileSync(f, 'utf8');
          const r = prefixHtml(s, base);
          if (r !== s) { fs.writeFileSync(f, r); n++; }
        }
        logger.info(`base ${base}: rewrote ${n} HTML files`);
      },
    },
  };
}
