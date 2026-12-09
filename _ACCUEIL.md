# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 241 files · ~464,199 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3444 nodes · 9518 edges · 139 communities (103 shown, 36 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 446 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bf9b089d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Player.js
- withState
- main.js
- Keybinds
- fonctionnels.test.js
- synth.js
- voltite.js
- crafting.js
- EntityManager.js
- EntityManager
- obtention.test.js
- simulation-hooks.js
- initAudioAndParticles
- elise-entities.test.js
- BLOCK
- behaviors.js
- portalOpening.js
- constants.js
- audio.test.js
- trees.js
- Mob
- InventoryScreen
- TerrainGenerator.js
- items.js
- items/icons.js
- blocks-behaviors.js
- citadelle.js
- minimap.test.js
- blocks.js
- voltite-machines.js
- mesher.js
- entity.test.js
- ai.js
- blockReader.js
- blockIndex
- Menus.js
- hash2D
- Simulation
- pages.yml
- models.js
- ParticleSystem
- music.js
- mobilier.js
- commands.js
- EliseGenerator
- vnoise
- Hud.js
- Player
- rgb
- steps
- buildModel
- nature.test.js
- PlayerView
- TerrainGenerator
- ChaseGoal
- Goal
- Arrow.js
- World
- Blokara
- .spawnHerd
- EliseGenerator.js
- EliseCity.js
- weaponAnim.js
- BlockAnimations
- Mob.js
- .tick
- Vehicle
- blocs.js
- fonctionnels.js
- portal.js
- isLiquid
- ExplosionFX
- Quality.js
- PlayerView.js
- buildGoals
- spritePixels
- blockDecor.js
- DayCycle.js
- three
- AvoidPlayerGoal
- mul
- asie.js
- ChunkWriter
- BlockReader
- Experience
- LightEngine
- headPainter
- heldItem.js
- Vitals
- FugitiveGoal
- world.test.js
- WorldStorage
- blockAnimations.test.js
- steps
- dynamite.test.js
- NetherGenerator.js
- package.json
- elise-ville.test.js
- buildChunkMesh
- isSolid
- specials.js
- bowModel.js
- NetherStructures
- LucineGoal
- .step
- explosionFX.js
- SkyClock.js
- FlyGoal
- GoHomeGoal
- BlockEntities
- PostFX
- Chat
- ItemPreview
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- computeBoxes
- .constructor
- pushModel
- scripts
- StriderGoal
- WanderGoal
- momie
- XpOrbs
- Preparation
- CounselGoal
- FollowParentGoal
- Sheet
- Stats
- CLAUDE.md
- graphify-hook.sh
- Clouds
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 107 edges
2. `withState()` - 95 edges
3. `rgb()` - 87 edges
4. `BLOCK` - 79 edges
5. `getItem()` - 77 edges
6. `BLOCK_DEFS` - 77 edges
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

## Communities (139 total, 36 thin omitted)

### Community 0 - "Player.js"
Cohesion: 0.05
Nodes (71): takeFurnaceXp(), LOOT_BLOCKS, matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction() (+63 more)

### Community 1 - "withState"
Cohesion: 0.06
Nodes (66): stateKeyOf(), withState(), mulberry32(), torii(), int(), LOOSE, regionSeed(), KINDS (+58 more)

### Community 2 - "main.js"
Cohesion: 0.03
Nodes (64): BIOME_NAMES, blockAnims, blockDecor, blockEntities, camera, chat, clock, clouds (+56 more)

### Community 3 - "Keybinds"
Cohesion: 0.06
Nodes (22): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+14 more)

### Community 4 - "fonctionnels.test.js"
Cohesion: 0.08
Nodes (32): CONTAINER_TYPES, findRecipe(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory(), MECHANISM_MODELS (+24 more)

### Community 5 - "synth.js"
Cohesion: 0.14
Nodes (58): birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), lavaSound(), rumbleSound(), smooth() (+50 more)

### Community 6 - "voltite.js"
Cohesion: 0.08
Nodes (57): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+49 more)

### Community 7 - "crafting.js"
Cohesion: 0.05
Nodes (21): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, tickFurnace(), blockDrops(), breakTime(), canHarvest() (+13 more)

### Community 8 - "EntityManager.js"
Cohesion: 0.06
Nodes (52): AMBIENT_CAP, BAT_MAX_Y, biomeSpawns(), canSpawnEliseAt(), canSpawnHostileAt(), canSpawnNetherAt(), canSpawnPassiveAt(), COLD_HOSTILES (+44 more)

### Community 9 - "EntityManager"
Cohesion: 0.07
Nodes (7): directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), makeManager(), makeManager()

### Community 10 - "obtention.test.js"
Cohesion: 0.06
Nodes (36): VERDICT, SEEDS, isShearable(), ENCHANTMENTS, randomBook(), BITE_WINDOW, biteDelay(), catchCategory() (+28 more)

### Community 11 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (40): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+32 more)

### Community 12 - "initAudioAndParticles"
Cohesion: 0.06
Nodes (13): Ambience, AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles() (+5 more)

### Community 13 - "elise-entities.test.js"
Cohesion: 0.06
Nodes (38): BARTER, COUNSEL, rollLoot(), rollVerdict(), MODEL_TYPES, ELISE_BIOME_IDS, ELISE_CIVIL_CAP, ELISE_HOSTILE_CAP (+30 more)

### Community 14 - "BLOCK"
Cohesion: 0.08
Nodes (32): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem() (+24 more)

### Community 15 - "behaviors.js"
Cohesion: 0.06
Nodes (37): CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, WATER_GROW_CHANCE, waterArea(), berryHarvest(), ETERNAL, igniteAt() (+29 more)

### Community 16 - "portalOpening.js"
Cohesion: 0.10
Nodes (20): openFrame(), setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing() (+12 more)

### Community 17 - "constants.js"
Cohesion: 0.08
Nodes (38): dropsOf(), isMature(), matureBonus(), CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y, MIN_Y, DX (+30 more)

### Community 18 - "audio.test.js"
Cohesion: 0.07
Nodes (29): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+21 more)

### Community 19 - "trees.js"
Cohesion: 0.10
Nodes (42): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), acacia(), acajou() (+34 more)

### Community 21 - "InventoryScreen"
Cohesion: 0.12
Nodes (8): describeEnchants(), enchantLabel(), escapeHtml(), InventoryScreen, itemName(), loadList(), saveList(), stackSig()

### Community 22 - "TerrainGenerator.js"
Cohesion: 0.06
Nodes (39): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+31 more)

### Community 23 - "items.js"
Cohesion: 0.08
Nodes (28): LOOT, disposeModel(), BIOME_SPAWNS, SPECIES, VARIANTS, brewResult(), canBrew(), DRINK_TIME (+20 more)

### Community 24 - "items/icons.js"
Cohesion: 0.08
Nodes (41): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+33 more)

### Community 25 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (35): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 26 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 27 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 28 - "blocks.js"
Cohesion: 0.07
Nodes (25): runCommand(), normalize(), iconMask(), BASE_PATTERNS, BLOCK_STYLE, BY_STATE_KEY, CUBE_MODELS, DEFAULT_HOTBAR (+17 more)

### Community 29 - "voltite-machines.js"
Cohesion: 0.09
Nodes (33): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+25 more)

### Community 30 - "mesher.js"
Cohesion: 0.06
Nodes (33): PATTERN, AO_LEVELS, aoTmp, AXIS, BLOCK_BY_KEY_NUM, boxCache, FACE_BOTTOM, FACE_FLAME (+25 more)

### Community 31 - "entity.test.js"
Cohesion: 0.09
Nodes (13): Body, canMergeStacks(), ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+5 more)

### Community 32 - "ai.js"
Cohesion: 0.09
Nodes (9): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, HoverGoal, SwoopGoal, LOOK, MOVE (+1 more)

### Community 33 - "blockReader.js"
Cohesion: 0.10
Nodes (27): blockTop(), DIRS4, IS_LAVA, IS_WATER, LAVA, LIQUID, OPAQUE, SOLID (+19 more)

### Community 34 - "blockIndex"
Cohesion: 0.12
Nodes (18): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), makeWorld(), flatWorld(), makeWorld() (+10 more)

### Community 35 - "Menus.js"
Cohesion: 0.12
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 36 - "hash2D"
Cohesion: 0.14
Nodes (5): bilerp(), NetherGenerator, hash2D(), SimplexNoise, chunk()

### Community 37 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 38 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 39 - "models.js"
Cohesion: 0.08
Nodes (29): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, DEFS, dragon_braise() (+21 more)

### Community 40 - "ParticleSystem"
Cohesion: 0.17
Nodes (3): ParticlePool, ParticleSystem, rnd()

### Community 41 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 42 - "mobilier.js"
Cohesion: 0.09
Nodes (23): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+15 more)

### Community 43 - "commands.js"
Cohesion: 0.09
Nodes (21): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+13 more)

### Community 44 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 45 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 46 - "Hud.js"
Cohesion: 0.11
Nodes (11): iconURL(), MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud (+3 more)

### Community 48 - "rgb"
Cohesion: 0.12
Nodes (28): abeille(), ane(), araignee(), axolotl(), chat(), chauve_souris(), cheval(), chevre() (+20 more)

### Community 49 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 50 - "buildModel"
Cohesion: 0.17
Nodes (15): animateModel(), buildModel(), applyArmor(), grainTexture(), PIECES, disposeHeldItem(), placeInHand(), guardShaders() (+7 more)

### Community 51 - "nature.test.js"
Cohesion: 0.11
Nodes (18): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree(), LEAVES (+10 more)

### Community 52 - "PlayerView"
Cohesion: 0.14
Nodes (8): tintArmor(), tintHeldItem(), ease(), PlayerView, smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 53 - "TerrainGenerator"
Cohesion: 0.12
Nodes (11): smooth(), spline(), TerrainGenerator, generator(), at(), chunk(), key(), at() (+3 more)

### Community 54 - "ChaseGoal"
Cohesion: 0.09
Nodes (7): ChaseGoal, ExplodeGoal, heightOf(), MeleeGoal, RangedGoal, SlimeGoal, widthOf()

### Community 55 - "Goal"
Cohesion: 0.08
Nodes (4): BarterGoal, Goal, IdleLookGoal, SitGoal

### Community 56 - "Arrow.js"
Cohesion: 0.10
Nodes (7): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, aimFireball(), Fireball

### Community 58 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 59 - ".spawnHerd"
Cohesion: 0.14
Nodes (6): canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize(), herdSize(), shouldDespawnHostile()

### Community 60 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 61 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 62 - "weaponAnim.js"
Cohesion: 0.16
Nodes (16): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), Spring (+8 more)

### Community 63 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 64 - "Mob.js"
Cohesion: 0.11
Nodes (11): BreedGoal, GoalSelector, COLD_TINT, FIRE_TINT, FLAME_GEO, FLAME_MAT_A, FLAME_MAT_B, HURT_TINT (+3 more)

### Community 65 - ".tick"
Cohesion: 0.10
Nodes (9): carryItems(), PrimedDynamite, run(), ticks(), run(), run(), run(), run() (+1 more)

### Community 67 - "blocs.js"
Cohesion: 0.15
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 68 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 69 - "portal.js"
Cohesion: 0.17
Nodes (18): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+10 more)

### Community 70 - "isLiquid"
Cohesion: 0.19
Nodes (3): rayBox(), raycastVoxels(), isLiquid()

### Community 71 - "ExplosionFX"
Cohesion: 0.16
Nodes (7): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, rnd()

### Community 72 - "Quality.js"
Cohesion: 0.19
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 73 - "PlayerView.js"
Cohesion: 0.10
Nodes (19): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+11 more)

### Community 74 - "buildGoals"
Cohesion: 0.13
Nodes (6): LurkGoal, offset(), StingGoal, SeekShadeGoal, SwimGoal, buildGoals()

### Community 75 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 76 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), prepareIcon(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 77 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 78 - "three"
Cohesion: 0.19
Nodes (10): three, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 79 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 80 - "mul"
Cohesion: 0.15
Nodes (17): bateau(), boulette_papier(), canard(), cerf(), hippocampe(), joueur(), lapin(), mix() (+9 more)

### Community 81 - "asie.js"
Cohesion: 0.16
Nodes (15): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+7 more)

### Community 84 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 86 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 87 - "heldItem.js"
Cohesion: 0.21
Nodes (14): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+6 more)

### Community 89 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 90 - "world.test.js"
Cohesion: 0.31
Nodes (9): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), blockFromStateKey(), DATA_VERSION (+1 more)

### Community 91 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 92 - "blockAnimations.test.js"
Cohesion: 0.23
Nodes (11): bindBlockAnimations(), BREAK_TIME, easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, PLACE_TIME (+3 more)

### Community 93 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 94 - "dynamite.test.js"
Cohesion: 0.22
Nodes (9): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), MAX_VOXELS, makeWorld(), seeded() (+1 more)

### Community 95 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 96 - "package.json"
Cohesion: 0.18
Nodes (9): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, type, version (+1 more)

### Community 97 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 98 - "buildChunkMesh"
Cohesion: 0.35
Nodes (12): terrainGeometry(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner(), makeBuffer(), paddedIndex() (+4 more)

### Community 99 - "isSolid"
Cohesion: 0.21
Nodes (8): isSolid(), st(), st(), keyAt(), key(), st(), key(), st()

### Community 100 - "specials.js"
Cohesion: 0.29
Nodes (10): findGround(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+2 more)

### Community 101 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 105 - "explosionFX.js"
Cohesion: 0.27
Nodes (6): FIRE_RAMP, fireColor(), KIND, lerp(), shadedCube(), voxelScale()

### Community 106 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 110 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 120 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 121 - "computeBoxes"
Cohesion: 0.32
Nodes (8): rot(), B(), computeBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox(), wirePointing()

### Community 122 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 123 - "pushModel"
Cohesion: 0.29
Nodes (8): pushModel(), pushPotPlant(), pushQuad(), pushTorch(), SAME_MODEL(), wireColor(), wireLinksTo(), wireMask()

### Community 124 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, graph, obsidian, preview, test

### Community 127 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1079 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `BLOCK` to `Player.js`, `withState`, `main.js`, `fonctionnels.test.js`, `voltite.js`, `crafting.js`, `EntityManager.js`, `simulation-hooks.js`, `elise-entities.test.js`, `behaviors.js`, `portalOpening.js`, `constants.js`, `audio.test.js`, `trees.js`, `TerrainGenerator.js`, `items.js`, `blocks-behaviors.js`, `citadelle.js`, `minimap.test.js`, `blocks.js`, `voltite-machines.js`, `mesher.js`, `entity.test.js`, `ai.js`, `blockReader.js`, `nature.test.js`, `EliseGenerator.js`, `EliseCity.js`, `Mob.js`, `blocs.js`, `portal.js`, `asie.js`, `world.test.js`, `blockAnimations.test.js`, `dynamite.test.js`, `NetherGenerator.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Player.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05107252298263534 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `.tick`, `Vehicle`, `main.js`, `ExplosionFX`, `EntityManager.js`, `elise-entities.test.js`, `BLOCK`, `BlockReader`, `Mob`, `items.js`, `Arrow.js`, `.spawnHerd`, `dynamite.test.js`, `entity.test.js`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `withState` be split into smaller, more focused modules?**
  _Cohesion score 0.06140350877192982 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK` to `Player.js`, `withState`, `fonctionnels.test.js`, `voltite.js`, `crafting.js`, `EntityManager.js`, `obtention.test.js`, `simulation-hooks.js`, `behaviors.js`, `portalOpening.js`, `constants.js`, `audio.test.js`, `trees.js`, `TerrainGenerator.js`, `items.js`, `items/icons.js`, `blocks-behaviors.js`, `citadelle.js`, `minimap.test.js`, `blocks.js`, `voltite-machines.js`, `mesher.js`, `entity.test.js`, `blockReader.js`, `mobilier.js`, `commands.js`, `nature.test.js`, `blocs.js`, `fonctionnels.js`, `portal.js`, `PlayerView.js`, `blockDecor.js`, `heldItem.js`, `world.test.js`, `blockAnimations.test.js`, `dynamite.test.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._