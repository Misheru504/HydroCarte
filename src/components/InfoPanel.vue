<script setup>
import AppIcon from '/src/components/AppIcon.vue';
import AppModal from '/src/components/AppModal.vue';
import { formatDateTime } from '/src/utils/format';

defineProps({
  meta: { type: Object, default: null },
  siteCount: { type: Number, default: 0 },
  stationCount: { type: Number, default: 0 },
  hasUnreadNews: { type: Boolean, default: false },
});
const emit = defineEmits(['close', 'open-contact', 'open-news']);
</script>

<template>
  <AppModal title="L’eau, en toute transparence" subtitle="Le projet, les sources et les limites de lecture" wide @close="emit('close')">
    <button
      class="info-contact-card"
      type="button"
      aria-label="Ouvrir Contact & suggestions"
      @click="emit('open-contact')"
    >
      <span class="info-contact-card__icon"><AppIcon name="mail" :size="24" /></span>
      <span class="info-contact-card__content">
        <strong>Contact & suggestions</strong>
        <span>Une question, une idée ou un problème ?</span>
        <small>Écrivez directement au porteur du projet.</small>
      </span>
      <span class="info-contact-card__action">Écrire un message</span>
    </button>

    <span v-if="hasUnreadNews" id="info-news-status" class="sr-only">Nouveautés non lues</span>
    <button
      class="info-news-button"
      type="button"
      aria-label="Ouvrir les Nouveautés"
      :aria-describedby="hasUnreadNews ? 'info-news-status' : undefined"
      @click="emit('open-news')"
    >
      <AppIcon name="clock" :size="20" />
      <span class="info-news-button__content">
        <span class="info-news-button__title">
          <strong>Nouveautés</strong>
          <span v-if="hasUnreadNews" class="info-news-button__dot" aria-hidden="true" />
        </span>
        <small>Découvrir les dernières évolutions</small>
      </span>
      <span class="info-news-button__action">Voir</span>
    </button>

    <div class="info-intro">
      <AppIcon name="waves" :size="30" />
      <p>Hydro’Carte est une porte d’entrée indépendante vers les données hydrologiques publiques. L’objectif : rendre leur exploration plus simple, sans remplacer les outils scientifiques des producteurs.</p>
    </div>

    <section class="info-section">
      <h3><AppIcon name="book" :size="19" /> D’où viennent les données ?</h3>
      <p>Source : <strong>Hub’Eau / Eaufrance</strong> — données issues de PHyC, opérée par le <strong>Service Central Vigicrues (SCV, ex-SCHAPI)</strong>, et produites par les DREAL et les autres producteurs du réseau hydrométrique. Le référentiel chargé contient {{ siteCount.toLocaleString('fr-FR') }} sites <template v-if="stationCount">et {{ stationCount.toLocaleString('fr-FR') }} stations</template> dans le périmètre métropolitain.<template v-if="!stationCount"> Les stations sont chargées à la demande lors de la recherche.</template></p>
      <div class="info-links">
        <a href="https://hubeau.eaufrance.fr/page/api-hydrometrie" target="_blank" rel="noopener noreferrer">
          Documentation Hub’Eau <AppIcon name="external" :size="15" />
        </a>
        <a href="https://github.com/etalab/licence-ouverte/blob/master/LO.md" target="_blank" rel="noopener noreferrer">
          Licence Ouverte 2.0 <AppIcon name="external" :size="15" />
        </a>
        <a href="https://github.com/Misheru504/HydroCarte" target="_blank" rel="noopener noreferrer">
          <AppIcon name="github" :size="15" /> Dépôt GitHub
        </a>
      </div>
      <p>Fond de carte : <a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© contributeurs OpenStreetMap</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL</a>). Attribution également affichée sur la carte.</p>
    </section>

    <section class="info-section">
      <h3><AppIcon name="gauge" :size="19" /> Comment lire les mesures ?</h3>
      <ul>
        <li><strong>Hauteur d’eau :</strong> Hub’Eau publie des millimètres ; l’interface les convertit en mètres. Cette hauteur est relative au zéro de l’échelle de la station : ce n’est pas nécessairement la profondeur du cours d’eau.</li>
        <li><strong>Débit :</strong> les litres par seconde sont convertis en mètres cubes par seconde (m³/s).</li>
        <li><strong>Absence de donnée :</strong> elle ne signifie ni débit nul ni cours d’eau à sec. Les dates sont affichées en UTC et chaque widget indique sa station lorsque l’API la fournit.</li>
      </ul>
    </section>

    <section class="info-section">
      <h3><AppIcon name="clock" :size="19" /> Que signifient les couleurs ?</h3>
      <p>Elles décrivent uniquement l’ancienneté de la dernière transmission présente dans un extrait des dernières observations Hub’Eau. Elles ne qualifient ni la saison hydrologique, ni la sécheresse, ni la qualité de l’eau.</p>
      <p v-if="meta?.generatedAt && meta?.observationWindow?.newest" class="info-snapshot">
        Extrait généré le {{ formatDateTime(meta.generatedAt) }} : {{ meta.siteCount?.toLocaleString('fr-FR') }} sites détectés, observations jusqu’au {{ formatDateTime(meta.observationWindow.newest) }}.
      </p>
      <p><strong>Limite importante :</strong> l’extrait est partiel. Un site « non détecté » peut être inactif, plus ancien, ou simplement absent de la fenêtre de publication chargée. Ouvrez sa fiche pour interroger directement son historique.</p>
    </section>

    <section class="info-section">
      <h3><AppIcon name="heart" :size="19" /> Vos favoris restent chez vous</h3>
      <p>Aucun compte n’est nécessaire. Les favoris sont enregistrés dans le stockage local de ce navigateur. Hydro’Carte n’intègre ni publicité ni traceur.</p>
    </section>

    <p class="info-author">Fait par <a href="https://github.com/Misheru504" target="_blank" rel="noopener noreferrer">Misheru</a></p>
    <p class="info-license">Projet indépendant et open source · Code sous licence MIT · Données et fonds soumis à leurs licences respectives.</p>
  </AppModal>
</template>

<style scoped>
.info-intro {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius-medium);
  color: var(--action);
  background: rgba(46, 175, 193, 0.1);
}

.info-intro svg {
  flex: 0 0 auto;
}

.info-intro p {
  margin: 0;
  color: var(--ink-soft);
  font-size: 12px;
  line-height: 1.5;
}

.info-contact-card {
  width: 100%;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  margin: 0 0 16px;
  padding: 16px;
  border: 1px solid var(--action);
  border-radius: var(--radius-medium);
  color: var(--white);
  background: var(--action);
  box-shadow: var(--shadow-float);
  text-align: left;
}

.info-contact-card:hover {
  border-color: var(--action-hover);
  background: var(--action-hover);
}

.info-contact-card:focus-visible {
  outline-color: var(--aqua);
}

.info-contact-card__icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  color: var(--white);
  background: rgba(255, 255, 255, 0.14);
}

.info-contact-card__content {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.info-contact-card__content strong {
  color: var(--white);
  font-size: 16px;
  font-weight: 700;
}

.info-contact-card__content > span,
.info-contact-card__content small {
  color: var(--mist);
  font-size: 12px;
  line-height: 1.4;
}

.info-contact-card__content small {
  font-size: 11px;
}

.info-contact-card__action {
  min-height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 10px;
  color: var(--white);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.info-news-button {
  width: 100%;
  min-height: 60px;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  margin: 0 0 16px;
  padding: 12px 14px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-medium);
  color: var(--action);
  background: rgba(255, 255, 255, 0.56);
  text-align: left;
}

.info-news-button:hover {
  border-color: var(--action);
  background: rgba(46, 175, 193, 0.08);
}

.info-news-button__content {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-news-button__title {
  display: flex;
  align-items: center;
  gap: 6px;
}

.info-news-button__dot {
  width: 7px;
  height: 7px;
  flex: 0 0 7px;
  border-radius: 50%;
  background: var(--aqua-ink);
  box-shadow: 0 0 0 2px rgba(22, 127, 146, 0.12);
}

.info-news-button__content strong {
  font-size: 14px;
  font-weight: 700;
}

.info-news-button__content small {
  color: var(--muted);
  font-size: 11px;
  line-height: 1.4;
}

.info-news-button__action {
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.info-section {
  padding: 14px 0;
  border-bottom: 1px solid var(--line);
}

.info-section h3 {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 7px;
  font-family: 'Quicksand', sans-serif;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.info-section h3 svg {
  color: var(--action);
}

.info-section p,
.info-section li {
  color: var(--ink-soft);
  font-size: 12px;
  line-height: 1.5;
}

.info-section p {
  margin: 6px 0;
}

.info-section p a {
  color: var(--action);
  font-weight: 600;
  text-underline-offset: 2px;
  white-space: nowrap;
}

.info-section ul {
  margin: 0;
  padding-left: 18px;
}

.info-section li + li {
  margin-top: 6px;
}

.info-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 16px;
}

.info-links a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 40px;
  font-size: 12px;
  font-weight: 600;
}

.info-snapshot {
  padding: 8px 10px;
  border-left: 3px solid var(--aqua);
  background: rgba(46, 175, 193, 0.07);
}

.info-author {
  margin: 14px 0 0;
  color: var(--ink-soft);
  font-size: 11px;
  text-align: center;
}

.info-author a {
  color: var(--action);
  font-weight: 700;
  text-underline-offset: 2px;
}

.info-license {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 10px;
  line-height: 1.45;
  text-align: center;
}

@media (max-width: 767px) {
  .info-contact-card {
    grid-template-columns: auto minmax(0, 1fr);
    gap: 10px;
    padding: 14px;
  }

  .info-contact-card__icon {
    width: 38px;
    height: 38px;
  }

  .info-contact-card__action {
    grid-column: 1 / -1;
    width: 100%;
    min-height: 44px;
  }

  .info-links a {
    min-height: 44px;
  }
}
</style>
