# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 256 files · ~489,682 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3647 nodes · 10167 edges · 130 communities (104 shown, 26 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 484 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6d272e36`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Goal
- EntityManager
- EntityManager.js
- main.js
- BLOCK
- Mob.js
- behaviors.js
- audio.test.js
- elise-entities.test.js
- TerrainGenerator.js
- items.js
- mesher.js
- survival.js
- synth.js
- simulation-hooks.js
- crafting.js
- portalOpening.js
- blocks-behaviors.js
- voltite.js
- blockIndex
- ParticleSystem
- voltite-machines.js
- InventoryScreen
- items/icons.js
- survie.test.js
- withState
- citadelle.js
- minimap.test.js
- enchanting.js
- trees.js
- Player
- dynamite.test.js
- Keybinds
- Menus.js
- structures/index.js
- asie.test.js
- offline.js
- NetherGenerator
- Simulation
- pages.yml
- FugitiveGoal
- models.js
- music.js
- blocks.js
- getItem
- Mob
- vnoise
- rgb
- blocs.test.js
- ChunkWriter
- steps
- buildModel
- WorldStorage.js
- Hud.js
- InventoryScreen.js
- EliseGenerator
- Blokara
- Arrow.js
- attelage.js
- commands.js
- Options.js
- heldItem.js
- PlayerView
- EliseGenerator.js
- fonctionnels.js
- weaponAnim.js
- EliseCity.js
- LightEngine
- Player.js
- Inventory
- blockDecor.js
- BlockAnimations
- sacs-livres.test.js
- Quality.js
- PlayerView.js
- gameplay/vegetation.js
- t
- mobilier.js
- spritePixels
- harness.js
- portal.js
- DayCycle.js
- TerrainGenerator
- mul
- Vitals
- BlockReader
- Vehicle
- headPainter
- .constructor
- NetherGenerator.js
- pyramid.js
- particles.js
- steps
- three
- Throwables
- Tutorial
- package.json
- Effects
- explosionFX.js
- elise-ville.test.js
- .updateActions
- bowModel.js
- specials.js
- SkyClock.js
- FlyGoal
- GoHomeGoal
- ItemEntity
- PostFX
- ItemPreview
- SignEditor
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- TemptGoal
- Atlas
- NameTagEditor
- scripts
- momie
- ExplosionFX
- Stats
- player.test.js
- .institutionTower
- CLAUDE.md
- graphify-hook.sh
- Clouds
- Sky
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 110 edges
2. `withState()` - 96 edges
3. `rgb()` - 87 edges
4. `getItem()` - 87 edges
5. `BLOCK` - 83 edges
6. `BLOCK_DEFS` - 80 edges
7. `blockIndex()` - 72 edges
8. `Player` - 61 edges
9. `vnoise()` - 57 edges
10. `hash2D()` - 52 edges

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

## Communities (130 total, 26 thin omitted)

### Community 0 - "Goal"
Cohesion: 0.02
Nodes (25): airBox(), BarterGoal, BreedGoal, CounselGoal, floorBelow(), FollowParentGoal, GhastGoal, Goal (+17 more)

### Community 1 - "EntityManager"
Cohesion: 0.05
Nodes (13): findGround(), directionText(), EntityManager, rollVerdict(), herdSize(), run(), run(), run() (+5 more)

### Community 2 - "EntityManager.js"
Cohesion: 0.05
Nodes (71): supports(), extraOf(), rayBox(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT (+63 more)

### Community 3 - "main.js"
Cohesion: 0.03
Nodes (67): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, clock (+59 more)

### Community 4 - "BLOCK"
Cohesion: 0.06
Nodes (48): terrainGeometry(), bindBlockAnimations(), createWaterMaterial(), BLOCK, BLOCK_BY_KEY, CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y (+40 more)

### Community 5 - "Mob.js"
Cohesion: 0.04
Nodes (46): ChaseGoal, ExplodeGoal, FUGITIVE_REST, FUGITIVE_RUN, GoalSelector, heightOf(), MeleeGoal, RangedGoal (+38 more)

### Community 6 - "behaviors.js"
Cohesion: 0.05
Nodes (52): CONTAINER_TYPES, findRecipe(), trim(), drinkPotion(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory() (+44 more)

### Community 7 - "audio.test.js"
Cohesion: 0.04
Nodes (27): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+19 more)

### Community 8 - "elise-entities.test.js"
Cohesion: 0.05
Nodes (55): BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot(), VERDICT, disposeModel() (+47 more)

### Community 9 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (61): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+53 more)

### Community 10 - "items.js"
Cohesion: 0.06
Nodes (43): events, listeners, DEATH_SAVERS, useItem(), ARCHEO, ARCHEO_ITEMS, archeoPick(), brush() (+35 more)

### Community 11 - "mesher.js"
Cohesion: 0.05
Nodes (60): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BLOCK_BY_KEY_NUM (+52 more)

### Community 12 - "survival.js"
Cohesion: 0.05
Nodes (26): biteDelay(), Fishing, isWaterNum(), setFishing(), drinkMessage(), canSleepAt(), dayTicks(), monsterNear() (+18 more)

### Community 13 - "synth.js"
Cohesion: 0.15
Nodes (56): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+48 more)

### Community 14 - "simulation-hooks.js"
Cohesion: 0.05
Nodes (46): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), context, CROPS (+38 more)

### Community 15 - "crafting.js"
Cohesion: 0.04
Nodes (20): blockDrops(), canHarvest(), harvestDrops(), isShearable(), loot, TIER_LEVEL, FISH, JUNK (+12 more)

### Community 16 - "portalOpening.js"
Cohesion: 0.10
Nodes (22): portalFlameSound(), setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing() (+14 more)

### Community 17 - "blocks-behaviors.js"
Cohesion: 0.07
Nodes (43): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+35 more)

### Community 18 - "voltite.js"
Cohesion: 0.08
Nodes (47): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+39 more)

### Community 19 - "blockIndex"
Cohesion: 0.11
Nodes (18): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), equalBytes(), World, makeWorld() (+10 more)

### Community 20 - "ParticleSystem"
Cohesion: 0.12
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 21 - "voltite-machines.js"
Cohesion: 0.08
Nodes (42): addToCampfire(), conductorPower(), doorTick(), emitPower(), inputPower(), isConductor(), axisOf(), blockEntities() (+34 more)

### Community 22 - "InventoryScreen"
Cohesion: 0.12
Nodes (11): findItem(), itemsInCategory(), normalize(), iconURL(), icon(), escapeHtml(), InventoryScreen, itemName() (+3 more)

### Community 23 - "items/icons.js"
Cohesion: 0.08
Nodes (41): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+33 more)

### Community 24 - "survie.test.js"
Cohesion: 0.09
Nodes (31): randomBook(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+23 more)

### Community 25 - "withState"
Cohesion: 0.08
Nodes (37): stateKeyOf(), withState(), mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform() (+29 more)

### Community 26 - "citadelle.js"
Cohesion: 0.15
Nodes (36): regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony(), blazeRoom() (+28 more)

### Community 27 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 28 - "enchanting.js"
Cohesion: 0.11
Nodes (33): matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants() (+25 more)

### Community 29 - "trees.js"
Cohesion: 0.15
Nodes (34): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+26 more)

### Community 30 - "Player"
Cohesion: 0.10
Nodes (3): jumpFactor(), speedFactor(), Player

### Community 31 - "dynamite.test.js"
Cohesion: 0.08
Nodes (11): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, makeWorld() (+3 more)

### Community 32 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 33 - "Menus.js"
Cohesion: 0.11
Nodes (18): showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml(), groups() (+10 more)

### Community 34 - "structures/index.js"
Cohesion: 0.12
Nodes (29): int(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, nearVillage(), planQuarry(), planShaft() (+21 more)

### Community 35 - "asie.test.js"
Cohesion: 0.08
Nodes (22): MAX_BAMBOO_HEIGHT, PATTERNS, LOOT_TABLES, at(), cache, census(), chunk(), g (+14 more)

### Community 36 - "offline.js"
Cohesion: 0.13
Nodes (25): Ambience, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), lavaSound(), rumbleSound() (+17 more)

### Community 37 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 38 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 39 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 40 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 41 - "models.js"
Cohesion: 0.08
Nodes (29): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, DEFS, dragon_braise() (+21 more)

### Community 42 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 43 - "blocks.js"
Cohesion: 0.09
Nodes (19): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), BASE_PATTERNS (+11 more)

### Community 44 - "getItem"
Cohesion: 0.11
Nodes (20): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, takeFurnaceXp(), tickFurnace(), fuelValue(), RECIPES (+12 more)

### Community 46 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 47 - "rgb"
Cohesion: 0.12
Nodes (28): abeille(), ane(), araignee(), axolotl(), chat(), chauve_souris(), cheval(), chevre() (+20 more)

### Community 48 - "blocs.test.js"
Cohesion: 0.11
Nodes (22): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+14 more)

### Community 49 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 50 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 51 - "buildModel"
Cohesion: 0.17
Nodes (16): animateModel(), buildModel(), ALL_TYPES, applyArmor(), grainTexture(), buildHeldItem(), disposeHeldItem(), placeInHand() (+8 more)

### Community 52 - "WorldStorage.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 53 - "Hud.js"
Cohesion: 0.11
Nodes (9): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+1 more)

### Community 54 - "InventoryScreen.js"
Cohesion: 0.14
Nodes (20): LOOT_BLOCKS, countBookshelves(), BREW_SECONDS, BREWING, brewResult(), canBrew(), DRINK_TIME, EFFECT_INFO (+12 more)

### Community 55 - "EliseGenerator"
Cohesion: 0.15
Nodes (3): EliseGenerator, hash3(), plotsOf()

### Community 56 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 57 - "Arrow.js"
Cohesion: 0.11
Nodes (8): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, aimFireball(), Fireball

### Community 58 - "attelage.js"
Cohesion: 0.13
Nodes (18): ENTITY_TICKERS, MOB_INTERACTIONS, canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint() (+10 more)

### Community 59 - "commands.js"
Cohesion: 0.11
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+6 more)

### Community 60 - "Options.js"
Cohesion: 0.14
Nodes (11): lang, nav, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options (+3 more)

### Community 61 - "heldItem.js"
Cohesion: 0.11
Nodes (22): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+14 more)

### Community 62 - "PlayerView"
Cohesion: 0.17
Nodes (6): tintHeldItem(), ease(), PlayerView, smooth(), releaseFollow(), stringVibration()

### Community 63 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 64 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held(), heldItem() (+6 more)

### Community 65 - "weaponAnim.js"
Cohesion: 0.16
Nodes (17): CAM, COMBO_WINDOW, drawCurve(), FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack() (+9 more)

### Community 66 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 67 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 68 - "Player.js"
Cohesion: 0.13
Nodes (18): breakTime(), armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), miningMultiplier(), strengthBonus(), ARMORED_SOURCES (+10 more)

### Community 69 - "Inventory"
Cohesion: 0.15
Nodes (8): ignoresWear(), Inventory, shieldBlocks(), makeManager(), makeWorld(), fakePlayer(), selectedStack(), archer()

### Community 70 - "blockDecor.js"
Cohesion: 0.13
Nodes (16): drawMask(), iconCanvas(), prepareIcon(), shade(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf() (+8 more)

### Community 71 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 72 - "sacs-livres.test.js"
Cohesion: 0.22
Nodes (15): BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+7 more)

### Community 73 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 74 - "PlayerView.js"
Cohesion: 0.10
Nodes (20): tintArmor(), _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT (+12 more)

### Community 75 - "gameplay/vegetation.js"
Cohesion: 0.13
Nodes (9): BlockEntities, newBrewingStand(), AMETHYST_STAGES, boxes(), BUD_CHANCE, def(), registerPlacement(), registerShape() (+1 more)

### Community 76 - "t"
Cohesion: 0.20
Nodes (9): PAGE_CHARS, TITLE_CHARS, blockName(), t(), debugLines(), BookScreen, leatherTexture(), paperTexture() (+1 more)

### Community 77 - "mobilier.js"
Cohesion: 0.14
Nodes (16): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+8 more)

### Community 78 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 79 - "harness.js"
Cohesion: 0.15
Nodes (14): BOX, box(), buildLabel(), buildSaddle(), canSaddle(), IRON, LEATHER, LEATHER_DARK (+6 more)

### Community 80 - "portal.js"
Cohesion: 0.20
Nodes (17): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+9 more)

### Community 81 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 82 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 83 - "mul"
Cohesion: 0.15
Nodes (17): bateau(), boulette_papier(), canard(), cerf(), hippocampe(), joueur(), lapin(), mix() (+9 more)

### Community 87 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 88 - ".constructor"
Cohesion: 0.17
Nodes (6): itemKeyForBlock(), createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 89 - "NetherGenerator.js"
Cohesion: 0.13
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 90 - "pyramid.js"
Cohesion: 0.18
Nodes (13): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece(), planPyramid() (+5 more)

### Community 91 - "particles.js"
Cohesion: 0.23
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, rnd(), WaterfallFX

### Community 92 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 93 - "three"
Cohesion: 0.28
Nodes (8): three, GLSL_LIGHT, GLSL_NOISE, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT, SPRITE_TILE

### Community 94 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 96 - "package.json"
Cohesion: 0.18
Nodes (9): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, type, version (+1 more)

### Community 97 - "Effects"
Cohesion: 0.18
Nodes (4): Effects, SHAPES, texture(), textures

### Community 98 - "explosionFX.js"
Cohesion: 0.21
Nodes (7): FIRE_RAMP, fireColor(), KIND, lerp(), MAX_VOXELS, shadedCube(), voxelScale()

### Community 99 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 101 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 102 - "specials.js"
Cohesion: 0.27
Nodes (9): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+1 more)

### Community 103 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 107 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 109 - "SignEditor"
Cohesion: 0.28
Nodes (3): SIGN_CHARS, SIGN_LINES, SignEditor

### Community 116 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 118 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, graph, obsidian, preview, test

### Community 119 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

### Community 120 - "ExplosionFX"
Cohesion: 0.57
Nodes (3): cubeDir(), ExplosionFX, rnd()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1123 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `Effects`, `EntityManager.js`, `main.js`, `Inventory`, `behaviors.js`, `elise-entities.test.js`, `items.js`, `crafting.js`, `.die`, `BlockReader`, `Vehicle`, `Arrow.js`, `dynamite.test.js`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Goal` be split into smaller, more focused modules?**
  _Cohesion score 0.021530511811023622 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `EntityManager.js`, `main.js`, `Mob.js`, `behaviors.js`, `audio.test.js`, `elise-entities.test.js`, `TerrainGenerator.js`, `items.js`, `mesher.js`, `simulation-hooks.js`, `crafting.js`, `portalOpening.js`, `blocks-behaviors.js`, `voltite.js`, `voltite-machines.js`, `survie.test.js`, `withState`, `citadelle.js`, `minimap.test.js`, `enchanting.js`, `trees.js`, `dynamite.test.js`, `structures/index.js`, `asie.test.js`, `blocks.js`, `getItem`, `blocs.test.js`, `EliseGenerator.js`, `EliseCity.js`, `Player.js`, `portal.js`, `NetherGenerator.js`, `pyramid.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `EntityManager` be split into smaller, more focused modules?**
  _Cohesion score 0.050156739811912224 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `survie.test.js` to `EntityManager.js`, `BLOCK`, `Mob.js`, `behaviors.js`, `audio.test.js`, `TerrainGenerator.js`, `items.js`, `mesher.js`, `simulation-hooks.js`, `crafting.js`, `portalOpening.js`, `blocks-behaviors.js`, `voltite.js`, `voltite-machines.js`, `items/icons.js`, `citadelle.js`, `minimap.test.js`, `enchanting.js`, `trees.js`, `dynamite.test.js`, `asie.test.js`, `blocks.js`, `getItem`, `blocs.test.js`, `WorldStorage.js`, `attelage.js`, `Options.js`, `heldItem.js`, `fonctionnels.js`, `Player.js`, `blockDecor.js`, `PlayerView.js`, `gameplay/vegetation.js`, `mobilier.js`, `portal.js`, `NetherGenerator.js`, `particles.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._