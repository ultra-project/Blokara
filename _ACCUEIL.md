# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 270 files · ~549,909 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3993 nodes · 11300 edges · 123 communities (99 shown, 24 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 560 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `da530482`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- BLOCK
- main.js
- items/icons.js
- audio.test.js
- simulation-hooks.js
- EntityManager.js
- elise-entities.test.js
- Player.js
- mesher.js
- synth.js
- EntityManager
- ParticleSystem
- events.js
- behaviors.js
- TerrainGenerator.js
- portalOpening.js
- getItem
- survie.test.js
- Mob
- .tick
- voltite.js
- commerce.js
- structures/index.js
- PlayerView.js
- three
- fonctionnels.test.js
- enchantTable.js
- BlockReader
- blocks-behaviors.js
- nature.test.js
- voltite-machines.js
- minimap.test.js
- citadelle.js
- buildModel
- models.js
- blockAnimations.test.js
- t
- Menus.js
- trees.js
- offline.js
- InventoryScreen
- Hud.js
- asie.js
- rgb
- Simulation
- pages.yml
- keybinds.js
- Player
- NetherGenerator
- music.js
- blocs.js
- vnoise
- World
- steps
- chestAnimations.js
- PlayerView
- blocks.js
- FugitiveGoal
- fire.js
- WorldStorage.js
- Blokara
- InventoryScreen.js
- blockIndex
- EliseCity.js
- EliseGenerator
- EliseGenerator.js
- features/vegetation.js
- LightEngine
- Options.js
- ChestAnimations
- mul
- Quality.js
- stations.js
- package.json
- itemName
- TerrainMaterial.js
- headPainter
- enchanting.js
- Inventory
- DayCycle.js
- BookScreen
- Experience
- ChunkWriter
- commands.js
- Keybinds
- surroundings.js
- retintAll
- leashes.js
- treePlacement.js
- steps
- Throwables
- heldItem.js
- NetherGenerator.js
- player.test.js
- elise-ville.test.js
- NetherStructures
- LucineGoal
- specials.js
- ItemPreview
- FlyGoal
- GoHomeGoal
- ItemEntity
- PostFX
- Chat
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- TemptGoal
- Atlas
- .constructor
- enchantFX.js
- momie
- Stats
- .landmarkColumn
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 114 edges
2. `rgb()` - 109 edges
3. `withState()` - 101 edges
4. `BLOCK` - 90 edges
5. `getItem()` - 89 edges
6. `BLOCK_DEFS` - 86 edges
7. `vnoise()` - 76 edges
8. `blockIndex()` - 74 edges
9. `ParticleSystem` - 72 edges
10. `Player` - 62 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (123 total, 24 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (45): Élise : des raisons d'y aller, airBox(), BarterGoal, BossGoal, BreedGoal, ChaseGoal, CounselGoal, ExplodeGoal (+37 more)

### Community 1 - "BLOCK"
Cohesion: 0.05
Nodes (55): COPPER_AGE_CHANCE, runCommand(), MAX_BAMBOO_HEIGHT, iconMask(), ITEMS, doubleChest(), BLOCK, BLOCK_DEFS (+47 more)

### Community 2 - "main.js"
Cohesion: 0.03
Nodes (74): findNearbyPortal(), findPortalSite(), portalTypeOf(), EFFECT_INFO, BIOME_NAMES, blockAnims, blockDecor, blockEntities (+66 more)

### Community 3 - "items/icons.js"
Cohesion: 0.05
Nodes (72): MASKS_OBJETS, SHERD_MOTIFS, BARK, blades(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+64 more)

### Community 4 - "audio.test.js"
Cohesion: 0.04
Nodes (31): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+23 more)

### Community 5 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (63): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+55 more)

### Community 6 - "EntityManager.js"
Cohesion: 0.05
Nodes (70): directionText(), extraOf(), rayBox(), canMergeStacks(), mergeStacks(), MODEL_TYPES, AMBIENT_CAP, BAT_MAX_Y (+62 more)

### Community 7 - "elise-entities.test.js"
Cohesion: 0.04
Nodes (57): BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot(), rollVerdict(), disposeModel() (+49 more)

### Community 8 - "Player.js"
Cohesion: 0.04
Nodes (36): blockDrops(), breakTime(), canHarvest(), findRecipe(), harvestDrops(), loot, TIER_LEVEL, trim() (+28 more)

### Community 9 - "mesher.js"
Cohesion: 0.04
Nodes (73): rot(), terrainGeometry(), meshOne(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS (+65 more)

### Community 10 - "synth.js"
Cohesion: 0.13
Nodes (73): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+65 more)

### Community 11 - "EntityManager"
Cohesion: 0.06
Nodes (4): findGround(), EntityManager, herdSize(), makeManager()

### Community 12 - "ParticleSystem"
Cohesion: 0.08
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 13 - "events.js"
Cohesion: 0.06
Nodes (43): events, listeners, byKey, byKind, lookedAtLiquid(), registerItemUse(), useItem(), BOOK_PAGES (+35 more)

### Community 14 - "behaviors.js"
Cohesion: 0.05
Nodes (50): boxes(), consume(), def(), drop(), face6(), held(), paintingMotif(), showcase() (+42 more)

### Community 15 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (49): decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), AQUIFER_CELL, aquiferAt(), blockIndexOffset (+41 more)

### Community 16 - "portalOpening.js"
Cohesion: 0.07
Nodes (36): portalFlameSound(), portalOpenSound(), buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable() (+28 more)

### Community 17 - "getItem"
Cohesion: 0.06
Nodes (46): canSaddle(), VARIANTS, canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, strengthBonus() (+38 more)

### Community 18 - "survie.test.js"
Cohesion: 0.06
Nodes (39): armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), miningMultiplier(), randomBook(), addCompost(), CAN_CAPACITY (+31 more)

### Community 19 - "Mob"
Cohesion: 0.05
Nodes (15): BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER, LEATHER_DARK (+7 more)

### Community 20 - ".tick"
Cohesion: 0.04
Nodes (21): carryItems(), IS_WATER, Body, fuseLook(), PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX (+13 more)

### Community 21 - "voltite.js"
Cohesion: 0.08
Nodes (57): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+49 more)

### Community 22 - "commerce.js"
Cohesion: 0.06
Nodes (52): ENTITY_TICKERS, MOB_INTERACTIONS, canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf() (+44 more)

### Community 23 - "structures/index.js"
Cohesion: 0.08
Nodes (50): GRAD3, mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, STRUCTURE_CHESTS (+42 more)

### Community 24 - "PlayerView.js"
Cohesion: 0.06
Nodes (48): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+40 more)

### Community 25 - "three"
Cohesion: 0.06
Nodes (32): three, aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop() (+24 more)

### Community 26 - "fonctionnels.test.js"
Cohesion: 0.06
Nodes (33): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+25 more)

### Community 27 - "enchantTable.js"
Cohesion: 0.09
Nodes (31): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+23 more)

### Community 28 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 29 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 30 - "nature.test.js"
Cohesion: 0.07
Nodes (30): VERDICT, isShearable(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, BASES (+22 more)

### Community 31 - "voltite-machines.js"
Cohesion: 0.08
Nodes (35): lookFacing(), addToCampfire(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), comparatorOutput() (+27 more)

### Community 32 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 33 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 34 - "buildModel"
Cohesion: 0.12
Nodes (26): ITEM_LIFETIME, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, animateModel(), buildModel(), ALL_TYPES, buildHeldItem() (+18 more)

### Community 35 - "models.js"
Cohesion: 0.07
Nodes (36): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+28 more)

### Community 36 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 37 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), LANGS, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 38 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 39 - "trees.js"
Cohesion: 0.15
Nodes (34): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+26 more)

### Community 40 - "offline.js"
Cohesion: 0.12
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 41 - "InventoryScreen"
Cohesion: 0.15
Nodes (4): InventoryScreen, loadList(), saveList(), stackSig()

### Community 42 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 43 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 44 - "rgb"
Cohesion: 0.11
Nodes (32): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+24 more)

### Community 45 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 46 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 47 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 49 - "NetherGenerator"
Cohesion: 0.14
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 50 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 51 - "blocs.js"
Cohesion: 0.11
Nodes (23): CONTAINER_TYPES, currentWorld(), absorbWater(), axeResult(), chainBox(), def(), isWater(), N6 (+15 more)

### Community 52 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 53 - "World"
Cohesion: 0.15
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 54 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 55 - "chestAnimations.js"
Cohesion: 0.11
Nodes (23): getTerrainMaterial(), _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 56 - "PlayerView"
Cohesion: 0.16
Nodes (8): tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow(), stringVibration()

### Community 57 - "blocks.js"
Cohesion: 0.12
Nodes (16): DEATH_SAVERS, ARCHEO, ARCHEO_ITEMS, archeoPick(), brush(), BRUSH_STROKES, def(), HORN_COOLDOWN (+8 more)

### Community 58 - "FugitiveGoal"
Cohesion: 0.11
Nodes (4): AvoidPlayerGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 59 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 60 - "WorldStorage.js"
Cohesion: 0.14
Nodes (14): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+6 more)

### Community 61 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 62 - "InventoryScreen.js"
Cohesion: 0.18
Nodes (17): countBookshelves(), FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+9 more)

### Community 63 - "blockIndex"
Cohesion: 0.20
Nodes (15): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld() (+7 more)

### Community 64 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 65 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 66 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 67 - "features/vegetation.js"
Cohesion: 0.09
Nodes (21): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, FANS, FLOWERS (+13 more)

### Community 68 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 69 - "Options.js"
Cohesion: 0.15
Nodes (10): lang, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 70 - "ChestAnimations"
Cohesion: 0.16
Nodes (3): animatedContainer(), barrelFrame(), ChestAnimations

### Community 71 - "mul"
Cohesion: 0.14
Nodes (21): bateau(), boulette_papier(), calmar_luisant(), canard(), hippocampe(), joueur(), mix(), mouton() (+13 more)

### Community 72 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 73 - "stations.js"
Cohesion: 0.17
Nodes (18): matches(), shapedMatch(), ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability() (+10 more)

### Community 74 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 75 - "itemName"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 76 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 77 - "headPainter"
Cohesion: 0.25
Nodes (18): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), earOf(), gendarme(), greffier() (+10 more)

### Community 78 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 79 - "Inventory"
Cohesion: 0.19
Nodes (5): ignoresWear(), Inventory, fakePlayer(), selectedStack(), archer()

### Community 80 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 81 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 82 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 84 - "commands.js"
Cohesion: 0.16
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+5 more)

### Community 86 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 87 - "retintAll"
Cohesion: 0.23
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lum() (+6 more)

### Community 88 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 89 - "treePlacement.js"
Cohesion: 0.19
Nodes (11): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+3 more)

### Community 90 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 91 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 92 - "heldItem.js"
Cohesion: 0.23
Nodes (12): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+4 more)

### Community 93 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 95 - "player.test.js"
Cohesion: 0.24
Nodes (7): ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), makePlayer(), platform()

### Community 96 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 99 - "specials.js"
Cohesion: 0.27
Nodes (9): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+1 more)

### Community 105 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 112 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 113 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 115 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 117 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1202 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `main.js`, `EntityManager.js`, `elise-entities.test.js`, `events.js`, `getItem`, `Mob`, `.tick`, `three`, `BlockReader`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.019089884474499857 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `main.js`, `audio.test.js`, `simulation-hooks.js`, `EntityManager.js`, `elise-entities.test.js`, `Player.js`, `mesher.js`, `events.js`, `behaviors.js`, `TerrainGenerator.js`, `portalOpening.js`, `getItem`, `survie.test.js`, `voltite.js`, `commerce.js`, `structures/index.js`, `three`, `fonctionnels.test.js`, `enchantTable.js`, `blocks-behaviors.js`, `nature.test.js`, `voltite-machines.js`, `minimap.test.js`, `citadelle.js`, `blockAnimations.test.js`, `trees.js`, `asie.js`, `blocs.js`, `blocks.js`, `fire.js`, `EliseCity.js`, `EliseGenerator.js`, `features/vegetation.js`, `enchanting.js`, `treePlacement.js`, `NetherGenerator.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.05083986562150056 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `Mob.js`, `BLOCK`, `main.js`, `items/icons.js`, `audio.test.js`, `EntityManager.js`, `elise-entities.test.js`, `Player.js`, `events.js`, `portalOpening.js`, `getItem`, `survie.test.js`, `Mob`, `PlayerView.js`, `enchantTable.js`, `BlockReader`, `buildModel`, `models.js`, `blockAnimations.test.js`, `chestAnimations.js`, `package.json`, `TerrainMaterial.js`, `DayCycle.js`, `leashes.js`, `heldItem.js`, `player.test.js`, `PostFX`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._