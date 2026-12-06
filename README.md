# FitNFresh · Que mange le monde ?

**Site :** https://[IDENTIFIANT-GITHUB].github.io/[NOM-DU-DEPOT]/ *(à compléter après l'activation de GitHub Pages)*

Visualisation interactive de l'évolution des calories disponibles par habitant et par jour dans 191 pays, de 1961 à 2024, selon leur origine : protéines animales, protéines végétales, lipides et glucides.

Projet de la SAÉ 3.03 « Concevoir des visualisations de données » (BUT MMI, IUT de Marne-la-Vallée, Université Gustave Eiffel), réalisé par **Hadrien Cornillard** et **Pepito Boisseau-Sable**.

## Le sujet

Le phénomène étudié est l'évolution de l'alimentation mondiale depuis 1961. La question posée aux visiteurs : *que mange le monde, et qu'est-ce qui a changé ?* Le site met en évidence la hausse générale des apports (environ 2 290 kcal en 1961, 2 990 kcal en 2024 en moyenne par pays), le basculement de la Chine vers les lipides et les protéines animales, et les écarts persistants entre pays.

## Fonctionnalités

- **Carte du monde** colorée selon une ou plusieurs catégories (couleurs mélangées, opacité en 6 classes par quantiles), avec classement des 10 pays les plus élevés ou les plus bas.
- **Vue Symboles** : une icône par pays (pilon, feuille, goutte, épi de blé ; ronds si plusieurs catégories), taille et opacité selon le rang.
- **Frise temporelle** 1961-2024 et lecture animée.
- **Zoom et déplacement** (molette, pincement, boutons), **recherche de pays** avec autocomplétion (noms en français), mise en valeur au clic.
- **Seuil** : mettre en valeur les pays au-dessus d'un nombre de kcal choisi.
- **Fiche pays** : jauges animées, assiette dessinée au canvas qui se déforme d'une année à l'autre, graphique en aires empilées, bouton « Rejouer 1961 → 2024 ».
- **Vidéo de présentation** avec lecteur personnalisé (lecture, vitesse, ±5 s, capture d'image).
- **Alternatives textuelles** : tableau de toutes les données, classement, transcription de la vidéo.
- **Responsive** : classement réduit à 5 pays, fiche pays en plein écran, interactions tactiles à la place du survol sur téléphone.

## Données

- Source : FAO, bilans alimentaires (*Food Balances*), traités par [Our World in Data](https://ourworldindata.org/grapher/daily-caloric-supply-derived-from-carbohydrates-protein-and-fat) · licence CC BY 4.0.
- Traitement : conversion du CSV en JSON compact (`data/donnees.json`), conservation des pays à code ISO à trois lettres (191), valeurs arrondies, noms traduits en français (CLDR).
- Limite : ce sont des **disponibilités** alimentaires, pas des consommations mesurées.

## Technologies

HTML, CSS, JavaScript sans framework · [D3.js 7.9](https://d3js.org) (projection, zoom, échelles, aires) · SVG · Canvas · API Web Animations (`element.animate`) · `<dialog>` · `<video>`. D3, la police et les données sont hébergés dans le dépôt : aucune requête vers un service tiers, une fois le fond de carte installé (voir ci-dessous).

## Structure du dépôt

```
index.html               page principale
mentions-legales.html    mentions légales
css/style.css            styles (variables de la charte en tête de fichier)
js/app.js                carte, filtres, symboles, fiche pays, assiette canvas
js/panels.js             volet déroulant et fenêtre modale avec zoom
js/video.js              lecteur vidéo personnalisé
data/donnees.json        données (191 pays x 64 années x 4 catégories)
data/countries.geo.json  fond de carte (à télécharger, voir ci-dessous)
vendor/                  D3.js (licence ISC)
fonts/                   DM Sans (licence OFL)
media/                   vidéo de présentation, sous-titres, scénario
```

## Installer le fond de carte (à faire une fois)

Le site cherche d'abord `data/countries.geo.json` dans le dépôt, puis se replie sur un CDN. Pour qu'il soit totalement autonome (et pour simplifier les mentions légales), téléchargez le fichier :

```
curl -L -o data/countries.geo.json https://cdn.jsdelivr.net/gh/johan/world.geo.json@master/countries.geo.json
```

Puis supprimez dans `mentions-legales.html` la phrase sur le repli jsDelivr et indiquez la licence du fond de carte.

## Lancer le site en local

Les fichiers JSON ne se chargent pas en ouvrant `index.html` directement. Dans le dossier du projet :

```
python -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Publier sur GitHub Pages

1. Créer un dépôt public sur github.com et y envoyer tous les fichiers (`git add .`, `git commit -m "Site FitNFresh"`, `git push`).
2. Dans le dépôt : **Settings → Pages → Build and deployment → Source : Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
3. Attendre une minute : l'adresse du site s'affiche en haut de la page Pages. La recopier en haut de ce README, et dans le Framapad de la SAÉ.
4. Rappel : **c'est le code présent sur le dépôt le 14 décembre 2026 à 22 h qui est évalué.** Faire des commits réguliers.

## Avant le rendu : à compléter

- [ ] `mentions-legales.html` : `[NOM]`, `[E-MAIL]`, licence du fond de carte, crédits de la vidéo.
- [ ] `media/presentation.mp4` (+ `presentation.fr.vtt` déjà fourni) : voir `media/scenario-video.md`.
- [ ] Adresse du site dans ce README et dans le Framapad.
- [ ] Tester sur ordinateur, sur téléphone et au clavier (Tab, Entrée, Échap).

## Correspondance avec les critères de la SAÉ

| Critère | Où dans le projet |
|---|---|
| Ambition (données, code, multimédia) | 191 pays x 64 ans x 4 catégories ; D3, SVG, canvas, animations WAAPI ; vidéo avec lecteur piloté en JavaScript |
| Qualité technique | code découpé en fichiers commentés, bibliothèque et police hébergées dans le dépôt, `prefers-reduced-motion`, accessibilité inspirée du RGAA |
| Efficacité du site | bandeau titre, année géante, légende explicite, textes de synthèse chiffrés, cartes d'explication |
| Pertinence des choix de visualisation | section « Pourquoi ces visualisations ? » (carte, symboles proportionnels, frise, aires empilées, jauges) |
| Mentions légales | page dédiée : éditeur, hébergeur, sources et licences, propriété intellectuelle, données personnelles, accessibilité |
| Responsivité | classement réduit, fiche plein écran, tactile, alternative textuelle |
| Accessibilité | lien d'évitement, structure sémantique, focus visible, tableau de données, sous-titres, transcription |

## Licences

Code : à choisir par l'équipe. Données : CC BY 4.0 (FAO / Our World in Data). D3.js : ISC. DM Sans : SIL OFL 1.1.
