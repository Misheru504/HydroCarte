<script setup>
import { computed } from 'vue';
import AppIcon from '/src/components/AppIcon.vue';
import AppModal from '/src/components/AppModal.vue';
import { newsEntries } from '/src/content/news';
import { formatDate } from '/src/utils/format';
import { getRecentNews } from '/src/utils/news';

const emit = defineEmits(['close', 'open-contact']);

const categoryLabels = {
  new: 'Nouveau',
  improvement: 'Amélioration',
  correction: 'Correction',
};

const recentEntries = computed(() => getRecentNews(newsEntries));
</script>

<template>
  <AppModal
    title="Nouveautés"
    subtitle="Les dernières évolutions d’Hydro’Carte"
    @close="emit('close')"
  >
    <div class="news-intro">
      <AppIcon name="clock" :size="24" />
      <p>Les évolutions de l’application, datées et classées par catégorie.</p>
    </div>

    <ol v-if="recentEntries.length" class="news-list">
      <li v-for="entry in recentEntries" :key="entry.id" class="news-item">
        <article>
          <div class="news-item__meta">
            <span :class="['news-category', `news-category--${entry.category}`]">
              {{ categoryLabels[entry.category] || entry.category }}
            </span>
            <time :datetime="entry.date">{{ formatDate(entry.date) }}</time>
          </div>
          <h3>{{ entry.title }}</h3>
          <p>{{ entry.description }}</p>
        </article>
      </li>
    </ol>
    <p v-else class="news-empty">Aucune nouveauté pour le moment.</p>

    <button class="news-contact" type="button" @click="emit('open-contact')">
      <AppIcon name="mail" :size="18" />
      <span>Une question ou une suggestion ? <strong>Contact & suggestions</strong></span>
    </button>
  </AppModal>
</template>

<style scoped>
.news-intro {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius-medium);
  color: var(--action);
  background: rgba(46, 175, 193, 0.1);
}

.news-intro svg {
  flex: 0 0 auto;
}

.news-intro p {
  margin: 0;
  color: var(--ink-soft);
  font-size: 12px;
  line-height: 1.5;
}

.news-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.news-item {
  padding: 16px 0;
  border-bottom: 1px solid var(--line);
}

.news-item:last-child {
  border-bottom: 0;
}

.news-item__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.news-item__meta time {
  color: var(--muted);
  font-size: 11px;
}

.news-category {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
}

.news-category--new {
  color: var(--aqua-ink);
  background: rgba(22, 127, 146, 0.12);
}

.news-category--improvement {
  color: var(--action);
  background: rgba(20, 86, 122, 0.1);
}

.news-category--correction {
  color: var(--amber-ink);
  background: rgba(168, 111, 20, 0.12);
}

.news-item h3 {
  margin: 8px 0 4px;
  font-family: 'Quicksand', sans-serif;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.news-item p {
  margin: 0;
  color: var(--ink-soft);
  font-size: 12px;
  line-height: 1.55;
}

.news-empty {
  padding: 16px 0;
  color: var(--muted);
  font-size: 12px;
}

.news-contact {
  width: 100%;
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding: 10px 4px;
  border: 0;
  border-top: 1px solid var(--line);
  color: var(--action);
  background: transparent;
  font-size: 12px;
  text-align: left;
}

.news-contact:hover {
  color: var(--action-hover);
  background: rgba(20, 86, 122, 0.06);
}

.news-contact strong {
  font-weight: 700;
}

@media (max-width: 767px) {
  .news-contact {
    min-height: 52px;
  }
}
</style>
