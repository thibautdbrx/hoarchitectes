# Site HO architectes

Site statique : aucun programme à installer sur l'hébergement. Le contenu du dossier `site/` se dépose tel quel.

## Voir le site sur son ordinateur

```bash
python3 -m http.server 4173 --directory site
```

Puis ouvrir http://localhost:4173. Un double-clic sur `index.html` ne suffit pas : le navigateur bloque la lecture des JSON.

## Ajouter un projet

1. Créer un dossier `site/photos/mon-projet/` et y mettre les photos (JPG, 2000 px de large environ).
2. Copier un bloc de `site/data/projets.json`, le coller à l'endroit voulu (l'ordre du fichier est l'ordre d'affichage) et le modifier :

```json
{
  "id": "mon-projet",
  "titre": "Ville",
  "categorie": "Habitat",
  "annees": "2024–2026",
  "resume": "Maison unifamiliale",
  "lieu": "Ville",
  "localite": "Ville",
  "position": [49.6117, 6.1300],
  "maitreOuvrage": "",
  "credit": "Photos © Nom",
  "accueil": true,
  "couverture": "01.jpg",
  "format": "paysage",
  "photos": ["01.jpg", "02.jpg"],
  "avantApres": [{ "avant": "03.jpg", "apres": "01.jpg" }],
  "texte": ["Un paragraphe.", "Un intertitre :", "- une puce", "- une autre puce"]
}
```

- `id` : nom exact du dossier de photos, sans espace ni accent.
- `accueil` : `true` pour afficher le projet sur l'accueil.
- `format` : forme de la photo de couverture, `paysage`, `carre` ou `portrait`. La mosaïque s'en sert pour remplir la largeur sans trou.
- `localite` et `position` (latitude, longitude) : placent le projet sur la carte. `"position": []` le laisse hors de la carte.
- `avantApres` : facultatif, une ou plusieurs paires de photos à comparer. Choisir deux photos prises sous le même angle.
- Un champ vide (`""`) n'est pas affiché. Une nouvelle `categorie` crée son filtre ; pour deux catégories, écrire `["Habitat", "Public"]`.
- Une virgule sépare deux blocs, mais il n'y en a pas après le dernier. En cas d'erreur, le site affiche le fichier concerné.

## Équipe, coordonnées, mentions : `site/data/bureau.json`

- `equipe` : `telephone` et `email` vides affichent ceux du bureau. Une personne avec un `role` a une grande fiche.
- `equipe` → `photo` : déposer le portrait dans `site/photos/equipe/` et écrire son nom, par exemple `"photo": "portrait-3.jpg"`. Vide, la photo par défaut s'affiche. Format conseillé : vertical 3/4, 900 px de large. Les portraits `portrait-1.jpg` à `portrait-9.jpg` viennent du montage de l'ancien site (ordre : `portraits-numerotes.png`).
- `accueil` : `titre` et `presentation` sont les deux textes de l'accueil, `ouverture` la suite de grandes photos (projet et photo), `avantApres` le projet comparé sur l'accueil. Les chiffres se calculent seuls. `photoPleineLargeur` : `true` une fois les photos HD en place.
- `mentions` : à compléter avant la mise en ligne. Les champs vides ne s'affichent pas.
- `maquette` : mention « Proposition de refonte » en bas de page. Vider `texte` pour la retirer.
- `mesureAudience` : nom et adresse du script de statistiques. Il n'est chargé qu'après accord du visiteur.

## Police Univers LT Std

Police commerciale : une licence web est nécessaire. Déposer dans `site/fonts/` :
`UniversLTStd-Light.woff2`, `UniversLTStd.woff2`, `UniversLTStd-Bold.woff2`.
En attendant, le site utilise Helvetica Neue ou Arial.

## Mise en ligne

Chaque modification de la branche `main` publie automatiquement le site sur https://thibautdebreux.fr/hoarchitectes/ en une ou deux minutes.

Cette version demande aux moteurs de recherche de ne pas l'indexer. Pour le site définitif, supprimer la ligne `<meta name="robots" content="noindex">` dans chaque page HTML de `site/`.
