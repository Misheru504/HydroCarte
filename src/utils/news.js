export function getRecentNews(entries, limit = 5) {
  return [...entries]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, limit);
}
