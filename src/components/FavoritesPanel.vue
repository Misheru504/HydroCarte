<script setup>
import AppIcon from '/src/components/AppIcon.vue';
import AppModal from '/src/components/AppModal.vue';

defineProps({
  favorites: { type: Array, default: () => [] },
});
const emit = defineEmits(['close', 'select', 'remove', 'open-info']);
</script>

<template>
  <AppModal
    title="Vos favoris"
    :subtitle="favorites.length ? `${favorites.length} site${favorites.length > 1 ? 's' : ''} conservé${favorites.length > 1 ? 's' : ''} sur cet appareil` : 'Votre sélection personnelle, sans compte'"
    @close="emit('close')"
  >
    <ul v-if="favorites.length" class="favorites-list">
      <li v-for="site in favorites" :key="site.code_site">
        <button class="favorite-site" @click="emit('select', site)">
          <span class="favorite-site__icon"><AppIcon name="map-pin" :size="19" /></span>
          <span>
            <strong>{{ site.libelle_site }}</strong>
            <span>{{ site.libelle_cours_eau }}</span>
            <small v-if="site.libelle_commune">{{ site.libelle_commune }} · {{ site.code_site }}</small>
            <small v-else>{{ site.code_site }}</small>
          </span>
        </button>
        <button
          class="icon-button favorite-remove"
          :aria-label="`Retirer ${site.libelle_site} des favoris`"
          title="Retirer des favoris"
          @click="emit('remove', site.code_site)"
        >
          <AppIcon name="trash" :size="18" />
        </button>
      </li>
    </ul>

    <div v-else class="favorites-empty">
      <span class="favorites-empty__icon"><AppIcon name="heart" :size="30" /></span>
      <h3>Gardez vos sites à portée de main</h3>
      <p>Ouvrez une fiche puis touchez le cœur. Vos favoris restent dans ce navigateur, même après un rechargement.</p>
      <button class="button button--primary" @click="emit('close')">Explorer la carte</button>
    </div>

    <button class="favorites-sources" @click="emit('open-info')">
      <AppIcon name="book" :size="18" />
      Consulter les sources et la méthode
    </button>
  </AppModal>
</template>

<style scoped>
.favorites-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.favorites-list li {
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--line);
  border-radius: var(--radius-medium);
  background: rgba(255, 255, 255, 0.52);
}

.favorite-site {
  min-width: 0;
  flex: 1;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 6px 9px 10px;
  border: 0;
  border-radius: var(--radius-medium);
  background: transparent;
  text-align: left;
}

.favorite-site:hover {
  background: rgba(46, 175, 193, 0.07);
}

.favorite-site__icon {
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  color: var(--action);
  background: rgba(20, 86, 122, 0.08);
}

.favorite-site > span:last-child {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.favorite-site strong,
.favorite-site span span,
.favorite-site small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.favorite-site strong {
  font-size: 12px;
  font-weight: 600;
}

.favorite-site span span,
.favorite-site small {
  color: var(--muted);
  font-size: 10px;
}

.favorite-remove {
  margin-right: 7px;
  color: var(--muted);
}

.favorite-remove:hover {
  color: var(--danger);
  background: rgba(155, 52, 52, 0.08);
}

.favorites-empty {
  padding: 8px 8px 14px;
  text-align: center;
}

.favorites-empty__icon {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  margin: 0 auto 10px;
  border-radius: 16px;
  color: var(--action);
  background: rgba(46, 175, 193, 0.12);
}

.favorites-empty h3 {
  margin: 0 0 6px;
  font-family: 'Quicksand', sans-serif;
  font-size: 19px;
  font-weight: 600;
}

.favorites-empty p {
  max-width: 360px;
  margin: 0 auto 14px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}

.favorites-sources {
  width: 100%;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 12px;
  padding: 8px;
  border: 0;
  border-top: 1px solid var(--line);
  color: var(--action);
  background: transparent;
  font-size: 12px;
  font-weight: 600;
}
</style>
