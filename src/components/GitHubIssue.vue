<!-- UniVRM の issue へのリンク。旧サイトの src/components/GitHubIssue.tsx と同じ表示。 -->
<script setup lang="ts">
import { icons } from './icons';
const props = defineProps<{ issue: string | number; title?: string }>();
</script>

<template>
  <a class="gh-link" :href="`https://github.com/vrm-c/UniVRM/issues/${props.issue}`">
    <svg class="gh-icon" viewBox="0 0 24 24" aria-hidden="true"><path :d="icons.issue" /></svg>
    #{{ props.issue }}<template v-if="props.title"> {{ props.title }}</template>
  </a>
</template>
