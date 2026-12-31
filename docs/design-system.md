# Hydro’Carte — Design system

## Intention

**Atlas bathymétrique contemporain.** La carte est le héros de l’interface. Le chrome s’efface derrière des surfaces claires, légèrement translucides, tandis que les mesures empruntent la précision d’un relevé d’instrument et la lisibilité d’un atlas naturel réinterprété.

## Captures de référence

| Ordinateur | Mobile |
|---|---|
| ![Accueil desktop](screenshots/desktop.webp) | ![Accueil mobile](screenshots/mobile.webp) |
| ![Fiche desktop](screenshots/desktop-site.webp) | ![Fiche mobile](screenshots/mobile-site.webp) |
| ![Recherche desktop](screenshots/desktop-search.webp) | ![Filtres mobiles](screenshots/mobile-filters.webp) |

Le rendu a été vérifié à 1440 × 1000, 390 × 844 et 320 × 740. [Voir aussi le 320 px](screenshots/mobile-320.webp).

## Couleurs

| Rôle | Valeur | Usage |
|---|---|---|
| Encre abyssale | `#0A2233` | Textes, titres, marqueur sélectionné |
| Bleu sillage | `#14567A` | Actions, liens, données récentes |
| Aqua mesure | `#2EAFC1` | Accents décoratifs et halo de sélection |
| Aqua encre | `#167F92` | Petits indicateurs très récents et focus |
| Texte secondaire | `#526B78` | Métadonnées et textes muted |
| Brume | `#EDF3F5` | Fond, surfaces en verre discret |
| Papier | `#F7FAFA` | Cartes et contenus |
| Ambre | `#D9A441` | Accent décoratif de la palette |
| Ambre indicateur | `#A86F14` | Observations de 24 h à 7 j sur la carte et dans la légende |
| Brun ancien | `#876A43` | Observations de plus de 7 j sur la carte et dans la légende |
| Ambre encre | `#76500A` | Texte associé aux alertes anciennes |
| Gris indicateur | `#64808C` | Sites hors extrait |
| Alerte | `#9B3434` | Erreurs de récupération |

Les aqua et ambre vifs sont réservés aux accents décoratifs. Leurs variantes fonctionnelles plus foncées garantissent le contraste des petits indicateurs et des textes sur fond clair. La couleur n’est jamais le seul porteur d’information : libellés, dates, icônes et formes accompagnent les états.

## Typographie

- **Quicksand** est la police globale de l’interface : marque, titres, textes, unités, dates, codes et valeurs des mesures.
- Elle est chargée depuis **Google Fonts** avec les graisses variables 400 à 700 et `display=swap`, avec une pile `sans-serif` de secours.

Les nombres utilisent le format `fr-FR` et les dates sont explicitement affichées en UTC. Les valeurs de mesure restent en graisse 600, dans une taille compacte de 30 à 36 px selon le viewport.

## Surfaces et hiérarchie

- Barre supérieure : rayon 16 px, ombre flottante allégée.
- Fiche latérale : 360 px maximum sur ordinateur, rayon 20 px et espacements compacts.
- Widgets de mesure : rayon 14 px, bordure fine, pas d’ombre ; sparkline de 56 px de haut.
- Légende et contrôles : rayons 14–16 px, ombres courtes.
- Modales : rayon 20 px sur ordinateur et sur mobile.

Le verre reste discret : fond à 92 % d’opacité, flou de 10 px et saturation légère. Une surface opaque est utilisée si le navigateur ne prend pas en charge `backdrop-filter`. Sur mobile, la barre supérieure utilise un fond à 97 % sans flou : le champ de recherche fixe reste aligné sur le viewport et le coût GPU est réduit. Les ombres et les paddings ont été réduits pour privilégier la densité des données sans réduire les zones tactiles principales sous 44 px.

## Structure responsive

### Ordinateur (≥ 768 px)

- Carte plein écran.
- Barre flottante avec marge de 16 px.
- Recherche centrale, filtres, favoris et À propos.
- Fiche latérale de 360 px maximum, indépendante de la carte.
- Légende et échelle sans masquer les mesures.

### Mobile (< 768 px)

- Cadrage initial calculé avec `fitBounds` sur la France métropolitaine et la Corse, avec marges pour les contrôles.
- Recherche plein écran à la demande.
- Commandes principales d’au moins 44 px.
- Filtres accessibles sous le bouton de géolocalisation dans les contrôles de la carte.
- Fiche en bottom sheet : aperçu de 218 px, extension par clic ou geste vertical.
- Contenu hors écran rendu inerte lorsqu’il est replié pour éviter les focus invisibles.
- Légende repliable et attribution cartographique compacte.
- Prise en charge de `dvh` et des zones sûres `safe-area-inset`.

À 320 px, le nom de marque est compacté ; l’action À propos reste visible sous forme d’icône dans la barre, avec un accès complémentaire depuis la légende.

Une pastille discrète signale les nouveautés non lues sur À propos et sur l’accès Nouveautés. Elle disparaît à l’ouverture du panel et la consultation est mémorisée localement, sans compte.

## Composants

- `AppIcon` : icônes SVG internalisées, sans police d’icônes externe.
- `AppLogo` : goutte et méandre, déclinaison compacte.
- `TopBar` et `SearchBox` : recherche combobox accessible au clavier ; les stations sont chargées à la première interaction.
- `MapView` : carte MapLibre, zoom, géolocalisation, filtres mobiles et attribution.
- `SiteSidebar` : en-tête, mesures, disponibilité, stations, repères et sources.
- `MeasurementCard` : valeur, unité, date, fraîcheur, sparklines SVG et aide contextuelle.
- `LegendCard` et `FilterPanel` : sémiologie et filtrage de la fraîcheur.
- `FavoritesPanel` : favoris locaux consultables et supprimables.
- `InfoPanel` : projet, contact, nouveautés, sources, conversions et limites de lecture.
- `NewsPanel` : entrées datées, cinq nouveautés récentes au maximum et lien vers Contact.
- `AppModal` : focus piégé, fermeture Échap et restitution du focus.

## Sémiologie cartographique

| État | Représentation |
|---|---|
| Moins de 6 h | Point aqua encre |
| De 6 à 24 h | Point bleu sillage |
| De 24 h à 7 j | Point ambre indicateur |
| Plus de 7 j | Point brun ancien |
| Hors extrait | Point gris bleuté, réduit à 72 % du rayon |
| Site sélectionné | Halo aqua, centre clair et anneau encre |

Les rayons augmentent avec le zoom et diminuent aux échelles nationales pour préserver la lisibilité de plusieurs milliers de points. Les sites hors extrait utilisent un gris plus foncé à 90 % d’opacité et un rayon réduit : ils restent lisibles sans dominer la carte. Le clustering n’est pas utilisé.

**Limite essentielle :** la fraîcheur provient d’un extrait partiel des dernières lignes Hub’Eau. « Hors extrait » ne signifie ni absence de mesure, ni débit nul, ni cours d’eau à sec. La fiche interroge directement les deux grandeurs séparément.

## Mesures et pédagogique

- Hub’Eau publie la hauteur en mm : conversion en m dans l’interface.
- Hub’Eau publie le débit en l/s : conversion en m³/s.
- Un widget n’est rendu que si une valeur existe.
- Le récapitulatif « Disponibilité » signale séparément chaque grandeur absente ou en erreur.
- La hauteur hydrométrique est relative au zéro de la station : ce n’est pas nécessairement la profondeur réelle.
- Une sparkline n’apparaît qu’avec au moins deux observations sur les 7 derniers jours.

## Accessibilité et mouvement

- Contrastes recherchés selon WCAG 2.2 AA.
- Navigation clavier de la recherche, focus visible et libellés explicites.
- Alternatives textuelles aux graphiques et informations jamais limitées à la couleur.
- Modales avec `aria-modal`, piège de focus et fermeture Échap.
- `prefers-reduced-motion` réduit les animations et transitions.
- Le mouvement principal est réservé à l’ouverture de la fiche et aux déplacements cartographiques demandés.

## Vérification visuelle et fonctionnelle

Plusieurs passes de captures ont été réalisées sur l’accueil, la fiche, la recherche, les filtres, les favoris et les sources. Les corrections ont porté sur la densité des marqueurs, le cadrage mobile, la hauteur du bottom sheet, l’attribution et les actions des filtres. Une passe supplémentaire a remplacé les polices par Quicksand, réduit les valeurs et sparklines, compacté les espacements et vérifié le lien GitHub à 1440 px, 390 px et 320 px.

La suite Playwright vérifie huit parcours, dont le geste tactile réel, l’absence de widget pour une grandeur indisponible, la persistance des favoris et deux scans axe-core desktop/mobile. Les contrastes indéterminables par axe sur les surfaces translucides restent contrôlés visuellement. Les captures finales ne présentent ni erreur JavaScript, ni overlay Vite, ni débordement horizontal.
