# Attributions, crédits et licences

## Code et crédit Hydro’Carte

Copyright © 2026 Michel-Ange GRISOLIERE.

Le code original d’Hydro’Carte est publié sous [licence MIT](../LICENSE). Cette licence ne couvre ni les données publiques, ni les fonds cartographiques, ni les dépendances tierces, qui conservent leurs licences propres.

Crédit du projet : **Fait par [Misheru](https://github.com/Misheru504)**.

## Données hydrométriques — Hub’Eau / Eaufrance

Attribution utilisée dans l’interface et à conserver lors d’une réutilisation :

> Source : Hub’Eau / Eaufrance — données PHyC, Service Central Vigicrues (SCV, ex-SCHAPI), DREAL et autres producteurs du réseau hydrométrique. Licence Ouverte 2.0.

Hub’Eau diffuse les données ; il ne faut pas le présenter comme leur producteur unique. La [documentation de l’API Hydrométrie](https://hubeau.eaufrance.fr/page/api-hydrometrie) indique que les données proviennent de la plateforme HYDRO Centrale (PHyC), opérée par le Service Central Vigicrues, et que les mesures sont produites par les DREAL et les autres acteurs du réseau de mesure.

Les [conditions générales de Hub’Eau](https://hubeau.eaufrance.fr/page/conditions-generales) soumettent la réutilisation des jeux de données à la Licence Ouverte Etalab et demandent de citer leurs auteurs. Le texte applicable est la [Licence Ouverte 2.0](https://github.com/etalab/licence-ouverte/blob/master/LO.md).

### Dates et transformations effectuées par Hydro’Carte

- Chaque mesure conserve sa date d’observation en UTC dans son widget.
- La date de génération et la fenêtre temporelle de l’extrait de fraîcheur sont affichées dans le panneau « Sources et méthode ».
- La propriété `date_maj_site` est conservée dans le référentiel GeoJSON des sites.
- Hydro’Carte filtre le périmètre géographique, sélectionne certaines propriétés, convertit les hauteurs de millimètres en mètres et les débits de litres par seconde en mètres cubes par seconde.
- Pour la fraîcheur, le script calcule la dernière date détectée par site dans un extrait partiel des observations temps réel. Cette agrégation ne doit pas être interprétée comme une absence de mesure pour les sites hors extrait.
- Les sparklines et les couleurs sont des représentations des données sources, sans correction ni extrapolation hydrologique.

## Fond cartographique

Le contrôle d’attribution MapLibre affiche :

> OpenFreeMap © OpenMapTiles Data from OpenStreetMap

Crédits et ressources :

- [OpenFreeMap](https://openfreemap.org/) — fournisseur du fond et des tuiles ; son attribution est incluse bien qu’elle soit facultative selon ses consignes.
- [OpenMapTiles](https://openmaptiles.org/) — schéma des tuiles vectorielles.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) — données cartographiques, © contributeurs OpenStreetMap, sous [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) — relief ombré utilisé par le style Positron, dans le domaine public.

L’attribution automatique de MapLibre est conservée sur ordinateur et dans le contrôle repliable sur mobile. Elle est également rappelée dans le panneau « Sources et méthode ».

## Police

[Quicksand](https://fonts.google.com/specimen/Quicksand), dessinée par **Andrew Paglinawan**, est chargée sans modification via Google Fonts sous [SIL Open Font License 1.1](https://openfontlicense.org/).

## Logiciels principaux

- [Vue 3](https://github.com/vuejs/core/blob/main/LICENSE) — licence MIT.
- [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt) — licence BSD-3-Clause.
- [Vite](https://github.com/vitejs/vite/blob/main/LICENSE) — licence MIT, pour le build et le serveur de développement.
- [Playwright](https://github.com/microsoft/playwright/blob/main/LICENSE) — licence Apache-2.0, pour les tests.
- [Requests](https://github.com/psf/requests/blob/main/LICENSE) — licence Apache-2.0, pour les scripts de collecte Python.

Les versions exactes sont fixées dans `package-lock.json`. Les dépendances et leurs dépendances transitives conservent leurs notices et licences respectives dans leurs paquets d’origine.
