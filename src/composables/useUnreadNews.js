import { computed, ref } from 'vue';
import { newsEntries } from '/src/content/news';
import { getRecentNews } from '/src/utils/news';

export const NEWS_READ_STORAGE_KEY = 'hydrocarte:last-read-news';

function readStoredNewsId() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(NEWS_READ_STORAGE_KEY);
  } catch {
    return null;
  }
}

const lastReadNewsId = ref(readStoredNewsId());
const latestNews = computed(() => getRecentNews(newsEntries, 1)[0] || null);
const hasUnreadNews = computed(() => (
  Boolean(latestNews.value && latestNews.value.id !== lastReadNewsId.value)
));

export function useUnreadNews() {
  function markNewsAsRead() {
    if (!latestNews.value) return;
    lastReadNewsId.value = latestNews.value.id;
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(NEWS_READ_STORAGE_KEY, latestNews.value.id);
    } catch {
      // Le stockage local peut être indisponible : l’état reste valable pour la session.
    }
  }

  return { hasUnreadNews, markNewsAsRead };
}
