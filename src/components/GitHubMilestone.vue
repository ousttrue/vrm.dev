<!-- UniVRM のマイルストーンへのリンク。旧サイトの src/components/GitHubMilestone.tsx と同じ表示。 -->
<script setup lang="ts">
import { computed } from 'vue';
import { icons } from './icons';
const props = defineProps<{ milestone: string | number; title?: string; closed?: boolean }>();
const href = computed(
  () => `https://github.com/vrm-c/UniVRM/milestone/${props.milestone}${props.closed ? '?closed=1' : ''}`,
);
</script>

<template>
  <a class="gh-link" :href="href">
    <svg class="gh-icon" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.milestone" /></svg>
    {{ props.title || props.milestone }}
  </a>
</template>
