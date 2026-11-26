# Blokara

Un jeu de type voxel (inspiré de Minecraft) en JavaScript, propulsé par [Three.js](https://threejs.org/) et [Vite](https://vite.dev/).

## Lancer

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173. Ajouter `?seed=1234` (ou n'importe quel texte) à l'URL pour fixer la seed du monde.

## Contrôles

| Touche | Action |
| --- | --- |
| ZQSD / WASD / flèches | Se déplacer |
| Espace | Sauter / remonter dans l'eau |
| Shift | Courir |
| Clic gauche | Casser un bloc |
| Clic droit | Poser le bloc sélectionné |
| Molette | Changer de bloc |
| Échap | Libérer la souris |

## Architecture

```
src/
  main.js                  Rendu, boucle de jeu, HUD, spawn
  player/Player.js         Personnage 1re personne : contrôles, physique AABB, nage, raycast voxel
  world/
    constants.js           Taille des chunks, distance de rendu, budget par frame
    noise.js               Bruit simplex 2D/3D seedé + fBm
    blocks.js              Registre des blocs (couleurs, solidité, transparence)
    TerrainGenerator.js    Continents, collines, montagnes, biomes, grottes, arbres
    Chunk.js               Données d'un chunk + construction du mesh (culling des faces)
    World.js               Chargement/déchargement des chunks autour du joueur, accès aux blocs
```

### Fonctionnement

- Le monde est infini horizontalement, découpé en chunks de 16×128×16 blocs stockés dans un `Uint8Array`.
- Chaque chunk est généré de façon déterministe à partir de la seed, puis transformé en un mesh unique (faces visibles seulement, couleurs par sommet). L'eau est un second mesh transparent.
- Les chunks sont chargés progressivement autour du joueur (quelques-uns par frame) et déchargés quand ils s'éloignent.
- Les collisions se font axe par axe contre les blocs solides.

## Pistes pour la suite

- Textures (atlas) à la place des couleurs unies
- Occlusion ambiante et cycle jour/nuit
- Génération dans un Web Worker
- Sauvegarde des modifications du joueur
- Inventaire, mobs, multijoueur…
