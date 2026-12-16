<!-- UniVRM のリリースへのリンク。旧サイトの src/components/GitHubRelease.tsx と同じ表示。 -->
<script setup lang="ts">
import { icons } from './icons';
const props = defineProps<{ tag: string }>();
</script>

<template>
  <span class="gh-link">
    <svg class="gh-icon" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.download" /></svg>
    <a :href="`https://github.com/vrm-c/UniVRM/releases/tag/${props.tag}`">{{ props.tag }}</a>
  </span>
</template>
