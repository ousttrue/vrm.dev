// 公開中の旧サイト（https://vrm.dev 、英語版 https://vrm.dev/en/）の URL を全部集める。
//
// 使い方:
//   node scripts/crawl-old-site.mjs <旧リポジトリのパス> <出力フォルダ>
//
// 集め方:
//   1. sitemap.xml（日本語・英語）の URL を起点にする。sitemap は /tags/ 以下を含まないので、
//   2. 各ページを取得し、ページ内の同じサイトへのリンク（href）をたどって追加する。
//   3. 旧リポジトリの frontmatter の aliases（旧々 URL）と、docusaurus.config.ts のリダイレクト元も加える。
//   各 URL の HTTP ステータスと、どこから見つけたかを記録する。リダイレクトは追わずに記録だけする。
//
// 出力:
//   old-urls.tsv       url / status / kind / found_from（1 行 1 URL、url の昇順）
//   sitemap-ja.xml, sitemap-en.xml   取得した sitemap の写し

import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = 'https://vrm.dev';
const SITEMAPS = { ja: `${ORIGIN}/sitemap.xml`, en: `${ORIGIN}/en/sitemap.xml` };
const CONCURRENCY = 4;
const DELAY_MS = 150;
const UA = 'vrm-dev-migration-url-check';

const [oldRepo, outDir] = process.argv.slice(2);
if (!oldRepo || !outDir) {
  console.error('usage: node scripts/crawl-old-site.mjs <old repo> <out dir>');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** サイト内の URL をパス（+ クエリ）に正規化する。サイト外や、ページでないものは null。 */
function normalize(href, base) {
  let u;
  try { u = new URL(href, base); } catch { return null; }
  if (u.origin !== ORIGIN) return null;
  if (!/^https?:$/.test(u.protocol)) return null;
  u.hash = '';
  const p = decodeURI(u.pathname);
  // 画像・スクリプト・検索索引などは対象外（static/ のファイル一覧は別に作る）
  if (/\.(png|jpe?g|gif|svg|webp|ico|css|js|json|xml|txt|woff2?|ttf|zip|vrm|glb|unitypackage|mp4|pdf)$/i.test(p)) return null;
  return p + u.search;
}

// --- 3. 旧リポジトリから aliases とリダイレクト元を集める
function readAliases() {
  const out = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : /\.mdx?$/.test(e.name) ? [path.join(d, e.name)] : []);
  for (const dir of ['docs', 'blog']) {
    for (const f of walk(path.join(oldRepo, dir))) {
      const m = fs.readFileSync(f, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!m) continue;
      // aliases: ["/a/", "/b/"]  /  aliases: [ 改行 "/a/", 改行 ]  /  aliases: 改行 - /a/
      const a = m[1].match(/^aliases:\s*(\[[\s\S]*?\]|\n(?:\s+-\s+.*\n?)+)/m);
      if (!a) continue;
      const items = a[1].startsWith('[')
        ? [...a[1].matchAll(/["']([^"']+)["']/g)].map((x) => x[1])
        : [...a[1].matchAll(/-\s+["']?([^"'\n]+)["']?/g)].map((x) => x[1].trim());
      const rel = path.relative(oldRepo, f).replaceAll('\\', '/');
      for (const it of items) out.push({ url: it, from: `alias:${rel}` });
    }
  }
  const cfg = fs.readFileSync(path.join(oldRepo, 'docusaurus.config.ts'), 'utf8');
  for (const m of cfg.matchAll(/from:\s*["']([^"']+)["']/g)) out.push({ url: m[1], from: 'redirect:docusaurus.config.ts' });
  return out;
}

// --- 本体
const found = new Map(); // url -> { kind, from }
const queue = [];
function add(url, kind, from) {
  if (!url || found.has(url)) return;
  found.set(url, { kind, from });
  queue.push(url);
}

for (const [lang, sm] of Object.entries(SITEMAPS)) {
  const res = await fetch(sm, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`${sm}: ${res.status}`);
  const xml = await res.text();
  fs.writeFileSync(path.join(outDir, `sitemap-${lang}.xml`), xml);
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) add(normalize(m[1], ORIGIN), 'sitemap', `sitemap-${lang}`);
}
for (const { url, from } of readAliases()) add(normalize(url, ORIGIN), from.split(':')[0], from);

const result = new Map(); // url -> status
let done = 0;
async function worker() {
  while (queue.length) {
    const url = queue.shift();
    let status;
    let body = '';
    try {
      const res = await fetch(ORIGIN + encodeURI(url), { redirect: 'manual', headers: { 'user-agent': UA } });
      status = res.status;
      if (status === 200 && (res.headers.get('content-type') ?? '').includes('text/html')) body = await res.text();
      else await res.arrayBuffer().catch(() => {});
    } catch (e) {
      status = `error:${e.cause?.code ?? e.message}`;
    }
    result.set(url, status);
    for (const m of body.matchAll(/href="([^"]+)"/g)) add(normalize(m[1].replaceAll('&amp;', '&'), ORIGIN + url), 'link', url);
    if (++done % 50 === 0) console.log(`${done} fetched, ${queue.length} queued`);
    await sleep(DELAY_MS);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

const rows = [...found].map(([url, { kind, from }]) => [url, result.get(url), kind, from]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
fs.writeFileSync(path.join(outDir, 'old-urls.tsv'), ['url\tstatus\tkind\tfound_from', ...rows.map((r) => r.join('\t'))].join('\n') + '\n');

const byStatus = {};
for (const r of rows) byStatus[r[1]] = (byStatus[r[1]] ?? 0) + 1;
const byKind = {};
for (const r of rows) byKind[r[2]] = (byKind[r[2]] ?? 0) + 1;
console.log('total', rows.length, 'status', byStatus, 'kind', byKind);
