<script setup>
import AppIcon from '/src/components/AppIcon.vue';
import AppModal from '/src/components/AppModal.vue';
import { formatDateTime, formatNumber } from '/src/utils/format';

const props = defineProps({
  modelValue: { type: String, default: 'all' },
  counts: { type: Object, default: () => ({}) },
  meta: { type: Object, default: null },
  error: { type: Boolean, default: false },
  resultCount: { type: Number, default: 0 },
});
const emit = defineEmits(['update:modelValue', 'close', 'open-info']);

const options = [
  { value: 'all', label: 'Tous les sites', description: 'Afficher l’intégralité du référentiel.' },
  { value: 'very-recent', label: 'Moins de 6 heures', description: 'Dernière transmission très récente.', color: 'very-recent' },
  { value: 'recent', label: 'De 6 à 24 heures', description: 'Transmission récente, mais plus de 6 h.', color: 'recent' },
  { value: 'old', label: 'Plus de 24 heures', description: 'Observation ancienne ou historique.', color: 'old' },
  { value: 'unreported', label: 'Non détectés dans l’extrait', description: 'Absents de la fenêtre de publication chargée.', color: 'unreported' },
];

function choose(value) {
  if (props.error && value !== 'all') return;
  emit('update:modelValue', value);
}
</script>

<template>
  <AppModal title="Filtrer les sites" subtitle="La fraîcheur décrit une transmission, pas l’état hydrologique." @close="emit('close')">
    <div class="filter-list" role="radiogroup" aria-label="Fraîcheur des observations">
      <label
        v-for="option in options"
        :key="option.value"
        class="filter-option"
        :class="{ 'is-selected': modelValue === option.value, 'is-disabled': error && option.value !== 'all' }"
      >
        <input
          type="radio"
          name="freshness-filter"
          :value="option.value"
          :checked="modelValue === option.value"
          :disabled="error && option.value !== 'all'"
          @change="choose(option.value)"
        />
        <span v-if="option.color" class="status-dot" :class="`status-dot--${option.color}`" aria-hidden="true" />
        <span v-else class="filter-option__all"><AppIcon name="layers" :size="18" /></span>
        <span class="filter-option__copy">
          <strong>{{ option.label }}</strong>
          <span>{{ option.description }}</span>
        </span>
        <span class="filter-option__count">{{ formatNumber(counts[option.value] || 0, 0) }}</span>
      </label>
    </div>

    <div v-if="error" class="filter-note filter-note--error" role="alert">
      <AppIcon name="alert" :size="19" />
      <p>La fraîcheur n’a pas pu être chargée. Seuls les sites et leurs fiches restent disponibles.</p>
    </div>
    <div v-else class="filter-note">
      <AppIcon name="info" :size="19" />
      <div>
        <p>Cet extrait partiel contient les dernières lignes publiées par Hub’Eau, pas tout l’historique.</p>
        <p v-if="meta?.observationWindow?.newest">
          Fenêtre chargée jusqu’au {{ formatDateTime(meta.observationWindow.newest) }} · {{ formatNumber(meta.siteCount, 0) }} sites détectés.
        </p>
        <button class="text-button" @click="emit('open-info')">Comprendre cette limite</button>
      </div>
    </div>

    <div class="filter-actions">
      <button class="button button--ghost" :disabled="modelValue === 'all'" @click="choose('all')">Réinitialiser</button>
      <button class="button button--primary" @click="emit('close')">
        Afficher {{ formatNumber(resultCount, 0) }} site{{ resultCount > 1 ? 's' : '' }}
      </button>
    </div>
  </AppModal>
</template>

<style scoped>
.filter-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.filter-option {
  min-height: 56px;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.48);
  cursor: pointer;
}

.filter-option.is-selected {
  border-color: rgba(20, 86, 122, 0.46);
  background: rgba(46, 175, 193, 0.09);
  box-shadow: inset 0 0 0 1px rgba(20, 86, 122, 0.08);
}

.filter-option.is-disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.filter-option input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.filter-option:has(input:focus-visible) {
  outline: 3px solid var(--aqua-ink);
  outline-offset: 2px;
}

.filter-option__all {
  width: 9px;
  display: grid;
  place-items: center;
  color: var(--action);
}

.filter-option__copy {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.filter-option__copy strong {
  font-size: 12px;
  font-weight: 600;
}

.filter-option__copy > span {
  color: var(--muted);
  font-size: 10px;
  line-height: 1.35;
}

.filter-option__count {
  min-width: 40px;
  color: var(--ink-soft);
  font-family: 'Quicksand', sans-serif;
  font-size: 16px;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.filter-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 12px;
  padding: 10px;
  border-radius: 10px;
  color: var(--ink-soft);
  background: rgba(20, 86, 122, 0.06);
  font-size: 10px;
  line-height: 1.45;
}

.filter-note > svg {
  flex: 0 0 auto;
  margin-top: 2px;
  color: var(--action);
}

.filter-note p {
  margin: 0 0 5px;
}

.filter-note .text-button {
  min-height: 36px;
  padding: 3px 0;
  font-size: 10px;
}

.filter-note--error {
  color: var(--danger);
  background: rgba(155, 52, 52, 0.07);
}

.filter-actions {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
}

@media (max-width: 420px) {
  .filter-actions {
    gap: 8px;
  }

  .filter-actions .button {
    padding-inline: 10px;
    font-size: 12px;
  }

  .filter-actions .button--primary {
    flex: 1;
  }
}
</style>
