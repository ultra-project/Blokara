# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 234 files · ~456,933 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3387 nodes · 9301 edges · 121 communities (94 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 433 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `957ae918`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ai.js
- EntityManager
- withState
- EntityManager.js
- items/icons.js
- audio.test.js
- crafting.js
- elise-entities.test.js
- blockIndex
- main.js
- synth.js
- mesher.js
- fonctionnels.test.js
- portalOpening.js
- nature.test.js
- structures/index.js
- ref_node_assert
- voltite-machines.js
- Mob.js
- voltite.js
- BLOCK_DEFS
- BlockReader
- Mob
- blocks-behaviors.js
- Menus.js
- citadelle.js
- trees.js
- Hud.js
- Keybinds
- blockAnimations.js
- pages.yml
- FugitiveGoal
- models.js
- hash2D
- Simulation
- music.js
- ItemEntity.js
- vnoise
- behaviors.js
- World
- EliseGenerator
- rgb
- Player
- steps
- PlayerView.js
- PlayerView
- ParticleSystem
- features/vegetation.js
- LightEngine
- sleep.js
- TerrainGenerator
- Blokara
- asie.test.js
- EliseGenerator.js
- EliseCity.js
- blocks.js
- dynamite.test.js
- InventoryScreen
- heldItem.js
- Fireball
- weaponAnim.js
- Vehicle
- stations.js
- fishing.js
- portal.js
- Quality.js
- package.json
- TerrainMaterial.js
- BLOCK
- pyramid.js
- potions.js
- Experience
- DayCycle.js
- obtention.test.js
- mul
- Inventory
- Vitals
- asie.js
- ChunkWriter
- i18n.js
- headPainter
- enchanting.js
- maxStack
- Options
- survival.js
- InventoryScreen.js
- WorldStorage
- steps
- commands.js
- .constructor
- Tutorial
- WorldMap
- NetherGenerator.js
- .buildCreative
- bowModel.js
- elise-ville.test.js
- NetherStructures
- mobVoices.js
- LucineGoal
- tir.js
- WorkerPool
- GoHomeGoal
- PostFX
- Chat
- ItemPreview
- Minimap
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- momie
- Sheet
- Stats
- player.test.js
- .applyMesh
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 107 edges
2. `withState()` - 92 edges
3. `rgb()` - 87 edges
4. `getItem()` - 77 edges
5. `BLOCK` - 77 edges
6. `BLOCK_DEFS` - 75 edges
7. `blockIndex()` - 66 edges
8. `Player` - 61 edges
9. `vnoise()` - 57 edges
10. `World` - 50 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (121 total, 27 thin omitted)

### Community 0 - "ai.js"
Cohesion: 0.02
Nodes (35): airBox(), BarterGoal, BreedGoal, ChaseGoal, CounselGoal, EatGrassGoal, ExplodeGoal, floorBelow() (+27 more)

### Community 1 - "EntityManager"
Cohesion: 0.05
Nodes (20): findGround(), carryItems(), directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt() (+12 more)

### Community 2 - "withState"
Cohesion: 0.04
Nodes (72): events, listeners, addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE (+64 more)

### Community 3 - "EntityManager.js"
Cohesion: 0.04
Nodes (71): ARROW_SPEED, rayBox(), canMergeStacks(), mergeStacks(), MODEL_TYPES, AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS (+63 more)

### Community 4 - "items/icons.js"
Cohesion: 0.05
Nodes (67): MASKS_OBJETS, BARK, blades(), blockFacePixels(), blockPixel(), cache, cropSprite(), doorWindow() (+59 more)

### Community 5 - "audio.test.js"
Cohesion: 0.04
Nodes (27): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+19 more)

### Community 6 - "crafting.js"
Cohesion: 0.04
Nodes (35): CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, takeFurnaceXp(), tickFurnace(), runCommand() (+27 more)

### Community 7 - "elise-entities.test.js"
Cohesion: 0.05
Nodes (52): BARTER, COUNSEL, LOOT, rollLoot(), BIOME_SPAWNS, ELISE_BIOME_IDS, ELISE_CIVIL_CAP, ELISE_HOSTILE_CAP (+44 more)

### Community 8 - "blockIndex"
Cohesion: 0.08
Nodes (45): setMachineBlockEntities(), bindBlockAnimations(), useBlock(), Chunk, blockIndex(), CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y (+37 more)

### Community 9 - "main.js"
Cohesion: 0.04
Nodes (61): BIOME_NAMES, blockAnims, blockDecor, blockEntities, camera, chat, clock, clouds (+53 more)

### Community 10 - "synth.js"
Cohesion: 0.13
Nodes (55): Ambience, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), lavaSound(), rumbleSound() (+47 more)

### Community 11 - "mesher.js"
Cohesion: 0.05
Nodes (61): rot(), terrainGeometry(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B() (+53 more)

### Community 12 - "fonctionnels.test.js"
Cohesion: 0.05
Nodes (36): BlockEntities, BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held() (+28 more)

### Community 13 - "portalOpening.js"
Cohesion: 0.09
Nodes (26): setPortalOpener(), bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, clamp01(), easeOutBack() (+18 more)

### Community 14 - "nature.test.js"
Cohesion: 0.06
Nodes (40): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), SEA_LEVEL, BIOMES (+32 more)

### Community 15 - "structures/index.js"
Cohesion: 0.08
Nodes (46): mulberry32(), torii(), int(), regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS (+38 more)

### Community 16 - "ref_node_assert"
Cohesion: 0.08
Nodes (28): findRecipe(), trim(), drinkPotion(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory() (+20 more)

### Community 17 - "voltite-machines.js"
Cohesion: 0.07
Nodes (46): lookFacing(), addToCampfire(), toward(), toward(), conductorPower(), doorTick(), emitPower(), inputPower() (+38 more)

### Community 18 - "Mob.js"
Cohesion: 0.08
Nodes (40): three, ARROW_GRAVITY, FORWARD, blockTop(), DIRS4, IS_LAVA, IS_WATER, LAVA (+32 more)

### Community 19 - "voltite.js"
Cohesion: 0.08
Nodes (47): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+39 more)

### Community 20 - "BLOCK_DEFS"
Cohesion: 0.07
Nodes (33): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+25 more)

### Community 21 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 23 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (37): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+29 more)

### Community 24 - "Menus.js"
Cohesion: 0.09
Nodes (25): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+17 more)

### Community 25 - "citadelle.js"
Cohesion: 0.15
Nodes (34): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+26 more)

### Community 26 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 27 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 28 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 29 - "blockAnimations.js"
Cohesion: 0.12
Nodes (13): animatable(), BlockAnimations, BREAK_TIME, easeOutBack(), FALL_STEP, key(), LAND_TIME, MAX_FALLING (+5 more)

### Community 30 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 31 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 32 - "models.js"
Cohesion: 0.08
Nodes (29): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, DEFS, dragon_braise() (+21 more)

### Community 33 - "hash2D"
Cohesion: 0.15
Nodes (5): bilerp(), NetherGenerator, hash2D(), SimplexNoise, chunk()

### Community 34 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 35 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 36 - "ItemEntity.js"
Cohesion: 0.10
Nodes (17): Body, blockGeometry(), FIXED, geometries, ICONS, iconTexture(), ITEM_LIFETIME, ItemEntity (+9 more)

### Community 37 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 38 - "behaviors.js"
Cohesion: 0.10
Nodes (22): rayBox(), raycastVoxels(), blockBroken(), breaks, collisionBoxes(), collisionCache, hasRandomTick(), lookup() (+14 more)

### Community 39 - "World"
Cohesion: 0.15
Nodes (3): isSolid(), equalBytes(), World

### Community 40 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), plotsOf()

### Community 41 - "rgb"
Cohesion: 0.12
Nodes (28): abeille(), ane(), araignee(), axolotl(), chat(), chauve_souris(), cheval(), chevre() (+20 more)

### Community 43 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 44 - "PlayerView.js"
Cohesion: 0.09
Nodes (24): ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), _a, _b, BOW3_AIM_Q (+16 more)

### Community 45 - "PlayerView"
Cohesion: 0.14
Nodes (8): tintHeldItem(), ease(), PlayerView, smooth(), drawCurve(), holdTremble(), releaseFollow(), stringVibration()

### Community 46 - "ParticleSystem"
Cohesion: 0.18
Nodes (3): ParticlePool, ParticleSystem, rnd()

### Community 47 - "features/vegetation.js"
Cohesion: 0.08
Nodes (23): B, BIOME_NAMES_FR, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS (+15 more)

### Community 48 - "LightEngine"
Cohesion: 0.14
Nodes (6): LightEngine, MiniWorld, stone(), tunnelWorld(), place(), place()

### Community 49 - "sleep.js"
Cohesion: 0.12
Nodes (17): canSleepAt(), dayTicks(), MONSTER_RANGE, monsterNear(), nextMorning(), plantLight(), say(), useBed() (+9 more)

### Community 50 - "TerrainGenerator"
Cohesion: 0.13
Nodes (7): decorateSulfur(), smooth(), spline(), TerrainGenerator, triangular(), generator(), chunk()

### Community 51 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 52 - "asie.test.js"
Cohesion: 0.11
Nodes (16): MAX_BAMBOO_HEIGHT, PATTERNS, at(), cache, census(), chunk(), g, key() (+8 more)

### Community 53 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 54 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 55 - "blocks.js"
Cohesion: 0.19
Nodes (13): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS, BLOCK_BY_KEY (+5 more)

### Community 56 - "dynamite.test.js"
Cohesion: 0.13
Nodes (10): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, makeWorld(), seeded() (+2 more)

### Community 57 - "InventoryScreen"
Cohesion: 0.20
Nodes (3): countBookshelves(), InventoryScreen, slotInner()

### Community 58 - "heldItem.js"
Cohesion: 0.15
Nodes (16): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+8 more)

### Community 59 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 60 - "weaponAnim.js"
Cohesion: 0.17
Nodes (15): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), Spring, SWING_KIND (+7 more)

### Community 62 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), applyBook(), bookCost(), anvilResult(), cutCache, directCuts(), durability() (+9 more)

### Community 63 - "fishing.js"
Cohesion: 0.15
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 64 - "portal.js"
Cohesion: 0.17
Nodes (19): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+11 more)

### Community 65 - "Quality.js"
Cohesion: 0.19
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 66 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 67 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 68 - "BLOCK"
Cohesion: 0.22
Nodes (14): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+6 more)

### Community 69 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 70 - "potions.js"
Cohesion: 0.14
Nodes (13): BREW_SECONDS, BREWING, brewResult(), canBrew(), DRINK_TIME, EFFECT_INFO, FUEL_BREWS, INGREDIENTS (+5 more)

### Community 71 - "Experience"
Cohesion: 0.18
Nodes (7): Experience, newSeed(), ORE_XP, oreXp(), pointsToNext(), SMELT_XP, totalForLevel()

### Community 72 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 73 - "obtention.test.js"
Cohesion: 0.12
Nodes (13): VERDICT, SHEEP_COLORS, isShearable(), LOOT_BLOCKS, ENCHANTMENTS, CREATIVE_ONLY, generatedBlocks(), HAVE (+5 more)

### Community 74 - "mul"
Cohesion: 0.15
Nodes (17): bateau(), boulette_papier(), canard(), cerf(), hippocampe(), joueur(), lapin(), mix() (+9 more)

### Community 75 - "Inventory"
Cohesion: 0.21
Nodes (3): ignoresWear(), Inventory, archer()

### Community 77 - "asie.js"
Cohesion: 0.16
Nodes (15): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+7 more)

### Community 79 - "i18n.js"
Cohesion: 0.17
Nodes (9): blockName(), lang, LANGS, nav, t(), debugLines(), SIGN_CHARS, SIGN_LINES (+1 more)

### Community 80 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 81 - "enchanting.js"
Cohesion: 0.25
Nodes (13): applicableEnchants(), applyOffer(), compatible(), describeEnchants(), enchantLabel(), enchantOffers(), EXCLUSIVE, hashKey() (+5 more)

### Community 82 - "maxStack"
Cohesion: 0.24
Nodes (4): maxStack(), loadList(), same(), saveList()

### Community 83 - "Options"
Cohesion: 0.24
Nodes (4): escapeHtml(), loadOptions(), Options, saveOptions()

### Community 84 - "survival.js"
Cohesion: 0.22
Nodes (6): setFishing(), drinkMessage(), initSurvival(), mobXp(), orbTexture(), XpOrbs

### Community 85 - "InventoryScreen.js"
Cohesion: 0.27
Nodes (11): bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), ANVIL_WEAR, STATIONS (+3 more)

### Community 86 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 87 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 88 - "commands.js"
Cohesion: 0.17
Nodes (11): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+3 more)

### Community 89 - ".constructor"
Cohesion: 0.19
Nodes (3): strengthBonus(), createCrack(), createHighlight()

### Community 92 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 93 - ".buildCreative"
Cohesion: 0.38
Nodes (5): findItem(), normalize(), iconURL(), escapeHtml(), itemName()

### Community 94 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 95 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 97 - "mobVoices.js"
Cohesion: 0.29
Nodes (9): ALIASES, clack(), defaultVoice(), hash01(), KNOWN_VOICES, mobVoice(), shape(), voiceKeyFor() (+1 more)

### Community 99 - "tir.js"
Cohesion: 0.27
Nodes (8): BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, CROSSBOW_LOAD, fire(), takeArrow(), updateDrawing()

### Community 103 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 111 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 112 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1067 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `BLOCK` to `ai.js`, `withState`, `EntityManager.js`, `audio.test.js`, `crafting.js`, `elise-entities.test.js`, `blockIndex`, `main.js`, `mesher.js`, `fonctionnels.test.js`, `portalOpening.js`, `nature.test.js`, `structures/index.js`, `ref_node_assert`, `voltite-machines.js`, `Mob.js`, `voltite.js`, `BLOCK_DEFS`, `blocks-behaviors.js`, `citadelle.js`, `trees.js`, `behaviors.js`, `features/vegetation.js`, `asie.test.js`, `EliseGenerator.js`, `EliseCity.js`, `blocks.js`, `dynamite.test.js`, `portal.js`, `pyramid.js`, `asie.js`, `enchanting.js`, `NetherGenerator.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ai.js` be split into smaller, more focused modules?**
  _Cohesion score 0.018633540372670808 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `EntityManager.js`, `elise-entities.test.js`, `main.js`, `ref_node_assert`, `BLOCK_DEFS`, `BlockReader`, `Mob`, `dynamite.test.js`, `Fireball`, `Vehicle`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `EntityManager` be split into smaller, more focused modules?**
  _Cohesion score 0.045177045177045176 - nodes in this community are weakly interconnected._
- **Why does `three` connect `Mob.js` to `withState`, `EntityManager.js`, `items/icons.js`, `audio.test.js`, `crafting.js`, `elise-entities.test.js`, `blockIndex`, `main.js`, `portalOpening.js`, `ref_node_assert`, `BLOCK_DEFS`, `BlockReader`, `models.js`, `ItemEntity.js`, `PlayerView.js`, `dynamite.test.js`, `heldItem.js`, `fishing.js`, `package.json`, `TerrainMaterial.js`, `DayCycle.js`, `bowModel.js`, `PostFX`, `player.test.js`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._