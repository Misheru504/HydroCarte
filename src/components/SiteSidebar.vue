<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import AppIcon from '/src/components/AppIcon.vue';
import MeasurementCard from '/src/components/MeasurementCard.vue';
import { useFavorites } from '/src/composables/useFavorites';
import { useSelectedSite } from '/src/composables/useSelectedSite';
import {
  formatCoordonnees,
  formatDate,
  formatDateTime,
  formatRelativeDate,
  getFreshness,
} from '/src/utils/format';

const emit = defineEmits(['close', 'notify', 'open-info']);
const {
  site,
  measurements,
  histories,
  measurementErrors,
  stations,
  loading,
  stationsLoading,
  stationsError,
  error,
  clearSite,
  refresh,
} = useSelectedSite();
const { isFavorite, toggleFavorite } = useFavorites();

const expanded = ref(false);
const isMobile = ref(false);
const content = ref(null);
let mediaQuery = null;
let touchStartY = null;

const hasMeasurements = computed(() => Boolean(measurements.value.H || measurements.value.Q));
const hasMeasurementError = computed(() => Boolean(measurementErrors.value.H || measurementErrors.value.Q));
const latestObservation = computed(() => [measurements.value.H, measurements.value.Q]
  .filter(Boolean)
  .sort((a, b) => b.timestamp - a.timestamp)[0] || null);
const siteFreshness = computed(() => getFreshness(latestObservation.value?.date_obs));
const availability = computed(() => [
  { key: 'H', label: 'Hauteur d’eau', ...getAvailability('H') },
  { key: 'Q', label: 'Débit', ...getAvailability('Q') },
]);

function getAvailability(grandeur) {
  if (measurements.value[grandeur]) return { state: 'available', statusLabel: 'Disponible', icon: 'check' };
  if (measurementErrors.value[grandeur]) return { state: 'error', statusLabel: 'Erreur', icon: 'alert' };
  if (loading.value) return { state: 'loading', statusLabel: 'Chargement', icon: 'clock' };
  return { state: 'unavailable', statusLabel: 'Non disponible', icon: 'minus' };
}

function close() {
  clearSite();
  emit('close');
  nextTick(() => document.getElementById('main-map')?.focus());
}

function toggleSiteFavorite() {
  if (!site.value) return;
  const wasFavorite = isFavorite(site.value.code_site);
  toggleFavorite(site.value);
  emit('notify', wasFavorite ? 'Site retiré des favoris.' : 'Site ajouté aux favoris.');
}

function onTouchStart(event) {
  touchStartY = event.touches[0]?.clientY ?? null;
}

function onTouchEnd(event) {
  if (touchStartY === null) return;
  const endY = event.changedTouches[0]?.clientY ?? touchStartY;
  const distance = endY - touchStartY;
  touchStartY = null;
  if (Math.abs(distance) > 42) {
    event.preventDefault();
    expanded.value = distance < 0;
  }
}

function onMediaChange(event) {
  isMobile.value = event.matches;
}

watch(site, async (newSite) => {
  expanded.value = Boolean(newSite?.selectedStationCode);
  if (newSite?.selectedStationCode) {
    await nextTick();
    document.getElementById(`station-${newSite.selectedStationCode}`)?.scrollIntoView({ block: 'nearest' });
  }
});

watch(stations, async () => {
  if (site.value?.selectedStationCode && expanded.value) {
    await nextTick();
    document.getElementById(`station-${site.value.selectedStationCode}`)?.scrollIntoView({ block: 'nearest' });
  }
});

onMounted(() => {
  mediaQuery = window.matchMedia('(max-width: 767px)');
  isMobile.value = mediaQuery.matches;
  mediaQuery.addEventListener('change', onMediaChange);
});

onUnmounted(() => mediaQuery?.removeEventListener('change', onMediaChange));
</script>

<template>
  <aside
    v-if="site"
    class="site-sidebar surface"
    :class="{ 'is-expanded': expanded }"
    aria-label="Fiche du site hydrométrique"
  >
    <button
      class="sheet-handle"
      :aria-expanded="expanded"
      :aria-label="expanded ? 'Réduire la fiche du site' : 'Agrandir la fiche du site'"
      @click="expanded = !expanded"
      @touchstart="onTouchStart"
      @touchend="onTouchEnd"
    >
      <span class="sheet-handle__bar" aria-hidden="true" />
      <span>{{ expanded ? 'Réduire la fiche' : 'Voir toutes les informations' }}</span>
      <AppIcon :name="expanded ? 'chevron-down' : 'chevron-up'" :size="17" />
    </button>

    <header class="site-header">
      <div class="site-header__topline">
        <p class="site-header__course"><AppIcon name="waves" :size="16" /> {{ site.libelle_cours_eau }}</p>
        <div class="site-header__actions">
          <button
            class="icon-button"
            :class="{ 'is-active': isFavorite(site.code_site) }"
            :aria-label="isFavorite(site.code_site) ? 'Retirer ce site des favoris' : 'Ajouter ce site aux favoris'"
            :aria-pressed="isFavorite(site.code_site)"
            title="Favori"
            @click="toggleSiteFavorite"
          >
            <AppIcon :name="isFavorite(site.code_site) ? 'heart-filled' : 'heart'" :size="20" />
          </button>
          <button class="icon-button" aria-label="Fermer la fiche" title="Fermer" @click="close">
            <AppIcon name="x" :size="20" />
          </button>
        </div>
      </div>
      <h2>{{ site.libelle_site }}</h2>
      <div class="site-header__identifiers">
        <span>Site {{ site.code_site }}</span>
        <span v-if="site.libelle_commune">{{ site.libelle_commune }}</span>
      </div>
      <div class="site-header__status" role="status">
        <template v-if="latestObservation">
          <span class="status-dot" :class="`status-dot--${siteFreshness.key}`" />
          <span>{{ siteFreshness.shortLabel }} · {{ formatRelativeDate(latestObservation.date_obs) }}</span>
        </template>
        <template v-else-if="loading">
          <span class="site-header__loading-dot" />
          <span>Interrogation de Hub’Eau…</span>
        </template>
        <template v-else>
          <span class="status-dot" />
          <span>{{ hasMeasurementError ? 'Mesures momentanément indisponibles' : 'Aucune mesure de débit ou de hauteur publiée' }}</span>
        </template>
      </div>
    </header>

    <div
      ref="content"
      class="site-sidebar__content"
      :inert="isMobile && !expanded"
      :aria-hidden="isMobile && !expanded"
    >
      <div v-if="loading && !hasMeasurements" class="measurements-loading" role="status">
        <span class="sr-only">Chargement des mesures Hub’Eau</span>
        <div class="skeleton measurements-loading__title" />
        <div class="skeleton measurements-loading__value" />
        <div class="skeleton measurements-loading__chart" />
      </div>

      <div v-if="error && !hasMeasurements && !loading" class="sidebar-alert" role="alert">
        <AppIcon name="alert" :size="20" />
        <div>
          <strong>Mesures impossibles à charger</strong>
          <p>Vérifiez votre connexion puis relancez l’interrogation de Hub’Eau.</p>
          <button class="text-button" @click="refresh">Réessayer</button>
        </div>
      </div>

      <section v-if="hasMeasurements" class="sidebar-section sidebar-section--measures" aria-labelledby="measurements-title">
        <div class="section-heading">
          <h3 id="measurements-title">Dernières mesures</h3>
          <span>Hub’Eau</span>
        </div>
        <div class="measurement-list">
          <MeasurementCard
            v-if="measurements.Q"
            grandeur="Q"
            :measurement="measurements.Q"
            :history="histories.Q"
          />
          <MeasurementCard
            v-if="measurements.H"
            grandeur="H"
            :measurement="measurements.H"
            :history="histories.H"
          />
        </div>
      </section>

      <section class="sidebar-section" aria-labelledby="availability-title">
        <div class="section-heading">
          <h3 id="availability-title">Disponibilité</h3>
        </div>
        <ul class="availability-list">
          <li v-for="item in availability" :key="item.key" :class="`availability-list__item--${item.state}`">
            <span class="availability-list__icon"><AppIcon :name="item.icon" :size="15" /></span>
            <span>{{ item.label }}</span>
            <strong>{{ item.statusLabel }}</strong>
          </li>
        </ul>
        <p class="section-note">Une donnée absente ne signifie pas un débit nul. Les deux grandeurs sont interrogées séparément.</p>
        <button v-if="hasMeasurementError" class="text-button section-retry" @click="refresh">
          <AppIcon name="refresh" :size="15" /> Relancer la récupération
        </button>
      </section>

      <section class="sidebar-section" aria-labelledby="stations-title">
        <div class="section-heading">
          <h3 id="stations-title">Stations associées</h3>
          <span v-if="stations.length">{{ stations.length }}</span>
        </div>
        <div v-if="stationsLoading" class="stations-loading" role="status">
          <span class="skeleton" /><span class="skeleton" />
          <span class="sr-only">Chargement des stations</span>
        </div>
        <div v-else-if="stationsError" class="inline-error" role="alert">
          Stations indisponibles. <button class="text-button" @click="refresh">Réessayer</button>
        </div>
        <ul v-else-if="stations.length" class="station-list">
          <li
            v-for="station in stations"
            :id="`station-${station.code_station}`"
            :key="station.code_station"
            :class="{ 'is-selected': site.selectedStationCode === station.code_station }"
          >
            <span class="station-list__icon"><AppIcon name="station" :size="18" /></span>
            <div>
              <strong>{{ station.libelle_station }}</strong>
              <span>{{ station.code_station }}<template v-if="station.descriptif_station"> · {{ station.descriptif_station }}</template></span>
              <small :class="station.en_service ? 'is-service' : 'is-out-of-service'">
                {{ station.en_service ? 'En service' : 'Hors service' }}
                <template v-if="station.date_ouverture_station"> · depuis le {{ formatDate(station.date_ouverture_station) }}</template>
              </small>
            </div>
          </li>
        </ul>
        <p v-else class="empty-note">Aucune station associée n’est publiée pour ce site.</p>
      </section>

      <section class="sidebar-section" aria-labelledby="location-title">
        <div class="section-heading">
          <h3 id="location-title">Repères du site</h3>
        </div>
        <dl class="site-facts">
          <div><dt>Identifiant officiel</dt><dd>{{ site.code_site }}</dd></div>
          <div v-if="site.libelle_commune"><dt>Commune</dt><dd>{{ site.libelle_commune }}</dd></div>
          <div v-if="site.libelle_departement"><dt>Département</dt><dd>{{ site.libelle_departement }}</dd></div>
          <div><dt>Coordonnées</dt><dd>{{ formatCoordonnees(site.coords) }}</dd></div>
          <div v-if="site.date_maj_site"><dt>Référentiel mis à jour</dt><dd>{{ formatDate(site.date_maj_site) }}</dd></div>
        </dl>
      </section>

      <footer class="site-source">
        <a href="https://hubeau.eaufrance.fr/page/api-hydrometrie" target="_blank" rel="noopener noreferrer">
          <AppIcon name="external" :size="16" />
          Source : Hub’Eau / Eaufrance
        </a>
        <p v-if="latestObservation">Dernière observation : {{ formatDateTime(latestObservation.date_obs) }}</p>
        <button class="text-button" @click="emit('open-info')">Méthode, unités et limites de lecture</button>
      </footer>
    </div>
  </aside>
</template>

<style scoped>
.site-sidebar {
  position: absolute;
  z-index: 40;
  top: 96px;
  bottom: 16px;
  left: 16px;
  width: min(360px, calc(100vw - 32px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 20px;
  box-shadow: var(--shadow-panel);
}

.sheet-handle {
  display: none;
}

.site-header {
  flex: 0 0 auto;
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--line);
  background: rgba(237, 243, 245, 0.46);
}

.site-header__topline {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.site-header__course {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 4px 0 0;
  color: var(--action);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.35;
}

.site-header__course svg {
  flex: 0 0 auto;
}

.site-header__actions {
  display: flex;
  flex: 0 0 auto;
  gap: 2px;
  margin: -7px -8px 0 0;
}

.site-header h2 {
  margin: 6px 0;
  font-family: 'Quicksand', sans-serif;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.site-header__identifiers {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 12px;
  color: var(--muted);
  font-size: 10px;
}

.site-header__identifiers span + span {
  position: relative;
}

.site-header__identifiers span + span::before {
  content: '';
  position: absolute;
  top: 50%;
  left: -7px;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: var(--muted);
}

.site-header__status {
  min-height: 22px;
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 8px;
  color: var(--ink-soft);
  font-size: 11px;
}

.site-header__status .status-dot {
  width: 8px;
  height: 8px;
  flex-basis: 8px;
  box-shadow: none;
}

.site-header__loading-dot {
  width: 8px;
  height: 8px;
  border: 2px solid rgba(20, 86, 122, 0.18);
  border-top-color: var(--action);
  border-radius: 50%;
  animation: spin 800ms linear infinite;
}

.site-sidebar__content {
  flex: 1;
  overflow-y: auto;
  padding: 12px 12px 18px;
  overscroll-behavior: contain;
}

.sidebar-section {
  padding: 12px 2px;
  border-bottom: 1px solid var(--line);
}

.sidebar-section:first-child {
  padding-top: 0;
}

.sidebar-section--measures {
  padding-top: 0;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.section-heading h3 {
  margin: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.section-heading > span {
  color: var(--muted);
  font-size: 10px;
}

.measurement-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.measurements-loading {
  padding: 4px 2px 20px;
}

.measurements-loading__title {
  width: 42%;
  height: 15px;
}

.measurements-loading__value {
  width: 65%;
  height: 54px;
  margin-top: 18px;
}

.measurements-loading__chart {
  width: 100%;
  height: 82px;
  margin-top: 18px;
}

.sidebar-alert {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 16px;
  padding: 13px;
  border: 1px solid rgba(155, 52, 52, 0.18);
  border-radius: 13px;
  color: var(--danger);
  background: rgba(155, 52, 52, 0.06);
}

.sidebar-alert svg {
  flex: 0 0 auto;
}

.sidebar-alert strong {
  font-size: 12px;
}

.sidebar-alert p {
  margin: 4px 0 0;
  color: var(--ink-soft);
  font-size: 11px;
  line-height: 1.45;
}

.sidebar-alert .text-button {
  min-height: 32px;
  padding-bottom: 0;
  color: var(--danger);
  font-size: 11px;
}

.availability-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.availability-list li {
  min-height: 34px;
  display: grid;
  grid-template-columns: 24px 1fr auto;
  align-items: center;
  gap: 7px;
  padding: 5px 8px;
  border-radius: 8px;
  background: rgba(91, 114, 128, 0.055);
  font-size: 11px;
}

.availability-list__icon {
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  color: var(--muted);
  background: rgba(91, 114, 128, 0.08);
}

.availability-list strong {
  color: var(--muted);
  font-size: 10px;
  font-weight: 500;
}

.availability-list__item--available .availability-list__icon,
.availability-list__item--available strong {
  color: var(--action);
}

.availability-list__item--available .availability-list__icon {
  background: rgba(46, 175, 193, 0.12);
}

.availability-list__item--error .availability-list__icon,
.availability-list__item--error strong {
  color: var(--danger);
}

.section-note,
.empty-note {
  margin: 7px 2px 0;
  color: var(--muted);
  font-size: 10px;
  line-height: 1.45;
}

.section-retry {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  font-size: 11px;
}

.stations-loading {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stations-loading .skeleton {
  width: 100%;
  height: 58px;
}

.inline-error {
  color: var(--danger);
  font-size: 11px;
  line-height: 1.5;
}

.inline-error .text-button {
  min-height: 32px;
  color: var(--danger);
  font-size: 11px;
}

.station-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.station-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: rgba(91, 114, 128, 0.05);
}

.station-list li.is-selected {
  border-color: rgba(20, 86, 122, 0.35);
  background: rgba(46, 175, 193, 0.09);
}

.station-list__icon {
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: var(--action);
  background: rgba(20, 86, 122, 0.08);
}

.station-list li > div {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.station-list strong {
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
}

.station-list span,
.station-list small {
  color: var(--muted);
  font-size: 9px;
  line-height: 1.45;
}

.station-list small.is-service {
  color: var(--action);
}

.station-list small.is-out-of-service {
  color: var(--amber-ink);
}

.site-facts {
  margin: 0;
}

.site-facts > div {
  display: grid;
  grid-template-columns: 1fr 1.25fr;
  gap: 10px;
  padding: 5px 0;
  font-size: 10px;
  line-height: 1.4;
}

.site-facts dt {
  color: var(--muted);
}

.site-facts dd {
  margin: 0;
  color: var(--ink-soft);
  text-align: right;
  overflow-wrap: anywhere;
}

.site-source {
  padding: 12px 2px 4px;
}

.site-source a {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 44px;
  font-size: 11px;
  font-weight: 600;
  text-decoration: none;
}

.site-source p {
  margin: 3px 0;
  color: var(--muted);
  font-size: 9px;
  line-height: 1.4;
}

.site-source .text-button {
  min-height: 44px;
  font-size: 10px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 767px) {
  .site-sidebar {
    top: auto;
    right: 0;
    bottom: 0;
    left: 0;
    width: 100%;
    height: calc(100dvh - 84px);
    max-height: none;
    border-radius: 20px 20px 0 0;
    transform: translateY(calc(100% - var(--sheet-peek) - env(safe-area-inset-bottom)));
    transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .site-sidebar.is-expanded {
    transform: translateY(0);
  }

  .sheet-handle {
    min-height: 44px;
    flex: 0 0 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 8px 14px 4px;
    border: 0;
    color: var(--muted);
    background: transparent;
    font-size: 10px;
    touch-action: pan-x;
  }

  .sheet-handle__bar {
    position: absolute;
    top: 5px;
    left: 50%;
    width: 38px;
    height: 4px;
    transform: translateX(-50%);
    border-radius: 999px;
    background: rgba(10, 34, 51, 0.2);
  }

  .site-header {
    padding: 2px 14px 10px;
  }

  .site-header__course {
    max-width: calc(100vw - 130px);
    margin-top: 2px;
    overflow: hidden;
    font-size: 11px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .site-header__actions {
    margin-top: -4px;
  }

  .site-header h2 {
    display: -webkit-box;
    overflow: hidden;
    margin: 4px 0 5px;
    font-size: 19px;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .site-header__status {
    margin-top: 6px;
  }

  .site-sidebar__content {
    padding: 12px 12px calc(20px + env(safe-area-inset-bottom));
  }

  .measurement__help-popover {
    right: -4px;
  }
}
</style>
