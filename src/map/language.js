const LABEL_LAYERS = [
  'label_country_1',
  'label_country_2',
  'label_country_3',
  'label_city_capital',
  'label_city',
  'label_state',
  'label_town',
  'label_village',
  'label_other',
  'airport',
  'highway-name-major',
  'highway-name-minor',
  'highway-name-path',
  'water_name_line_label',
  'water_name_point_label',
  'waterway_line_label',
];

export function changeLanguage(map, lang) {
  LABEL_LAYERS.forEach((layerId) => {
    if (!map.getLayer(layerId)) return;
    try {
      map.setLayoutProperty(layerId, 'text-field', [
        'coalesce',
        ['get', `name:${lang}`],
        ['get', 'name'],
      ]);
    } catch {
      // Certains fonds n’exposent pas tous ces calques.
    }
  });
}

export function softenMapStyle(map) {
  const layers = map.getStyle().layers || [];
  layers.forEach((layer) => {
    try {
      if (layer.type === 'background') {
        map.setPaintProperty(layer.id, 'background-color', '#EDF3F5');
      }

      const sourceLayer = layer['source-layer'] || '';
      const identity = `${layer.id} ${sourceLayer}`.toLowerCase();
      if (layer.type === 'fill' && identity.includes('water')) {
        map.setPaintProperty(layer.id, 'fill-color', '#D6E8ED');
        map.setPaintProperty(layer.id, 'fill-opacity', 0.92);
      }
      if (layer.type === 'line' && /waterway|river|stream|canal/.test(identity)) {
        map.setPaintProperty(layer.id, 'line-color', '#B7D8E0');
      }
      if (layer.type === 'symbol' && layer.layout?.['text-field']) {
        map.setPaintProperty(layer.id, 'text-color', '#526B78');
        map.setPaintProperty(layer.id, 'text-halo-color', '#EDF3F5');
        map.setPaintProperty(layer.id, 'text-halo-width', 1.2);
      }
    } catch {
      // Une propriété absente sur un calque ne doit pas bloquer les autres.
    }
  });
}
