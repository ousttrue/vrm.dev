// 旧サイトのタグ・プラットフォームのビット値（旧 src/data/tagflags.ts・platformflags.ts）。
// データ（users.json）は名前で持つが、旧サイトの URL（/showcase/?flags=16384 など）を
// そのまま使えるように、クエリの数値との変換にだけ使う。
export const TagBits: Record<string, number> = {
  CharacterPlatform: 1 << 0,
  VrmAnimation: 1 << 1,
  CharacterCreation: 1 << 2,
  ImporterExporter: 1 << 3,
  Streaming: 1 << 4,
  MotionCapture: 1 << 5,
  Animation: 1 << 6,
  Photography: 1 << 7,
  Metaverse: 1 << 8,
  Game: 1 << 9,
  WebBrowser: 1 << 10,
  Viewer: 1 << 11,
  UsingInternally: 1 << 12,
  VrmHelper: 1 << 13,
  Vrm10: 1 << 14,
  FaceTracking: 1 << 15,
  Other: 2 ** 31,
};

export const PlatformBits: Record<string, number> = {
  Windows: 1 << 0,
  macOS: 1 << 1,
  Android: 1 << 2,
  iOS: 1 << 3,
  WebBrowser: 1 << 4,
  WindowsVR: 1 << 5,
  MetaQuest: 1 << 6,
  Linux: 1 << 7,
  WebXR: 1 << 8,
};

/** クエリの数値（ビットの和）を名前の配列にする。 */
export function namesOf(value: number, bits: Record<string, number>): string[] {
  return Object.entries(bits).filter(([, b]) => Math.floor(value / b) % 2 === 1).map(([n]) => n);
}

/** 名前の配列をクエリの数値（ビットの和）にする。 */
export function valueOf(names: string[], bits: Record<string, number>): number {
  return names.reduce((a, n) => a + (bits[n] ?? 0), 0);
}
