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
| N | Accélérer le temps (cycle jour/nuit) |
| Échap | Libérer la souris |

## Architecture

```
src/
  main.js                  Rendu, boucle de jeu, HUD, spawn
  player/Player.js         Personnage 1re personne : contrôles, physique AABB, nage, raycast voxel
  render/
    TerrainMaterial.js     Matériau terrain : textures procédurales pixel-art, herbe débordante, vent sur les feuilles
    WaterMaterial.js       Eau : vagues, fresnel, reflet du soleil, écume
    Sky.js                 Dôme céleste : dégradé, soleil, lune, étoiles
    Clouds.js              Nuages procéduraux qui dérivent
    DayCycle.js            Cycle jour/nuit : soleil/lune, ombres portées, couleurs du ciel
    PostFX.js              Post-traitement : bloom, vignette, saturation, effet sous l'eau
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

### Rendu

- Occlusion ambiante "voxel" cuite dans les couleurs de sommets (avec retournement de la diagonale des quads).
- Pas de textures : les motifs (grain, fissures, stries du bois, briques…) sont calculés dans le fragment shader à partir de la position monde, en 16 texels par bloc.
- Ombres portées dynamiques via la lumière directionnelle qui suit le joueur ; lune bleutée la nuit.
- Un cycle complet dure 10 minutes (touche N pour accélérer).

## Pistes pour la suite

- Génération dans un Web Worker
- Sauvegarde des modifications du joueur
- Inventaire, mobs, multijoueur…
