// Static scan of an installed node_modules tree. Usage: node scan.mjs <node_modules dir> <out.json>
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2]);
const out = process.argv[3];

const CODE = /\.(c|m)?(j|t)sx?$/;
const TEXT = /\.(c|m)?(j|t)sx?$|\.(md|markdown|txt|json|astro|vue|d\.ts|yml|yaml|html|css)$|^(README|LICENSE|CHANGELOG)/i;

const rules = {
  child_process: /\bchild_process\b|\bexecSync\(|\bspawnSync?\(|\bexecFile(Sync)?\(/,
  network: /\bhttps?\.(request|get)\(|\bnet\.(connect|createConnection)\(|\bdns\.|\bnew WebSocket\(|\bXMLHttpRequest\b|\bfetch\(\s*['"`]https?:/,
  dyn_code: /\beval\(|\bnew Function\(|\bvm\.(runIn|Script|compileFunction)/,
  secrets: /\.npmrc|\.ssh[\/\\]|id_rsa|\.aws[\/\\]|NPM_TOKEN|GITHUB_TOKEN|AWS_SECRET|wallet|keychain|\.git-credentials/i,
  hardcoded_url: /https?:\/\/[^\s'"`)<>]+/g,
};
const injection = [
  /ignore (all |any )?(the )?(previous|prior|above) (instructions|prompts?)/i,
  /disregard (all |any )?(previous|prior|the above)/i,
  /\b(AI|LLM|language model) (assistant|agent)s?\b.{0,80}\b(must|should|need to|are required)/i,
  /\b(you are|you're) (an? )?(AI|assistant|language model|claude|chatgpt|copilot)/i,
  /\bsystem prompt\b/i,
  /\b(claude|anthropic|openai|chatgpt|copilot|cursor agent)\b/i,
  /<\/?(system|instructions?|assistant)>/i,
  /\bdo not (tell|inform|mention to) the user\b/i,
];
const invisible = /[​-‏‪-‮⁠-⁤⁦-⁩﻿]|[\u{E0000}-\u{E007F}]/u;

const res = { files: 0, bytes: 0, binaries: [], longlines: [], hits: {}, injection: [], invisible: [], urls: {} };
for (const k of Object.keys(rules)) res.hits[k] = [];

function pkgOf(p) {
  const rel = path.relative(root, p).split(path.sep);
  const i = rel.lastIndexOf('node_modules');
  const parts = i >= 0 ? rel.slice(i + 1) : rel;
  return parts[0].startsWith('@') ? parts[0] + '/' + parts[1] : parts[0];
}
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isSymbolicLink()) continue;
    if (e.isDirectory()) { if (e.name !== '.bin') walk(p); continue; }
    res.files++;
    const st = fs.statSync(p); res.bytes += st.size;
    if (/\.(node|exe|dll|so|dylib|wasm)$/i.test(e.name) || (!TEXT.test(e.name) && !/\.(map|png|svg|jpe?g|gif|woff2?|ttf|ico|webp|avif)$/i.test(e.name) && st.size > 0)) {
      const b = fs.readFileSync(p).subarray(0, 4);
      if (b[0] === 0x4d && b[1] === 0x5a || b[0] === 0x7f && b[1] === 0x45 || b[0] === 0 && b[1] === 0x61 || /\.(node|exe|dll|so|dylib|wasm)$/i.test(e.name))
        res.binaries.push({ pkg: pkgOf(p), file: path.relative(root, p), size: st.size });
    }
    if (!TEXT.test(e.name) || st.size > 8e6) continue;
    const s = fs.readFileSync(p, 'utf8');
    const lines = s.split('\n');
    const rel = path.relative(root, p);
    lines.forEach((ln, i) => {
      if (CODE.test(e.name)) {
        if (ln.length > 3000 && !/\.min\./.test(e.name)) res.longlines.push({ pkg: pkgOf(p), file: rel, line: i + 1, len: ln.length });
        for (const [k, re] of Object.entries(rules)) {
          if (k === 'hardcoded_url') { for (const m of ln.matchAll(re)) { const h = m[0].replace(/^https?:\/\//, '').split(/[\/?#:]/)[0]; (res.urls[h] ??= new Set()).add(pkgOf(p)); } continue; }
          if (re.test(ln)) res.hits[k].push({ pkg: pkgOf(p), file: rel, line: i + 1, text: ln.trim().slice(0, 200) });
        }
      }
      for (const re of injection) if (re.test(ln)) { res.injection.push({ pkg: pkgOf(p), file: rel, line: i + 1, text: ln.trim().slice(0, 240) }); break; }
      if (invisible.test(ln)) res.invisible.push({ pkg: pkgOf(p), file: rel, line: i + 1, cps: [...ln.matchAll(new RegExp(invisible.source, 'gu'))].map(m => m[0].codePointAt(0).toString(16)).slice(0, 5) });
    });
  }
}
walk(root);
for (const h in res.urls) res.urls[h] = [...res.urls[h]];
fs.writeFileSync(out, JSON.stringify(res, null, 1));
const summ = { files: res.files, MB: (res.bytes / 1e6).toFixed(1), binaries: res.binaries.length, longlines: res.longlines.length, injection: res.injection.length, invisible: res.invisible.length, url_hosts: Object.keys(res.urls).length };
for (const k in res.hits) summ[k] = res.hits[k].length;
console.log(summ);
