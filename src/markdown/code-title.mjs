// コードブロックの `title="…"`（例: ```cs title="load vrm-1.0"）を、コードの上の見出しとして出す Sätteri の mdast プラグイン。
// 旧サイト（Docusaurus）と同じ書き方を、そのまま使えるようにするためのもの。

export const codeTitlePlugin = {
  name: 'vrm-code-title',
  code(node, ctx) {
    const m = (node.meta ?? '').match(/(?:^|\s)title=(?:"([^"]*)"|'([^']*)'|(\S+))/);
    if (!m) return;
    const title = m[1] ?? m[2] ?? m[3];
    ctx.insertBefore(node, {
      type: 'paragraph',
      data: { hName: 'div', hProperties: { className: ['code-title'] } },
      children: [{ type: 'text', value: title }],
    });
  },
};
