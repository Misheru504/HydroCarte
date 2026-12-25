import { readonly, ref } from 'vue';
import { getObservationsData, getStationsData } from '/src/api/hubeau';

const site = ref(null);
const measurements = ref({ H: null, Q: null });
const histories = ref({ H: [], Q: [] });
const measurementErrors = ref({ H: null, Q: null });
const stations = ref([]);
const loading = ref(false);
const stationsLoading = ref(false);
const stationsError = ref(null);
const error = ref(null);
let requestId = 0;
let controller = null;

function resetData() {
  measurements.value = { H: null, Q: null };
  histories.value = { H: [], Q: [] };
  measurementErrors.value = { H: null, Q: null };
  stations.value = [];
  stationsError.value = null;
  error.value = null;
}

export function useSelectedSite() {
  async function selectSite(newSite) {
    if (!newSite?.code_site) return;

    controller?.abort();
    controller = new AbortController();
    const id = ++requestId;
    const { signal } = controller;

    site.value = newSite;
    resetData();
    loading.value = true;
    stationsLoading.value = true;

    const measurementRequests = ['H', 'Q'].map(async (grandeur) => {
      try {
        const result = await getObservationsData(newSite.code_site, grandeur, { signal });
        if (id !== requestId) return;
        measurements.value = { ...measurements.value, [grandeur]: result.latest };
        histories.value = { ...histories.value, [grandeur]: result.history };
      } catch (requestError) {
        if (requestError.name === 'AbortError' || id !== requestId) return;
        measurementErrors.value = { ...measurementErrors.value, [grandeur]: requestError };
        error.value = requestError;
      }
    });

    const stationsRequest = (async () => {
      try {
        const result = await getStationsData(newSite.code_site, { signal });
        if (id === requestId) stations.value = result;
      } catch (requestError) {
        if (requestError.name === 'AbortError' || id !== requestId) return;
        stationsError.value = requestError;
      } finally {
        if (id === requestId) stationsLoading.value = false;
      }
    })();

    await Promise.all(measurementRequests);
    if (id === requestId) loading.value = false;
    await stationsRequest;
  }

  function clearSite() {
    controller?.abort();
    controller = null;
    ++requestId;
    site.value = null;
    resetData();
    loading.value = false;
    stationsLoading.value = false;
  }

  return {
    site: readonly(site),
    measurements: readonly(measurements),
    histories: readonly(histories),
    measurementErrors: readonly(measurementErrors),
    stations: readonly(stations),
    loading: readonly(loading),
    stationsLoading: readonly(stationsLoading),
    stationsError: readonly(stationsError),
    error: readonly(error),
    selectSite,
    clearSite,
    refresh: () => site.value ? selectSite(site.value) : Promise.resolve(),
  };
}
