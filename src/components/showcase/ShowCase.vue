<!--
  ShowCase（VRM 対応アプリの一覧）。旧サイトの src/pages/showcase を Vue で作り直したもの。
  - ビルド時に全件を HTML として出す（JavaScript が無くても全件が読め、検索索引にも入る）。
  - ブラウザでは、タグ（OR / AND）・プラットフォーム・名前で絞り込む。
  - 絞り込みの条件は URL のクエリに入れる。旧サイトと同じ形（?flags=<数値>&operator=AND&name=…）で、
    旧サイトにあった ?platform=<数値> も使える（旧サイトではリンクだけあって絞り込みは効いていなかった）。
-->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { TagBits, PlatformBits, namesOf, valueOf } from '../../data/showcase/flags';

export interface Card {
  title: string;
  url: string;
  descriptionHtml: string;
  preview: string;
  tags: string[];
  platforms: string[];
}
export interface TagInfo { name: string; label: string; color: string }

const props = defineProps<{
  cards: Card[];
  tags: TagInfo[];
  platforms: TagInfo[];
  labels: Record<string, string>;
}>();

const selectedTags = ref<string[]>([]);
const selectedPlatforms = ref<string[]>([]);
const operatorAnd = ref(false);
const name = ref('');

const filtered = computed(() => {
  const q = name.value.trim().toLowerCase();
  return props.cards.filter((c) => {
    if (q && !c.title.toLowerCase().includes(q)) return false;
    if (selectedTags.value.length) {
      const hit = operatorAnd.value
        ? selectedTags.value.every((t) => c.tags.includes(t))
        : selectedTags.value.some((t) => c.tags.includes(t));
      if (!hit) return false;
    }
    if (selectedPlatforms.value.length && !selectedPlatforms.value.some((p) => c.platforms.includes(p))) return false;
    return true;
  });
});

const tagInfo = (n: string) => props.tags.find((t) => t.name === n);
const platformInfo = (n: string) => props.platforms.find((p) => p.name === n);
const tagHref = (n: string) => `?flags=${TagBits[n]}`;
const platformHref = (n: string) => `?platform=${PlatformBits[n]}`;

function readQuery() {
  const q = new URLSearchParams(location.search);
  selectedTags.value = namesOf(Number(q.get('flags') ?? 0) || 0, TagBits);
  selectedPlatforms.value = namesOf(Number(q.get('platform') ?? 0) || 0, PlatformBits);
  operatorAnd.value = q.get('operator') === 'AND';
  name.value = q.get('name') ?? '';
}

function writeQuery() {
  const q = new URLSearchParams();
  const flags = valueOf(selectedTags.value, TagBits);
  const platform = valueOf(selectedPlatforms.value, PlatformBits);
  if (flags) q.set('flags', String(flags));
  if (platform) q.set('platform', String(platform));
  if (operatorAnd.value) q.set('operator', 'AND');
  if (name.value) q.set('name', name.value);
  const s = q.toString();
  history.replaceState(null, '', s ? `?${s}` : location.pathname);
}

function clear() {
  selectedTags.value = [];
  selectedPlatforms.value = [];
  operatorAnd.value = false;
  name.value = '';
}

onMounted(() => {
  readQuery();
  watch([selectedTags, selectedPlatforms, operatorAnd, name], writeQuery, { deep: true });
  // カードのタグのリンク（?flags=…）は同じページ内なので、再読み込みせずに条件を切り替える
  window.addEventListener('popstate', readQuery);
});

function onTagLink(e: MouseEvent, kind: 'tag' | 'platform', n: string) {
  e.preventDefault();
  if (kind === 'tag') { selectedTags.value = [n]; operatorAnd.value = false; selectedPlatforms.value = []; }
  else { selectedPlatforms.value = [n]; selectedTags.value = []; }
  name.value = '';
  window.scrollTo({ top: 0 });
}
</script>

<template>
  <section class="sc-filters" :aria-label="labels['showcase.filters']">
    <div class="sc-filter-head">
      <h2>{{ labels['showcase.filters'] }}</h2>
      <span class="sc-count">{{ filtered.length }} / {{ cards.length }} {{ labels['showcase.count'] }}</span>
      <label class="sc-operator"><input type="checkbox" v-model="operatorAnd" /> {{ labels['showcase.operator'] }}</label>
      <button type="button" class="sc-clear" @click="clear">{{ labels['showcase.clear'] }}</button>
    </div>
    <fieldset>
      <legend>{{ labels['showcase.tags'] }}</legend>
      <ul class="sc-checks">
        <li v-for="t in tags" :key="t.name">
          <label>
            <input type="checkbox" :value="t.name" v-model="selectedTags" />
            {{ t.label }}<span class="sc-dot" :style="{ backgroundColor: t.color }" aria-hidden="true"></span>
          </label>
        </li>
      </ul>
    </fieldset>
    <fieldset>
      <legend>{{ labels['showcase.platforms'] }}</legend>
      <ul class="sc-checks">
        <li v-for="p in platforms" :key="p.name">
          <label><input type="checkbox" :value="p.name" v-model="selectedPlatforms" /> {{ p.label }}</label>
        </li>
      </ul>
    </fieldset>
    <input class="sc-search" type="search" v-model="name" :placeholder="labels['showcase.search']" :aria-label="labels['showcase.search']" />
  </section>

  <p v-if="filtered.length === 0" class="sc-noresult">{{ labels['showcase.noResult'] }}</p>
  <ul class="sc-cards">
    <li v-for="c in filtered" :key="c.title + c.url" class="sc-card">
      <div class="sc-image">
        <img v-if="c.preview" :src="c.preview" :alt="c.title" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
      </div>
      <div class="sc-body">
        <h3><a :href="c.url" rel="noopener">{{ c.title }}</a></h3>
        <div class="sc-desc" v-html="c.descriptionHtml"></div>
      </div>
      <ul v-if="c.platforms.length" class="sc-labels">
        <li v-for="p in c.platforms" :key="p">
          <a :href="platformHref(p)" @click="onTagLink($event, 'platform', p)">{{ platformInfo(p)?.label ?? p }}</a>
        </li>
      </ul>
      <ul class="sc-labels">
        <li v-for="t in c.tags" :key="t">
          <a :href="tagHref(t)" @click="onTagLink($event, 'tag', t)">
            {{ tagInfo(t)?.label ?? t }}<span class="sc-dot" :style="{ backgroundColor: tagInfo(t)?.color }" aria-hidden="true"></span>
          </a>
        </li>
      </ul>
    </li>
  </ul>
</template>
