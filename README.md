# Le fil d'or : vœux personnalisés 2027

Une page de vœux qui s'adapte à la personne qui l'ouvre. Un seul trait de lumière traverse l'expérience : horizon sous le prénom, « 2027 » écrit d'une traite, un dessin par souhait, puis le paraphe sous la signature.

HTML, CSS et JavaScript natifs. Aucune dépendance, aucune compilation, aucune requête vers un tiers.

- Page de vœux : <https://oulrich-ops.github.io/happy-new-year/?nom=Sarah&sexe=f&relation=soeur>
- Générateur de liens : <https://oulrich-ops.github.io/happy-new-year/generateur.html>

## Paramètres du lien

| Paramètre | Valeurs | Si absent ou invalide |
|---|---|---|
| `nom` | prénom, 40 caractères au plus | vœux sans prénom |
| `de` | prénom de la personne qui envoie, 40 caractères au plus | signé « Kiswendsida » |
| `sexe` | `f` ou `m` (`féminin`, `masculin`, `femme`, `homme` acceptés) | déduit de la relation si possible, sinon tournure neutre |
| `relation` | `maman`, `papa`, `frere`, `soeur`, `grandfrere`, `grandesoeur`, `ami`, `amie`, `cousin`, `cousine`, `tante`, `oncle`, `tantie`, `collegue`, `partenaire`, `personnespeciale` | message neutre |
| `message` | texte libre, 600 caractères au plus | message prévu pour la relation |

Accents, majuscules, espaces et tirets sont tolérés : `Grande sœur` équivaut à `grandesoeur`. Si `sexe` contredit la relation, celle-ci s'accorde (`ami` et `f` donnent « amie »).

`tante`, `oncle`, `tantie`, `collegue` et `partenaire` (compris comme partenaire professionnel) utilisent le vouvoiement ; les autres relations, le tutoiement.

## Ouvert à tous

À la fin des vœux, « Créer mes propres vœux » mène à `generateur.html?invite=1`, où la signature est vide et obligatoire. Ouvert sans `invite`, le générateur est déjà signé « Kiswendsida ».

## Modifier les textes

Tout est dans `js/messages.js` : signature par défaut (`EXPEDITEUR`), messages par relation, cinq souhaits, message d'invitation WhatsApp.

## Fichiers

```text
index.html            page de vœux
generateur.html       générateur de liens
css/polices.css       déclaration des polices
css/style.css         page de vœux
css/generateur.css    générateur
js/messages.js        textes et lecture des paramètres (partagé)
js/animations.js      moteur du fil d'or (canvas) et du texte
js/app.js             déroulé de l'expérience
js/generateur.js      création, copie et partage des liens
assets/fonts          Newsreader et Hanken Grotesk (licence SIL OFL)
assets/images         icône et image d'aperçu WhatsApp
```

## Tester en local

```bash
python -m http.server 8000
```

Puis ouvrir <http://localhost:8000/generateur.html>. Les liens créés en local ne marchent que sur cet ordinateur : pour en envoyer, utiliser le générateur en ligne.

## Déployer

**GitHub Pages** : dans le dépôt, *Settings → Pages → Build and deployment*, choisir *Deploy from a branch*, puis `main` et `/ (root)`. Le site est en ligne après une minute ou deux ; chaque `git push` le met à jour.

**Netlify** : *Add new site → Import an existing project*, choisir le dépôt, laisser la commande de build vide et indiquer `.` comme dossier de publication.

**Vercel** : *Add New → Project*, importer le dépôt, choisir le preset *Other* et laisser la commande de build vide.

Si l'adresse du site change, remplacer `https://oulrich-ops.github.io/happy-new-year/` dans les balises `canonical`, `og:url` et `og:image` de `index.html`. WhatsApp a besoin de l'adresse complète pour afficher l'image d'aperçu.

## Droits

© 2027 Kiswendsida O. All rights reserved. Les polices restent sous leur licence SIL OFL.

## Confidentialité

- Les paramètres sont lisibles par toute personne qui a le lien, et par l'hébergeur dans ses journaux. N'y mettre rien de confidentiel.
- Le générateur n'est ni protégé ni authentifié. Il demande seulement aux moteurs de recherche de ne pas l'indexer.
- Le site ne collecte rien : ni cookie, ni mesure d'audience, ni stockage local.
- Les paramètres sont affichés avec `textContent`, jamais interprétés comme du HTML. Une politique CSP interdit tout script extérieur.
