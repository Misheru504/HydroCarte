<script setup>
import { computed } from 'vue';
import AppIcon from '/src/components/AppIcon.vue';
import {
  formatDateTime,
  formatMeasurement,
  formatRelativeDate,
  getFreshness,
} from '/src/utils/format';

const props = defineProps({
  grandeur: { type: String, required: true, validator: (value) => ['H', 'Q'].includes(value) },
  measurement: { type: Object, required: true },
  history: { type: Array, default: () => [] },
});

const config = computed(() => props.grandeur === 'Q'
  ? {
      label: 'Débit',
      icon: 'waves',
      help: 'Volume d’eau qui traverse une section du cours d’eau par seconde. Une valeur absente ne signifie pas un débit nul.',
    }
  : {
      label: 'Hauteur d’eau',
      icon: 'gauge',
      help: 'Niveau mesuré par rapport au zéro de l’échelle de la station. Cette hauteur n’est pas nécessairement la profondeur réelle du cours d’eau.',
    });

const freshness = computed(() => getFreshness(props.measurement.date_obs));
const chart = computed(() => {
  const observations = props.history.filter((item) => Number.isFinite(Number(item.value)) && item.timestamp);
  if (observations.length < 2) return null;

  const width = 320;
  const height = 56;
  const padding = 6;
  const values = observations.map((item) => Number(item.value));
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const range = maximum - minimum || 1;
  const firstTimestamp = observations[0].timestamp;
  const timeRange = observations[observations.length - 1].timestamp - firstTimestamp;
  const points = observations.map((item, index) => ({
    x: timeRange > 0
      ? ((item.timestamp - firstTimestamp) / timeRange) * width
      : (index / (observations.length - 1)) * width,
    y: height - padding - ((Number(item.value) - minimum) / range) * (height - padding * 2),
  }));
  const line = points.map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ');
  const last = points[points.length - 1];

  return {
    line,
    area: `${line} L${width},${height} L0,${height} Z`,
    last,
    minimum,
    maximum,
    firstDate: observations[0].date_obs,
    lastDate: observations[observations.length - 1].date_obs,
    count: observations.length,
  };
});

const chartLabel = computed(() => {
  if (!chart.value) return '';
  return `Évolution du ${config.value.label.toLowerCase()} sur 7 jours, ${chart.value.count} observations. Minimum ${formatMeasurement(chart.value.minimum, props.grandeur)} ${props.measurement.unit}, maximum ${formatMeasurement(chart.value.maximum, props.grandeur)} ${props.measurement.unit}.`;
});
</script>

<template>
  <article class="measurement" :class="`measurement--${grandeur.toLowerCase()}`" :aria-label="`${config.label} : ${formatMeasurement(measurement.value, grandeur)} ${measurement.unit}`">
    <header class="measurement__header">
      <div class="measurement__label">
        <span class="measurement__icon"><AppIcon :name="config.icon" :size="18" /></span>
        <h4>{{ config.label }}</h4>
      </div>
      <details class="measurement__help">
        <summary class="icon-button" :aria-label="`À propos de la grandeur ${config.label}`" title="Comprendre cette mesure">
          <AppIcon name="info" :size="17" />
        </summary>
        <div class="measurement__help-popover surface">
          <strong>{{ config.label }}</strong>
          <p>{{ config.help }}</p>
        </div>
      </details>
    </header>

    <div class="measurement__value-row">
      <span class="measurement__value">{{ formatMeasurement(measurement.value, grandeur) }}</span>
      <span class="measurement__unit">{{ measurement.unit }}</span>
    </div>

    <div class="measurement__meta">
      <span class="measurement__freshness" :class="`measurement__freshness--${freshness.key}`">
        <span class="status-dot" :class="`status-dot--${freshness.key}`" />
        {{ freshness.shortLabel }}
      </span>
      <span>{{ formatRelativeDate(measurement.date_obs) }}</span>
    </div>
    <time class="measurement__date" :datetime="measurement.date_obs">{{ formatDateTime(measurement.date_obs) }}</time>

    <figure v-if="chart" class="measurement__chart">
      <svg viewBox="0 0 320 56" preserveAspectRatio="none" role="img" :aria-label="chartLabel">
        <path class="measurement__chart-area" :d="chart.area" />
        <path class="measurement__chart-line" :d="chart.line" vector-effect="non-scaling-stroke" />
        <circle class="measurement__chart-last" :cx="chart.last.x" :cy="chart.last.y" r="4" vector-effect="non-scaling-stroke" />
      </svg>
      <figcaption>
        <span>7 derniers jours</span>
        <span>min {{ formatMeasurement(chart.minimum, grandeur) }} · max {{ formatMeasurement(chart.maximum, grandeur) }} {{ measurement.unit }}</span>
      </figcaption>
    </figure>
    <p v-else class="measurement__no-chart">Pas assez d’observations sur les 7 derniers jours pour tracer une courbe.</p>

    <footer class="measurement__footer">
      <span>{{ measurement.code_station ? `Station ${measurement.code_station}` : `Site ${measurement.code_site}` }}</span>
      <span :title="measurement.libelle_qualification_obs">{{ measurement.libelle_methode_obs || 'Mesure Hub’Eau' }}</span>
    </footer>
  </article>
</template>

<style scoped>
.measurement {
  position: relative;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.58);
}

.measurement--q {
  --measure-color: #14567A;
  --measure-soft: rgba(20, 86, 122, 0.09);
}

.measurement--h {
  --measure-color: #167F92;
  --measure-soft: rgba(46, 175, 193, 0.11);
}

.measurement__header,
.measurement__label,
.measurement__value-row,
.measurement__meta,
.measurement__footer {
  display: flex;
  align-items: center;
}

.measurement__header {
  justify-content: space-between;
}

.measurement__label {
  gap: 6px;
}

.measurement__icon {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: var(--measure-color);
  background: var(--measure-soft);
}

.measurement__label h4 {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
}

.measurement__help {
  position: relative;
}

.measurement__help summary {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  color: var(--muted);
  cursor: pointer;
  list-style: none;
}

.measurement__help summary::-webkit-details-marker {
  display: none;
}

.measurement__help[open] summary {
  color: var(--action);
  background: var(--measure-soft);
}

.measurement__help-popover {
  position: absolute;
  z-index: 10;
  top: 40px;
  right: 0;
  width: 230px;
  padding: 12px;
  border-color: var(--line);
  border-radius: 11px;
  box-shadow: var(--shadow-panel);
}

.measurement__help-popover strong {
  font-size: 12px;
}

.measurement__help-popover p {
  margin: 6px 0 0;
  color: var(--ink-soft);
  font-size: 11px;
  line-height: 1.55;
}

.measurement__value-row {
  align-items: baseline;
  gap: 7px;
  margin-top: 4px;
}

.measurement__value {
  font-family: 'Quicksand', sans-serif;
  font-size: clamp(30px, 3vw, 36px);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.035em;
  line-height: 1.05;
}

.measurement__unit {
  color: var(--ink-soft);
  font-size: 12px;
  font-weight: 500;
}

.measurement__meta {
  flex-wrap: wrap;
  gap: 4px 8px;
  margin-top: 6px;
  color: var(--muted);
  font-size: 10px;
}

.measurement__freshness {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--ink-soft);
  font-weight: 600;
}

.measurement__freshness .status-dot {
  width: 7px;
  height: 7px;
  flex-basis: 7px;
  box-shadow: none;
}

.measurement__freshness--old,
.measurement__freshness--ancient {
  color: var(--amber-ink);
}

.measurement__date {
  display: block;
  margin-top: 2px;
  color: var(--muted);
  font-size: 10px;
}

.measurement__chart {
  margin: 9px -2px 0;
}

.measurement__chart svg {
  width: 100%;
  height: 56px;
  display: block;
  overflow: visible;
}

.measurement__chart-area {
  fill: var(--measure-soft);
  stroke: none;
}

.measurement__chart-line {
  fill: none;
  stroke: var(--measure-color);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.measurement__chart-last {
  fill: var(--paper);
  stroke: var(--measure-color);
  stroke-width: 2.2;
}

.measurement__chart figcaption {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 3px;
  color: var(--muted);
  font-size: 9px;
}

.measurement__no-chart {
  margin: 9px 0 0;
  padding: 8px;
  border-radius: 8px;
  color: var(--muted);
  background: rgba(91, 114, 128, 0.06);
  font-size: 10px;
  line-height: 1.4;
}

.measurement__footer {
  justify-content: space-between;
  gap: 8px;
  margin: 10px -12px -12px;
  padding: 7px 12px;
  border-top: 1px solid var(--line);
  border-radius: 0 0 14px 14px;
  color: var(--muted);
  background: rgba(237, 243, 245, 0.56);
  font-size: 9px;
}

.measurement__footer span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 767px) {
  .measurement__value {
    font-size: 34px;
  }
}
</style>
