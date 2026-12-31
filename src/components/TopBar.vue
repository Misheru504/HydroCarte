<script setup>
import AppIcon from '/src/components/AppIcon.vue';
import AppLogo from '/src/components/AppLogo.vue';
import SearchBox from '/src/components/SearchBox.vue';

defineProps({
  sites: { type: Array, default: () => [] },
  stations: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  favoriteCount: { type: Number, default: 0 },
  filterActive: { type: Boolean, default: false },
  hasUnreadNews: { type: Boolean, default: false },
});
const emit = defineEmits(['select', 'activate', 'reset', 'open-favorites', 'open-filters', 'open-info']);
</script>

<template>
  <header class="topbar">
    <div class="topbar__inner surface">
      <button class="topbar__brand" aria-label="Hydro’Carte, réinitialiser la carte" @click="emit('reset')">
        <AppLogo />
      </button>

      <SearchBox
        class="topbar__search"
        :sites="sites"
        :stations="stations"
        :loading="loading"
        @select="emit('select', $event)"
        @activate="emit('activate')"
      />

      <nav class="topbar__actions" aria-label="Outils de l’application">
        <button
          class="topbar__action topbar__filter"
          :class="{ 'is-active': filterActive }"
          aria-label="Filtrer les sites"
          title="Filtres"
          @click="emit('open-filters')"
        >
          <AppIcon name="filter" :size="20" />
          <span class="topbar__action-label">Filtrer</span>
          <span v-if="filterActive" class="topbar__active-dot" aria-hidden="true" />
        </button>
        <button
          class="topbar__action"
          aria-label="Ouvrir les favoris"
          title="Favoris"
          @click="emit('open-favorites')"
        >
          <AppIcon name="heart" :size="20" />
          <span class="topbar__action-label">Favoris</span>
          <span v-if="favoriteCount" class="topbar__badge">{{ favoriteCount > 99 ? '99+' : favoriteCount }}</span>
        </button>
        <button
          class="topbar__action topbar__info"
          aria-label="Ouvrir À propos"
          :aria-describedby="hasUnreadNews ? 'topbar-news-status' : undefined"
          title="À propos"
          @click="emit('open-info')"
        >
          <AppIcon name="info" :size="20" />
          <span class="topbar__action-label">À propos</span>
          <span v-if="hasUnreadNews" class="topbar__news-dot" aria-hidden="true" />
        </button>
        <span v-if="hasUnreadNews" id="topbar-news-status" class="sr-only">Nouveautés non lues</span>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  position: absolute;
  z-index: 60;
  top: 16px;
  right: 16px;
  left: 16px;
  pointer-events: none;
}

.topbar__inner {
  width: 100%;
  max-width: 1500px;
  min-height: 58px;
  display: grid;
  grid-template-columns: auto minmax(280px, 540px) auto;
  justify-content: space-between;
  gap: 14px;
  align-items: center;
  margin: 0 auto;
  padding: 6px 8px 6px 14px;
  border-radius: 16px;
  pointer-events: auto;
}

.topbar__brand {
  display: inline-flex;
  padding: 4px 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
}

.topbar__search {
  justify-self: center;
}

.topbar__actions {
  display: flex;
  align-items: center;
  gap: 3px;
}

.topbar__action {
  position: relative;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 8px;
  border: 0;
  border-radius: 10px;
  color: var(--ink-soft);
  background: transparent;
  font-size: 11px;
  font-weight: 600;
}

.topbar__action:hover,
.topbar__action.is-active {
  color: var(--action);
  background: rgba(20, 86, 122, 0.08);
}

.topbar__active-dot {
  position: absolute;
  top: 7px;
  right: 7px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--aqua-ink);
}

.topbar__news-dot {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 8px;
  height: 8px;
  border: 2px solid var(--surface-solid);
  border-radius: 50%;
  background: var(--aqua-ink);
  pointer-events: none;
}

.topbar__badge {
  position: absolute;
  top: 1px;
  right: 0;
  min-width: 18px;
  height: 18px;
  display: grid;
  place-items: center;
  padding: 0 4px;
  border: 2px solid var(--surface-solid);
  border-radius: 999px;
  color: var(--white);
  background: var(--action);
  font-size: 9px;
  line-height: 1;
}

@media (max-width: 1050px) {
  .topbar__inner {
    grid-template-columns: auto minmax(220px, 1fr) auto;
    gap: 12px;
  }

  .topbar__action-label {
    display: none;
  }
}

@media (max-width: 767px) {
  .topbar {
    top: max(8px, env(safe-area-inset-top));
    right: 8px;
    left: 8px;
  }

  .topbar__inner {
    min-height: 54px;
    grid-template-columns: auto 1fr auto;
    gap: 7px;
    padding: 4px 7px 4px 11px;
    border-radius: 15px;
    background: rgba(247, 250, 250, 0.97);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  .topbar__search {
    justify-self: end;
  }

  .topbar__actions {
    gap: 0;
  }

  .topbar__action {
    width: 44px;
    min-width: 44px;
    min-height: 44px;
    padding: 6px;
  }

  .topbar__filter {
    display: none;
  }
}

@media (max-width: 380px) {
  .topbar__brand :deep(.brand__name) {
    display: none;
  }

  .topbar__info {
    display: inline-flex;
  }
}
</style>
