// `:::note[タイトル]` などのコンテナ指令を注記ボックス（<aside>）にする Sätteri の mdast プラグイン。
// 種類は note / tip / caution / danger の 4 つ。旧サイトの info・warning は変換スクリプトで置き換え済み。
// タイトル省略時の既定の見出しは言語ごとに src/i18n/ui.ts と同じ文言を使う。

const KINDS = ['note', 'tip', 'caution', 'danger'];
const DEFAULT_LABEL = {
  ja: { note: '注記', tip: 'ヒント', caution: '注意', danger: '危険' },
  en: { note: 'Note', tip: 'Tip', caution: 'Caution', danger: 'Danger' },
};

function localeOf(ctx) {
  const p = ctx.fileURL ? decodeURIComponent(ctx.fileURL.pathname) : '';
  return /\/src\/content\/docs\/en\//.test(p) ? 'en' : 'ja';
}

// directive 機能を有効にすると、本文中の `:名前`（例: `12:30`、`note:abc`）や行頭の `::名前` まで
// テキスト指令・リーフ指令として解釈されてしまう。注記に使うのはコンテナ指令だけなので、
// それ以外は元のソースの文字列に戻す。
function restoreSource(node, ctx) {
  const start = node.position?.start?.offset;
  const end = node.position?.end?.offset;
  if (start == null || end == null) {
    ctx.report({ message: `cannot restore directive ":${node.name}" (no position)`, node, severity: 'error' });
    return;
  }
  const raw = ctx.source.slice(start, end);
  ctx.replaceNode(node, node.type === 'leafDirective'
    ? { type: 'paragraph', children: [{ type: 'text', value: raw }] }
    : { type: 'text', value: raw });
}

export const calloutPlugin = {
  name: 'vrm-callout',
  options: { position: true },
  textDirective: restoreSource,
  leafDirective: restoreSource,
  containerDirective(node, ctx) {
    if (!KINDS.includes(node.name)) {
      ctx.report({ message: `unknown callout ":::${node.name}"`, node, severity: 'error' });
      return;
    }
    ctx.setField(node, 'data', {
      hName: 'aside',
      hProperties: { className: ['callout', `callout-${node.name}`] },
    });
    const first = node.children[0];
    if (first && first.type === 'paragraph' && first.data?.directiveLabel) {
      ctx.setField(first, 'data', { hName: 'p', hProperties: { className: ['callout-title'] } });
    } else {
      ctx.prependChild(node, {
        type: 'paragraph',
        data: { hName: 'p', hProperties: { className: ['callout-title'] } },
        children: [{ type: 'text', value: DEFAULT_LABEL[localeOf(ctx)][node.name] }],
      });
    }
  },
};
