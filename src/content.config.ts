import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const docs = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/docs',
    // id は src/content/docs からの相対パス（拡張子なし）。大文字小文字はそのまま残す（旧 URL と合わせるため）。
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    /** 変換元（旧リポジトリ vrm-c/vrm.dev）のファイル。変換スクリプトが書く。 */
    sourcePath: z.string().optional(),
  }),
});

export const collections = { docs };
