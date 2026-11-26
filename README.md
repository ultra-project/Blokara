# Blokara

Jeu sandbox voxel (référence fonctionnelle : Minecraft Java 1.21, noms et contenus originaux) en JavaScript,
avec [Three.js](https://threejs.org/) et [Vite](https://vite.dev/). Le cahier des charges complet et la liste
des blocs sont la référence : ce dépôt avance jalon par jalon (§13.3).

## Lancer

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173.

| Paramètre d'URL | Effet |
| --- | --- |
| `?seed=1234` | Seed d'un nouveau monde (nombre ou texte) |
| `?world=nom` | Nom du monde sauvegardé (défaut : `monde`) |
| `?rd=12` | Distance de rendu en chunks, 2 à 32 (défaut : 8) |
| `?lang=en` | Langue (`fr` ou `en`, sinon celle du navigateur) |

Tests unitaires :

```bash
npm test
```

## Contrôles (§7.1)

| Touche | Action |
| --- | --- |
| ZQSD / WASD / flèches | Se déplacer |
| Espace | Sauter, nager vers le haut · double appui en Créatif : voler |
| Ctrl ou double appui avant | Sprinter |
| Maj | S'accroupir (ne tombe pas des bords) · descendre en vol |
| Clic gauche (maintenu) | Casser (temps de minage en Survie) |
| Clic droit | Poser |
| Clic molette | Choisir le bloc visé |
| 1–9, molette | Barre d'action |
| E | Palette de blocs |
| G | Basculer Survie / Créatif (en attendant `/gamemode`) |
| F1 · F3 | Masquer l'interface · Écran de débogage |
| N | Accélérer le temps |
| Échap | Pause (sauvegarde) |

## État par rapport au cahier des charges

**Jalon 0 – Prototype technique** : rendu de chunks, maillage avec culling et occlusion ambiante par sommet,
génération et maillage dans des Web Workers.

**Jalon 1 – Bac à sable** :

| Exigence | État |
| --- | --- |
| Génération par bruit + 5 biomes | ✅ Plaines, forêt, désert, plaines enneigées, montagnes (+ océan, plage) |
| Hauteur Y −64 à 319, mer à 63 | ✅ Roche-mère irrégulière −64 à −60, ardoisombre sous Y = 8 |
| Grottes, minerais | ✅ Grottes « fromage » et « spaghetti », lave sous Y = −54, charbon / fer / or / diamant selon §3.4 |
| Casser / poser | ✅ Créatif instantané, Survie avec temps de minage (§4.3) |
| 30 blocs P1 | ✅ 34 blocs décrits dans `src/data/blocks.json` |
| Physique du joueur | ✅ Vitesses, saut 1,25 bloc, accroupi au bord, montée de marche, vol créatif (§7.5) |
| Sauvegarde sans perte | ✅ IndexedDB, transaction atomique, chunks compressés, autosave 5 min + après modification |
| Déterminisme | ✅ Même seed = même chunk (testé par hash) |
| Génération < 5 ms / chunk | ✅ ≈ 3 à 5 ms en Node |

**Pas encore fait** (jalons suivants) : propagation de la lumière et torches, blocs non cubiques
(escaliers, dalles, portes, fleurs), eau et lave qui coulent, gravité du sable, inventaire et craft, vie et faim,
mobs, structures, multijoueur. Les arbres ne débordent pas encore sur les chunks voisins.

## Architecture

```
src/
  main.js                  Boucle de jeu, sauvegarde automatique, écran titre, F3
  i18n.js, lang/*.json     Traductions FR / EN (clés block.*, ui)
  data/blocks.json         Registre des blocs : id, dureté, résistance, outil, couche de rendu, couleurs
  player/Player.js         Joueur : physique AABB par sous-pas, modes, minage, barre d'action
  storage/
    WorldStorage.js        Sauvegarde IndexedDB (métadonnées + chunks modifiés), écriture atomique
    rle.js                 Compression des chunks
  ui/Hud.js, style.css     Barre d'action, palette, toasts, débogage
  world/
    constants.js           Dimensions du monde, index des blocs
    blocks.js              Registre chargé depuis blocks.json
    noise.js               Bruit simplex 2D/3D seedé
    TerrainGenerator.js    Relief (spline de continentalité, érosion, crêtes), biomes, grottes, minerais, arbres
    mesher.js              Maillage d'un chunk (faces visibles, AO)
    chunkWorker.js         Worker : génération + maillage
    WorkerPool.js          Pool de workers
    Chunk.js, World.js     Cycle de vie des chunks : demande → disque ou génération → maillage → déchargement
  render/                  Shaders terrain et eau, ciel (8 phases de lune), nuages, jour/nuit 20 min, post-traitement
tests/                     Tests Node : génération, sauvegarde, maillage, physique du joueur
```
