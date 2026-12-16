// URL 対応表（urls/url-map.tsv）の action が redirect の行から、「移動先へ飛ばすだけの HTML」を
// ビルドの最後（astro:build:done）に dist/ へ書き出す Astro 連携。
//
// - 旧 URL が `/a/b/` なら dist/a/b/index.html、`/a/b.html` のようなファイル名ならそのファイルを作る。
// - 転送は <meta http-equiv="refresh"> と location.replace の両方で行う。後者は URL の #… を引き継ぐため。
// - 同じ場所に本物のページがあるときはページを優先する。/en/ 以下は、英訳（または未翻訳のお知らせ付きページ）が
//   できたら転送より優先されるべきなので黙って飛ばし、それ以外は対応表の誤りとしてビルドを失敗させる。
// - サイト内への転送は、転送先のページが dist/ に実在することを確かめる。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeBase } from './base-path.mjs';

const escapeAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function readRedirects(mapFile) {
  const [header, ...lines] = fs.readFileSync(mapFile, 'utf8').trim().split('\n');
  const keys = header.split('\t');
  return lines
    .map((l) => Object.fromEntries(l.split('\t').map((v, i) => [keys[i], v ?? ''])))
    .filter((r) => r.action === 'redirect');
}

function html(target, site) {
  // canonical は絶対 URL なので、base-path.mjs の書き換えの対象外。ここで BASE_PATH を付ける
  const abs = /^https?:\/\//.test(target) ? target : new URL(normalizeBase(process.env.BASE_PATH) + target, site).href;
  const t = escapeAttr(target);
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>移動しました</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${escapeAttr(abs)}">
<meta http-equiv="refresh" content="0; url=${t}">
<script>location.replace(${JSON.stringify(target)} + location.hash)</script>
</head>
<body>
<p>このページは移動しました。<a href="${t}">${t}</a></p>
</body>
</html>
`;
}

/** @param {{ mapFile?: string }} [options] */
export default function redirects(options = {}) {
  const mapFile = options.mapFile ?? 'urls/url-map.tsv';
  let site = 'https://vrm.dev';
  return {
    name: 'vrm-redirects',
    hooks: {
      'astro:config:done': ({ config }) => {
        if (config.site) site = config.site;
      },
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const fileOf = (url) => path.join(out, decodeURI(url).endsWith('/') ? decodeURI(url) + 'index.html' : decodeURI(url));
        let written = 0, skipped = 0;
        const errors = [];
        for (const { old, new: target } of readRedirects(mapFile)) {
          if (!target) { errors.push(`${old}: redirect without target`); continue; }
          // 転送先にはクエリや # を付けてよい（例 /showcase/?flags=2）。存在の確認はパスの部分だけで行う
          if (!/^https?:\/\//.test(target) && !fs.existsSync(fileOf(target.split(/[?#]/)[0]))) {
            errors.push(`${old}: target ${target} does not exist`);
            continue;
          }
          const file = fileOf(old);
          if (fs.existsSync(file)) {
            if (old.startsWith('/en/')) { skipped++; continue; }
            errors.push(`${old}: a page already exists at this path`);
            continue;
          }
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, html(target, site));
          written++;
        }
        if (errors.length) throw new Error(`url-map.tsv redirect errors:\n  ${errors.join('\n  ')}`);
        logger.info(`${written} redirect pages written` + (skipped ? `, ${skipped} skipped (page exists under /en/)` : ''));
      },
    },
  };
}
