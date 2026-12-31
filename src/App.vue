<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import FavoritesPanel from '/src/components/FavoritesPanel.vue';
import FilterPanel from '/src/components/FilterPanel.vue';
import InfoPanel from '/src/components/InfoPanel.vue';
import ContactPanel from '/src/components/ContactPanel.vue';
import NewsPanel from '/src/components/NewsPanel.vue';
import LegendCard from '/src/components/LegendCard.vue';
import MapStatus from '/src/components/MapStatus.vue';
import MapView from '/src/components/MapView.vue';
import SiteSidebar from '/src/components/SiteSidebar.vue';
import TopBar from '/src/components/TopBar.vue';
import AppIcon from '/src/components/AppIcon.vue';
import { useFavorites } from '/src/composables/useFavorites';
import { useSelectedSite } from '/src/composables/useSelectedSite';
import { useSites } from '/src/composables/useSites';
import { useUnreadNews } from '/src/composables/useUnreadNews';
import { getFreshness } from '/src/utils/format';

const mapView = ref(null);
const activeFilter = ref('all');
const activePanel = ref(null);
const contactReturnPanel = ref('info');
const toast = ref('');
const now = ref(Date.now());
let toastTimer = null;
let clockTimer = null;
let infoFocusTarget = null;

const {
  sites: rawSites,
  stations,
  freshness,
  freshnessMeta,
  loading: sitesLoading,
  stationsLoading,
  error: sitesError,
  stationsError,
  freshnessError,
  loadSitesData,
  loadStationsData,
} = useSites();
const { site, selectSite, clearSite } = useSelectedSite();
const { favorites, removeFavorite } = useFavorites();
const { hasUnreadNews, markNewsAsRead } = useUnreadNews();

const decoratedSites = computed(() => rawSites.value.map((item) => {
  const entry = freshness.value[item.code_site];
  const status = freshnessError.value
    ? { key: 'unknown' }
    : getFreshness(entry?.date, now.value);

  return {
    ...item,
    observationDate: entry?.date || null,
    observationGrandeurs: entry?.grandeurs || [],
    freshness: status.key,
  };
}));

const counts = computed(() => {
  const result = {
    all: decoratedSites.value.length,
    'very-recent': 0,
    recent: 0,
    old: 0,
    ancient: 0,
    unreported: 0,
    unknown: 0,
  };
  decoratedSites.value.forEach((item) => {
    if (Object.hasOwn(result, item.freshness)) result[item.freshness] += 1;
  });
  result.old += result.ancient;
  return result;
});

const filteredSites = computed(() => {
  if (activeFilter.value === 'all') return decoratedSites.value;
  if (activeFilter.value === 'old') {
    return decoratedSites.value.filter((item) => ['old', 'ancient'].includes(item.freshness));
  }
  return decoratedSites.value.filter((item) => item.freshness === activeFilter.value);
});

const filterActive = computed(() => activeFilter.value !== 'all');

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.value = message;
  toastTimer = window.setTimeout(() => {
    toast.value = '';
  }, 3600);
}

async function initializeData() {
  await loadSitesData();
  if (freshnessError.value) {
    showToast('La fraîcheur des observations n’a pas pu être chargée. Les fiches restent disponibles.');
  }
}

async function ensureStations() {
  await loadStationsData();
  if (stationsError.value) {
    showToast('La recherche de stations est momentanément indisponible. Nouvelle tentative à la prochaine recherche.');
  }
}

function canReceiveFocus(element) {
  return element instanceof HTMLElement
    && element !== document.body
    && element.isConnected
    && element.getClientRects().length > 0
    && typeof element.focus === 'function';
}

function openInfo() {
  if (!activePanel.value && canReceiveFocus(document.activeElement)) {
    infoFocusTarget = document.activeElement;
  }
  activePanel.value = 'info';
}

function closeInfo() {
  activePanel.value = null;
  nextTick(() => {
    const topbarTrigger = document.querySelector('.topbar__info');
    const legendTrigger = document.querySelector('.legend__header');
    let target = infoFocusTarget;
    if (!canReceiveFocus(target)) {
      target = canReceiveFocus(topbarTrigger) ? topbarTrigger : legendTrigger;
    }
    target?.focus?.();
    infoFocusTarget = null;
  });
}

function openNews() {
  markNewsAsRead();
  activePanel.value = 'news';
}

function openContact(returnPanel = 'info') {
  contactReturnPanel.value = returnPanel;
  activePanel.value = 'contact';
}

function closeContact() {
  activePanel.value = contactReturnPanel.value;
}

function handleSelect(result) {
  activePanel.value = null;
  if (result.type === 'station') {
    const parent = decoratedSites.value.find((item) => item.code_site === result.code_site) || {
      type: 'site',
      code_site: result.code_site,
      libelle_site: result.libelle_site,
      libelle_cours_eau: result.libelle_cours_eau,
      libelle_commune: result.libelle_commune,
      coords: result.coords,
    };
    selectSite({
      ...parent,
      focusCoords: result.coords,
      selectedStationCode: result.code_station,
    });
    return;
  }

  selectSite({
    ...result,
    type: 'site',
    focusCoords: null,
    selectedStationCode: null,
  });
}

function resetMap() {
  activePanel.value = null;
  activeFilter.value = 'all';
  clearSite();
  mapView.value?.resetView();
}

function removeFromFavorites(codeSite) {
  removeFavorite(codeSite);
  showToast('Site retiré des favoris.');
}

watch(freshnessError, (error) => {
  if (error) activeFilter.value = 'all';
});

onMounted(() => {
  initializeData();
  clockTimer = window.setInterval(() => {
    now.value = Date.now();
  }, 5 * 60 * 1000);
});

onUnmounted(() => {
  window.clearTimeout(toastTimer);
  window.clearInterval(clockTimer);
});
</script>

<template>
  <main class="app-shell">
    <MapView
      ref="mapView"
      :sites="filteredSites"
      :has-selected-site="Boolean(site)"
      :filter-active="filterActive"
      @notify="showToast"
      @open-filters="activePanel = 'filters'"
    />

    <TopBar
      :sites="decoratedSites"
      :stations="stations"
      :loading="sitesLoading || stationsLoading"
      :favorite-count="favorites.length"
      :filter-active="filterActive"
      :has-unread-news="hasUnreadNews"
      @select="handleSelect"
      @activate="ensureStations"
      @reset="resetMap"
      @open-favorites="activePanel = 'favorites'"
      @open-filters="activePanel = 'filters'"
      @open-info="openInfo"
    />

    <MapStatus
      v-if="!site"
      :count="filteredSites.length"
      :loading="sitesLoading"
      :error="Boolean(sitesError)"
      :filter-active="filterActive"
      @retry="initializeData"
      @open-filters="activePanel = 'filters'"
    />

    <SiteSidebar
      @notify="showToast"
      @open-info="openInfo"
    />

    <LegendCard
      :has-selected-site="Boolean(site)"
      :filter-active="filterActive"
      :meta="freshnessMeta"
      :freshness-error="Boolean(freshnessError)"
      @open-filters="activePanel = 'filters'"
      @open-info="openInfo"
    />

    <FavoritesPanel
      v-if="activePanel === 'favorites'"
      :favorites="favorites"
      @close="activePanel = null"
      @select="handleSelect"
      @remove="removeFromFavorites"
      @open-info="openInfo"
    />

    <FilterPanel
      v-if="activePanel === 'filters'"
      v-model="activeFilter"
      :counts="counts"
      :meta="freshnessMeta"
      :error="Boolean(freshnessError)"
      :result-count="filteredSites.length"
      @close="activePanel = null"
      @open-info="openInfo"
    />

    <InfoPanel
      v-if="activePanel === 'info'"
      :meta="freshnessMeta"
      :site-count="rawSites.length"
      :station-count="stations.length"
      :has-unread-news="hasUnreadNews"
      @close="closeInfo"
      @open-contact="openContact('info')"
      @open-news="openNews"
    />

    <NewsPanel
      v-if="activePanel === 'news'"
      @close="activePanel = 'info'"
      @open-contact="openContact('news')"
    />

    <ContactPanel
      v-if="activePanel === 'contact'"
      @close="closeContact"
    />

    <Transition name="toast">
      <div v-if="toast" class="toast surface" :class="{ 'toast--with-site': site }" role="status">
        <AppIcon name="info" :size="18" />
        <span>{{ toast }}</span>
        <button class="icon-button" aria-label="Fermer la notification" @click="toast = ''">
          <AppIcon name="x" :size="16" />
        </button>
      </div>
    </Transition>
  </main>
</template>

<style scoped>
.app-shell {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.toast {
  position: absolute;
  z-index: 150;
  bottom: 24px;
  left: 50%;
  width: max-content;
  max-width: min(480px, calc(100vw - 32px));
  min-height: 50px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 8px 8px 15px;
  transform: translateX(-50%);
  border-radius: 15px;
  color: var(--ink-soft);
  box-shadow: var(--shadow-panel);
  font-size: 12px;
  line-height: 1.45;
}

.toast > svg {
  flex: 0 0 auto;
  color: var(--action);
}

.toast > span {
  flex: 1;
}

.toast .icon-button {
  width: 36px;
  height: 36px;
  flex-basis: 36px;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 180ms ease, translate 180ms ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  translate: 0 8px;
}

@media (max-width: 767px) {
  .toast {
    bottom: calc(82px + env(safe-area-inset-bottom));
  }

  .toast--with-site {
    bottom: calc(var(--sheet-peek) + 14px + env(safe-area-inset-bottom));
  }
}
</style>
