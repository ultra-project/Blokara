# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 270 files · ~550,333 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3994 nodes · 11301 edges · 140 communities (110 shown, 30 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 560 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1569e32e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getItem
- elise-entities.test.js
- EntityManager
- PlayerView.js
- simulation-hooks.js
- main.js
- blocks.js
- blockIndex
- TerrainGenerator.js
- EntityManager.js
- Player.js
- synth.js
- audio.test.js
- ParticleSystem
- mesher.js
- BLOCK
- Mob.js
- three
- structures/index.js
- dynamite.test.js
- voltite.js
- portalOpening.js
- hash2D
- Mob
- BlockReader
- items/icons.js
- blocks-behaviors.js
- BLOCK_DEFS
- citadelle.js
- minimap.test.js
- models.js
- InventoryScreen
- trees.js
- voltite-machines.js
- offline.js
- Menus.js
- NetherGenerator
- Keybinds
- Hud.js
- rgb
- Player
- Simulation
- pages.yml
- mobilier.js
- music.js
- vnoise
- withState
- EliseGenerator
- ChunkWriter
- steps
- HoverGoal
- WorldStorage.js
- chestAnimations.js
- commerce.js
- fire.js
- Goal
- t
- InventoryScreen.js
- Blokara
- EnchantTables
- EliseGenerator.js
- ChestAnimations
- EliseCity.js
- LightEngine
- BlockAnimations
- Fireball
- mul
- fonctionnels.js
- Quality.js
- Options.js
- buildGoals
- attelage.js
- blocs.js
- fishing.js
- heldItem.js
- enchantTable.js
- package.json
- commands.js
- itemName
- stations.js
- enchanting.js
- spritePixels
- harness.js
- headPainter
- morts-vivants.js
- portal.js
- TerrainMaterial.js
- DayCycle.js
- blockDecor.js
- Experience
- ChaseGoal
- faune.js
- .updateActions
- FugitiveGoal
- surroundings.js
- retintAll
- TradeScreen.js
- .damage
- .constructor
- Vitals
- steps
- asie.test.js
- Throwables
- blockAnimations.js
- Tutorial
- NetherGenerator.js
- particles.js
- elise-ville.test.js
- specials.js
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- LucineGoal
- PostFX
- Chat
- SignEditor
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- .sample
- BreedGoal
- IdleLookGoal
- PanicGoal
- StriderGoal
- enchantFX.test.js
- enchantFX.js
- Sheet
- SitGoal
- momie
- SurvivalHud.js
- Stats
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
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (140 total, 30 thin omitted)

### Community 0 - "getItem"
Cohesion: 0.04
Nodes (57): CONTAINER_TYPES, tickFurnace(), blockDrops(), breakTime(), canHarvest(), findRecipe(), fuelValue(), harvestDrops() (+49 more)

### Community 1 - "elise-entities.test.js"
Cohesion: 0.04
Nodes (74): BARTER, COUNSEL, LOOT, rollLoot(), VERDICT, animateModel(), buildModel(), disposeModel() (+66 more)

### Community 2 - "EntityManager"
Cohesion: 0.05
Nodes (16): findGround(), directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt() (+8 more)

### Community 3 - "PlayerView.js"
Cohesion: 0.05
Nodes (55): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+47 more)

### Community 4 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (63): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+55 more)

### Community 5 - "main.js"
Cohesion: 0.03
Nodes (70): blockName(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat (+62 more)

### Community 6 - "blocks.js"
Cohesion: 0.05
Nodes (50): events, listeners, canSurvive(), CAN_CAPACITY, COMPOST_FULL, WATER_GROW_CHANCE, waterArea(), igniteAt() (+42 more)

### Community 7 - "blockIndex"
Cohesion: 0.07
Nodes (36): campfireResult(), stepCampfire(), stationOf(), setMachineBlockEntities(), useBlock(), isSolid(), Chunk, makeMesh() (+28 more)

### Community 8 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (55): runCommand(), berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase() (+47 more)

### Community 9 - "EntityManager.js"
Cohesion: 0.05
Nodes (64): supports(), extraOf(), rayBox(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS (+56 more)

### Community 10 - "Player.js"
Cohesion: 0.04
Nodes (52): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), absorbWater(), SMELT_SECONDS (+44 more)

### Community 11 - "synth.js"
Cohesion: 0.14
Nodes (72): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+64 more)

### Community 12 - "audio.test.js"
Cohesion: 0.05
Nodes (27): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+19 more)

### Community 13 - "ParticleSystem"
Cohesion: 0.08
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 14 - "mesher.js"
Cohesion: 0.04
Nodes (68): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BARREL_AXIS (+60 more)

### Community 15 - "BLOCK"
Cohesion: 0.08
Nodes (40): terrainGeometry(), doubleChest(), bindBlockAnimations(), meshOne(), createWaterMaterial(), BLOCK, CHUNK_HEIGHT, CHUNK_SIZE (+32 more)

### Community 16 - "Mob.js"
Cohesion: 0.05
Nodes (50): fleeFrom(), FUGITIVE_REST, FUGITIVE_RUN, carryItems(), LOOK, MeleeGoal, MOVE, SeekShadeGoal (+42 more)

### Community 17 - "three"
Cohesion: 0.07
Nodes (32): three, ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), ALL_TYPES (+24 more)

### Community 18 - "structures/index.js"
Cohesion: 0.07
Nodes (54): mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS (+46 more)

### Community 19 - "dynamite.test.js"
Cohesion: 0.04
Nodes (20): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, Vehicle (+12 more)

### Community 20 - "voltite.js"
Cohesion: 0.08
Nodes (57): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+49 more)

### Community 21 - "portalOpening.js"
Cohesion: 0.09
Nodes (23): demonGrowlSound(), portalFlameSound(), portalOpenSound(), PORTAL_TYPES, setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES (+15 more)

### Community 22 - "hash2D"
Cohesion: 0.06
Nodes (47): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+39 more)

### Community 24 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 25 - "items/icons.js"
Cohesion: 0.08
Nodes (45): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+37 more)

### Community 26 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (35): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 27 - "BLOCK_DEFS"
Cohesion: 0.09
Nodes (29): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem(), ARCHEO, ARCHEO_ITEMS (+21 more)

### Community 28 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 29 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 30 - "models.js"
Cohesion: 0.07
Nodes (36): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+28 more)

### Community 31 - "InventoryScreen"
Cohesion: 0.14
Nodes (5): maxStack(), InventoryScreen, loadList(), same(), saveList()

### Community 32 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 33 - "voltite-machines.js"
Cohesion: 0.08
Nodes (32): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 34 - "offline.js"
Cohesion: 0.12
Nodes (27): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+19 more)

### Community 35 - "Menus.js"
Cohesion: 0.11
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+12 more)

### Community 36 - "NetherGenerator"
Cohesion: 0.12
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 37 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 38 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 39 - "rgb"
Cohesion: 0.11
Nodes (32): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+24 more)

### Community 41 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 42 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 43 - "mobilier.js"
Cohesion: 0.09
Nodes (23): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+15 more)

### Community 44 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 45 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 46 - "withState"
Cohesion: 0.10
Nodes (27): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+19 more)

### Community 47 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), plotsOf()

### Community 48 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 49 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 50 - "HoverGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, SwoopGoal, PaperGoal

### Community 51 - "WorldStorage.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 52 - "chestAnimations.js"
Cohesion: 0.11
Nodes (23): getTerrainMaterial(), _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 53 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 54 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 55 - "Goal"
Cohesion: 0.08
Nodes (4): BarterGoal, CounselGoal, FollowParentGoal, Goal

### Community 56 - "t"
Cohesion: 0.15
Nodes (8): NAME_CHARS, TITLE_CHARS, t(), BookScreen, leatherTexture(), paperTexture(), rng(), NameTagEditor

### Community 57 - "InventoryScreen.js"
Cohesion: 0.19
Nodes (20): takeFurnaceXp(), BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill() (+12 more)

### Community 58 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 59 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 60 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 61 - "ChestAnimations"
Cohesion: 0.15
Nodes (4): tintHeldItem(), animatedContainer(), barrelFrame(), ChestAnimations

### Community 62 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 63 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 64 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 65 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 66 - "mul"
Cohesion: 0.14
Nodes (21): bateau(), boulette_papier(), calmar_luisant(), canard(), hippocampe(), joueur(), mix(), mouton() (+13 more)

### Community 67 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 68 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 69 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 70 - "buildGoals"
Cohesion: 0.12
Nodes (6): LurkGoal, offset(), StingGoal, SwimGoal, WanderGoal, buildGoals()

### Community 71 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 72 - "blocs.js"
Cohesion: 0.15
Nodes (19): currentWorld(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+11 more)

### Community 73 - "fishing.js"
Cohesion: 0.15
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 74 - "heldItem.js"
Cohesion: 0.14
Nodes (18): iconBoxes(), iconCanvas(), iconMask(), isFlatBlockIcon(), MASK_PALETTE, prepareIcon(), blockGeometries(), blockGeos (+10 more)

### Community 75 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 76 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 77 - "commands.js"
Cohesion: 0.13
Nodes (16): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+8 more)

### Community 78 - "itemName"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 79 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 80 - "enchanting.js"
Cohesion: 0.21
Nodes (16): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+8 more)

### Community 81 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 82 - "harness.js"
Cohesion: 0.15
Nodes (14): BOX, box(), buildLabel(), buildSaddle(), canSaddle(), IRON, LEATHER, LEATHER_DARK (+6 more)

### Community 83 - "headPainter"
Cohesion: 0.25
Nodes (18): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), earOf(), gendarme(), greffier() (+10 more)

### Community 84 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 85 - "portal.js"
Cohesion: 0.20
Nodes (17): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+9 more)

### Community 86 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 87 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 88 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 89 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 90 - "ChaseGoal"
Cohesion: 0.15
Nodes (3): ChaseGoal, ExplodeGoal, RangedGoal

### Community 91 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 93 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 94 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 95 - "retintAll"
Cohesion: 0.23
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lum() (+6 more)

### Community 96 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 98 - ".constructor"
Cohesion: 0.19
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 100 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 101 - "asie.test.js"
Cohesion: 0.19
Nodes (10): MAX_BAMBOO_HEIGHT, PATTERNS, at(), cache, census(), chunk(), g, key() (+2 more)

### Community 102 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 103 - "blockAnimations.js"
Cohesion: 0.15
Nodes (12): BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, NEIGHBORS (+4 more)

### Community 105 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 106 - "particles.js"
Cohesion: 0.27
Nodes (5): DEFAULT_CAPACITY, FLAG, SHAPE, rnd(), WaterfallFX

### Community 107 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 108 - "specials.js"
Cohesion: 0.27
Nodes (9): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+1 more)

### Community 112 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 114 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 116 - "SignEditor"
Cohesion: 0.28
Nodes (3): SIGN_CHARS, SIGN_LINES, SignEditor

### Community 124 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 130 - "enchantFX.test.js"
Cohesion: 0.33
Nodes (6): removeGlint(), BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

### Community 131 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 134 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1203 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `getItem`, `Fireball`, `elise-entities.test.js`, `main.js`, `EntityManager.js`, `dynamite.test.js`, `Mob`, `BlockReader`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.0350140056022409 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `getItem`, `elise-entities.test.js`, `enchantFX.test.js`, `simulation-hooks.js`, `main.js`, `blocks.js`, `blockIndex`, `TerrainGenerator.js`, `EntityManager.js`, `Player.js`, `audio.test.js`, `mesher.js`, `Mob.js`, `structures/index.js`, `dynamite.test.js`, `voltite.js`, `portalOpening.js`, `hash2D`, `blocks-behaviors.js`, `BLOCK_DEFS`, `citadelle.js`, `minimap.test.js`, `trees.js`, `voltite-machines.js`, `withState`, `fire.js`, `EliseGenerator.js`, `EliseCity.js`, `blocs.js`, `enchantTable.js`, `enchanting.js`, `morts-vivants.js`, `portal.js`, `asie.test.js`, `NetherGenerator.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `elise-entities.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.041212121212121214 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `getItem`, `elise-entities.test.js`, `enchantFX.test.js`, `PlayerView.js`, `main.js`, `blocks.js`, `EntityManager.js`, `Player.js`, `audio.test.js`, `BLOCK`, `Mob.js`, `dynamite.test.js`, `portalOpening.js`, `BlockReader`, `models.js`, `chestAnimations.js`, `InventoryScreen.js`, `attelage.js`, `fishing.js`, `heldItem.js`, `enchantTable.js`, `package.json`, `harness.js`, `TerrainMaterial.js`, `DayCycle.js`, `blockDecor.js`, `particles.js`, `PostFX`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._