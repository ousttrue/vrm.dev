// トップページの外部リンク（旧トップの HomepageFeatures から移植）。
// 講演・記事の題名は元の題名のまま（英語版でも訳さない）。
import type { Locale } from '../i18n/ui';

type Text = Record<Locale, string>;
export type HomeLink = { title: Text; href: string; kind: Text };
export type HomeLinkGroup = { label: Text; links: HomeLink[] };

const same = (s: string): Text => ({ ja: s, en: s });

export const homeLinks: HomeLinkGroup[] = [
  {
    label: { ja: 'リンク', en: 'Links' },
    links: [
      { title: { ja: 'UniVRM のダウンロード（UnityPackage）', en: 'Download UniVRM (UnityPackage)' }, kind: same('GitHub Releases'), href: 'https://github.com/vrm-c/UniVRM/releases' },
      { title: { ja: '技術仕様', en: 'Specification' }, kind: same('vrm-specification'), href: 'https://github.com/vrm-c/vrm-specification' },
      { title: { ja: 'VRMコンソーシアム', en: 'VRM Consortium' }, kind: same('vrm-consortium.org'), href: 'https://vrm-consortium.org/' },
    ],
  },
  {
    label: { ja: '講演・記事', en: 'Talks and articles' },
    links: [
      { title: same('【C4】新しい概念を規格として定義する～アバターのための規格「VRM」を考えた話'), kind: { ja: '動画', en: 'Video' }, href: 'https://www.youtube.com/watch?v=rya1SeMBkxY' },
      { title: same('アバターのための規格「VRM」の誕生秘話！　概念を規格として定義するために必要なこと'), kind: { ja: 'インタビュー', en: 'Interview' }, href: 'https://levtech.jp/media/article/column/detail_80/' },
      { title: same('【Unite Tokyo 2019】3Dアバターファイルフォーマット「VRM」詳説'), kind: { ja: 'スライド', en: 'Slides' }, href: 'https://www.slideshare.net/UnityTechnologiesJapan002/unite-tokyo-20193dvrm-176308996' },
    ],
  },
  {
    label: { ja: 'コミュニティ', en: 'Community' },
    links: [
      { title: { ja: 'VRM meetup 公式 Discord サーバー', en: 'VRM meetup official Discord server' }, kind: same('Discord'), href: 'https://discord.gg/26kbRgb58k' },
      { title: { ja: 'VRM 仕様の貢献者', en: 'Contributors to the VRM specification' }, kind: same('GitHub'), href: 'https://github.com/vrm-c/vrm-specification/graphs/contributors' },
      { title: { ja: 'UniVRM の貢献者', en: 'Contributors to UniVRM' }, kind: same('GitHub'), href: 'https://github.com/vrm-c/UniVRM/graphs/contributors' },
    ],
  },
];
