// 旧サイト（vrm-c/vrm.dev, Docusaurus）の docs を、このリポジトリの src/content/docs へ変換する。
//
// 使い方:
//   node scripts/convert.mjs <旧リポジトリのパス> [--static] <対象>...
//   対象は旧 docs/ からの相対パス（ファイルまたはフォルダ）。例: vrm1 univrm1 api/material/urp.md
//   --static を付けると、旧 static/ の images・licenses・favicons を public/ へ複製する。
//
// 変換内容（詳細は CLAUDE.md「旧サイトからの変換ルール」）:
//   - 本文の最初の `# 見出し` を frontmatter の title にし、本文から外す。
//   - `:::info タイトル` → `:::note[タイトル]`（info→note、warning→caution）。
//   - `pathname:///foo` → `/foo`。
//   - 独自部品（GitHubIssue など）を使うページは .mdx、それ以外は .md で出力する。
//   - 旧 frontmatter の aliases は scripts/out/aliases.json に集め、ページからは外す。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DOCS = path.join(ROOT, 'src/content/docs');
const OUT_ALIASES = path.join(ROOT, 'scripts/out/aliases.json');

const ADMONITION = { info: 'note', note: 'note', tip: 'tip', warning: 'caution', caution: 'caution', danger: 'danger' };
const COMPONENTS = ['GitHubIssue', 'GitHubRelease', 'GitHubMilestone', 'UniVRMSource'];

function parseArgs(argv) {
  const [oldRepo, ...rest] = argv;
  if (!oldRepo) {
    console.error('usage: node scripts/convert.mjs <old repo> [--static] <target>...');
    process.exit(1);
  }
  return { oldRepo: path.resolve(oldRepo), copyStatic: rest.includes('--static'), targets: rest.filter((a) => a !== '--static') };
}

function listMarkdown(base, target) {
  const p = path.join(base, target);
  if (!fs.existsSync(p)) throw new Error(`not found: ${p}`);
  if (fs.statSync(p).isFile()) return [target];
  return fs.readdirSync(p, { recursive: true })
    .map((f) => path.join(target, f).replaceAll('\\', '/'))
    .filter((f) => /\.mdx?$/.test(f))
    .sort();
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

function convertBody(body, file) {
  const lines = body.split(/\r?\n/);
  let title = null;
  let inFence = null;
  const out = [];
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
        // サイト内の絶対リンクは末尾を `/` にそろえる（例: `/gltf/root_node` → `/gltf/root_node/`）
        .replace(/\]\((\/[^)\s#?]*?)([#?][^)\s]*)?\)/g, (m, p, rest = '') =>
          p.endsWith('/') || /\.[A-Za-z0-9]+$/.test(p) ? m : `](${p}/${rest})`),
    );
  }
  // タイトルを抜いた後の先頭の空行を詰める
  while (out.length && out[0].trim() === '') out.shift();
  return { title, body: out.join('\n') };
}

function main() {
  const { oldRepo, copyStatic, targets } = parseArgs(process.argv.slice(2));
  const docsDir = path.join(oldRepo, 'docs');
  const aliases = fs.existsSync(OUT_ALIASES) ? JSON.parse(fs.readFileSync(OUT_ALIASES, 'utf8')) : {};
  const report = { md: 0, mdx: 0, noTitle: [] };

  for (const rel of targets.flatMap((t) => listMarkdown(docsDir, t))) {
    const src = fs.readFileSync(path.join(docsDir, rel), 'utf8');
    const { data, body: rawBody } = splitFrontmatter(src);
    const { title: heading, body } = convertBody(rawBody, rel);
    const id = rel.replace(/\.mdx?$/, '');
    const title = data.title ?? heading ?? path.basename(id);
    if (!data.title && !heading) report.noTitle.push(rel);

    const usesComponents = COMPONENTS.some((c) => new RegExp(`<${c}[\\s/>]`).test(body));
    const ext = usesComponents ? '.mdx' : '.md';
    usesComponents ? report.mdx++ : report.md++;

    if (Array.isArray(data.aliases) && data.aliases.length) aliases[id] = data.aliases;

    const fm = ['---', `title: ${yamlString(title)}`];
    if (data.description) fm.push(`description: ${yamlString(data.description)}`);
    fm.push(`sourcePath: ${yamlString('docs/' + rel)}`, '---', '');

    const dest = path.join(OUT_DOCS, id + ext);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    // 拡張子が変わった場合に古い方を残さない
    for (const e of ['.md', '.mdx']) if (e !== ext && fs.existsSync(path.join(OUT_DOCS, id + e))) fs.rmSync(path.join(OUT_DOCS, id + e));
    fs.writeFileSync(dest, fm.join('\n') + body.replace(/\s*$/, '\n'));

    // 同じフォルダにある画像などのファイルも複製する
    for (const f of fs.readdirSync(path.dirname(path.join(docsDir, rel)))) {
      if (/\.(png|jpe?g|gif|svg|webp)$/i.test(f)) fs.copyFileSync(path.join(path.dirname(path.join(docsDir, rel)), f), path.join(path.dirname(dest), f));
    }
  }

  fs.mkdirSync(path.dirname(OUT_ALIASES), { recursive: true });
  fs.writeFileSync(OUT_ALIASES, JSON.stringify(aliases, null, 2) + '\n');

  if (copyStatic) {
    for (const d of ['images', 'licenses', 'favicons']) {
      fs.cpSync(path.join(oldRepo, 'static', d), path.join(ROOT, 'public', d), { recursive: true });
    }
    fs.copyFileSync(path.join(oldRepo, 'static/favicon.ico'), path.join(ROOT, 'public/favicon.ico'));
  }
  console.log(`converted: ${report.md} .md, ${report.mdx} .mdx`);
  if (report.noTitle.length) console.log('no title (used file name):', report.noTitle);
}

main();
