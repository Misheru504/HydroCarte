import { expect, test } from '@playwright/test';
import { COLORS } from '../src/map/layers/sites.js';

const SITE_CODE = 'J7054010';
const STATION_CODE = 'J705401001';

function cssColor(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((channel) => parseInt(channel, 16));
  return `rgb(${channels.join(', ')})`;
}

function observation(grandeur, value, minutesAgo = 0) {
  return {
    code_site: SITE_CODE,
    code_station: STATION_CODE,
    grandeur_hydro: grandeur,
    date_obs: new Date(Date.now() - minutesAgo * 60000).toISOString(),
    resultat_obs: value,
    libelle_methode_obs: grandeur === 'H' ? 'Mesurée' : 'Calculée',
    libelle_qualification_obs: 'Non qualifiée',
    libelle_statut: 'Brute',
    libelle_continuite: 'Continue',
  };
}

const station = {
  code_site: SITE_CODE,
  code_station: STATION_CODE,
  libelle_site: 'La Pérouse à Montreuil-sous-Pérouse',
  libelle_station: 'La Pérouse à Montreuil-sous-Pérouse - Pont D 179',
  descriptif_station: 'Pont D 179',
  en_service: true,
  date_ouverture_station: '2000-01-01T00:00:00Z',
  date_fermeture_station: null,
};

async function mockHubEau(page, { H = [], Q = [], stations = [] } = {}) {
  await page.route('**/api/v2/hydrometrie/observations_tr?*', async (route) => {
    const grandeur = new URL(route.request().url()).searchParams.get('grandeur_hydro');
    const data = grandeur === 'H' ? H : Q;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ count: data.length, data }),
    });
  });
  await page.route('**/api/v2/hydrometrie/referentiel/stations?*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ count: stations.length, data: stations }),
    });
  });
}

async function waitForSites(page) {
  await page.locator('.map-status strong').waitFor({ state: 'attached', timeout: 30000 });
  await expect(page.locator('.map-error')).toHaveCount(0);
  await expect(page.locator('.map-loading')).toHaveCount(0);
}

async function selectBySearch(page, code, { mobile = false } = {}) {
  if (mobile) await page.getByRole('button', { name: 'Ouvrir la recherche' }).click();
  const input = page.getByRole('combobox');
  await input.fill(code);
  await page.getByRole('option').first().waitFor({ timeout: 15000 });
  if (mobile) await page.getByRole('option').first().click();
  else await input.press('Enter');
  await page.locator('.site-sidebar').waitFor({ timeout: 10000 });
}

function monitorErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

test('utilise dans la légende les couleurs de fraîcheur de la carte', async ({ page }) => {
  await page.goto('/');
  await waitForSites(page);

  for (const [status, color] of Object.entries(COLORS)) {
    await expect(page.locator(`.status-dot--${status}`)).toHaveCSS('background-color', cssColor(color));
  }
});

test('ouvre À propos puis Contact avec des liens e-mail préremplis', async ({ page }) => {
  const errors = monitorErrors(page);
  await page.goto('/');
  await waitForSites(page);

  const aboutButton = page.getByRole('button', { name: 'Ouvrir À propos', exact: true });
  await expect(aboutButton).toBeVisible();
  await expect(aboutButton).toContainText('À propos');
  await aboutButton.click();
  await expect(page.getByRole('dialog')).toContainText('L’eau, en toute transparence');

  await page.getByRole('button', { name: /Contact & suggestions/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Contact & suggestions');
  await expect(dialog).toContainText('projet indépendant et personnel');

  const expectedLinks = [
    ['Poser une question', 'Question au sujet d’Hydro’Carte'],
    ['Proposer une amélioration', 'Suggestion pour Hydro’Carte'],
    ['Signaler un problème', 'Problème signalé sur Hydro’Carte'],
  ];
  for (const [label, subject] of expectedLinks) {
    const link = page.getByRole('link', { name: new RegExp(label) });
    await expect(link).toHaveAttribute('href', /^mailto:contact@hydrocarte\.fr\?subject=/);
    expect(decodeURIComponent(await link.getAttribute('href'))).toContain(subject);
  }

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toContainText('L’eau, en toute transparence');
  expect(errors).toEqual([]);
});

test('ouvre les Nouveautés et conserve la navigation entre les panels', async ({ page }) => {
  const errors = monitorErrors(page);
  await page.goto('/');
  await waitForSites(page);

  const aboutButton = page.getByRole('button', { name: 'Ouvrir À propos', exact: true });
  await aboutButton.click();
  await page.getByRole('button', { name: 'Ouvrir les Nouveautés', exact: true }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Nouveautés');
  await expect(page.locator('.news-item')).toHaveCount(4);
  await expect(page.locator('.news-item h3')).toHaveText([
    'Panel Nouveautés',
    'Contact & suggestions',
    'Accès à À propos clarifié',
    'Légende alignée sur la carte',
  ]);
  await expect(page.locator('.news-item time').first()).toHaveAttribute('datetime', '2026-12-31');
  await expect(page.locator('.news-item time').last()).toHaveAttribute('datetime', '2026-12-26');
  await expect(dialog).toContainText('Amélioration');
  await expect(dialog).toContainText('Correction');
  await expect(page.locator('.news-item').last()).toHaveCSS('border-bottom-width', '0px');
  await expect(page.locator('.news-contact')).toHaveCSS('border-top-width', '1px');

  await page.getByRole('button', { name: /Une question ou une suggestion/ }).click();
  await expect(page.getByRole('dialog')).toContainText('Contact & suggestions');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toContainText('Nouveautés');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toContainText('L’eau, en toute transparence');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(aboutButton).toBeFocused();
  expect(errors).toEqual([]);
});

test('signale les nouveautés non lues et mémorise leur consultation', async ({ page }) => {
  const errors = monitorErrors(page);
  await page.goto('/');
  await waitForSites(page);

  const aboutButton = page.getByRole('button', { name: 'Ouvrir À propos', exact: true });
  await expect(page.locator('.topbar__news-dot')).toBeVisible();
  await expect(aboutButton).toHaveAttribute('aria-describedby', 'topbar-news-status');
  await expect(page.locator('#topbar-news-status')).toHaveText('Nouveautés non lues');

  await aboutButton.click();
  const newsButton = page.getByRole('button', { name: 'Ouvrir les Nouveautés', exact: true });
  await expect(page.locator('.info-news-button__dot')).toBeVisible();
  await expect(newsButton).toHaveAttribute('aria-describedby', 'info-news-status');
  await newsButton.click();
  await expect(page.getByRole('dialog')).toContainText('Nouveautés');
  await expect(page.locator('.topbar__news-dot')).toHaveCount(0);
  await expect(aboutButton).not.toHaveAttribute('aria-describedby', 'topbar-news-status');

  await page.keyboard.press('Escape');
  await expect(page.locator('.info-news-button__dot')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ouvrir les Nouveautés', exact: true }))
    .not.toHaveAttribute('aria-describedby', 'info-news-status');
  await page.keyboard.press('Escape');

  await page.reload();
  await waitForSites(page);
  await expect(page.locator('.topbar__news-dot')).toHaveCount(0);

  await page.evaluate(() => localStorage.setItem('hydrocarte:last-read-news', 'ancienne-entree'));
  await page.reload();
  await waitForSites(page);
  await expect(page.locator('.topbar__news-dot')).toBeVisible();
  expect(errors).toEqual([]);
});

test('charge le référentiel et applique un filtre de fraîcheur', async ({ page }) => {
  const errors = monitorErrors(page);
  await page.goto('/');
  await waitForSites(page);

  await expect(page.locator('.map-status')).toContainText('sites');
  await expect(page.locator('.map-controls__filter')).not.toBeVisible();
  await expect(page.getByRole('combobox')).toBeVisible();
  await page.getByRole('button', { name: 'Filtrer les sites', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();

  const radio = page.getByRole('radio', { name: /Moins de 6 heures/ });
  await page.locator('.filter-option').filter({ hasText: 'Moins de 6 heures' }).click();
  await expect(radio).toBeChecked();
  await page.getByRole('button', { name: /Afficher .* site/ }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.map-status')).toContainText('Filtre actif');
  expect(errors).toEqual([]);
});

test('convertit les mesures Hub’Eau et conserve les favoris après rechargement', async ({ page }) => {
  const errors = monitorErrors(page);
  await mockHubEau(page, {
    H: [observation('H', 307), observation('H', 300, 5)],
    Q: [observation('Q', 150), observation('Q', 140, 5)],
    stations: [station],
  });
  await page.goto('/');
  await waitForSites(page);
  await selectBySearch(page, SITE_CODE);

  await expect(page.locator('.site-header h2')).toContainText('La Pérouse');
  await expect(page.locator('.measurement--q .measurement__value')).toHaveText('0,15');
  await expect(page.locator('.measurement--q .measurement__unit')).toHaveText('m³/s');
  await expect(page.locator('.measurement--h .measurement__value')).toHaveText('0,31');
  await expect(page.locator('.measurement--h .measurement__unit')).toHaveText('m');
  await expect(page.locator('.measurement__chart').first()).toBeVisible();

  await page.getByRole('button', { name: 'Ajouter ce site aux favoris' }).click();
  await expect(page.getByRole('button', { name: 'Retirer ce site des favoris' })).toBeVisible();
  await page.reload();
  await waitForSites(page);
  await page.getByRole('button', { name: 'Ouvrir les favoris' }).click();
  await expect(page.getByRole('dialog')).toContainText('La Pérouse à Montreuil-sous-Pérouse');
  expect(errors).toEqual([]);
});

test('n’affiche aucun widget de débit lorsque seul le débit est absent', async ({ page }) => {
  const errors = monitorErrors(page);
  await mockHubEau(page, {
    H: [observation('H', 307), observation('H', 300, 5)],
    Q: [],
    stations: [],
  });
  await page.goto('/');
  await waitForSites(page);
  await selectBySearch(page, SITE_CODE);

  await expect(page.locator('.measurement')).toHaveCount(1);
  await expect(page.locator('.measurement--h')).toBeVisible();
  await expect(page.locator('.measurement--q')).toHaveCount(0);
  await expect(page.locator('.availability-list li').filter({ hasText: 'Débit' })).toContainText('Non disponible');
  await expect(page.locator('.availability-list li').filter({ hasText: 'Hauteur d’eau' })).toContainText('Disponible');
  expect(errors).toEqual([]);
});

test('ouvre le site parent depuis une recherche de station', async ({ page }) => {
  const errors = monitorErrors(page);
  await mockHubEau(page, { stations: [station] });
  await page.goto('/');
  await waitForSites(page);
  await selectBySearch(page, STATION_CODE);

  await expect(page.locator('.site-header h2')).toContainText('La Pérouse');
  await expect(page.locator('.station-list li.is-selected')).toContainText(STATION_CODE);
  await expect(page.locator('.site-header__status')).toContainText('Aucune mesure de débit ou de hauteur publiée');
  expect(errors).toEqual([]);
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('recherche, geste du bottom sheet et absence de débordement', async ({ page }) => {
    const errors = monitorErrors(page);
    await mockHubEau(page, {
      H: [observation('H', 307), observation('H', 300, 5)],
      Q: [observation('Q', 150), observation('Q', 140, 5)],
      stations: [station],
    });
    await page.goto('/');
    await waitForSites(page);

    await expect(page.getByRole('combobox')).not.toBeVisible();
    await selectBySearch(page, SITE_CODE, { mobile: true });
    await expect(page.locator('.measurement').first()).toBeVisible();

    const handle = page.getByRole('button', { name: 'Agrandir la fiche du site' });
    await expect(handle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.site-sidebar__content')).toHaveAttribute('aria-hidden', 'true');
    const collapsed = await page.locator('.site-sidebar').boundingBox();
    expect(844 - collapsed.y).toBeGreaterThan(190);
    expect(844 - collapsed.y).toBeLessThan(250);

    const handleBox = await handle.boundingBox();
    const touchX = handleBox.x + handleBox.width / 2;
    const touchY = handleBox.y + handleBox.height / 2;
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: touchX, y: touchY }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: touchX, y: touchY - 160 }],
    });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.getByRole('button', { name: 'Réduire la fiche du site' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.site-sidebar__content')).toHaveAttribute('aria-hidden', 'false');
    await page.waitForTimeout(350);
    const expanded = await page.locator('.site-sidebar').boundingBox();
    expect(expanded.y).toBeLessThanOrEqual(100);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    expect(errors).toEqual([]);
  });
});

test.describe('filtres sur petit mobile', () => {
  test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, isMobile: true });

  test('place le filtre sous la géolocalisation', async ({ page }) => {
    const errors = monitorErrors(page);
    await page.goto('/');
    await waitForSites(page);

    await expect(page.locator('.topbar__filter')).not.toBeVisible();
    const locateButton = page.getByRole('button', { name: 'Centrer la carte sur ma position' });
    const filterButton = page.getByRole('button', { name: 'Filtrer les sites', exact: true });
    await expect(filterButton).toBeVisible();
    const locateBox = await locateButton.boundingBox();
    const filterBox = await filterButton.boundingBox();
    expect(filterBox.y).toBeGreaterThanOrEqual(locateBox.y + locateBox.height);

    await filterButton.click();
    await expect(page.getByRole('dialog')).toContainText('Filtrer les sites');
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    expect(errors).toEqual([]);
  });
});

test.describe('nouveautés sur petit mobile', () => {
  test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, isMobile: true });

  test('affiche les Nouveautés et Contact sans débordement', async ({ page }) => {
    const errors = monitorErrors(page);
    await page.goto('/');
    await waitForSites(page);

    await page.locator('.legend__header').click();
    await page.getByRole('button', { name: 'À propos des sources et de la légende' }).click();
    await page.getByRole('button', { name: 'Ouvrir les Nouveautés', exact: true }).click();
    await expect(page.getByRole('dialog')).toContainText('Nouveautés');
    await expect(page.locator('.news-item')).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);

    await page.getByRole('button', { name: /Une question ou une suggestion/ }).click();
    await expect(page.getByRole('dialog')).toContainText('Contact & suggestions');
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    expect(errors).toEqual([]);
  });
});

test.describe('petit mobile', () => {
  test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, isMobile: true });

  test('garde À propos et Contact accessibles sans débordement à 320 px', async ({ page }) => {
    const errors = monitorErrors(page);
    await page.goto('/');
    await waitForSites(page);

    await expect(page.locator('.topbar__brand .brand__name')).not.toBeVisible();
    await expect(page.locator('.topbar__info')).toBeVisible();
    await expect(page.locator('.topbar__info svg')).toBeVisible();
    await expect(page.locator('.topbar__info .topbar__action-label')).not.toBeVisible();
    const [brandBox, searchBox, actionsBox] = await Promise.all([
      page.locator('.topbar__brand').boundingBox(),
      page.locator('.topbar__search').boundingBox(),
      page.locator('.topbar__actions').boundingBox(),
    ]);
    expect(searchBox.x).toBeGreaterThanOrEqual(brandBox.x + brandBox.width);
    expect(actionsBox.x).toBeGreaterThanOrEqual(searchBox.x + searchBox.width);
    await page.getByRole('button', { name: 'Ouvrir À propos', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('L’eau, en toute transparence');
    await expect(dialog).toContainText('Service Central Vigicrues');
    await expect(dialog).toContainText('© contributeurs OpenStreetMap');
    await expect(page.locator('.info-snapshot')).toContainText('Extrait généré le');
    await expect(page.getByRole('link', { name: /Licence Ouverte 2\.0/ })).toHaveAttribute('href', 'https://github.com/etalab/licence-ouverte/blob/master/LO.md');
    await expect(page.getByRole('link', { name: 'Dépôt GitHub' })).toHaveAttribute('href', 'https://github.com/Misheru504/HydroCarte');
    await expect(page.getByRole('link', { name: 'Misheru', exact: true })).toHaveAttribute('href', 'https://github.com/Misheru504');
    await expect(page.locator('.info-author + .info-license')).toContainText('Code sous licence MIT');
    await expect(page.locator('.maplibregl-ctrl-attrib')).toContainText('OpenStreetMap');

    await page.getByRole('button', { name: /Contact & suggestions/ }).click();
    await expect(page.getByRole('dialog')).toContainText('Contact & suggestions');
    await expect(page.getByRole('link', { name: /Signaler un problème/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    expect(errors).toEqual([]);
  });
});
