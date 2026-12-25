<script setup>
import AppIcon from '/src/components/AppIcon.vue';
import AppModal from '/src/components/AppModal.vue';
import { formatDateTime } from '/src/utils/format';

defineProps({
  meta: { type: Object, default: null },
  siteCount: { type: Number, default: 0 },
  stationCount: { type: Number, default: 0 },
});
const emit = defineEmits(['close']);
</script>

<template>
  <AppModal title="L’eau, en toute transparence" subtitle="Le projet, les sources et les limites de lecture" wide @close="emit('close')">
    <div class="info-intro">
      <AppIcon name="waves" :size="30" />
      <p>Hydro’Carte est une porte d’entrée indépendante vers les données hydrologiques publiques. L’objectif : rendre leur exploration plus simple, sans remplacer les outils scientifiques des producteurs.</p>
    </div>

    <section class="info-section">
      <h3><AppIcon name="book" :size="19" /> D’où viennent les données ?</h3>
      <p>Les sites, stations et observations proviennent de l’API Hydrométrie de <strong>Hub’Eau / Eaufrance</strong>. Le référentiel chargé contient {{ siteCount.toLocaleString('fr-FR') }} sites <template v-if="stationCount">et {{ stationCount.toLocaleString('fr-FR') }} stations</template> dans le périmètre métropolitain.<template v-if="!stationCount"> Les stations sont chargées à la demande lors de la recherche.</template></p>
      <div class="info-links">
        <a href="https://hubeau.eaufrance.fr/page/api-hydrometrie" target="_blank" rel="noopener noreferrer">
          Documentation Hub’Eau <AppIcon name="external" :size="15" />
        </a>
        <a href="https://github.com/Misheru504/HydroCarte" target="_blank" rel="noopener noreferrer">
          <AppIcon name="github" :size="15" /> Dépôt GitHub
        </a>
      </div>
      <p>Le fond cartographique est fourni par <strong>OpenFreeMap</strong>, à partir de données <strong>OpenStreetMap</strong>.</p>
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
      <p v-if="meta?.observationWindow?.newest" class="info-snapshot">
        Extrait actuel : {{ meta.siteCount?.toLocaleString('fr-FR') }} sites détectés, observations jusqu’au {{ formatDateTime(meta.observationWindow.newest) }}.
      </p>
      <p><strong>Limite importante :</strong> l’extrait est partiel. Un site « non détecté » peut être inactif, plus ancien, ou simplement absent de la fenêtre de publication chargée. Ouvrez sa fiche pour interroger directement son historique.</p>
    </section>

    <section class="info-section">
      <h3><AppIcon name="heart" :size="19" /> Vos favoris restent chez vous</h3>
      <p>Aucun compte n’est nécessaire. Les favoris sont enregistrés dans le stockage local de ce navigateur. Hydro’Carte n’intègre ni publicité ni traceur.</p>
    </section>

    <p class="info-license">Projet indépendant et open source · Données et fonds soumis à leurs licences respectives.</p>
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

.info-section a {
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

.info-license {
  margin: 14px 0 0;
  color: var(--muted);
  font-size: 10px;
  line-height: 1.45;
  text-align: center;
}

@media (max-width: 767px) {
  .info-section a {
    min-height: 44px;
  }
}
</style>
