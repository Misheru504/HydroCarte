import { observationsUrl, stationsUrl } from '/src/config';

const OBSERVATION_FIELDS = [
  'code_site',
  'code_station',
  'grandeur_hydro',
  'date_obs',
  'resultat_obs',
  'libelle_methode_obs',
  'libelle_qualification_obs',
  'libelle_statut',
  'libelle_continuite',
].join(',');

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Hub’Eau répond HTTP ${response.status}`);
  return response.json();
}

function normalizeObservation(row, grandeur) {
  const rawValue = Number(row.resultat_obs);
  const timestamp = new Date(row.date_obs).getTime();
  if (!Number.isFinite(rawValue) || !Number.isFinite(timestamp)) return null;

  return {
    ...row,
    // Hub’Eau publie les hauteurs en mm et les débits en l/s.
    value: rawValue / 1000,
    rawValue,
    unit: grandeur === 'H' ? 'm' : 'm³/s',
    timestamp,
  };
}

export async function getObservationsData(codeSite, grandeur = 'H', { signal, size = 2000 } = {}) {
  const params = new URLSearchParams({
    code_entite: codeSite,
    format: 'json',
    grandeur_hydro: grandeur,
    size: String(size),
    sort: 'desc',
    fields: OBSERVATION_FIELDS,
  });
  const json = await fetchJson(`${observationsUrl}?${params}`, signal);
  const rows = (json.data || [])
    .slice()
    .sort((a, b) => String(b.date_obs).localeCompare(String(a.date_obs))
      || Number(Boolean(b.code_station)) - Number(Boolean(a.code_station)));

  if (!rows.length) return { latest: null, history: [], total: 0 };

  const latestRow = rows[0];
  const stationCode = latestRow.code_station || null;
  const seen = new Set();
  const series = rows
    .filter((row) => (row.code_station || null) === stationCode)
    .filter((row) => {
      const key = `${row.date_obs}|${row.resultat_obs}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((row) => normalizeObservation(row, grandeur))
    .filter(Boolean);

  const latest = series[0] || normalizeObservation(latestRow, grandeur);
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const history = series
    .filter((observation) => observation.timestamp >= cutoff)
    .reverse();

  return { latest, history, total: json.count || series.length };
}

export async function getStationsData(codeSite, { signal } = {}) {
  const params = new URLSearchParams({
    code_site: codeSite,
    format: 'json',
    size: '100',
  });
  const json = await fetchJson(`${stationsUrl}?${params}`, signal);
  return json.data || [];
}
