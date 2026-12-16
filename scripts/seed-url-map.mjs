// URL 対応表（urls/url-map.tsv）の初版を作る。一度だけ使う下書き用のスクリプトで、
// 作った後の対応表は手で直していく。既にファイルがあるときは --force を付けないと上書きしない。
//
// 使い方:
//   node scripts/seed-url-map.mjs <旧リポジトリのパス> [--force]
//
// 入力: urls/old-urls.tsv（scripts/crawl-old-site.mjs の出力）、旧リポジトリの docs/
// 出力: urls/url-map.tsv
//
// 列:
//   old     旧 URL のパス
//   action  page      … 新サイトのページになる（new がその URL、source が変換元）
//           redirect  … new へ転送する（new はサイト内のパスか、外部の URL）
//           gone      … 何もしない（旧サイトでも 404 だったリンク切れなど）
//           undecided … まだ決めていない（note に論点）
//   new     新 URL（サイト内は / 始まり、末尾 /）
//   source  変換元（旧リポジトリからの相対パス）。action が page のときだけ
//   title   ページのタイトルを手で決めるとき（空なら本文の見出しから作る）。action が page のときだけ
//   note    補足
//
// 初版の方針（CLAUDE.md の決定事項に従う）:
//   - ドキュメントのページは、新 URL を旧 URL と同じにする（メニューの区分とは切り離す）。
//   - リリースノートは GitHub Releases へ、blog はトップへ転送する。
//   - 英語版（/en/…）は、英訳を始めるまで日本語の対応ページへ転送する。
//   - aliases（旧々 URL）は、そのページの新 URL へ転送する。

import fs from 'node:fs';
import path from 'node:path';

const [oldRepo, ...flags] = process.argv.slice(2);
if (!oldRepo) {
  console.error('usage: node scripts/seed-url-map.mjs <old repo> [--force]');
  process.exit(1);
}
const OUT = 'urls/url-map.tsv';
if (fs.existsSync(OUT) && !flags.includes('--force')) {
  console.error(`${OUT} already exists. Edit it by hand, or pass --force to overwrite.`);
  process.exit(1);
}

const RELEASES = 'https://github.com/vrm-c/UniVRM/releases';

// 旧 docs のファイル → 旧 URL（Docusaurus：routeBasePath '/'、trailingSlash true）。
// Docusaurus は index.md と、フォルダと同じ名前のファイル（api/firstperson/firstperson.md）をフォルダの URL にする。
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : /\.mdx?$/.test(e.name) ? [path.join(d, e.name)] : []);
const docUrlToSource = new Map();
for (const f of walk(path.join(oldRepo, 'docs'))) {
  const rel = path.relative(oldRepo, f).replaceAll('\\', '/');
  const id = rel.replace(/^docs\//, '').replace(/\.mdx?$/, '');
  const parts = id.split('/');
  const isIndex = parts.at(-1) === 'index' || (parts.length > 1 && parts.at(-1).toLowerCase() === parts.at(-2).toLowerCase());
  const dir = isIndex ? parts.slice(0, -1).join('/') : id;
  docUrlToSource.set(('/' + dir + '/').replace(/\/+/g, '/'), rel);
}
const sourceToUrl = new Map([...docUrlToSource].map(([u, s]) => [s, u]));

const rows = fs.readFileSync('urls/old-urls.tsv', 'utf8').trim().split('\n').slice(1)
  .map((l) => { const [url, status, kind, from] = l.split('\t'); return { url, status, kind, from }; });

const out = [];
const emit = (old, action, nw = '', source = '', note = '') => out.push({ old, action, new: nw, source, title: '', note });

// 英語版にしか無いページ（旧 vrm.dev.en にだけあるもの）の転送先
const EN_ONLY = {
  '/en/site/vrm_application/': ['/showcase/', '英語版だけのページ（ShowCase への登録方法）'],
  '/en/vrm/vrm_applications/': ['/showcase/', '英語版だけのページ（対応アプリ一覧の旧ページ）'],
  '/en/vrm/': ['/', '英語版だけのページ（vrm/ の目次）'],
  '/en/api/spring/spring_and_scaling/': ['', '英語版だけのページ（SpringBone の実装一覧）。日本語版に対応するページが無い'],
};

for (const { url, status, kind, from } of rows) {
  if (url.includes('?')) continue; // クエリ付きはクエリ無しのページと同じ（静的サイトではクエリで別ページにならない）
  // `foo/index.html` は `foo/` と同じファイルなので行を作らない（作るとページをリダイレクトで上書きしてしまう）
  if (url.endsWith('/index.html') && !/^(\/en)?\/licenses\//.test(url)) continue;
  if (url.startsWith('/licenses/')) { emit(url, 'page', url, 'static' + url, '旧 static/ のファイル。public/ に同じパスで置く'); continue; }
  if (url.startsWith('/en/licenses/')) { emit(url, 'redirect', url.slice(3), '', '英語版。static のファイルへ転送'); continue; }
  if (EN_ONLY[url]) { const [nw, note] = EN_ONLY[url]; emit(url, nw ? 'redirect' : 'undecided', nw, '', note); continue; }

  // aliases：そのページの新 URL へ
  if (kind === 'alias') {
    const src = from.replace(/^alias:/, '');
    emit(url, 'redirect', sourceToUrl.get(src) ?? '', '', `alias of ${src}（旧サイトでは ${status}）`);
    continue;
  }
  if (kind === 'redirect') { emit(url, 'redirect', '/showcase/', '', 'docusaurus.config.ts のリダイレクト'); continue; }
  if (status !== '200') { emit(url, 'gone', '', '', `旧サイトでも ${status}（${kind}: ${from}）`); continue; }

  const en = url === '/en/' || url.startsWith('/en/');
  const p = en ? url.slice(3) || '/' : url;
  const ja = (target) => (en ? `英語版。英訳を始めるまで日本語ページへ転送` : '') || target;

  // リリースノート
  let m;
  if ((m = p.match(/^\/release\/\d+\/(v[^/]+)\/$/))) {
    const tag = m[1];
    if (/^v_next/.test(tag)) emit(url, 'redirect', `${RELEASES}`, '', '未リリース分の下書き');
    else emit(url, 'redirect', `${RELEASES}/tag/${tag}`, '', en ? '英語版のリリースノート' : 'リリースノート');
    continue;
  }
  if (/^\/release\/\d+\/$/.test(p) || p === '/release/') { emit(url, 'redirect', RELEASES, '', 'リリースノートの一覧'); continue; }
  if (/^\/release\/[^/]+\/$/.test(p)) {
    // how_to_release、how_to_translation、unitypackage（リリースノートではないが docs/release/ にあるページ）
    const src = docUrlToSource.get(p);
    emit(url, 'undecided', p, src ?? '', `docs/release/ 内のリリースノート以外のページ。移すか決める${en ? '（英語版）' : ''}`);
    continue;
  }
  if (p === '/blog/' || p.startsWith('/blog/')) { emit(url, 'redirect', '/', '', en ? '英語版の blog' : 'blog は移行しない'); continue; }
  if (p === '/tags/' || p.startsWith('/tags/')) { emit(url, 'undecided', '/', '', `タグのページ。新サイトにタグは無い${en ? '（英語版）' : ''}`); continue; }
  if (p === '/search/') { emit(url, 'redirect', '/', '', '旧検索ページ。新サイトの検索はヘッダーにある'); continue; }
  if (p === '/markdown-page/') { emit(url, 'redirect', '/', '', 'Docusaurus の見本ページ'); continue; }
  if (p === '/showcase/') { emit(url, en ? 'redirect' : 'page', '/showcase/', en ? '' : 'src/data/users.ts', ja('ShowCase')); continue; }
  if (p === '/') { emit(url, en ? 'redirect' : 'page', '/', en ? '' : 'src/pages/index.tsx', ja('トップページ')); continue; }

  const src = docUrlToSource.get(p);
  if (src) {
    if (en) emit(url, 'redirect', p, '', ja(''));
    else emit(url, 'page', p, src);
    continue;
  }
  emit(url, 'undecided', '', '', `旧リポジトリの docs/ に対応するファイルが見つからない${en ? '（英語版）' : ''}`);
}

// 旧 docs にあるのに公開中の一覧に無いページ（リンクされていない、下書きなど）
const seen = new Set(out.map((r) => r.source).filter(Boolean));
for (const [u, src] of docUrlToSource) {
  if (seen.has(src) || src.startsWith('docs/release/')) continue;
  if (out.some((r) => r.old === u)) continue;
  emit(u, 'page', u, src, '旧サイトの公開中の一覧に無かった（sitemap にもリンクにも無い）');
}

out.sort((a, b) => (a.old < b.old ? -1 : 1));
const header = ['old', 'action', 'new', 'source', 'title', 'note'];
fs.writeFileSync(OUT, [header.join('\t'), ...out.map((r) => header.map((k) => r[k]).join('\t'))].join('\n') + '\n');

const count = {};
for (const r of out) count[r.action] = (count[r.action] ?? 0) + 1;
console.log(out.length, count);
console.log('pages from docs/:', out.filter((r) => r.action === 'page' && r.source.startsWith('docs/')).length);
