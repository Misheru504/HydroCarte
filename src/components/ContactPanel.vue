<script setup>
import AppIcon from '/src/components/AppIcon.vue';
import AppModal from '/src/components/AppModal.vue';

const emit = defineEmits(['close']);

const contactEmail = 'contact@hydrocarte.fr';
const contactOptions = [
  {
    label: 'Poser une question',
    description: 'Sur le projet, les données ou la lecture des mesures.',
    subject: 'Question au sujet d’Hydro’Carte',
  },
  {
    label: 'Proposer une amélioration',
    description: 'Partager une idée ou un besoin d’évolution.',
    subject: 'Suggestion pour Hydro’Carte',
  },
  {
    label: 'Signaler un problème',
    description: 'Décrire un dysfonctionnement ou une information à vérifier.',
    subject: 'Problème signalé sur Hydro’Carte',
  },
];

function contactHref(subject) {
  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}`;
}
</script>

<template>
  <AppModal
    title="Contact & suggestions"
    subtitle="Une question, une idée ou un problème ?"
    @close="emit('close')"
  >
    <div class="contact-intro">
      <AppIcon name="mail" :size="28" />
      <p>Hydro’Carte est un projet indépendant et personnel, développé par Misheru. Choisissez le motif qui correspond à votre message.</p>
    </div>

    <section class="contact-section" aria-labelledby="contact-options-title">
      <h3 id="contact-options-title">Écrire au porteur du projet</h3>
      <div class="contact-options">
        <a
          v-for="option in contactOptions"
          :key="option.label"
          class="contact-option"
          :href="contactHref(option.subject)"
        >
          <strong>{{ option.label }}</strong>
          <span>{{ option.description }}</span>
        </a>
      </div>
    </section>

    <section class="contact-section contact-note" aria-labelledby="contact-processing-title">
      <h3 id="contact-processing-title">Traitement des messages</h3>
      <p>Les messages sont destinés au porteur du projet et servent à répondre à votre demande ou à faire évoluer Hydro’Carte. Ils sont envoyés via votre logiciel de messagerie, sans formulaire ni compte.</p>
      <p>La réponse est assurée par le porteur du projet, sans engagement de délai.</p>
    </section>

    <p class="contact-direct">
      Adresse directe : <a :href="contactHref('Contact Hydro’Carte')">{{ contactEmail }}</a>
    </p>
    <p class="contact-limit">Hydro’Carte est un outil d’exploration et de vulgarisation, pas un service d’alerte, de secours ou de navigation.</p>
  </AppModal>
</template>

<style scoped>
.contact-intro {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius-medium);
  color: var(--action);
  background: rgba(46, 175, 193, 0.1);
}

.contact-intro svg {
  flex: 0 0 auto;
}

.contact-intro p {
  margin: 0;
  color: var(--ink-soft);
  font-size: 12px;
  line-height: 1.55;
}

.contact-section {
  padding: 16px 0;
  border-bottom: 1px solid var(--line);
}

.contact-section h3 {
  margin: 0 0 8px;
  font-family: 'Quicksand', sans-serif;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.contact-options {
  display: flex;
  flex-direction: column;
}

.contact-option {
  min-height: 56px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  padding: 10px 4px;
  border-bottom: 1px solid var(--line);
  color: var(--action);
  text-decoration: none;
}

.contact-option:last-child {
  border-bottom: 0;
}

.contact-option:hover {
  background: rgba(20, 86, 122, 0.06);
}

.contact-option strong {
  font-size: 13px;
  font-weight: 600;
}

.contact-option span {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.45;
}

.contact-note p,
.contact-direct,
.contact-limit {
  color: var(--ink-soft);
  font-size: 12px;
  line-height: 1.55;
}

.contact-note p {
  margin: 6px 0;
}

.contact-direct {
  margin: 16px 0 0;
  overflow-wrap: anywhere;
}

.contact-direct a {
  font-weight: 600;
}

.contact-limit {
  margin: 12px 0 0;
  color: var(--muted);
  font-size: 11px;
}

@media (max-width: 767px) {
  .contact-option {
    min-height: 64px;
    padding: 12px 4px;
  }
}
</style>
