import { readonly, ref } from 'vue';

const STORAGE_KEY = 'hydrocarte:favoris:v1';

function readFavorites() {
  if (typeof window === 'undefined') return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value.filter((site) => site?.code_site) : [];
  } catch {
    return [];
  }
}

const favorites = ref(readFavorites());

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites.value));
  } catch {
    // L’interface reste utilisable si le stockage local est désactivé.
  }
}

export function useFavorites() {
  function isFavorite(codeSite) {
    return favorites.value.some((site) => site.code_site === codeSite);
  }

  function toggleFavorite(site) {
    if (!site?.code_site) return;
    if (isFavorite(site.code_site)) {
      favorites.value = favorites.value.filter((item) => item.code_site !== site.code_site);
    } else {
      favorites.value = [{
        type: 'site',
        code_site: site.code_site,
        libelle_site: site.libelle_site,
        libelle_cours_eau: site.libelle_cours_eau,
        libelle_commune: site.libelle_commune || '',
        coords: site.coords,
        statut_site: site.statut_site,
      }, ...favorites.value];
    }
    persist();
  }

  function removeFavorite(codeSite) {
    favorites.value = favorites.value.filter((site) => site.code_site !== codeSite);
    persist();
  }

  return {
    favorites: readonly(favorites),
    isFavorite,
    toggleFavorite,
    removeFavorite,
  };
}
