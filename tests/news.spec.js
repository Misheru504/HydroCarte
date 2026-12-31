import { expect, test } from '@playwright/test';
import { getRecentNews } from '../src/utils/news.js';

test('limite les nouveautés aux cinq plus récentes sans modifier la source', () => {
  const entries = [
    { id: 'janvier', date: '2026-01-01' },
    { id: 'juin', date: '2026-06-01' },
    { id: 'mars', date: '2026-03-01' },
    { id: 'decembre', date: '2026-12-01' },
    { id: 'septembre', date: '2026-09-01' },
    { id: 'avril', date: '2026-04-01' },
  ];
  const originalOrder = entries.map((entry) => entry.id);

  const recentEntries = getRecentNews(entries);

  expect(recentEntries.map((entry) => entry.id)).toEqual([
    'decembre',
    'septembre',
    'juin',
    'avril',
    'mars',
  ]);
  expect(recentEntries).toHaveLength(5);
  expect(entries.map((entry) => entry.id)).toEqual(originalOrder);
});

test('conserve toutes les entrées lorsqu’il y en a moins de cinq', () => {
  const entries = [
    { id: 'ancienne', date: '2026-01-01' },
    { id: 'recent', date: '2026-02-01' },
  ];

  expect(getRecentNews(entries).map((entry) => entry.id)).toEqual(['recent', 'ancienne']);
});
