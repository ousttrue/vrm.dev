// 画像だけの段落を <figure> にし、alt をキャプション（<figcaption>）として出す Sätteri の mdast プラグイン。
// 旧サイトの remark_plugin.ts（remark-figure-caption の移植）と同じ見た目にするためのもの。
// 違い: alt が "img" や "image" のような意味の無い文字列のときはキャプションを出さない。

const MEANINGLESS_ALT = new Set(['img', 'image', 'imag', 'screenshot', '']);

const isBlank = (n) => n.type === 'text' && n.value.trim() === '';

export const figurePlugin = {
  name: 'vrm-figure',
  paragraph(node, ctx) {
    const kids = node.children;
    if (kids.length === 0 || !kids.every((n) => n.type === 'image' || isBlank(n))) return;
    const images = kids.filter((n) => n.type === 'image');
    if (images.length === 0) return;
    if (ctx.parent(node)?.type === 'link') return;
    ctx.replaceNode(
      node,
      images.map((img) => {
        const alt = (img.alt ?? '').trim();
        const children = [{ type: 'image', url: img.url, alt: img.alt ?? '', title: img.title ?? null }];
        if (!MEANINGLESS_ALT.has(alt.toLowerCase())) {
          children.push({ type: 'emphasis', data: { hName: 'figcaption' }, children: [{ type: 'text', value: alt }] });
        }
        return { type: 'paragraph', data: { hName: 'figure' }, children };
      }),
    );
  },
};
