# Scénario de la vidéo de présentation (≈ 3 minutes)

Texte à lire à voix posée (≈ 130 mots par minute). Les sous-titres `presentation.fr.vtt` sont calés sur ces durées : si votre rythme diffère, ajustez les horaires. La transcription de la page `index.html` reprend le même texte.

| Temps | Ce qu'on montre à l'écran | Texte à dire |
|---|---|---|
| 0:00–0:12 | Accueil | Bonjour, nous sommes Hadrien et Pepito, étudiants en MMI. Notre projet, FitNFresh, répond à une question : que mange le monde, et comment cela a-t-il changé depuis 1961 ? |
| 0:12–0:30 | Les données (défiler jusqu'à « À propos » et à la source) | Nous avons utilisé les données de la FAO, publiées par Our World in Data. Elles donnent les calories disponibles par habitant et par jour dans 191 pays, réparties entre protéines animales, protéines végétales, lipides et glucides, de 1961 à 2024. |
| 0:30–0:52 | Carte en couleurs + bouton Lecture | La carte colore chaque pays selon la catégorie choisie. Plus la teinte est vive, plus l'apport est élevé. L'échelle compte six classes, pour bien distinguer les pays du haut du classement. Avec la frise, on voit l'évolution année après année. |
| 0:52–1:10 | Cocher deux catégories, survoler un pays | On peut aussi cocher plusieurs catégories. Les couleurs se mélangent et le classement additionne les calories, avec le détail au survol. |
| 1:10–1:30 | Bouton Symboles, puis combinaison | En vue Symboles, chaque pays reçoit une icône : un pilon, une feuille, une goutte d'huile ou un épi de blé. La taille dépend du rang : le premier est le plus gros. Avec plusieurs catégories, on passe à de simples ronds. |
| 1:30–1:48 | Zoom molette, recherche, seuil | On peut zoomer sur la carte, chercher un pays par son nom, et mettre en valeur tous les pays au-dessus d'un seuil de calories. |
| 1:48–2:12 | Clic sur les États-Unis : jauges, assiette, graphique, Rejouer | Un clic ouvre la fiche d'un pays, avec des jauges, une assiette animée et un graphique depuis 1961. Ici, aux États-Unis, les lipides représentent 42 % des calories en 2024. |
| 2:12–2:36 | Vue téléphone (outils du navigateur, F12), puis tableau de données | Le site s'adapte au téléphone : le classement est réduit à cinq pays et les interactions passent au toucher. Un tableau donne toutes les données en texte, et le site se parcourt aussi au clavier. |
| 2:36–2:52 | Section « Pourquoi ces visualisations ? » puis mentions légales | Il est développé en HTML, CSS et JavaScript avec la bibliothèque D3, sans service externe, et ses mentions légales précisent les sources et les licences. |
| 2:52–3:02 | Retour sur l'accueil | Merci de votre attention. |

## Avant de filmer
- Filmez le site **déployé sur GitHub Pages** (vraie carte, vraies données), pas une copie locale.
- Choisissez « Protéines animales », année 1961, fermez les autres onglets, zoom du navigateur à 100 %.
- Faites un essai de lecture à voix haute : si vous dépassez 3 min 15, raccourcissez les scènes 4 et 6.

## Enregistrer
- **Écran** : OBS Studio (gratuit) ou l'enregistreur intégré (Windows : Win+Alt+R ; macOS : Cmd+Maj+5), en 1920×1080.
- **Voix** : micro-casque, pièce calme. Enregistrez en même temps que l'écran, ou ajoutez la voix au montage (DaVinci Resolve, CapCut, Shotcut).
- **Scène 8** : ouvrez les outils de développement du navigateur (F12) puis le mode appareil mobile pour montrer la version téléphone.
- **Export** : MP4 (H.264) de moins de 50 Mo, nommé `media/presentation.mp4`.
- **Musique / images** : uniquement des médias libres de droits, à créditer dans `mentions-legales.html`.
