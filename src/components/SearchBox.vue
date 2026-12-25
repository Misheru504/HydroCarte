<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import AppIcon from '/src/components/AppIcon.vue';

const props = defineProps({
  sites: { type: Array, default: () => [] },
  stations: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
});
const emit = defineEmits(['select', 'activate']);

const root = ref(null);
const input = ref(null);
const query = ref('');
const focused = ref(false);
const mobileOpen = ref(false);
const activeIndex = ref(-1);
const searchCache = new WeakMap();

function normalize(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('fr-FR')
    .trim();
}

function getSearchText(item) {
  if (!searchCache.has(item)) {
    searchCache.set(item, normalize([
      item.libelle_site,
      item.libelle_station,
      item.libelle_cours_eau,
      item.libelle_commune,
      item.libelle_departement,
      item.code_site,
      item.code_station,
    ].filter(Boolean).join(' ')));
  }
  return searchCache.get(item);
}

function rank(item, normalizedQuery) {
  const name = normalize(item.libelle_site || item.libelle_station);
  const course = normalize(item.libelle_cours_eau);
  const code = normalize(item.code_station || item.code_site);
  if (code === normalizedQuery) return 0;
  if (name.startsWith(normalizedQuery)) return 1;
  if (course.startsWith(normalizedQuery)) return 2;
  if (name.includes(normalizedQuery)) return 3;
  return 4;
}

function findMatches(items, normalizedQuery, terms, limit) {
  return items
    .filter((item) => {
      const text = getSearchText(item);
      return terms.every((term) => text.includes(term));
    })
    .map((item) => ({ item, score: rank(item, normalizedQuery) }))
    .sort((a, b) => a.score - b.score
      || String(a.item.libelle_site || a.item.libelle_station).localeCompare(String(b.item.libelle_site || b.item.libelle_station), 'fr'))
    .slice(0, limit)
    .map(({ item }) => item);
}

const results = computed(() => {
  const normalizedQuery = normalize(query.value);
  if (normalizedQuery.length < 2) return [];
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  return [
    ...findMatches(props.sites, normalizedQuery, terms, 6),
    ...findMatches(props.stations, normalizedQuery, terms, 4),
  ].slice(0, 9);
});

const showPanel = computed(() => focused.value && query.value.trim().length > 0);
const showHint = computed(() => normalize(query.value).length === 1);

watch(results, () => {
  activeIndex.value = results.value.length ? 0 : -1;
});

watch(mobileOpen, async (isOpen) => {
  if (isOpen) {
    await nextTick();
    input.value?.focus();
  }
});

function openMobile() {
  mobileOpen.value = true;
  focused.value = true;
}

function close() {
  focused.value = false;
  mobileOpen.value = false;
  activeIndex.value = -1;
  input.value?.blur();
}

function choose(item) {
  emit('select', item);
  query.value = '';
  close();
}

function moveActive(direction) {
  if (!results.value.length) return;
  focused.value = true;
  const next = activeIndex.value + direction;
  activeIndex.value = (next + results.value.length) % results.value.length;
}

function onEnter() {
  const item = results.value[activeIndex.value] || results.value[0];
  if (item) choose(item);
}

function onDocumentPointerDown(event) {
  if (root.value && !root.value.contains(event.target)) close();
}

onMounted(() => document.addEventListener('pointerdown', onDocumentPointerDown));
onUnmounted(() => document.removeEventListener('pointerdown', onDocumentPointerDown));
</script>

<template>
  <div
    ref="root"
    class="search"
    :class="{ 'search--mobile-open': mobileOpen }"
    @pointerdown.capture="emit('activate')"
    @focus.capture="emit('activate')"
  >
    <button
      class="icon-button search__mobile-trigger"
      aria-label="Ouvrir la recherche"
      title="Rechercher"
      @click="openMobile"
    >
      <AppIcon name="search" />
    </button>

    <form class="search__form" role="search" @submit.prevent="onEnter">
      <AppIcon class="search__icon" name="search" :size="19" />
      <label class="sr-only" for="hydrosite-search">Rechercher un site ou une station</label>
      <input
        id="hydrosite-search"
        ref="input"
        v-model="query"
        type="search"
        role="combobox"
        autocomplete="off"
        spellcheck="false"
        placeholder="Site, station, cours d’eau, code…"
        aria-autocomplete="list"
        aria-controls="search-results"
        :aria-expanded="showPanel"
        :aria-activedescendant="activeIndex >= 0 ? `search-option-${activeIndex}` : undefined"
        @focus="focused = true"
        @keydown.down.prevent="moveActive(1)"
        @keydown.up.prevent="moveActive(-1)"
        @keydown.enter.prevent="onEnter"
        @keydown.esc.prevent="close"
      />
      <span v-if="loading" class="search__loading" role="status">Chargement…</span>
      <button v-if="query" class="icon-button search__clear" aria-label="Effacer la recherche" @click="query = ''; input?.focus()">
        <AppIcon name="x" :size="17" />
      </button>
      <button class="icon-button search__close" aria-label="Fermer la recherche" @click="close">
        <AppIcon name="x" :size="19" />
      </button>
    </form>

    <div v-if="showPanel" id="search-results" class="search__panel surface">
      <p v-if="showHint" class="search__message">Saisissez au moins 2 caractères.</p>
      <p v-else-if="loading && !results.length" class="search__message" role="status">Chargement du référentiel…</p>
      <p v-else-if="!results.length" class="search__message">
        Aucun résultat pour « {{ query }} ». Essayez un nom, une commune ou un code officiel.
      </p>
      <ul v-else role="listbox" aria-label="Résultats de recherche">
        <li
          v-for="(item, index) in results"
          :id="`search-option-${index}`"
          :key="item.type === 'station' ? item.code_station : item.code_site"
          role="option"
          :aria-selected="activeIndex === index"
          :class="{ 'is-active': activeIndex === index }"
          @mouseenter="activeIndex = index"
          @mousedown.prevent
          @click="choose(item)"
        >
          <span class="search__result-icon" :class="`search__result-icon--${item.type}`">
            <AppIcon :name="item.type === 'station' ? 'station' : 'map-pin'" :size="18" />
          </span>
          <span class="search__result-copy">
            <strong>{{ item.type === 'station' ? item.libelle_station : item.libelle_site }}</strong>
            <span>{{ item.libelle_cours_eau }}<template v-if="item.libelle_commune"> · {{ item.libelle_commune }}</template></span>
          </span>
          <span class="search__result-type">{{ item.type === 'station' ? 'Station' : 'Site' }}</span>
          <code>{{ item.type === 'station' ? item.code_station : item.code_site }}</code>
        </li>
      </ul>
      <p v-if="results.length" class="search__footer">Entrée pour ouvrir · flèches pour naviguer</p>
    </div>
  </div>
</template>

<style scoped>
.search {
  position: relative;
  width: 100%;
}

.search__form {
  height: 42px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 6px 0 11px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.68);
  transition: border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
}

.search__form:focus-within {
  border-color: rgba(20, 86, 122, 0.5);
  background: var(--white);
  box-shadow: 0 0 0 3px rgba(46, 175, 193, 0.12);
}

.search__icon {
  flex: 0 0 auto;
  color: var(--muted);
}

.search input {
  width: 100%;
  min-width: 0;
  height: 38px;
  padding: 0;
  border: 0;
  outline: 0;
  color: var(--ink);
  background: transparent;
  font-size: 13px;
}

.search input::placeholder {
  color: var(--muted);
  opacity: 1;
}

.search input::-webkit-search-cancel-button {
  display: none;
}

.search__clear,
.search__close {
  width: 34px;
  height: 34px;
  flex-basis: 34px;
}

.search__close,
.search__mobile-trigger {
  display: none;
}

.search__loading {
  color: var(--muted);
  font-size: 11px;
  white-space: nowrap;
}

.search__panel {
  position: absolute;
  z-index: 80;
  top: calc(100% + 10px);
  left: 0;
  right: 0;
  overflow: hidden;
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-panel);
}

.search__panel ul {
  max-height: min(420px, 60vh);
  margin: 0;
  padding: 5px;
  overflow-y: auto;
  list-style: none;
}

.search__panel li {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr) auto;
  gap: 3px 8px;
  align-items: center;
  padding: 8px;
  border-radius: 9px;
  cursor: pointer;
}

.search__panel li.is-active {
  background: rgba(46, 175, 193, 0.11);
}

.search__result-icon {
  grid-row: 1 / 3;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  color: var(--action);
  background: rgba(20, 86, 122, 0.08);
}

.search__result-icon--station {
  color: var(--ink-soft);
  background: rgba(91, 114, 128, 0.1);
}

.search__result-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.search__result-copy strong {
  overflow: hidden;
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search__result-copy > span {
  overflow: hidden;
  color: var(--muted);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search__result-type {
  color: var(--muted);
  font-size: 10px;
}

.search__panel code {
  grid-column: 2 / 4;
  color: var(--muted);
  font-family: 'Quicksand', sans-serif;
  font-size: 9px;
  letter-spacing: 0.04em;
}

.search__message {
  margin: 0;
  padding: 14px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.45;
}

.search__footer {
  margin: 0;
  padding: 6px 12px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  background: rgba(237, 243, 245, 0.7);
  font-size: 10px;
  text-align: center;
}

@media (max-width: 767px) {
  .search {
    width: auto;
  }

  .search__form {
    display: none;
  }

  .search__mobile-trigger {
    display: inline-flex;
  }

  .search--mobile-open {
    position: fixed;
    z-index: 120;
    inset: 8px 8px auto;
    width: calc(100vw - 16px);
    max-width: none;
    justify-self: stretch;
  }

  .search--mobile-open .search__form {
    height: 54px;
    display: flex;
    border-radius: 16px;
    background: var(--surface-solid);
    box-shadow: var(--shadow-panel);
  }

  .search--mobile-open .search__mobile-trigger,
  .search--mobile-open .search__clear {
    display: none;
  }

  .search--mobile-open .search__close {
    display: inline-flex;
  }

  .search--mobile-open .search__panel {
    position: fixed;
    top: 70px;
    right: 8px;
    left: 8px;
    max-height: calc(100dvh - 82px);
  }

  .search--mobile-open .search__panel ul {
    max-height: calc(100dvh - 150px);
  }

  .search__footer {
    display: none;
  }
}
</style>
