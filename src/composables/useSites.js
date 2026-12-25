import { readonly, ref } from 'vue';
import { loadFreshness, loadSites, loadStations } from '/src/api/sites';

const sites = ref([]);
const stations = ref([]);
const freshness = ref({});
const freshnessMeta = ref(null);
const loading = ref(false);
const stationsLoading = ref(false);
const error = ref(null);
const stationsError = ref(null);
const freshnessError = ref(null);
let loadingPromise = null;
let stationsPromise = null;
let stationsLoaded = false;

export function useSites() {
  async function loadSitesData() {
    if (loadingPromise) return loadingPromise;

    loading.value = true;
    error.value = null;
    freshnessError.value = null;

    loadingPromise = (async () => {
      const [sitesResult, freshnessResult] = await Promise.allSettled([
        loadSites(),
        loadFreshness(),
      ]);

      if (sitesResult.status === 'fulfilled') {
        sites.value = sitesResult.value;
      } else {
        error.value = sitesResult.reason;
      }

      if (freshnessResult.status === 'fulfilled') {
        const { sites: entries, ...meta } = freshnessResult.value;
        freshness.value = entries || {};
        freshnessMeta.value = meta;
      } else {
        freshnessError.value = freshnessResult.reason;
      }
    })().finally(() => {
      loading.value = false;
      loadingPromise = null;
    });

    return loadingPromise;
  }

  async function loadStationsData() {
    if (stationsLoaded) return;
    if (stationsPromise) return stationsPromise;

    stationsLoading.value = true;
    stationsError.value = null;
    stationsPromise = (async () => {
      try {
        stations.value = await loadStations();
        stationsLoaded = true;
      } catch (requestError) {
        stationsError.value = requestError;
      } finally {
        stationsLoading.value = false;
        stationsPromise = null;
      }
    })();

    return stationsPromise;
  }

  return {
    sites: readonly(sites),
    stations: readonly(stations),
    freshness: readonly(freshness),
    freshnessMeta: readonly(freshnessMeta),
    loading: readonly(loading),
    stationsLoading: readonly(stationsLoading),
    error: readonly(error),
    stationsError: readonly(stationsError),
    freshnessError: readonly(freshnessError),
    loadSitesData,
    loadStationsData,
  };
}
