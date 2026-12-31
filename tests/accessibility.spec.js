import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function waitForSites(page) {
  await page.goto('/');
  await page.locator('.map-status strong').waitFor({ state: 'attached', timeout: 30000 });
  await expect(page.locator('.map-error')).toHaveCount(0);
  await expect(page.locator('.map-loading')).toHaveCount(0);
}

async function expectNoViolations(page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const violations = result.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    targets: violation.nodes.map((node) => node.target),
  }));
  expect(violations).toEqual([]);
}

test('accessibilité desktop de l’accueil et des filtres', async ({ page }) => {
  await waitForSites(page);
  await expectNoViolations(page);
  await page.getByRole('button', { name: 'Filtrer les sites', exact: true }).click();
  await expectNoViolations(page);
});

test('accessibilité du panel Contact', async ({ page }) => {
  await waitForSites(page);
  await page.getByRole('button', { name: 'Ouvrir À propos', exact: true }).click();
  await page.getByRole('button', { name: /Contact & suggestions/ }).click();
  await expectNoViolations(page);
});

test('accessibilité du panel Nouveautés', async ({ page }) => {
  await waitForSites(page);
  await page.getByRole('button', { name: 'Ouvrir À propos', exact: true }).click();
  await page.getByRole('button', { name: 'Ouvrir les Nouveautés', exact: true }).click();
  await expectNoViolations(page);
});

test.describe('accessibilité mobile des Nouveautés', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('panel Nouveautés', async ({ page }) => {
    await waitForSites(page);
    await page.getByRole('button', { name: 'Ouvrir À propos', exact: true }).click();
    await page.getByRole('button', { name: 'Ouvrir les Nouveautés', exact: true }).click();
    await expectNoViolations(page);
  });
});

test.describe('accessibilité mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('accueil et recherche', async ({ page }) => {
    await waitForSites(page);
    await expectNoViolations(page);
    await page.getByRole('button', { name: 'Ouvrir la recherche' }).click();
    await page.getByRole('combobox').fill('Pérouse');
    await page.getByRole('option').first().waitFor({ timeout: 15000 });
    await expectNoViolations(page);
  });
});
