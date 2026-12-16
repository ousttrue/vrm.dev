// 旧サイト（vrm-c/vrm.dev, Docusaurus）の docs を、このリポジトリの src/content/docs へ変換する。
//
// 使い方:
//   node scripts/convert.mjs <旧リポジトリのパス> [--static] [<対象>...]
//   対象は旧リポジトリからの相対パスの先頭（例: docs/vrm1 docs/api/material/urp.md）。省略すると全ページ。
//   --static を付けると、旧 static/ の images・licenses・favicons を public/ へ複製する。
//
// 変換するページと出力先は URL 対応表（urls/url-map.tsv）で決まる。action が page で、
// source が docs/ のものが対象。出力先は new の URL（例: /api/firstperson/ → api/firstperson/index.md）。
//
// 変換内容（詳細は CLAUDE.md「旧サイトからの変換ルール」）:
//   - タイトル：対応表の title 列 → 旧 frontmatter の title → 本文の最初の `# 見出し`（本文から外す）の順に使う。
//     `# 見出し` が無く、本文が `## 見出し` で始まるページは、その見出しを使う。
//   - `:::info タイトル` → `:::note[タイトル]`（info→note、warning→caution）。
//   - サイト内のリンク（`/foo/`、`pathname:///foo`、`https://vrm.dev/foo/`）を、対応表で新 URL に書き換える。
//     対応表に無い・転送先が決まっていないリンクは、そのまま残して最後に一覧を出す。
//     リリースノート（/release/<番号>/<タグ>）へのリンクは、対応表に無くても GitHub Releases のタグに向ける。
//   - `import x from './y.svg'` と `<img src={x} />` は `![](./y.svg)` にする。SVG が参照している
//     jpg・png は、SVG の中に data URI で埋め込む（旧サイトの custom_svg_loader.ts と同じ。<img> で表示する
//     SVG は外部の画像を読めないため）。
//   - Docusaurus の `<DocCardList />` とその import は外す（中身の無い目次ページには、レイアウトが配下の一覧を出す）。
//   - 独自部品（GitHubIssue など）を使うページは .mdx、それ以外は .md で出力する。
//   - 旧 frontmatter の aliases などは出力しない（aliases は対応表に入っている）。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DOCS = path.join(ROOT, 'src/content/docs');
const URL_MAP = path.join(ROOT, 'urls/url-map.tsv');

const ADMONITION = { info: 'note', note: 'note', tip: 'tip', warning: 'caution', caution: 'caution', danger: 'danger' };
const COMPONENTS = ['GitHubIssue', 'GitHubRelease', 'GitHubMilestone', 'UniVRMSource'];

function parseArgs(argv) {
  const [oldRepo, ...rest] = argv;
  if (!oldRepo) {
    console.error('usage: node scripts/convert.mjs <old repo> [--static] [<target>...]');
    process.exit(1);
  }
  return { oldRepo: path.resolve(oldRepo), copyStatic: rest.includes('--static'), targets: rest.filter((a) => a !== '--static') };
}

function readUrlMap() {
  const [header, ...lines] = fs.readFileSync(URL_MAP, 'utf8').trim().split('\n');
  const keys = header.split('\t');
  return lines.map((l) => Object.fromEntries(l.split('\t').map((v, i) => [keys[i], v ?? ''])));
}

/** 新 URL（/a/b/）から出力先の id（src/content/docs からの相対パス、拡張子なし）を作る。 */
const idOfUrl = (url) => (url === '/' ? 'index' : url.replace(/^\/|\/$/g, '') + '/index');

/** サイト内リンクの書き換え。旧 URL → 新 URL。決まらないものは null。 */
function makeLinkResolver(map) {
  const byOld = new Map(map.map((r) => [r.old, r]));
  return (p) => {
    // ファイル（/licenses/1.0/index.html など）以外は末尾を / にそろえる。v0.44 のような版番号は拡張子ではない
    const key = /\.(html?|png|jpe?g|gif|svg|webp|pdf|zip)$/i.test(p) || p.endsWith('/') ? p : p + '/';
    const row = byOld.get(key) ?? byOld.get(key.replace(/index\.html$/, ''));
    if (!row || !row.new || row.action === 'gone' || row.action === 'undecided') {
      const rel = key.match(/^\/release\/\d+\/(v[\d.]+)\/$/);
      return rel ? `https://github.com/vrm-c/UniVRM/releases/tag/${rel[1]}` : null;
    }
    return row.new;
  };
}

// 旧ページの frontmatter は「key: value」と、配列（`key: ["a", "b"]`、複数行の `[ ... ]`、`- item` の並び）
// 程度なので、その範囲だけ読む。
function splitFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return { data: {}, body: src };
  const data = {};
  let listKey = null;
  let flow = null; // 複数行の [ ... ] を読んでいる途中のキーと中身
  for (const line of m[1].split(/\r?\n/)) {
    if (flow) {
      flow.text += ' ' + line;
      if (line.includes(']')) { data[flow.key] = parseFlowList(flow.text); flow = null; }
      continue;
    }
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) { data[listKey].push(unquote(item[1])); continue; }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    listKey = null;
    const [, key, value] = kv;
    if (value === '') { listKey = key; data[key] = []; }
    else if (value.startsWith('[')) {
      if (value.includes(']')) data[key] = parseFlowList(value);
      else flow = { key, text: value };
    } else data[key] = unquote(value);
  }
  return { data, body: src.slice(m[0].length) };
}
const parseFlowList = (s) => [...s.matchAll(/["']([^"']*)["']|([^\s,\[\]"'][^,\]]*)/g)].map((x) => (x[1] ?? x[2]).trim()).filter(Boolean);
const unquote = (s) => s.trim().replace(/^(['"])(.*)\1$/, '$2');
const yamlString = (s) => JSON.stringify(s); // JSON の文字列は YAML の二重引用符文字列としても正しい

function convertBody(body, file, resolveLink, unresolved) {
  const lines = body.split(/\r?\n/);
  let title = null;
  let inFence = null;
  const out = [];
  const svgImports = new Map(); // 変数名 → './y.svg'
  for (const line of lines) {
    const fence = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (!inFence) inFence = fence[1];
      else if (fence[1].startsWith(inFence)) inFence = null;
      out.push(line);
      continue;
    }
    if (inFence) { out.push(line); continue; }

    if (title === null && /^#\s+/.test(line)) {
      title = line.replace(/^#\s+/, '').replace(/\s+#*\s*$/, '').trim();
      continue;
    }
    const svgImport = line.match(/^import\s+(\w+)\s+from\s+['"](\.\/[^'"]+\.svg)['"];?\s*$/);
    if (svgImport) { svgImports.set(svgImport[1], svgImport[2]); continue; }
    if (/^import\s+DocCardList\s+from\s+['"]@theme\/DocCardList['"];?\s*$/.test(line) || /^\s*<DocCardList\s*\/>\s*$/.test(line)) continue;
    if (/^import\s.*\sfrom\s+['"]/.test(line)) throw new Error(`${file}: unsupported import: ${line}`);
    const svgImg = line.match(/^(\s*)<img\s+src=\{(\w+)\}\s*\/>\s*$/);
    if (svgImg && svgImports.has(svgImg[2])) { out.push(`${svgImg[1]}![](${svgImports.get(svgImg[2])})`); continue; }
    const adm = line.match(/^(\s*):::(\w+)(?:\s+(.*))?$/);
    if (adm) {
      const kind = ADMONITION[adm[2]];
      if (!kind) throw new Error(`${file}: unknown admonition ${adm[2]}`);
      const label = adm[3]?.trim();
      out.push(`${adm[1]}:::${kind}${label ? `[${label.replaceAll(']', '\\]')}]` : ''}`);
      continue;
    }
    out.push(
      line
        .replaceAll('](pathname:///', '](/')
        .replace(/\]\(https?:\/\/vrm\.dev(\/[^)\s]*)\)/g, '](\$1)')
        .replace(/\]\((\/[^)\s#?]*)([#?][^)\s]*)?\)/g, (m, p, rest = '') => {
          if (p.startsWith('/images/')) return m;
          const nw = resolveLink(p);
          if (nw === null) { unresolved.push(`${file}: ${p}`); return m; }
          return `](${nw}${rest})`;
        }),
    );
  }
  // タイトルを抜いた後の先頭の空行を詰める
  while (out.length && out[0].trim() === '') out.shift();
  // `# 見出し` が無く、本文が `## 見出し` で始まるときは、それをタイトルにする
  if (title === null && /^##\s+/.test(out[0] ?? '')) {
    title = out.shift().replace(/^##\s+/, '').replace(/\s+#*\s*$/, '').trim();
    while (out.length && out[0].trim() === '') out.shift();
  }
  return { title, body: out.join('\n') };
}

/** SVG が相対パスで参照している jpg・png を data URI にして埋め込む。 */
function inlineSvgImages(svg, dir) {
  return svg.replace(/(href=")([^"#:]+\.(png|jpe?g))(")/gi, (m, a, file, ext, b) => {
    const p = path.join(dir, file);
    if (!fs.existsSync(p)) return m;
    const mime = /png/i.test(ext) ? 'image/png' : 'image/jpeg';
    return `${a}data:${mime};base64,${fs.readFileSync(p).toString('base64')}${b}`;
  });
}

function main() {
  const { oldRepo, copyStatic, targets } = parseArgs(process.argv.slice(2));
  const map = readUrlMap();
  const resolveLink = makeLinkResolver(map);
  const pages = map.filter((r) => r.action === 'page' && r.source.startsWith('docs/'))
    .filter((r) => targets.length === 0 || targets.some((t) => r.source === t || r.source.startsWith(t.replace(/\/?$/, '/'))));
  const report = { md: 0, mdx: 0, noTitle: [], unresolved: [] };

  for (const { source: rel, new: url, title: titleOverride } of pages) {
    const srcPath = path.join(oldRepo, rel);
    const src = fs.readFileSync(srcPath, 'utf8');
    const { data, body: rawBody } = splitFrontmatter(src);
    const { title: heading, body } = convertBody(rawBody, rel, resolveLink, report.unresolved);
    const id = idOfUrl(url);
    const title = titleOverride || data.title || heading || path.basename(rel).replace(/\.mdx?$/, '');
    if (!titleOverride && !data.title && !heading) report.noTitle.push(rel);

    const usesComponents = COMPONENTS.some((c) => new RegExp(`<${c}[\\s/>]`).test(body));
    const ext = usesComponents ? '.mdx' : '.md';
    usesComponents ? report.mdx++ : report.md++;

    const fm = ['---', `title: ${yamlString(title)}`];
    if (data.description) fm.push(`description: ${yamlString(data.description)}`);
    fm.push(`sourcePath: ${yamlString(rel)}`, '---', '');

    const dest = path.join(OUT_DOCS, id + ext);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    // 拡張子が変わった場合に古い方を残さない
    for (const e of ['.md', '.mdx']) if (e !== ext && fs.existsSync(path.join(OUT_DOCS, id + e))) fs.rmSync(path.join(OUT_DOCS, id + e));
    fs.writeFileSync(dest, fm.join('\n') + body.replace(/\s*$/, '\n'));

    // 同じフォルダにある画像などのファイルも、出力先のフォルダへ複製する（相対パスの画像参照のため）
    const srcDir = path.dirname(srcPath);
    for (const f of fs.readdirSync(srcDir)) {
      if (/\.svg$/i.test(f)) fs.writeFileSync(path.join(path.dirname(dest), f), inlineSvgImages(fs.readFileSync(path.join(srcDir, f), 'utf8'), srcDir));
      else if (/\.(png|jpe?g|gif|webp)$/i.test(f)) fs.copyFileSync(path.join(srcDir, f), path.join(path.dirname(dest), f));
    }
  }

  if (copyStatic) {
    for (const d of ['images', 'licenses', 'favicons']) {
      fs.cpSync(path.join(oldRepo, 'static', d), path.join(ROOT, 'public', d), { recursive: true });
    }
    fs.copyFileSync(path.join(oldRepo, 'static/favicon.ico'), path.join(ROOT, 'public/favicon.ico'));
  }
  console.log(`converted: ${report.md} .md, ${report.mdx} .mdx`);
  if (report.noTitle.length) console.log('no title (used file name):', report.noTitle);
  if (report.unresolved.length) console.log('links not in url-map (left as is):\n  ' + [...new Set(report.unresolved)].join('\n  '));
}

main();
