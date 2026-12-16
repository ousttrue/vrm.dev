// 英訳ページ（src/content/docs/en/**）のリンクと画像のパスを、英語版向けに直す。
//
//   node scripts/localize-en.mjs [dist]
//
// 訳すときは、リンクの URL と画像のパスを日本語ページのまま残し、見出しの数・レベル・順序を日本語ページと同じにする。
// このスクリプトはそれを前提に、次の 3 つを行う（何度実行しても同じ結果になる）。
// 1. 相対パスの画像・リンク（./x.png など）：英語ページの場所に無ければ、日本語ページのフォルダのファイルを指す相対パスにする。
// 2. サイト内のリンク（/vrm1/... など）：/en/ を付ける（/images/ など public/ のファイルは除く）。
// 3. アンカー（#日本語の見出し）：dist を渡すと、ビルド結果の日本語ページと英語ページの見出しの id を順番で対応付けて置き換える。
//    英訳の無いページへのアンカーは、日本語の内容が表示されるのでそのまま。
// 3 では、URL 対応表（英語版の旧 URL の転送先）のアンカーも直す。
// 4. 公式仕様（vrm-c/vrm-specification）の *.ja.md へのリンクは *.md（英語）にする。
// 3 のために、ビルド → このスクリプト（dist 付き）→ もう一度ビルド、の順で使う。
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const docs = path.join(root, 'src/content/docs');
const enRoot = path.join(docs, 'en');
const dist = process.argv[2] ? path.resolve(process.argv[2]) : undefined;

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const enFiles = fs.existsSync(enRoot) ? walk(enRoot).filter((f) => /[\\/]index\.mdx?$/.test(f)) : [];
const toPosix = (p) => p.split(path.sep).join('/');

/** ページの URL（/a/b/、ロケールなし）から、英訳があるか。 */
const translated = new Set(enFiles.map((f) => '/' + toPosix(path.relative(enRoot, path.dirname(f))) + '/').map((u) => u.replace(/^\/\/$/, '/')));

/** dist の HTML から、本文の見出しの id を順に取り出す。 */
const idsCache = new Map();
function headingIds(url) {
  if (!dist) return undefined;
  if (idsCache.has(url)) return idsCache.get(url);
  const f = path.join(dist, decodeURI(url), 'index.html');
  const ids = fs.existsSync(f) ? [...fs.readFileSync(f, 'utf8').matchAll(/<h[2-6][^>]*\bid="([^"]+)"/g)].map((m) => m[1]) : undefined;
  idsCache.set(url, ids);
  return ids;
}

function mapAnchor(pageUrl, anchor, warn) {
  if (!translated.has(pageUrl)) return anchor;
  const ja = headingIds(pageUrl);
  const en = headingIds('/en' + pageUrl);
  if (!ja || !en) return anchor;
  const a = decodeURIComponent(anchor);
  if (en.includes(a)) return anchor;
  const i = ja.indexOf(a);
  if (i < 0) { warn(`見出しが見つからないアンカー ${pageUrl}#${a}`); return anchor; }
  if (ja.length !== en.length) { warn(`見出しの数が違う ${pageUrl}（日本語 ${ja.length}、英語 ${en.length}）`); return anchor; }
  return en[i];
}

let changed = 0;
for (const file of enFiles) {
  const enDir = path.dirname(file);
  const jaDir = path.join(docs, path.relative(enRoot, enDir));
  const pageUrl = ('/' + toPosix(path.relative(enRoot, enDir)) + '/').replace(/^\/\/$/, '/');
  const warn = (m) => console.warn(`${toPosix(path.relative(root, file))}: ${m}`);
  const src = fs.readFileSync(file, 'utf8');

  const fix = (target) => {
    // 公式仕様の日本語版 README は英語版にする
    if (/^https:\/\/github\.com\/vrm-c\/vrm-specification\//.test(target)) return target.replace(/\.ja\.md(?=$|[?#])/, ".md");
    if (/^[a-z]+:/i.test(target)) return target; // http:、mailto: など
    if (target.startsWith('#')) return '#' + mapAnchor(pageUrl, target.slice(1), warn);
    if (!target.startsWith('/')) {
      // 相対パス：英語ページの場所に無ければ、日本語ページのフォルダを指す
      const [p, rest = ''] = target.split(/(?=[?#])/);
      if (fs.existsSync(path.resolve(enDir, decodeURI(p)))) return target;
      const ja = path.resolve(jaDir, decodeURI(p));
      if (!fs.existsSync(ja)) { warn(`相対パスのファイルが無い ${target}`); return target; }
      return toPosix(path.relative(enDir, ja)) + rest;
    }
    const m = target.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
    let [, p, q = '', h = ''] = m;
    if (p.startsWith('/en/') || p === '/en') return h ? p + q + '#' + mapAnchor(p.slice(3), h.slice(1), warn) : target;
    if (fs.existsSync(path.join(root, 'public', decodeURI(p))) && !p.endsWith('/')) return target; // public/ のファイル
    if (/^\/(images|licenses|favicons|pagefind)\//.test(p)) return target;
    if (h) h = '#' + mapAnchor(p, h.slice(1), warn);
    return '/en' + p + q + h;
  };

  // 本文（コードブロックの外）だけを書き換える
  const parts = src.split(/(^(?:```|~~~)[^\n]*\n[\s\S]*?^(?:```|~~~)[ \t]*$)/m);
  const out = parts
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part
            .replace(/(\]\()(<[^>]+>|[^)\s]+)((?:\s+"[^"]*")?\))/g, (_, a, t, b) => {
              const bare = t.startsWith('<') ? t.slice(1, -1) : t;
              const f = fix(bare);
              return a + (t.startsWith('<') ? `<${f}>` : f) + b;
            })
            .replace(/(\b(?:href|src)=")([^"]+)(")/g, (_, a, t, b) => a + fix(t) + b),
    )
    .join('');
  if (out !== src) {
    fs.writeFileSync(file, out);
    changed++;
  }
}
// URL 対応表の、英語版の旧 URL の転送先のアンカーも英語の見出しにする
let mapChanged = 0;
if (dist) {
  const tsv = path.join(root, 'urls/url-map.tsv');
  const lines = fs.readFileSync(tsv, 'utf8').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const c = lines[i].split('\t');
    if (c.length < 6 || c[1] !== 'redirect' || !c[2].startsWith('/en/') || !c[2].includes('#')) continue;
    const [p, h] = c[2].split('#');
    const to = `${p}#${mapAnchor(p.slice(3), h, (m) => console.warn(`urls/url-map.tsv ${c[0]}: ${m}`))}`;
    if (to !== c[2]) { c[2] = to; lines[i] = c.join('\t'); mapChanged++; }
  }
  if (mapChanged) fs.writeFileSync(tsv, lines.join('\n'));
}
console.log(`英訳ページ ${enFiles.length} 件のうち ${changed} 件、URL 対応表の ${mapChanged} 行を直した${dist ? '' : '（dist を渡していないのでアンカーは直していない）'}`);
