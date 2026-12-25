# Hydro’Carte

Hydro’Carte est une application web open source d’exploration des données hydrologiques françaises. Elle rend les sites et stations Hub’Eau accessibles sur une carte, avec une attention particulière portée à la lisibilité mobile, à la pédagogie et à la traçabilité des mesures.

Code source : [github.com/Misheru504/HydroCarte](https://github.com/Misheru504/HydroCarte).

## Fonctionnalités du front

- Carte MapLibre de la France métropolitaine et de la Corse, sans clustering, avec marqueurs adaptés au zoom.
- Fraîcheur des transmissions distinguée par couleur, légende et filtres, à partir d’un extrait Hub’Eau horodaté.
- Recherche clavier et tactile par site, station, cours d’eau, commune ou identifiant officiel.
- Fiche de site avec débit et hauteur, unités converties, date UTC, fraîcheur et historique de 7 jours.
- Widgets conditionnels : une grandeur absente ne produit ni valeur fictive ni widget vide.
- Stations associées, disponibilité différenciée, erreurs et états de chargement explicites.
- Favoris conservés dans le stockage local, sans compte.
- Interface responsive : sidebar sur ordinateur, bottom sheet gestuel sur mobile, usage vérifié jusqu’à 320 px.
- Panneau de sources et de méthode avec lien vers le dépôt GitHub, icônes SVG et police Quicksand via Google Fonts. Bootstrap n’est plus utilisé.

## Aperçu

| Ordinateur | Mobile |
|---|---|
| ![Carte Hydro’Carte sur ordinateur](docs/screenshots/desktop.webp) | ![Carte Hydro’Carte sur mobile](docs/screenshots/mobile.webp) |
| ![Fiche de mesures sur ordinateur](docs/screenshots/desktop-site.webp) | ![Fiche de mesures sur mobile](docs/screenshots/mobile-site.webp) |

Autres captures : [recherche mobile](docs/screenshots/mobile-search.webp), [filtres mobiles](docs/screenshots/mobile-filters.webp) et [affichage à 320 px](docs/screenshots/mobile-320.webp).

## Stack

- Vue 3 + JavaScript
- Vite
- MapLibre GL JS
- CSS moderne et design system sur mesure
- SVG pour les sparklines et les icônes
- Quicksand via Google Fonts (graisses 400 à 700)
- Playwright pour les tests navigateur

## Installation

Prérequis : Node.js 22.12 ou supérieur, npm, Python 3 et la bibliothèque Python `requests`.

```bash
git clone https://github.com/Misheru504/HydroCarte.git
cd HydroCarte
npm install
npm run create-data
npm run dev
```

`npm run dev` ne télécharge pas les référentiels à chaque démarrage. Relancez `npm run create-data` après un clone, une suppression des données ou lorsque vous souhaitez les actualiser.

## Build et prévisualisation

```bash
npm run build     # régénère les données puis construit dist/
npm run preview   # sert le build de production
```

Le build est une application statique. Les observations et les stations d’une fiche sont ensuite interrogées directement auprès de Hub’Eau depuis le navigateur ; leur disponibilité et leur politique CORS sont donc nécessaires à ces fonctionnalités.

## Données générées

Les scripts du dossier `scripts/` produisent les fichiers ignorés par Git dans `public/data/` :

| Script | Fichier | Contenu |
|---|---|---|
| `sites_traitement.py` | `sites.geojson` | Référentiel des sites hydrométriques |
| `stations_traitement.py` | `stations.geojson` | Référentiel des stations, chargé à la première recherche |
| `fraicheur_traitement.py` | `fraicheur.json` | Dernière date détectée par site dans un extrait de 20 000 observations |

**Limite importante :** l’extrait de fraîcheur est partiel. Un site « non détecté » peut être inactif, plus ancien ou simplement absent de la fenêtre chargée. Cela ne signifie jamais, à lui seul, une absence de mesure ou un débit nul. La fiche interroge Hub’Eau directement pour lever cette ambiguïté. Une infrastructure de données dédiée reste nécessaire pour une fraîcheur exhaustive à l’échelle nationale.

Les hauteurs publiées en millimètres sont converties en mètres et les débits publiés en litres par seconde en m³/s. La hauteur hydrométrique reste relative au zéro de la station : ce n’est pas nécessairement la profondeur du cours d’eau.

## Tests

Avec les données déjà générées :

```bash
npx playwright install chromium
npm run test:e2e
```

Pour utiliser un Chromium déjà installé :

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/chemin/vers/chrome npm run test:e2e
```

Les neuf scénarios couvrent les filtres, la correspondance des couleurs de la légende, les conversions, les favoris après rechargement, l’absence différenciée des grandeurs, la recherche de station, le geste du bottom sheet, les crédits à 320 px et deux scans axe-core desktop/mobile. Les réponses Hub’Eau sont simulées dans les tests fonctionnels pour les rendre reproductibles. Les contrastes que axe ne peut pas déterminer sur les surfaces translucides ou la carte doivent rester vérifiés visuellement.

## Documentation

- [Cahier des charges](docs/CDC.md)
- [Design system et charte graphique](docs/design-system.md)
- [Attributions, crédits et licences](docs/attributions.md)
- [Captures d’écran](docs/screenshots/)

## Périmètre et évolutions

La sélection de cours d’eau complets et de leurs branches relève de la phase 3 du CDC et n’est pas incluse dans ce chantier. Les températures, la qualité de l’eau, les nappes, les comptes utilisateurs et la bibliothèque pédagogique complète restent hors du MVP.

## Licence et crédits

Le code original est publié sous [licence MIT](LICENSE), © 2026 Michel-Ange GRISOLIERE. Les données, fonds cartographiques, polices et dépendances restent soumis à leurs licences respectives : voir [Attributions, crédits et licences](docs/attributions.md).

Projet indépendant et personnel, fait par [Misheru](https://github.com/Misheru504).
