# FitNFresh · Que mange le monde ?

**Site :** https://hadrien200793.github.io/sae303-fit-and-fresh/

Visualisation interactive de l'évolution des calories disponibles par habitant et par jour dans 191 pays, de 1961 à 2024, selon leur origine : protéines animales, protéines végétales, lipides et glucides.

Projet de la SAÉ 3.03 « Concevoir des visualisations de données » (BUT MMI, IUT de Marne-la-Vallée, Université Gustave Eiffel) réalisé par **Hadrien Cornillard** et **Pepito Boisseau-Sable**.

## Le sujet

Que mange le monde, et qu'est-ce qui a changé depuis 1961 ? Le site met en évidence la hausse générale des apports (environ 2 290 kcal en 1961, 2 990 kcal en 2024 en moyenne par pays), le basculement de la Chine vers les lipides et les protéines animales, et les écarts persistants entre pays.

## Fonctionnalités

- Carte du monde colorée selon une ou plusieurs catégories, avec classement des pays les plus élevés ou les plus bas.
- Vue « Symboles » : une icône par pays, de taille proportionnelle à son rang.
- Frise temporelle 1961-2024 et lecture animée.
- Zoom, recherche de pays avec autocomplétion, seuil de mise en valeur.
- Fiche pays : jauges, assiette animée (canvas), graphique en aires empilées.
- Vidéo de présentation avec lecteur personnalisé.
- Alternatives textuelles (tableau des données, transcription), adaptation aux téléphones.

## Données

Source : FAO, bilans alimentaires (*Food Balances*), traités par [Our World in Data](https://ourworldindata.org/grapher/daily-caloric-supply-derived-from-carbohydrates-protein-and-fat), licence CC BY 4.0. Il s'agit de **disponibilités** alimentaires, pas de consommations mesurées. Les données ont été converties en JSON (`data/donnees.json`, 191 pays).

## Technologies

HTML, CSS et JavaScript sans framework, [D3.js](https://d3js.org) 7.9, SVG, Canvas. D3, la police et les données sont hébergés dans le dépôt : le site n'appelle aucun service tiers.

## Structure

```
index.html, mentions-legales.html
css/style.css
js/app.js (carte, filtres, fiche pays) · js/panels.js (volet, modale) · js/video.js (lecteur)
data/donnees.json · data/countries.geo.json (fond de carte)
vendor/ (D3.js) · fonts/ (DM Sans) · media/ (vidéo et sous-titres)
```

## Lancer en local

Les fichiers JSON ne se chargent pas en ouvrant `index.html` directement. Dans le dossier du projet :

```
python -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Licences et crédits

Code et contenus : © 2026 Hadrien Cornillard et Pepito Boisseau-Sable, projet pédagogique. Données : CC BY 4.0 (FAO / Our World in Data). D3.js : licence ISC. DM Sans : SIL OFL 1.1. Détails dans [les mentions légales](mentions-legales.html).
