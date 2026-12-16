// ShowCase の説明文に使われている Markdown の一部（インラインコード、リンク、改行、`- ` の箇条書き）だけを
// HTML にする。説明文はリポジトリ内のデータだが、念のため先に HTML をエスケープし、リンクは http(s) だけ通す。

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(s: string): string {
  return escapeHtml(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener">$1</a>');
}

export function renderInlineMarkdown(src: string): string {
  const lines = src.trim().split(/\r?\n/);
  const out: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) out.push(`<ul>${list.map((x) => `<li>${x}</li>`).join('')}</ul>`);
    list = [];
  };
  for (const line of lines) {
    const item = line.match(/^\s*-\s+(.*)$/);
    if (item) { list.push(inline(item[1])); continue; }
    flush();
    if (line.trim()) out.push(inline(line.trim()));
  }
  flush();
  // 箇条書き以外の行は <br> でつなぐ
  return out.reduce((acc, cur, i) => acc + (i > 0 && !cur.startsWith('<ul>') && !out[i - 1].startsWith('<ul>') ? '<br>' : '') + cur, '');
}
