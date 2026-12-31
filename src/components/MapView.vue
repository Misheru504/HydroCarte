<script setup>
import { AttributionControl, Map, Marker, ScaleControl } from 'maplibre-gl';
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { initialMapPos, initialMapZoom, mapStyle } from '/src/config';
import { changeLanguage, softenMapStyle } from '/src/map/language';
import {
  addSitesLayer,
  setSelectedSite,
  sitesToGeoJSON,
  updateSitesData,
} from '/src/map/layers/sites';
import { useSelectedSite } from '/src/composables/useSelectedSite';
import AppIcon from '/src/components/AppIcon.vue';

const props = defineProps({
  sites: { type: Array, default: () => [] },
  hasSelectedSite: { type: Boolean, default: false },
  filterActive: { type: Boolean, default: false },
});
const emit = defineEmits(['notify', 'open-filters']);

const { site, selectSite } = useSelectedSite();
const mapContainer = ref(null);
const mapLoaded = ref(false);
const mapError = ref('');
const locating = ref(false);
let map = null;
let locationMarker = null;

function updateData() {
  if (!map || !mapLoaded.value) return;
  updateSitesData(map, sitesToGeoJSON(props.sites));
  setSelectedSite(map, site.value?.code_site);
}

function getInitialView() {
  const width = mapContainer.value?.clientWidth || window.innerWidth;
  const mobile = width < 768;
  return {
    mobile,
    center: mobile ? [3, 46] : initialMapPos,
    zoom: mobile ? 4.45 : initialMapZoom,
    bounds: mobile ? [[-5.5, 41], [10.5, 51.7]] : null,
    padding: { top: 84, bottom: 76, left: 20, right: 20 },
  };
}

function collapseMobileAttribution() {
  if (!getInitialView().mobile) return;
  const attribution = mapContainer.value?.querySelector('.maplibregl-ctrl-attrib.maplibregl-compact');
  if (!attribution) return;
  attribution.removeAttribute('open');
  attribution.classList.remove('maplibregl-compact-show');
}

function initializeMap() {
  if (!mapContainer.value) return;
  map?.remove();
  locationMarker = null;
  mapLoaded.value = false;
  mapError.value = '';
  const initialView = getInitialView();

  map = new Map({
    container: mapContainer.value,
    style: mapStyle,
    center: initialView.center,
    zoom: initialView.zoom,
    minZoom: 3,
    maxZoom: 18,
    fadeDuration: 0,
    attributionControl: false,
  });

  map.addControl(new ScaleControl({ maxWidth: 96, unit: 'metric' }), 'bottom-left');
  map.addControl(
    new AttributionControl({ compact: initialView.mobile }),
    initialView.mobile ? 'bottom-left' : 'bottom-right',
  );
  collapseMobileAttribution();
  if (initialView.bounds) {
    map.fitBounds(initialView.bounds, { ...initialView.padding, duration: 0 });
  }
  map.on('style.load', () => {
    changeLanguage(map, 'fr');
    softenMapStyle(map);
  });
  map.on('load', () => {
    addSitesLayer(map, sitesToGeoJSON(props.sites), selectSite);
    if (!map.getLayer('sites-points')) {
      mapLoaded.value = false;
      mapError.value = 'Les sites hydrométriques n’ont pas pu être affichés. Réessayez le chargement de la carte.';
      return;
    }
    mapLoaded.value = true;
    mapError.value = '';
    setSelectedSite(map, site.value?.code_site);
    focusSite(site.value);
    requestAnimationFrame(collapseMobileAttribution);
    map.once('idle', collapseMobileAttribution);
  });
  map.on('movestart', collapseMobileAttribution);
  map.on('error', (event) => {
    if (!mapLoaded.value && event?.error) {
      mapError.value = 'Le fond cartographique ne répond pas. Les données restent accessibles depuis la recherche.';
    }
  });
}

function zoomIn() {
  map?.zoomIn({ duration: 220 });
}

function zoomOut() {
  map?.zoomOut({ duration: 220 });
}

function locateUser() {
  if (!navigator.geolocation) {
    emit('notify', 'La géolocalisation n’est pas disponible sur cet appareil.');
    return;
  }

  locating.value = true;
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const coords = [position.coords.longitude, position.coords.latitude];
      if (map) {
        const element = document.createElement('div');
        element.className = 'user-location';
        element.setAttribute('aria-label', 'Votre position');
        locationMarker?.remove();
        locationMarker = new Marker({ element }).setLngLat(coords).addTo(map);
        map.flyTo({ center: coords, zoom: 12, duration: 650, essential: true });
      }
      locating.value = false;
      emit('notify', 'Carte centrée sur votre position.');
    },
    () => {
      locating.value = false;
      emit('notify', 'Impossible d’accéder à votre position. Vérifiez l’autorisation du navigateur.');
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
  );
}

function focusSite(newSite) {
  if (!map || !mapLoaded.value || !newSite) return;
  const center = newSite.focusCoords || newSite.coords;
  if (!center) return;
  map.flyTo({
    center,
    zoom: Math.max(map.getZoom(), newSite.selectedStationCode ? 13 : 11),
    duration: 650,
    essential: true,
  });
}

watch(() => props.sites, updateData);
watch(site, (newSite) => {
  if (!map || !mapLoaded.value) return;
  setSelectedSite(map, newSite?.code_site);
  focusSite(newSite);
});

function resetView() {
  const initialView = getInitialView();
  locationMarker?.remove();
  locationMarker = null;
  if (initialView.bounds) {
    map?.fitBounds(initialView.bounds, {
      ...initialView.padding,
      duration: 650,
      essential: true,
    });
  } else {
    map?.flyTo({
      center: initialView.center,
      zoom: initialView.zoom,
      duration: 650,
      essential: true,
    });
  }
}

defineExpose({ resetView });

onMounted(initializeMap);
onUnmounted(() => {
  locationMarker?.remove();
  map?.remove();
  map = null;
});
</script>

<template>
  <section class="map-view" aria-label="Cartographie des sites hydrométriques">
    <div
      id="main-map"
      ref="mapContainer"
      class="map-canvas"
      tabindex="0"
      role="region"
      aria-label="Carte interactive. Utilisez les flèches pour vous déplacer et les touches plus et moins pour zoomer."
    />

    <div v-if="!mapLoaded && !mapError" class="map-loading surface" role="status">
      <span class="map-loading__spinner" aria-hidden="true" />
      Chargement de la carte
    </div>

    <div v-if="mapError" class="map-error surface" role="alert">
      <AppIcon name="alert" :size="22" />
      <p>{{ mapError }}</p>
      <button class="button button--secondary" @click="initializeMap">
        <AppIcon name="refresh" :size="17" />
        Réessayer
      </button>
    </div>

    <div class="map-controls" :class="{ 'map-controls--with-site': hasSelectedSite }">
      <div class="map-controls__group surface">
        <button class="icon-button" aria-label="Zoomer" title="Zoomer" @click="zoomIn">
          <AppIcon name="plus" />
        </button>
        <span class="map-controls__divider" />
        <button class="icon-button" aria-label="Dézoomer" title="Dézoomer" @click="zoomOut">
          <AppIcon name="minus" />
        </button>
      </div>
      <button
        class="icon-button icon-button--bordered surface map-controls__locate"
        :class="{ 'is-active': locating }"
        aria-label="Centrer la carte sur ma position"
        title="Ma position"
        :disabled="locating"
        @click="locateUser"
      >
        <AppIcon name="locate" />
      </button>
      <button
        class="icon-button icon-button--bordered surface map-controls__filter"
        :class="{ 'is-active': filterActive }"
        :aria-label="filterActive ? 'Filtrer les sites, filtre actif' : 'Filtrer les sites'"
        :title="filterActive ? 'Filtrer les sites — filtre actif' : 'Filtrer les sites'"
        @click="emit('open-filters')"
      >
        <AppIcon name="filter" />
        <span v-if="filterActive" class="map-controls__filter-dot" aria-hidden="true" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.map-view,
.map-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.map-canvas {
  background: var(--mist);
}

.map-loading {
  position: absolute;
  z-index: 5;
  top: 96px;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 15px;
  transform: translateX(-50%);
  border-radius: 999px;
  color: var(--ink-soft);
  font-size: 13px;
  white-space: nowrap;
}

.map-loading__spinner {
  width: 15px;
  height: 15px;
  border: 2px solid rgba(20, 86, 122, 0.2);
  border-top-color: var(--action);
  border-radius: 50%;
  animation: spin 800ms linear infinite;
}

.map-error {
  position: absolute;
  z-index: 8;
  top: 100px;
  left: 50%;
  width: min(420px, calc(100% - 32px));
  padding: 18px;
  transform: translateX(-50%);
  border-radius: var(--radius-medium);
  color: var(--danger);
  text-align: center;
}

.map-error p {
  margin: 8px 0 14px;
  color: var(--ink-soft);
  font-size: 14px;
  line-height: 1.5;
}

.map-controls {
  position: absolute;
  z-index: 12;
  top: 100px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.map-controls__group {
  display: flex;
  flex-direction: column;
  padding: 3px;
  border-radius: 14px;
}

.map-controls__divider {
  height: 1px;
  margin: 0 8px;
  background: var(--line);
}

.map-controls__locate {
  border-radius: 14px;
}

.map-controls__filter {
  position: relative;
  display: none;
  border-radius: 14px;
}

.map-controls__filter-dot {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 8px;
  height: 8px;
  border: 2px solid var(--surface-solid);
  border-radius: 50%;
  background: var(--aqua-ink);
  pointer-events: none;
}

:global(.user-location) {
  width: 22px;
  height: 22px;
  border: 4px solid var(--white);
  border-radius: 50%;
  background: var(--action);
  box-shadow: 0 2px 10px rgba(10, 34, 51, 0.35), 0 0 0 7px rgba(46, 175, 193, 0.2);
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 767px) {
  .map-loading {
    top: 82px;
  }

  .map-error {
    top: 82px;
  }

  .map-controls {
    top: 82px;
    right: 12px;
  }

  .map-controls .icon-button {
    width: 46px;
    height: 46px;
    flex-basis: 46px;
  }

  .map-controls__filter {
    display: inline-flex;
  }
}
</style>
