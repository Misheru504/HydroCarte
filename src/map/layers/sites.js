export const COLORS = {
  'very-recent': '#167F92',
  recent: '#14567A',
  old: '#A86F14',
  ancient: '#876A43',
  unreported: '#64808C',
};

function radiusForFreshness(quietRadius, standardRadius) {
  return [
    'case',
    ['==', ['get', 'freshness'], 'unreported'],
    quietRadius,
    ['==', ['get', 'freshness'], 'unknown'],
    quietRadius,
    standardRadius,
  ];
}

export function sitesToGeoJSON(sites) {
  return {
    type: 'FeatureCollection',
    features: sites.map((site) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: site.coords,
      },
      properties: {
        code_site: site.code_site,
        libelle_site: site.libelle_site,
        libelle_cours_eau: site.libelle_cours_eau,
        libelle_commune: site.libelle_commune || '',
        freshness: site.freshness || 'unreported',
        observationDate: site.observationDate || '',
        statut_site: site.statut_site,
      },
    })),
  };
}

export function addSitesLayer(map, geojsonSites, onSiteClick) {
  map.addSource('sites', {
    type: 'geojson',
    data: geojsonSites,
    cluster: false,
  });

  map.addLayer({
    id: 'sites-selected-halo',
    type: 'circle',
    source: 'sites',
    filter: ['==', ['get', 'code_site'], ''],
    paint: {
      'circle-color': '#2EAFC1',
      'circle-radius': 15,
      'circle-opacity': 0.24,
    },
  });

  map.addLayer({
    id: 'sites-points',
    type: 'circle',
    source: 'sites',
    paint: {
      'circle-color': [
        'match',
        ['get', 'freshness'],
        ...Object.entries(COLORS).flat(),
        COLORS.unreported,
      ],
      'circle-radius': [
        'interpolate',
        ['linear'],
        ['zoom'],
        3, radiusForFreshness(0.9, 1.2),
        5, radiusForFreshness(1.2, 1.7),
        6, radiusForFreshness(1.8, 2.5),
        9, radiusForFreshness(3.3, 4.6),
        12, radiusForFreshness(5, 7),
        16, radiusForFreshness(6.5, 9),
      ],
      'circle-stroke-color': '#F7FAFA',
      'circle-stroke-width': [
        'interpolate',
        ['linear'],
        ['zoom'],
        3, 0.35,
        5, 0.55,
        9, 1.2,
        14, 2,
      ],
      'circle-stroke-opacity': 0.9,
      'circle-opacity': [
        'case',
        ['==', ['get', 'freshness'], 'unreported'],
        0.9,
        ['==', ['get', 'freshness'], 'unknown'],
        0.9,
        0.96,
      ],
    },
  });

  map.addLayer({
    id: 'sites-selected-point',
    type: 'circle',
    source: 'sites',
    filter: ['==', ['get', 'code_site'], ''],
    paint: {
      'circle-color': '#F7FAFA',
      'circle-radius': 7,
      'circle-stroke-color': '#0A2233',
      'circle-stroke-width': 3,
    },
  });

  map.on('click', 'sites-points', (event) => {
    const feature = event.features?.[0];
    if (!feature) return;
    const coordinates = feature.geometry.coordinates.slice();
    onSiteClick({
      ...feature.properties,
      type: 'site',
      coords: coordinates,
      focusCoords: null,
      selectedStationCode: null,
    });
  });

  map.on('mouseenter', 'sites-points', () => {
    map.getCanvas().style.cursor = 'pointer';
  });

  map.on('mouseleave', 'sites-points', () => {
    map.getCanvas().style.cursor = '';
  });
}

export function updateSitesData(map, geojsonSites) {
  const source = map.getSource('sites');
  if (source) source.setData(geojsonSites);
}

export function setSelectedSite(map, codeSite = '') {
  ['sites-selected-halo', 'sites-selected-point'].forEach((layerId) => {
    if (map.getLayer(layerId)) {
      map.setFilter(layerId, ['==', ['get', 'code_site'], codeSite || '']);
    }
  });
}
