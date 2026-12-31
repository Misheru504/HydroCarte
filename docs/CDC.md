# CAHIER DES CHARGES
# Hydro'Carte
### Plateforme cartographique d'exploration et de vulgarisation des données hydrologiques françaises

**Version :** 1.0  
**Statut :** Document de cadrage du projet  
**Nom du projet :** Hydro'Carte  
**Domaine envisagé :** hydrocarte.fr  
**Langue :** Français  
**Périmètre géographique initial :** France métropolitaine et Corse  
**Nature du projet :** Projet indépendant, personnel et open source.

---

# 1. Présentation générale

## 1.1. Contexte

Les données relatives aux ressources en eau françaises sont produites par de nombreux organismes publics et réseaux de surveillance. Elles concernent notamment les cours d'eau, les niveaux hydrométriques, les débits, les températures, la qualité des eaux superficielles et les nappes phréatiques.

Une partie importante de ces informations est librement accessible, notamment par l'intermédiaire de plateformes publiques telles que Hub'Eau.

Cependant, leur consultation nécessite souvent de connaître les outils spécialisés, les référentiels et les méthodes d'interprétation propres au domaine de l'hydrologie.

Le grand public dispose ainsi de nombreuses données, mais ne bénéficie pas nécessairement d'un outil centralisé permettant de les explorer facilement et de comprendre leur signification.

## 1.2. Présentation du projet

Hydro'Carte est un projet de plateforme web cartographique consacré à l'exploration des données hydrologiques françaises.

Son objectif principal est de rendre accessibles et compréhensibles les informations relatives aux cours d'eau et aux ressources en eau, au moyen d'une interface cartographique interactive et de visualisations de données.

L'application s'articule autour d'une carte interactive permettant de localiser les sites et stations de mesure, de consulter les observations disponibles et d'étudier leur évolution temporelle.

Au-delà de la simple consultation de données, Hydro'Carte possède également une vocation pédagogique et de sensibilisation aux enjeux environnementaux liés à l'eau.

Le projet a vocation à évoluer progressivement vers une plateforme plus complète, intégrant notamment les eaux souterraines, la qualité de l'eau et une bibliothèque de ressources pédagogiques.

## 1.3. Positionnement

Hydro'Carte se positionne à la croisée de plusieurs domaines :

- Cartographie et géovisualisation.
- Hydrologie et observation environnementale.
- Vulgarisation scientifique.
- Sensibilisation à la préservation des ressources en eau.
- Accès et valorisation des données publiques.

L'application ne cherche pas à remplacer les plateformes institutionnelles spécialisées, mais à proposer une porte d'entrée complémentaire, plus accessible et plus visuelle.

---

# 2. Objectifs du projet

## 2.1. Objectifs principaux

**O1 — Centraliser l'information**

Rassembler dans une interface cohérente différentes sources de données publiques relatives à l'eau en France.

**O2 — Faciliter l'exploration géographique**

Permettre de découvrir les cours d'eau, les sites hydrométriques et les stations de mesure à travers une carte interactive.

**O3 — Rendre les données compréhensibles**

Présenter les mesures hydrologiques avec leurs unités, dates, représentations graphiques et explications nécessaires.

**O4 — Visualiser l'évolution des cours d'eau**

Permettre de consulter les observations actuelles et historiques afin de comprendre les variations de débit et de hauteur.

**O5 — Sensibiliser aux enjeux de l'eau**

Proposer des contenus pédagogiques sur le fonctionnement des milieux aquatiques, la sécheresse, les nappes phréatiques et la préservation de la ressource.

**O6 — Valoriser les données publiques**

Faciliter l'accès à des informations ouvertes, tout en respectant les producteurs, les licences et les limites des données.

## 2.2. Objectifs secondaires

- Constituer un projet open source documenté.
- Développer une identité visuelle reconnaissable.
- Proposer une expérience adaptée aux ordinateurs et aux appareils mobiles.
- Constituer progressivement une base de données spécialisée sur les informations hydrologiques françaises.
- Développer une plateforme évolutive pouvant accueillir de nouvelles sources de données.

---

# 3. Public cible

L'application s'adresse à plusieurs catégories d'utilisateurs.

| Public | Besoins principaux |
|---|---|
| Grand public | Découvrir les cours d'eau et comprendre leur état de suivi. |
| Passionnés de géographie | Explorer le réseau hydrographique et les stations de mesure. |
| Étudiants | Consulter des données réelles et étudier leur évolution. |
| Enseignants | Disposer d'un support visuel et pédagogique. |
| Passionnés d'environnement | Suivre les évolutions hydrologiques et les enjeux liés à l'eau. |
| Utilisateurs avertis | Consulter les valeurs, les historiques et les métadonnées des stations. |

L'interface doit rester accessible à une personne ne possédant aucune connaissance préalable en hydrologie ou en cartographie numérique.

---

# 4. Périmètre fonctionnel

Le projet est organisé en plusieurs domaines fonctionnels.

## 4.1. Cartographie interactive

La carte constitue le cœur de l'application.

Elle doit permettre de visualiser et d'explorer les informations hydrologiques à l'échelle nationale et locale.

Fonctionnalités attendues :

- Navigation géographique par déplacement et zoom.
- Affichage des sites hydrométriques.
- Sélection d'un site sur la carte.
- Identification visuelle des sites sélectionnés.
- Affichage des informations associées à un site.
- Affichage d'une légende cartographique.
- Gestion de différentes catégories de données.
- Affichage et masquage de certaines catégories.
- Recherche et localisation géographique.
- Adaptation de la représentation selon le niveau de zoom.

La carte doit privilégier la lisibilité des informations hydrologiques. Les éléments du fond cartographique doivent rester suffisamment discrets pour ne pas concurrencer les données affichées.

### Représentation des sites

Les sites doivent être représentés principalement par des marqueurs circulaires.

Leur taille doit rester adaptée à l'échelle cartographique, notamment lors de l'affichage simultané de plusieurs milliers de points.

La sélection d'un site doit être immédiatement identifiable.

Le clustering n'est pas souhaité dans la vue principale consacrée à la disponibilité des données, car il pourrait masquer leur répartition et leur fraîcheur.

Une représentation alternative regroupant les stations pourra être envisagée ultérieurement.

## 4.2. Référentiel hydrométrique

L'application doit permettre d'explorer le réseau français de surveillance hydrométrique.

Une distinction fondamentale doit être conservée entre :

**Site hydrométrique :** entité géographique correspondant à un emplacement ou à une portion de cours d'eau faisant l'objet d'un suivi hydrométrique.

**Station hydrométrique :** dispositif ou ensemble d'équipements permettant d'effectuer des observations sur un site.

Un site peut être associé à plusieurs stations.

Le site constitue l'entité principale de consultation dans l'interface destinée au grand public. Les stations associées sont accessibles depuis sa fiche détaillée.

Les informations disponibles peuvent notamment comprendre :

- Identifiant officiel.
- Nom du site ou de la station.
- Cours d'eau associé.
- Localisation géographique.
- Informations sur le fonctionnement du réseau.
- Dates d'ouverture et de fermeture lorsqu'elles existent.
- Grandeurs hydrologiques suivies.
- Relations entre sites et stations.

## 4.3. Disponibilité et fraîcheur des données

Une fonctionnalité centrale d'Hydro'Carte consiste à représenter la disponibilité temporelle des observations.

L'objectif est de distinguer les sites pour lesquels des mesures récentes sont disponibles de ceux dont les dernières observations sont plus anciennes ou absentes.

Les états envisagés sont :

| État | Description |
|---|---|
| Très récent | Une observation a été publiée récemment. |
| Récent | Une observation existe dans une période relativement proche. |
| Ancien | La dernière observation est plus ancienne. |
| Aucune observation récente | Aucune observation correspondant à la période de référence n'a été identifiée. |
| Historique | Le site ou la station est identifié comme ancien ou hors service. |

Les seuils temporels précis restent à définir selon les caractéristiques des réseaux de mesure.

La représentation cartographique doit notamment permettre de distinguer ces états par une variation de couleur, de luminosité ou de taille.

Une échelle de gris et de bleu est envisagée.

### Distinctions à respecter

Les notions suivantes ne doivent jamais être confondues :

- Un site en service.
- Un site ayant récemment transmis des observations.
- Une station hors service.
- Une station ne disposant pas de données récentes.
- Une absence de mesure.
- Une mesure indiquant un débit nul.

L'absence de données ne constitue pas une information sur l'état hydrologique du cours d'eau.

La disponibilité du débit et celle de la hauteur doivent également pouvoir être distinguées.

## 4.4. Consultation des mesures hydrologiques

Les données hydrométriques constituent le premier ensemble de données scientifiques consultables.

Deux grandeurs sont prioritaires.

### Débit

Le débit correspond au volume d'eau traversant une section du cours d'eau par unité de temps.

Il doit être présenté en m³/s lorsque cette unité est applicable.

Informations attendues :

- Dernière valeur disponible.
- Date et heure de l'observation.
- Unité.
- Indication de fraîcheur.
- Évolution temporelle.
- Historique des observations disponibles.

### Hauteur d'eau

La hauteur hydrométrique correspond au niveau mesuré par rapport à une référence propre à la station.

Informations attendues :

- Dernière valeur disponible.
- Date et heure de l'observation.
- Unité.
- Indication de fraîcheur.
- Évolution temporelle.
- Historique des observations disponibles.

Une attention particulière doit être portée à la compréhension de cette grandeur : la hauteur hydrométrique ne correspond pas nécessairement à la profondeur réelle du cours d'eau.

### Disponibilité différenciée

Un site peut disposer de mesures de hauteur sans disposer de mesures de débit, ou inversement.

L'interface doit refléter cette situation sans afficher de valeurs fictives ou laisser croire que les deux grandeurs sont systématiquement disponibles.

---

# 5. Interface utilisateur

## 5.1. Structure générale

L'interface principale repose sur une organisation cartographique.

Elle comprend :

- Une barre supérieure de navigation.
- Une carte interactive occupant la majorité de l'écran.
- Une barre ou un panneau de recherche.
- Une sidebar de consultation.
- Une légende cartographique.
- Des commandes de navigation et de filtrage.

La sidebar doit pouvoir être ouverte ou fermée indépendamment de la carte.

La carte doit rester l'élément visuellement dominant.

## 5.2. Sidebar

La sidebar présente les informations du site sélectionné.

Elle est organisée en sections indépendantes et cohérentes.

### En-tête

- Nom du site.
- Nom du cours d'eau.
- Identifiant officiel.
- Statut de disponibilité des données.
- Gestion des favoris.
- Fermeture du panneau.

### Mesures

Présentation des widgets de débit et de hauteur.

Chaque widget comprend :

- Une valeur principale.
- Une unité.
- Une date d'observation.
- Un indicateur de disponibilité.
- Une représentation graphique de l'évolution lorsqu'elle existe.

### Disponibilité

Récapitulatif des données accessibles sur le site.

Exemples :

- Débit : disponible.
- Hauteur : disponible.
- Température : non disponible.

### Stations associées

Liste des stations rattachées au site, accompagnées de leurs informations principales.

### Sources

Identification de la source de données et accès éventuel à la fiche institutionnelle correspondante.

## 5.3. Recherche

La recherche doit permettre de retrouver facilement un élément géographique ou hydrologique.

Périmètre initial :

- Nom d'un site hydrométrique.
- Nom d'une station.
- Identifiant officiel.

Évolutions possibles :

- Nom d'un cours d'eau.
- Commune.
- Département.
- Région.
- Bassin versant.

Les résultats doivent identifier clairement le type d'entité concerné.

La sélection d'un résultat doit recentrer la carte et afficher l'élément correspondant.

## 5.4. Favoris

L'utilisateur doit pouvoir enregistrer des sites hydrométriques afin de les retrouver facilement.

Pour le MVP, cette fonctionnalité ne nécessite pas de création de compte.

Les favoris sont conservés localement sur l'appareil de l'utilisateur.

Ils doivent pouvoir être consultés et supprimés simplement.

## 5.5. Adaptation mobile

L'application doit proposer une expérience adaptée aux smartphones et tablettes.

Les principales exigences sont :

- Carte consultable sur petit écran.
- Recherche accessible.
- Panneau de détails adapté à l'espace disponible.
- Navigation tactile.
- Graphiques lisibles.
- Commandes suffisamment grandes.
- Accès aux favoris.

Sur mobile, la sidebar peut prendre la forme d'un panneau inférieur rétractable.

---

# 6. Sources de données

## 6.1. Source principale : Hub'Eau

Hub'Eau constitue la principale source de données du premier périmètre fonctionnel.

Site officiel : https://hubeau.eaufrance.fr/

Les API d'hydrométrie doivent notamment permettre l'accès :

- Au référentiel des sites.
- Au référentiel des stations.
- Aux observations hydrométriques.
- Aux mesures de hauteur.
- Aux mesures de débit.
- Aux historiques disponibles.

La disponibilité réelle des informations dépend des réseaux de mesure, des stations et des données publiées.

Les informations non disponibles ne doivent pas être extrapolées.

L'utilisation de Hub'Eau doit respecter ses conditions d'utilisation, ses modalités d'accès et les recommandations de ses documentations officielles.

## 6.2. Sources complémentaires envisagées

Le projet pourra intégrer d'autres producteurs de données publics.

| Domaine | Sources ou référentiels envisagés |
|---|---|
| Hydrographie | BD TOPAGE |
| Hydrométrie | Hub'Eau |
| Piézométrie | Hub'Eau / ADES |
| Qualité des eaux | Hub'Eau / Naïades |
| Sécheresse | Informations institutionnelles et données publiques relatives aux restrictions |
| Cartographie | Référentiels géographiques et fonds cartographiques publics |

Cette liste constitue un périmètre prévisionnel. La disponibilité, la couverture et les modalités d'accès à chaque source devront être étudiées avant intégration.

## 6.3. Traçabilité

Chaque information affichée doit pouvoir être associée à sa source.

Les dates des mesures doivent rester visibles ou accessibles.

La provenance des données et les éventuelles limites d'interprétation doivent être documentées.

---

# 7. Direction artistique et identité visuelle

## 7.1. Positionnement graphique

Hydro'Carte doit posséder une identité visuelle évoquant un atlas hydrologique contemporain.

La direction artistique s'inspire de :

- La cartographie scientifique.
- Les atlas géographiques.
- Les publications environnementales.
- Les interfaces modernes de visualisation de données.
- Les outils de consultation géographique.

L'interface doit être sobre, lumineuse, précise et pédagogique.

Elle ne doit pas ressembler à un tableau de bord administratif traditionnel ni à un dashboard commercial surchargé.

## 7.2. Logo

Le nom de marque est Hydro'Carte.

Le concept graphique envisagé repose sur une goutte d'eau stylisée intégrée à l'apostrophe du nom.

Le symbole doit pouvoir être utilisé indépendamment du logotype, notamment comme favicon et icône d'application.

Une évocation graphique du mouvement de l'eau ou d'un méandre peut être intégrée au symbole.

Le logo doit rester lisible en petite taille et fonctionner en monochrome.

## 7.3. Palette chromatique

Palette de départ envisagée :

| Couleur | Code | Usage |
|---|---|---|
| Bleu profond | `#123B53` | Titres et éléments structurants |
| Bleu rivière | `#1677A3` | Actions et éléments principaux |
| Cyan | `#38A7C7` | Accent et identité de marque |
| Fond clair | `#F3F7F8` | Surfaces principales |
| Texte sombre | `#17252C` | Texte courant |

Cette palette constitue une base de travail et pourra évoluer.

Les couleurs utilisées pour les indicateurs cartographiques doivent être conçues comme un système distinct, avec une signification clairement définie.

## 7.4. Typographie

Une typographie sans-serif moderne et lisible est privilégiée.

Polices envisagées :

- Inter.
- IBM Plex Sans.
- Source Sans 3.

Une attention particulière doit être portée à la présentation des valeurs numériques, unités, dates et métadonnées.

## 7.5. Composants graphiques

L'identité doit être cohérente sur l'ensemble de l'application.

Les principaux composants concernés sont :

- Boutons.
- Champs de recherche.
- Panneaux.
- Widgets de mesure.
- Graphiques.
- Badges de statut.
- Onglets.
- Toggles.
- Légendes.
- Tooltips.
- Icônes.
- Listes de stations.
- États de chargement et d'indisponibilité.

Les composants doivent privilégier les surfaces claires, les bordures fines, les ombres discrètes et les espacements généreux.

## 7.6. Charte graphique

Une documentation graphique doit accompagner le projet.

Elle comprend notamment :

- Logo et déclinaisons.
- Palette de couleurs.
- Typographie.
- Règles d'espacement.
- Iconographie.
- Composants d'interface.
- Sémiologie cartographique.
- Règles de présentation des données.
- Exemples d'utilisation.

---

# 8. Environnement technologique et contraintes

## 8.1. Technologies principales

La technologie principale de développement de l'interface est Vue.js 3.

Environnement envisagé :

| Domaine | Technologie |
|---|---|
| Framework frontend | Vue.js 3 |
| Langage principal | JavaScript |
| Environnement de développement | Vite |
| Cartographie | MapLibre GL JS |
| Visualisation | Bibliothèque de graphiques adaptée aux séries temporelles |
| Présentation | CSS moderne |
| Versionnement | Git / GitHub |

L'utilisation de TypeScript pourra être étudiée selon les besoins du projet.

## 8.2. Évolutivité

Le projet doit pouvoir accueillir progressivement de nouvelles catégories de données sans remettre en cause l'ensemble de l'expérience utilisateur.

Les futures évolutions pourront notamment s'appuyer sur une infrastructure de données propre à Hydro'Carte.

PostgreSQL et PostGIS constituent des technologies envisagées pour cette évolution.

Elles permettraient notamment de gérer les informations géographiques, les relations entre entités et les recherches spatiales.

Cette évolution n'est pas une exigence du MVP.

## 8.3. Performance

L'application doit rester fluide lors de l'affichage de plusieurs milliers de sites.

Les temps de chargement doivent être maîtrisés.

La disponibilité des services externes ne doit pas conditionner inutilement l'affichage de l'ensemble de l'interface.

Les situations de chargement, d'erreur et d'indisponibilité doivent être prises en compte.

## 8.4. Accessibilité

L'application doit respecter autant que possible les recommandations WCAG 2.2 AA.

Les principaux critères concernent :

- Contrastes suffisants.
- Lisibilité.
- Navigation au clavier.
- Identification des éléments interactifs.
- Compatibilité avec les lecteurs d'écran.
- Alternatives textuelles aux informations graphiques.
- Utilisation de plusieurs moyens de distinction autres que la couleur seule.

---

# 9. Périmètre du MVP

Le MVP correspond à la première version publiable d'Hydro'Carte.

Il doit être suffisamment abouti pour être présenté publiquement et utilisé par des personnes extérieures au projet.

## 9.1. Fonctionnalités obligatoires

| Référence | Fonctionnalité | Priorité |
|---|---|---|
| MVP-01 | Carte interactive de France | Critique |
| MVP-02 | Affichage des sites hydrométriques | Critique |
| MVP-03 | Distinction entre données récentes et anciennes | Critique |
| MVP-04 | Affichage des sites sans données récentes | Critique |
| MVP-05 | Légende cartographique | Haute |
| MVP-06 | Filtres de disponibilité | Haute |
| MVP-07 | Fiche détaillée d'un site | Critique |
| MVP-08 | Consultation du dernier débit disponible | Critique |
| MVP-09 | Consultation de la dernière hauteur disponible | Critique |
| MVP-10 | Date et fraîcheur des observations | Critique |
| MVP-11 | Graphiques d'évolution récents | Haute |
| MVP-12 | Liste des stations associées | Haute |
| MVP-13 | Recherche de sites et stations | Haute |
| MVP-14 | Gestion des favoris locaux | Moyenne |
| MVP-15 | Interface responsive | Critique |
| MVP-16 | Présentation des sources et méthodologies | Haute |
| MVP-17 | Page de présentation du projet | Moyenne |

## 9.2. Fonctionnalités exclues du MVP

Les fonctionnalités suivantes ne font pas partie du périmètre initial :

- Température des cours d'eau.
- Analyse de la qualité des eaux.
- Consultation des nappes phréatiques.
- Gestion avancée des bassins versants.
- Comptes utilisateurs.
- Synchronisation des favoris entre appareils.
- Notifications personnalisées.
- Application mobile native.
- API publique Hydro'Carte.
- Comparaison avancée de stations.
- Bibliothèque éditoriale complète.

Elles constituent des perspectives d'évolution.

## 9.3. Critères d'acceptation du MVP

La première version est considérée comme fonctionnellement aboutie lorsque :

1. La carte affiche correctement le réseau hydrométrique prévu.
2. Les marqueurs restent lisibles à l'échelle nationale et locale.
3. Les sites possédant des observations récentes sont différenciés des autres.
4. L'absence de données ne peut pas être confondue avec un débit nul.
5. La sélection d'un site ouvre une fiche pertinente.
6. Les dernières mesures disponibles sont présentées avec leurs unités et dates.
7. Les données indisponibles sont explicitement signalées.
8. Les graphiques permettent de consulter une évolution temporelle.
9. La recherche permet de retrouver et localiser un site ou une station.
10. Les favoris sont conservés après rechargement de la page.
11. L'application est utilisable sur ordinateur et smartphone.
12. Les sources de données sont identifiées.
13. Les principales erreurs et indisponibilités sont correctement signalées.
14. Le dépôt du projet est documenté et publiable en open source.

---

# 10. Feuille de route et actions à court terme

## 10.1. Actions à court terme

Les actions suivantes préparent la consolidation du projet, sa présentation aux acteurs locaux et l’identification de moyens adaptés à son développement. Elles ne préjugent pas de l’aboutissement des partenariats ni de la disponibilité effective des outils ou licences mentionnés.

### Contact et présentation du projet

- La boîte **contact@hydrocarte.fr** est opérationnelle et le panel « Contact & suggestions » est accessible depuis « À propos » ; conserver des vérifications régulières de l’envoi, de la réception et de la réponse.
- La rubrique Contact précise l’identité du porteur du projet, son caractère indépendant et personnel, les modalités de réponse et le traitement des messages reçus.
- Préparer un court dossier de présentation à destination des acteurs locaux : utilité du projet, données utilisées, fonctionnement, limites, dimension open source, besoins de soutien et coordonnées de contact.

### Soutiens et ancrage territorial

- Formaliser le soutien non financier apporté par le référent de la base nautique : nature exacte du soutien, périmètre des actions et autorisation d’utiliser son nom, celui de la structure et leurs éventuels logos.
- Créer sur la page de présentation une bannière ou une rubrique **« Ils soutiennent Hydro’Carte »** regroupant les acteurs qui ont explicitement accepté d’y apparaître.
- Associer à chaque nom ou logo une description factuelle du soutien apporté, comme du conseil, une mise en relation, un apport de contenu ou un soutien technique.
- Conserver une trace des autorisations d’utilisation des noms et logos et respecter les chartes graphiques des organisations concernées.
- Distinguer clairement soutien, parrainage, partenariat et validation institutionnelle : l’affichage d’un logo ne doit pas laisser penser que l’acteur certifie les données, cautionne toutes les interprétations ou s’engage financièrement.
- Solliciter, notamment par l’intermédiaire du référent de la base nautique, des échanges avec la mairie, les pompiers, les syndicats de loueurs et les autres acteurs locaux pertinents afin de présenter le projet, de recueillir leurs besoins et d’identifier d’éventuelles collaborations.
- Présenter la version actuelle comme un outil d’exploration et de vulgarisation. Toute utilisation opérationnelle pour les secours, la sécurité ou la navigation nécessiterait un cadrage spécifique et ne doit pas être suggérée à ce stade.

### Compétences et outils SIG

- Utiliser le projet comme support de développement des compétences du porteur en cartographie, SIG et gestion de données géographiques.
- Identifier les dispositifs permettant d’accéder à des outils ou licences SIG pour un projet indépendant, open source, éducatif ou d’intérêt général, et vérifier leurs conditions d’éligibilité avant toute démarche.

## 10.2. Évolutions fonctionnelles

Les évolutions sont organisées en phases afin de préserver la cohérence du produit.

### Phase 1 — Socle hydrométrique

**Objectif :** disposer d'un outil complet de consultation des données hydrométriques.

Fonctionnalités :

- Carte nationale.
- Sites et stations.
- Débit et hauteur.
- Fraîcheur des données.
- Graphiques historiques.
- Recherche et favoris.

### Phase 2 — Infrastructure de données Hydro'Carte

**Objectif :** développer une infrastructure spécialisée permettant de centraliser et de valoriser les informations nécessaires à l'application.

Perspectives :

- Base de données propre au projet.
- Gestion des référentiels.
- Actualisation périodique des informations.
- Conservation de certaines observations.
- Services de consultation spécialisés.
- Recherches géographiques.

PostgreSQL et PostGIS sont envisagés.

### Phase 3 — Hydrographie avancée

**Objectif :** enrichir la représentation géographique des cours d'eau.

Fonctionnalités possibles :

- Tracés détaillés des cours d'eau.
- Sélection d'une rivière.
- Identification des bassins versants.
- Relations entre cours d'eau et sites hydrométriques.
- Exploration géographique avancée.

La BD TOPAGE constitue une source de référence envisagée.

### Phase 4 — Température des cours d'eau

**Objectif :** permettre la consultation des températures mesurées sur les réseaux disponibles.

Fonctionnalités :

- Localisation des stations.
- Dernières températures disponibles.
- Historique.
- Graphiques temporels.
- Informations sur les réseaux de mesure.

### Phase 5 — Qualité des eaux superficielles

**Objectif :** rendre accessibles les données d'analyse de la qualité des cours d'eau.

Informations envisagées :

- Paramètres physico-chimiques.
- Dates de prélèvement.
- Valeurs mesurées.
- Historique des analyses.
- Explications pédagogiques.
- Références aux producteurs de données.

La qualité de l'eau ne doit pas être réduite à un indicateur unique sans méthode scientifique clairement documentée.

### Phase 6 — Nappes phréatiques

**Objectif :** étendre Hydro'Carte à la surveillance des eaux souterraines.

Fonctionnalités :

- Localisation des stations piézométriques.
- Consultation des niveaux des nappes.
- Évolution temporelle.
- Comparaison historique.
- Informations sur la recharge des nappes.
- Relations entre eaux souterraines et eaux superficielles.

### Phase 7 — Bibliothèque pédagogique

**Objectif :** développer un espace de vulgarisation et de sensibilisation.

Nom envisagé : **Comprendre**.

Thématiques :

- Fonctionnement des cours d'eau.
- Débit et hauteur hydrométrique.
- Étiage et sécheresse.
- Cycle de l'eau.
- Bassins versants.
- Fonctionnement des nappes.
- Qualité de l'eau.
- Pollution des milieux aquatiques.
- Économies d'eau.
- Préservation des ressources.
- Gestion de l'eau en France.
- Restrictions d'eau.
- Adaptation au changement climatique.

Les contenus doivent s'appuyer prioritairement sur des sources scientifiques et institutionnelles.

Cette bibliothèque doit présenter des articles accessibles, illustrés et structurés.

### Phase 8 — Fonctionnalités avancées

Perspectives supplémentaires :

- Comparaison de plusieurs stations.
- Statistiques territoriales.
- Indicateurs historiques.
- Favoris enrichis.
- Fiches partageables par URL et accès par QR code.
- Alertes personnalisées.
- Export de données.
- API publique.
- Application web progressive (PWA).
- Application mobile.

#### Fiches partageables

- Chaque site et chaque station doit disposer d’une URL stable et partageable ouvrant directement sa fiche et la localisant sur la carte, sans nécessiter de création de compte.
- L’ouverture d’un lien doit fonctionner sur ordinateur et sur mobile, notamment lorsque l’URL est encodée dans un QR code. La génération et l’impression des QR codes peuvent être réalisées par les acteurs qui souhaitent relayer une fiche et ne constituent pas une obligation pour le socle applicatif.
- La fiche partagée doit présenter le type et le nom de l’entité, le cours d’eau lorsqu’il est connu, les mesures disponibles, leurs dates en UTC, leurs unités, leur fraîcheur, leur source et les limites de couverture.
- Les disponibilités et les dates des grandeurs H et Q doivent rester indépendantes. Une donnée absente ou une couverture partielle doit être explicitement signalée, sans valeur fictive ni interprétation opérationnelle.
- Un identifiant inconnu, une fiche supprimée ou une source indisponible doit produire un message compréhensible et proposer, lorsque cela est possible, un accès à la recherche.
- Les URL de fiches ne doivent contenir aucune donnée personnelle. Un acteur local pourra relayer une fiche au moyen d’un QR code sur ses supports de communication, sans que ce relais vaille certification des données ou remplacement des obligations d’affichage qui lui sont applicables.

#### Zones inondables

- À terme, cartographier des zones inondables à partir de sources officielles à identifier, en indiquant leur producteur, leur date de référence et leurs limites de couverture.
- Ces informations sont destinées à l’exploration et à la sensibilisation : elles ne constituent ni une prévision, ni une alerte, ni une validation opérationnelle de la sécurité des personnes ou des biens.

Ces évolutions seront évaluées selon leur intérêt réel pour les utilisateurs.

---

# 11. Confidentialité, licences et open source

## 11.1. Philosophie open source

Hydro'Carte est conçu comme un projet open source.

Le code source doit être publiquement accessible et documenté.

Le code original est publié sous licence MIT. Les données, fonds cartographiques, polices et dépendances restent soumis à leurs licences respectives, documentées dans `docs/attributions.md`.

## 11.2. Protection des données

Aucun compte utilisateur n'est nécessaire pour le MVP.

Les favoris sont conservés localement.

La collecte de données personnelles doit être limitée au strict nécessaire.

L'application ne doit pas intégrer de suivi publicitaire.

## 11.3. Attribution des données

Les producteurs de données doivent être clairement identifiés.

Les licences et conditions de réutilisation des données, fonds cartographiques, bibliothèques et autres ressources doivent être respectées.

Une page dédiée doit présenter les sources utilisées et les principales limites des informations diffusées.

---

# 12. Livrables attendus

Le projet doit progressivement aboutir aux livrables suivants.

| Livrable | Description |
|---|---|
| Application web | Interface Hydro'Carte fonctionnelle |
| Identité visuelle | Logo, palette et règles graphiques |
| Charte graphique | Documentation du système visuel |
| Design system | Bibliothèque de composants d'interface |
| Documentation | Présentation du projet et de ses fonctionnalités |
| Documentation des données | Sources, méthodologies et limites |
| Dépôt GitHub | Code source public |
| README | Installation, fonctionnement et contribution |
| Site publié | Version accessible depuis le domaine du projet |

---

# 13. Indicateurs de réussite

La réussite du projet ne repose pas uniquement sur le nombre de fonctionnalités disponibles.

Les principaux critères d'évaluation sont :

**Accessibilité :** une personne sans connaissances hydrologiques doit pouvoir comprendre les informations principales.

**Lisibilité cartographique :** les données doivent rester interprétables à différentes échelles.

**Fiabilité :** les informations affichées doivent être traçables et correctement contextualisées.

**Performance :** la navigation doit rester fluide avec plusieurs milliers de points.

**Cohérence graphique :** l'ensemble de l'application doit partager un langage visuel identifiable.

**Utilité :** l'application doit apporter une réelle valeur ajoutée à la consultation des données publiques.

**Évolutivité :** les futures catégories de données doivent pouvoir être intégrées sans remettre en cause les fondements du produit.

**Pérennité :** le code et la documentation doivent permettre la maintenance et la contribution au projet.

---

# 14. Synthèse de la vision à long terme

Hydro'Carte a vocation à devenir une plateforme de référence indépendante pour l'exploration et la compréhension des données hydrologiques publiques françaises.

Son développement repose sur trois grands piliers complémentaires :

### EXPLORER

Une cartographie interactive permettant de découvrir les cours d'eau, les réseaux de mesure, les stations et les territoires.

### OBSERVER

Des données scientifiques accessibles, des mesures actualisées et des graphiques permettant de comprendre les évolutions hydrologiques.

### COMPRENDRE

Une bibliothèque pédagogique permettant de découvrir le fonctionnement des milieux aquatiques, les enjeux de la ressource en eau et les moyens de la préserver.

L'ambition finale est de réunir dans un même environnement la cartographie, la donnée scientifique et la vulgarisation environnementale.

**Hydro'Carte : explorer les eaux de France, comprendre leur évolution et mieux préserver la ressource.**
