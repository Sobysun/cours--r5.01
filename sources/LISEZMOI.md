# R5.01 — sources du tableau de bord et des applications « Visualiser »

Même organisation que le dépôt de R1.03. Le site publié (GitHub Pages) est le dossier `modeles3d/` ;
ses pages sont **générées** à partir de ce dossier `sources/` : on modifie les sources, puis on reconstruit.

## Ce qui compose le site

| Page publiée | Rôle | Source |
|---|---|---|
| `modeles3d/tableau.html` | Tableau de bord affiché dans UPdago (4 onglets, 8 tuiles par onglet) | écrit à la main, section 1 = configuration |
| `modeles3d/chN_visualiser.html` | Menu « Visualiser » d'une partie | `sources/hubs/` |
| `modeles3d/chN_<nom>.html` | Une application interactive 2D, fichier autonome | `sources/applications/` |
| `modeles3d/version.json` | Numéros de version : un téléphone qui a une copie périmée recharge la nouvelle | à augmenter à chaque publication |

## Relier le tableau à UPdago (section 1 de `tableau.html`)

Dans `COURS.test`, remplacer les `null` par les numéros UPdago :
- `dossier` : numéro de contexte du dossier « R5.01 — Documents du cours » (cours TEST n° 6263 : 471936) (celui qui apparaît dans les liens
  `pluginfile.php/<numéro>/mod_folder/...`). Tant qu'il vaut `null`, les tuiles Cours, TD, Cahier et Synthèse restent grisées.
- `regles`, `points`, `bilan`, `jeu` : boutons de l'en-tête (masqués tant qu'ils valent `null`).
- `checkpoints` et `defis` : numéro du test de chaque partie (1 à 4).
- `CHAP[i].video` et `CHAP[i].badge` : chemins de la vidéo et du badge quand ils existeront.

Noms attendus des PDF dans le dossier UPdago : `R501_Cours_Dynamique_Energetique.pdf`,
`R501_TD_Dynamique_Energetique.pdf`, `R501_Cahier_Dynamique_Energetique.pdf`,
`R501_Cahier_Dynamique_Energetique_Corrige.pdf`. Chaque tuile ouvre le PDF à la page de la partie (`#page=N`).

## Reconstruire

```bash
python3 sources/hubs/construire_hubs.py          # menus Visualiser
cd sources/applications
npm install                                      # une seule fois : esbuild
python3 construire_tout.py                       # toutes les applications
python3 construire_tout.py treuil                # seulement celles dont le nom contient « treuil »
```

Puis augmenter dans `modeles3d/version.json` : `tableau` (et la constante `TB` dans `tableau.html`), `hub`,
ou `ch1` … `ch4` selon ce qui a changé.

## Les applications

| Partie | Application | Fichier source |
|---|---|---|
| 1 | Le plan incliné (projections, adhérence, glissement) | `plan_incline.js` |
| 1 | Le treuil à tambour massif (PFD en rotation, inertie équivalente) | `treuil.js` |
| 2 | Choisir un moteur (puissance utile, rendements, gamme normalisée) | `moteur.js` |
| 3 | Disque ou anneau ? (moment d'inertie, partage de l'énergie) | `volant.js` |
| 3 | Le mouton de Charpy (conservation et perte d'énergie mécanique) | `charpy.js` |
| 4 | La distance de freinage (TEC entre deux positions) | `freinage.js` |
| 4 | Le démarrage du moteur (équation du premier ordre, constante de temps) | `demarrage.js` |

- `gabarit.html` et `cadre2d.js` : repris de R1.03 (mise en page commune, étapes, sous-titres, « À retenir »).
- `meca2d.js` : outils de dessin mécaniques propres à R5.01 (sol, solide tourné, couple, barres d'énergie, tambour).
- Chaque `*_extra.html` contient les réglages « À vous de jouer » de son application.
- Les valeurs numériques reprennent celles du cours (exemples et applications GMP).
- Les messages échangés avec UPdago gardent l'identifiant `r103`, comme dans R1.03 : le même code d'intégration fonctionne.
