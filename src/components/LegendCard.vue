<script setup>
import { ref } from 'vue';
import AppIcon from '/src/components/AppIcon.vue';
import { formatDateTime } from '/src/utils/format';

const props = defineProps({
  hasSelectedSite: { type: Boolean, default: false },
  filterActive: { type: Boolean, default: false },
  meta: { type: Object, default: null },
  freshnessError: { type: Boolean, default: false },
});
const emit = defineEmits(['open-filters', 'open-info']);
const open = ref(typeof window === 'undefined' || window.matchMedia('(min-width: 768px)').matches);

const items = [
  { key: 'very-recent', label: 'Moins de 6 h' },
  { key: 'recent', label: 'De 6 à 24 h' },
  { key: 'old', label: 'De 24 h à 7 j' },
  { key: 'ancient', label: 'Plus de 7 j' },
  { key: 'unreported', label: 'Hors extrait' },
];
</script>

<template>
  <aside class="legend surface" :class="{ 'legend--with-site': hasSelectedSite, 'legend--open': open }" aria-label="Légende cartographique">
    <button class="legend__header" :aria-expanded="open" aria-controls="legend-content" @click="open = !open">
      <AppIcon name="layers" :size="18" />
      <strong>Légende</strong>
      <span v-if="filterActive" class="legend__filter-dot" title="Filtre actif" />
      <AppIcon class="legend__chevron" :name="open ? 'chevron-down' : 'chevron-up'" :size="16" />
    </button>

    <div v-if="open" id="legend-content" class="legend__content">
      <p class="legend__title">Dernière transmission détectée</p>
      <ul v-if="!freshnessError" class="legend__list">
        <li v-for="item in items" :key="item.key">
          <span class="status-dot" :class="[`status-dot--${item.key}`, { 'status-dot--empty': item.key === 'unreported' }]" />
          <span>{{ item.label }}</span>
        </li>
      </ul>
      <p v-else class="legend__error">Fraîcheur indisponible</p>
      <p class="legend__note">La couleur indique une date de publication, pas l’état du cours d’eau.</p>
      <p v-if="meta?.observationWindow?.newest && !freshnessError" class="legend__meta">
        Extrait jusqu’au {{ formatDateTime(meta.observationWindow.newest) }}
      </p>
      <div class="legend__actions">
        <button class="text-button" @click="emit('open-filters')">
          <AppIcon name="filter" :size="15" /> Filtrer
        </button>
        <button class="icon-button" aria-label="À propos des sources et de la légende" title="Sources et méthode" @click="emit('open-info')">
          <AppIcon name="info" :size="17" />
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.legend {
  position: absolute;
  z-index: 25;
  right: 20px;
  bottom: 34px;
  width: 220px;
  overflow: hidden;
  border-radius: var(--radius-medium);
}

.legend__header {
  width: 100%;
  min-height: 44px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 0;
  color: var(--ink-soft);
  background: transparent;
  text-align: left;
}

.legend__header strong {
  flex: 1;
  font-size: 12px;
  font-weight: 600;
}

.legend__chevron {
  color: var(--muted);
}

.legend__filter-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--aqua-ink);
}

.legend__content {
  padding: 0 12px 8px;
}

.legend__title {
  margin: 2px 0 8px;
  color: var(--muted);
  font-size: 10px;
  line-height: 1.35;
}

.legend__list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px 9px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.legend__list li {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ink-soft);
  font-size: 11px;
  white-space: nowrap;
}

.legend__list .status-dot {
  width: 8px;
  height: 8px;
  flex-basis: 8px;
  box-shadow: none;
}

.status-dot--empty {
  border: 1px solid var(--white);
  background: #64808C;
  box-shadow: 0 0 0 1px #64808C !important;
}

.legend__note,
.legend__meta,
.legend__error {
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 10px;
  line-height: 1.4;
}

.legend__meta {
  padding-top: 8px;
  border-top: 1px solid var(--line);
}

.legend__error {
  color: var(--danger);
  font-size: 11px;
}

.legend__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
}

.legend__actions .text-button {
  min-height: 38px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}

.legend__actions .icon-button {
  width: 38px;
  height: 38px;
  flex-basis: 38px;
}

@media (max-width: 767px) {
  .legend {
    right: 12px;
    bottom: calc(18px + env(safe-area-inset-bottom));
    width: auto;
    min-width: 126px;
    border-radius: 14px;
    transition: bottom 280ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .legend--with-site {
    bottom: calc(var(--sheet-peek) + 12px + env(safe-area-inset-bottom));
  }

  .legend--open {
    width: min(280px, calc(100vw - 24px));
    max-height: calc(100dvh - 160px);
    overflow-y: auto;
  }

  .legend--open.legend--with-site {
    max-height: calc(100dvh - 320px);
  }

  .legend__header {
    min-height: 44px;
  }

  .legend__list {
    grid-template-columns: 1fr 1fr;
  }

  .legend__list li {
    font-size: 11px;
  }
}
</style>
