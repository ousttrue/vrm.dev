// 旧サイト（vrm-c/vrm.dev）の ShowCase のデータを JSON に変換する。
//
// 使い方:
//   node scripts/convert-showcase.mjs <旧リポジトリのパス>
//
// 入力: 旧 src/data/users.ts、tags.ts、platforms.ts、tagflags.ts、platformflags.ts
// 出力: src/data/showcase/users.json、tags.json、platforms.json
//
// - 旧データはビットフラグ（F.Vrm10 | F.Game など）で持っていたが、読みやすさと手で直しやすさのため、
//   名前の配列（"tags": ["Vrm10", "Game"]）にする。
// - 並び順は旧データのまま。表示順（updated の新しい順）はページ側で決める（旧ページと同じ）。
// - users.ts は TypeScript のオブジェクトリテラルなので、import と型注釈を外し、フラグの値だけを
//   与えた空の環境（node:vm）で評価する。事前に、リテラル以外（関数呼び出しなど）が
//   `new Date("…")` しか無いことを確認してある。

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const oldRepo = process.argv[2];
if (!oldRepo) {
  console.error('usage: node scripts/convert-showcase.mjs <old repo>');
  process.exit(1);
}
const dataDir = path.join(oldRepo, 'src/data');
const OUT = 'src/data/showcase';
const read = (f) => fs.readFileSync(path.join(dataDir, f), 'utf8');

/** `enum X { A = 1 << 0, ... }` を { A: 1, ... } にする。 */
function parseFlagEnum(src) {
  const out = {};
  for (const m of src.matchAll(/^\s*(\w+)\s*=\s*(\d+)(?:\s*<<\s*(\d+))?\s*,/gm)) {
    out[m[1]] = m[3] === undefined ? Number(m[2]) : Number(m[2]) * 2 ** Number(m[3]);
  }
  return out;
}

/** TypeScript のデータファイルを、import・export・型注釈を外して評価する。 */
function evalData(src, exportName, globals) {
  const js = src
    .replace(/^import .*$/gm, '')
    .replace(new RegExp(`export const ${exportName}\\s*:\\s*[\\w\\[\\]]+\\s*=`), `${exportName} =`);
  const ctx = vm.createContext({ ...globals, Date });
  vm.runInContext(`var ${exportName};\n${js}`, ctx, { timeout: 1000 });
  return ctx[exportName];
}

const TagFlags = parseFlagEnum(read('tagflags.ts'));
const PlatformFlags = parseFlagEnum(read('platformflags.ts'));
// 1 << 31 は JavaScript のビット演算では負の数になるので、符号なしにそろえて比べる
const flagNames = (value, enumObj) =>
  Object.entries(enumObj).filter(([name, bit]) => name !== 'None' && bit !== 0 && ((value >>> 0) & bit) !== 0).map(([name]) => name);

const users = evalData(read('users.ts'), 'users', { F: TagFlags, P: PlatformFlags });
const tags = evalData(read('tags.ts'), 'tags', { TagFlags });
const platforms = evalData(read('platforms.ts'), 'platforms', { PlatformFlags });

const nameOfTag = (flag) => Object.entries(TagFlags).find(([, v]) => v === (flag >>> 0))?.[0];
const nameOfPlatform = (flag) => Object.entries(PlatformFlags).find(([, v]) => v === flag)?.[0];

const pick = (info) => {
  if (!info) return undefined;
  const o = {};
  for (const k of ['title', 'url', 'description', 'preview']) if (info[k] !== undefined) o[k] = info[k];
  return o;
};

const outUsers = users.map((u, i) => {
  const o = { tags: flagNames(u.flags, TagFlags) };
  if (u.platforms !== undefined) o.platforms = flagNames(u.platforms, PlatformFlags);
  if (u.ja) o.ja = pick(u.ja);
  if (u.en) o.en = pick(u.en);
  if (u.updated) o.updated = u.updated.toISOString().slice(0, 10);
  const unknown = Object.keys(u).filter((k) => !['flags', 'platforms', 'ja', 'en', 'updated'].includes(k));
  if (unknown.length) throw new Error(`users[${i}]: unknown keys ${unknown}`);
  return o;
});
const outTags = tags.map((t) => ({ name: nameOfTag(t.flag), ja: t.ja, en: t.en, color: t.color }));
const outPlatforms = platforms.map((p) => ({ name: nameOfPlatform(p.flag), label: p.label, color: p.color }));
for (const t of outTags) if (!t.name) throw new Error(`unknown tag flag: ${JSON.stringify(t)}`);
for (const p of outPlatforms) if (!p.name) throw new Error(`unknown platform flag: ${JSON.stringify(p)}`);

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'users.json'), JSON.stringify(outUsers, null, 2) + '\n');
fs.writeFileSync(path.join(OUT, 'tags.json'), JSON.stringify(outTags, null, 2) + '\n');
fs.writeFileSync(path.join(OUT, 'platforms.json'), JSON.stringify(outPlatforms, null, 2) + '\n');
console.log(`users: ${outUsers.length}, tags: ${outTags.length}, platforms: ${outPlatforms.length}`);

// 突き合わせ：JSON から旧形式のフラグ値を復元し、元のデータと一致するか確かめる
let mismatch = 0;
users.forEach((u, i) => {
  const o = outUsers[i];
  const flags = o.tags.reduce((a, n) => (a | TagFlags[n]) >>> 0, 0);
  const plats = (o.platforms ?? []).reduce((a, n) => a | PlatformFlags[n], 0);
  const same = flags === (u.flags >>> 0) && plats === (u.platforms ?? 0)
    && JSON.stringify(o.ja) === JSON.stringify(pick(u.ja)) && JSON.stringify(o.en) === JSON.stringify(pick(u.en))
    && (o.updated ?? null) === (u.updated ? u.updated.toISOString().slice(0, 10) : null);
  if (!same) { mismatch++; console.error('mismatch at', i, JSON.stringify(u).slice(0, 120)); }
});
console.log(mismatch === 0 ? 'check: all entries match the old data' : `check: ${mismatch} mismatches`);
if (mismatch) process.exit(1);
