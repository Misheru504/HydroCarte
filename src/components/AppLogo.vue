<script setup>
defineProps({
  compact: { type: Boolean, default: false },
});
</script>

<template>
  <span class="brand" :class="{ 'brand--compact': compact }" role="img" aria-label="Hydro’Carte">
    <svg class="brand__symbol" viewBox="0 0 32 38" fill="none" aria-hidden="true">
      <path d="M16 2C13.2 7.4 5 14.7 5 23a11 11 0 0 0 22 0C27 14.7 18.8 7.4 16 2Z" fill="currentColor" />
      <path d="M8 23.5c2.7 0 2.7-2.2 5.3-2.2s2.7 2.2 5.4 2.2 2.6-2.2 5.3-2.2M9.5 28c2.2 0 2.2-1.8 4.3-1.8s2.2 1.8 4.4 1.8 2.2-1.8 4.3-1.8" stroke="#EDF3F5" stroke-width="2" stroke-linecap="round" />
    </svg>
    <span v-if="!compact" class="brand__name">Hydro<span class="brand__apostrophe">’</span>Carte</span>
  </span>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: var(--action);
  white-space: nowrap;
}

.brand__symbol {
  width: 24px;
  height: 29px;
  flex: 0 0 auto;
}

.brand__name {
  color: var(--ink);
  font-family: 'Quicksand', sans-serif;
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1;
}

.brand__apostrophe {
  color: var(--aqua-ink);
}

.brand--compact .brand__symbol {
  width: 25px;
  height: 31px;
}

@media (max-width: 380px) {
  .brand__name {
    font-size: 19px;
  }

  .brand {
    gap: 6px;
  }
}
</style>
