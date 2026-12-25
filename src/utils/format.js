export function formatNumber(value, maximumFractionDigits = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';

  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits }).format(Number(value));
}

export function formatMeasurement(value, grandeur) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return '—';

  const absoluteValue = Math.abs(numericValue);
  const digits = grandeur === 'Q'
    ? (absoluteValue < 10 ? 3 : absoluteValue < 100 ? 2 : 1)
    : (absoluteValue < 10 ? 2 : 1);

  return formatNumber(numericValue, digits);
}

export function formatDateTime(value) {
  if (!value) return 'Date indisponible';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date indisponible';

  return new Intl.DateTimeFormat('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(date);
}

export function formatDate(value) {
  if (!value) return 'Non renseignée';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Non renseignée';

  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(date);
}

export function formatRelativeDate(value, now = Date.now()) {
  if (!value) return 'Date inconnue';
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return 'Date inconnue';

  const elapsedMinutes = Math.max(0, Math.floor((now - timestamp) / 60000));
  if (elapsedMinutes < 1) return 'à l’instant';
  if (elapsedMinutes < 60) return `il y a ${elapsedMinutes} min`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `il y a ${elapsedHours} h`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays === 1) return 'hier';
  if (elapsedDays < 7) return `il y a ${elapsedDays} j`;

  return formatDateTime(value);
}

export function getFreshness(value, now = Date.now()) {
  if (!value) {
    return {
      key: 'unreported',
      label: 'Non détecté dans l’extrait',
      shortLabel: 'Non détecté',
    };
  }

  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) {
    return { key: 'unreported', label: 'Fraîcheur inconnue', shortLabel: 'Inconnue' };
  }

  const elapsedHours = Math.max(0, (now - timestamp) / 3600000);
  if (elapsedHours <= 6) {
    return { key: 'very-recent', label: 'Très récent · moins de 6 h', shortLabel: 'Très récent' };
  }
  if (elapsedHours <= 24) {
    return { key: 'recent', label: 'Récent · moins de 24 h', shortLabel: 'Récent' };
  }
  if (elapsedHours <= 168) {
    return { key: 'old', label: 'Ancien · plus de 24 h', shortLabel: 'Ancien' };
  }
  return { key: 'ancient', label: 'Historique · plus de 7 j', shortLabel: 'Historique' };
}

export function formatCoordonnees(coords) {
  if (!Array.isArray(coords) || coords.length < 2) return 'Localisation indisponible';
  return `${Number(coords[1]).toFixed(5)}°, ${Number(coords[0]).toFixed(5)}°`;
}
