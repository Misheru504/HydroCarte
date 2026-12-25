<script setup>
import AppIcon from '/src/components/AppIcon.vue';
import { formatNumber } from '/src/utils/format';

defineProps({
  count: { type: Number, default: 0 },
  loading: { type: Boolean, default: false },
  error: { type: Boolean, default: false },
  filterActive: { type: Boolean, default: false },
});
const emit = defineEmits(['retry', 'open-filters']);
</script>

<template>
  <div class="map-status surface" role="status">
    <template v-if="loading">
      <span class="map-status__pulse" aria-hidden="true" />
      <span>Chargement du référentiel…</span>
    </template>
    <template v-else-if="error">
      <AppIcon name="alert" :size="16" />
      <span>Référentiel indisponible</span>
      <button class="text-button" @click="emit('retry')">Réessayer</button>
    </template>
    <template v-else>
      <span class="map-status__dot" aria-hidden="true" />
      <strong>{{ formatNumber(count, 0) }} site{{ count > 1 ? 's' : '' }}</strong>
      <span class="map-status__source">Hub’Eau</span>
      <button v-if="filterActive" class="text-button" @click="emit('open-filters')">Filtre actif</button>
    </template>
  </div>
</template>

<style scoped>
.map-status {
  position: absolute;
  z-index: 20;
  bottom: 38px;
  left: 20px;
  min-height: 36px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 11px;
  border-radius: 999px;
  color: var(--ink-soft);
  font-size: 11px;
}

.map-status strong {
  color: var(--ink);
  font-weight: 600;
}

.map-status__dot,
.map-status__pulse {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--aqua-ink);
}

.map-status__pulse {
  animation: status-pulse 1.4s ease-in-out infinite;
}

.map-status__source {
  padding-left: 8px;
  border-left: 1px solid var(--line);
  color: var(--muted);
}

.map-status .text-button {
  min-height: 28px;
  padding: 2px 0 2px 5px;
  font-size: 10px;
}

@keyframes status-pulse {
  50% { opacity: 0.35; }
}

@media (max-width: 767px) {
  .map-status {
    display: none;
  }
}
</style>
