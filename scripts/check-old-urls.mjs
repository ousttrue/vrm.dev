// 旧サイトの URL（urls/url-map.tsv の old）を全件たどって、新サイトで開けるかを確かめる。
//
// 使い方:
//   node scripts/check-old-urls.mjs dist                    # ビルド結果（dist/）に対して確かめる
//   node scripts/check-old-urls.mjs https://vrm.dev         # 公開後のサイトに対して確かめる
//   node scripts/check-old-urls.mjs https://ousttrue.github.io/vrm.dev   # サブパスに置いたテスト公開
//   （BASE_PATH を付けてビルドした dist を確かめるときは、同じ BASE_PATH を環境変数で渡す）
//   ... --external                                          # サイト外への転送先（GitHub Releases など）も実在を確かめる
//
// 判定:
//   page      … その URL がページとして開けること
//   redirect  … リダイレクト HTML があり、たどった先（最大 5 回）がページとして開けること。
//                転送先が対応表の new と一致すること
//   gone      … 確かめない
// 失敗が 1 件でもあれば終了コード 1。

import fs from 'node:fs';
import path from 'node:path';
import { normalizeBase } from '../src/integrations/base-path.mjs';

const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith('--'));
const checkExternal = args.includes('--external');
if (!base) {
  console.error('usage: node scripts/check-old-urls.mjs <dist dir | https://host> [--external]');
  process.exit(1);
}
const remote = /^https?:\/\//.test(base);
// サイトを置いたサブパス（例: /vrm.dev）。リダイレクト HTML の転送先にも付いているので、比べる前に外す
const basePath = remote ? normalizeBase(new URL(base).pathname) : normalizeBase(process.env.BASE_PATH);
const stripBase = (u) => (basePath && u.startsWith(basePath + '/') ? u.slice(basePath.length) : u);
const UA = 'vrm-dev-migration-url-check';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** URL のパスの中身（HTML）を返す。無ければ null。 */
async function load(url) {
  if (remote) {
    const res = await fetch(new URL(basePath + encodeURI(url), base), { headers: { 'user-agent': UA } });
    await sleep(100);
    return res.ok ? await res.text() : null;
  }
  const p = decodeURI(url.split(/[?#]/)[0]); // dist ではクエリと # を無視してファイルを探す
  const file = path.join(base, p.endsWith('/') ? p + 'index.html' : p);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

const refreshTarget = (html) => {
  const u = html.match(/<meta http-equiv="refresh" content="0; url=([^"]+)">/)?.[1]?.replace(/&amp;/g, '&');
  return u && stripBase(u);
};

const [header, ...lines] = fs.readFileSync('urls/url-map.tsv', 'utf8').trim().split('\n');
const keys = header.split('\t');
const rows = lines.map((l) => Object.fromEntries(l.split('\t').map((v, i) => [keys[i], v ?? ''])));

const failures = [];
const external = new Set();
let checked = 0;
for (const row of rows) {
  if (row.action === 'gone') continue;
  checked++;
  let url = row.old;
  let html = await load(url);
  if (html === null) { failures.push(`${row.old}: not found`); continue; }
  if (row.action === 'page') {
    if (refreshTarget(html)) failures.push(`${row.old}: expected a page but got a redirect`);
    continue;
  }
  // redirect。転送先が自分自身（英語版の旧 URL に英語版のページがある場合）なら、ページとして開ければよい
  if (row.new === row.old && !refreshTarget(html)) continue;
  let hops = 0;
  let first = null;
  let target;
  while ((target = refreshTarget(html)) && hops < 5) {
    first ??= target;
    hops++;
    if (/^https?:\/\//.test(target)) { external.add(target); html = ''; break; }
    url = target;
    html = await load(url);
    if (html === null) break;
  }
  if (first !== row.new) failures.push(`${row.old}: redirects to ${first ?? '(nothing)'}, expected ${row.new}`);
  else if (html === null) failures.push(`${row.old}: redirect target ${url} not found`);
  else if (hops >= 5) failures.push(`${row.old}: too many redirects`);
}

if (checkExternal) {
  for (const u of external) {
    const res = await fetch(u, { method: 'HEAD', redirect: 'follow', headers: { 'user-agent': UA } }).catch((e) => ({ status: e.message }));
    if (res.status !== 200) failures.push(`external ${u}: ${res.status}`);
    await sleep(200);
  }
}

console.log(`checked ${checked} old URLs (${rows.length - checked} gone skipped)` + (checkExternal ? `, ${external.size} external targets` : ''));
if (failures.length) {
  console.log(`${failures.length} failures:\n  ` + failures.join('\n  '));
  process.exit(1);
}
console.log('all OK');
