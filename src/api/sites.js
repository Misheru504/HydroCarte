import { dataFolder } from '/src/config';

const METRO_BOUNDS = {
  west: -6,
  east: 10.5,
  south: 41,
  north: 51.6,
};

async function loadJson(file, signal) {
  const response = await fetch(dataFolder + file, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status} lors du chargement de ${file}`);
  return response.json();
}

function firstValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

function isInMetropolitanFrame(coords) {
  if (!Array.isArray(coords) || coords.length < 2) return false;
  const [longitude, latitude] = coords;
  return Number.isFinite(longitude)
    && Number.isFinite(latitude)
    && longitude >= METRO_BOUNDS.west
    && longitude <= METRO_BOUNDS.east
    && latitude >= METRO_BOUNDS.south
    && latitude <= METRO_BOUNDS.north;
}

export function normalizeSite(feature) {
  const properties = feature?.properties || {};
  const coords = feature?.geometry?.coordinates;
  if (!properties.code_site || !isInMetropolitanFrame(coords)) return null;

  return {
    ...properties,
    type: 'site',
    code_site: String(properties.code_site),
    libelle_site: properties.libelle_site || 'Site hydrométrique sans nom',
    libelle_cours_eau: properties.libelle_cours_eau || 'Cours d’eau non renseigné',
    libelle_commune: firstValue(properties.libelle_commune) || '',
    libelle_departement: firstValue(properties.libelle_departement) || '',
    libelle_region: firstValue(properties.libelle_region) || '',
    coords: [coords[0], coords[1]],
  };
}

export function normalizeStation(feature) {
  const properties = feature?.properties || {};
  const publishedCoords = [properties.longitude_station, properties.latitude_station];
  const coords = publishedCoords.every((coord) => coord !== null && coord !== '' && Number.isFinite(Number(coord)))
    ? publishedCoords
    : feature?.geometry?.coordinates;
  if (!properties.code_station || !properties.code_site || !isInMetropolitanFrame(coords)) return null;

  return {
    ...properties,
    type: 'station',
    code_site: String(properties.code_site),
    code_station: String(properties.code_station),
    libelle_station: properties.libelle_station || 'Station hydrométrique sans nom',
    libelle_site: properties.libelle_site || 'Site hydrométrique',
    libelle_cours_eau: properties.libelle_cours_eau || 'Cours d’eau non renseigné',
    libelle_commune: firstValue(properties.libelle_commune) || '',
    coords: [Number(coords[0]), Number(coords[1])],
  };
}

export async function loadSites(signal) {
  const geojson = await loadJson('sites.geojson', signal);
  return (geojson.features || []).map(normalizeSite).filter(Boolean);
}

export async function loadStations(signal) {
  const geojson = await loadJson('stations.geojson', signal);
  return (geojson.features || []).map(normalizeStation).filter(Boolean);
}

export async function loadFreshness(signal) {
  return loadJson('fraicheur.json', signal);
}
