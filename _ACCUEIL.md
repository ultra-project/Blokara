# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 252 files · ~483,302 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3603 nodes · 9992 edges · 143 communities (108 shown, 35 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 477 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7b69f198`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- crafting.js
- EntityManager
- audio.test.js
- items/icons.js
- blockIndex
- EntityManager.js
- main.js
- synth.js
- elise-entities.test.js
- mesher.js
- voltite.js
- BLOCK
- items.js
- hash2D
- structures/index.js
- blocks.js
- portalOpening.js
- behaviors.js
- Mob.js
- blocks-behaviors.js
- BlockReader
- simulation.test.js
- ParticleSystem
- InventoryScreen
- minimap.test.js
- citadelle.js
- trees.js
- blockAnimations.test.js
- ai.js
- Menus.js
- NetherGenerator
- simulation-hooks.js
- Keybinds
- Hud.js
- voltite-machines.js
- World
- pages.yml
- models.js
- Player
- Simulation
- Mob
- music.js
- vnoise
- rgb
- mobilier.js
- Options.js
- ChunkWriter
- steps
- obtention.test.js
- HoverGoal
- PlayerView
- withState
- Goal
- Vitals
- WorldStorage.js
- Blokara
- attelage.js
- fonctionnels.js
- EliseCity.js
- EliseGenerator
- EliseGenerator.js
- dynamite.test.js
- LightEngine
- PlayerView.js
- ItemPreview.js
- InventoryScreen.js
- fishing.js
- Quality.js
- weaponAnim.js
- buildGoals
- package.json
- Vehicle
- blocs.js
- .renderBook
- stations.js
- TerrainMaterial.js
- harness.js
- enchanting.js
- DayCycle.js
- mul
- Experience
- nether.test.js
- commands.js
- Chunk
- ChaseGoal
- Arrow.js
- Fireball.js
- headPainter
- survival.js
- portal.js
- isLiquid
- Options
- pyramid.js
- FugitiveGoal
- heldItem.js
- steps
- .damage
- Throwables
- Tutorial
- mobVoices.js
- player.test.js
- bowModel.js
- elise-ville.test.js
- .constructor
- ItemPreview
- WorkerPool
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- LucineGoal
- ItemEntity
- sleep.js
- PostFX
- Chat
- Surroundings
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BlockEntities
- SleepController
- BreedGoal
- IdleLookGoal
- PanicGoal
- StriderGoal
- momie
- Preparation
- Ambience
- Sheet
- SitGoal
- Stats
- .setBlock
- .landmarkColumn
- .updateTarget
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 110 edges
2. `withState()` - 96 edges
3. `rgb()` - 87 edges
4. `getItem()` - 84 edges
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

## Communities (143 total, 35 thin omitted)

### Community 0 - "crafting.js"
Cohesion: 0.04
Nodes (50): CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, takeFurnaceXp(), tickFurnace(), blockDrops() (+42 more)

### Community 1 - "EntityManager"
Cohesion: 0.04
Nodes (23): findGround(), directionText(), EntityManager, rayBox(), disposeGear(), rollBarter(), rollCounsel(), rollVerdict() (+15 more)

### Community 2 - "audio.test.js"
Cohesion: 0.04
Nodes (32): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+24 more)

### Community 3 - "items/icons.js"
Cohesion: 0.05
Nodes (67): MASKS_OBJETS, SHERD_MOTIFS, BARK, blades(), blockFacePixels(), blockPixel(), cache, cropSprite() (+59 more)

### Community 4 - "blockIndex"
Cohesion: 0.06
Nodes (47): blockIndex(), CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y, MIN_Y, SEA_LEVEL, createGenerator(), getDimension() (+39 more)

### Community 5 - "EntityManager.js"
Cohesion: 0.05
Nodes (63): canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, AMBIENT_CAP, BAT_MAX_Y (+55 more)

### Community 6 - "main.js"
Cohesion: 0.03
Nodes (68): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, camera (+60 more)

### Community 7 - "synth.js"
Cohesion: 0.14
Nodes (64): birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), lavaSound(), rumbleSound(), smooth() (+56 more)

### Community 8 - "elise-entities.test.js"
Cohesion: 0.06
Nodes (49): LOOT, rollLoot(), animateModel(), buildModel(), disposeModel(), MODEL_TYPES, BIOME_SPAWNS, ELISE_BIOME_IDS (+41 more)

### Community 9 - "mesher.js"
Cohesion: 0.05
Nodes (62): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BLOCK_BY_KEY_NUM (+54 more)

### Community 10 - "voltite.js"
Cohesion: 0.07
Nodes (61): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+53 more)

### Community 11 - "BLOCK"
Cohesion: 0.07
Nodes (43): byKey, byKind, DEATH_SAVERS, registerItemUse(), useItem(), ARCHEO, ARCHEO_ITEMS, archeoPick() (+35 more)

### Community 12 - "items.js"
Cohesion: 0.06
Nodes (36): runCommand(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory(), MECHANISM_MODELS, MECHANISMS (+28 more)

### Community 13 - "hash2D"
Cohesion: 0.05
Nodes (47): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+39 more)

### Community 14 - "structures/index.js"
Cohesion: 0.09
Nodes (45): GRAD3, mulberry32(), TEMPLE_EXTENT, TEMPLE_REGION, int(), regionSeed(), KINDS, recorded (+37 more)

### Community 15 - "blocks.js"
Cohesion: 0.06
Nodes (34): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), registerUse() (+26 more)

### Community 16 - "portalOpening.js"
Cohesion: 0.10
Nodes (20): PORTAL_TYPES, setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing() (+12 more)

### Community 17 - "behaviors.js"
Cohesion: 0.07
Nodes (35): blockBroken(), breaks, collisionBoxes(), collisionCache, lookup(), neighborChanged(), neighbors, NONE (+27 more)

### Community 18 - "Mob.js"
Cohesion: 0.07
Nodes (34): GoalSelector, blockTop(), DIRS4, IS_LAVA, IS_WATER, LAVA, LIQUID, SOLID (+26 more)

### Community 19 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (41): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+33 more)

### Community 20 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 21 - "simulation.test.js"
Cohesion: 0.06
Nodes (39): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), lookedAtLiquid() (+31 more)

### Community 22 - "ParticleSystem"
Cohesion: 0.12
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 23 - "InventoryScreen"
Cohesion: 0.13
Nodes (8): countBookshelves(), maxStack(), InventoryScreen, loadList(), same(), saveList(), slotInner(), stackSig()

### Community 24 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 25 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 26 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 27 - "blockAnimations.test.js"
Cohesion: 0.12
Nodes (14): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, easeOutBack(), FALL_STEP, key(), LAND_TIME (+6 more)

### Community 28 - "ai.js"
Cohesion: 0.08
Nodes (19): three, fleeFrom(), FUGITIVE_REST, FUGITIVE_RUN, carryItems(), LOOK, MeleeGoal, MOVE (+11 more)

### Community 29 - "Menus.js"
Cohesion: 0.11
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+12 more)

### Community 30 - "NetherGenerator"
Cohesion: 0.12
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 31 - "simulation-hooks.js"
Cohesion: 0.08
Nodes (28): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+20 more)

### Community 32 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 33 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 34 - "voltite-machines.js"
Cohesion: 0.10
Nodes (27): axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+19 more)

### Community 35 - "World"
Cohesion: 0.12
Nodes (4): isSolid(), makeMesh(), equalBytes(), World

### Community 36 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 37 - "models.js"
Cohesion: 0.08
Nodes (29): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, DEFS, dragon_braise() (+21 more)

### Community 38 - "Player"
Cohesion: 0.11
Nodes (3): jumpFactor(), speedFactor(), Player

### Community 39 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 41 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 42 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 43 - "rgb"
Cohesion: 0.12
Nodes (28): abeille(), ane(), araignee(), axolotl(), chat(), chauve_souris(), cheval(), chevre() (+20 more)

### Community 44 - "mobilier.js"
Cohesion: 0.10
Nodes (21): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+13 more)

### Community 45 - "Options.js"
Cohesion: 0.10
Nodes (14): blockName(), lang, nav, t(), debugLines(), NameTagEditor, DEFAULT_OPTIONS, DIFFICULTIES (+6 more)

### Community 46 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 47 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 48 - "obtention.test.js"
Cohesion: 0.09
Nodes (22): BARTER, COUNSEL, DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+14 more)

### Community 49 - "HoverGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, SwoopGoal, PaperGoal

### Community 50 - "PlayerView"
Cohesion: 0.14
Nodes (8): tintHeldItem(), ease(), PlayerView, smooth(), drawCurve(), holdTremble(), releaseFollow(), stringVibration()

### Community 51 - "withState"
Cohesion: 0.11
Nodes (24): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+16 more)

### Community 52 - "Goal"
Cohesion: 0.08
Nodes (4): BarterGoal, CounselGoal, FollowParentGoal, Goal

### Community 53 - "Vitals"
Cohesion: 0.12
Nodes (3): strengthBonus(), Vitals, player()

### Community 54 - "WorldStorage.js"
Cohesion: 0.15
Nodes (13): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+5 more)

### Community 55 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 56 - "attelage.js"
Cohesion: 0.13
Nodes (18): ENTITY_TICKERS, MOB_INTERACTIONS, canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint() (+10 more)

### Community 57 - "fonctionnels.js"
Cohesion: 0.11
Nodes (15): currentWorld(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held() (+7 more)

### Community 58 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 59 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 60 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 61 - "dynamite.test.js"
Cohesion: 0.12
Nodes (11): TICK, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, makeWorld() (+3 more)

### Community 62 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 63 - "PlayerView.js"
Cohesion: 0.09
Nodes (21): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+13 more)

### Community 64 - "ItemPreview.js"
Cohesion: 0.20
Nodes (12): ALL_TYPES, buildHeldItem(), disposeHeldItem(), placeInHand(), guardShaders(), keep, lightStamp(), warmUp() (+4 more)

### Community 65 - "InventoryScreen.js"
Cohesion: 0.14
Nodes (15): BREW_SECONDS, BREWING, brewResult(), canBrew(), DRINK_TIME, EFFECT_INFO, FUEL_BREWS, INGREDIENTS (+7 more)

### Community 66 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 67 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 68 - "weaponAnim.js"
Cohesion: 0.17
Nodes (15): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), Spring, SWING_KIND (+7 more)

### Community 69 - "buildGoals"
Cohesion: 0.12
Nodes (6): LurkGoal, offset(), StingGoal, SwimGoal, WanderGoal, buildGoals()

### Community 70 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 72 - "blocs.js"
Cohesion: 0.17
Nodes (18): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+10 more)

### Community 73 - ".renderBook"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 74 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 75 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 76 - "harness.js"
Cohesion: 0.15
Nodes (14): BOX, box(), buildLabel(), buildSaddle(), canSaddle(), IRON, LEATHER, LEATHER_DARK (+6 more)

### Community 77 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 78 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 79 - "mul"
Cohesion: 0.15
Nodes (17): bateau(), boulette_papier(), canard(), cerf(), hippocampe(), joueur(), lapin(), mix() (+9 more)

### Community 80 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 81 - "nether.test.js"
Cohesion: 0.14
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 82 - "commands.js"
Cohesion: 0.15
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+6 more)

### Community 83 - "Chunk"
Cohesion: 0.27
Nodes (10): setMachineBlockEntities(), Chunk, makeWorld(), flatWorld(), makeWorld(), makeWorld(), makeWorld(), makeWorld() (+2 more)

### Community 84 - "ChaseGoal"
Cohesion: 0.15
Nodes (3): ChaseGoal, ExplodeGoal, RangedGoal

### Community 85 - "Arrow.js"
Cohesion: 0.17
Nodes (6): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO

### Community 86 - "Fireball.js"
Cohesion: 0.16
Nodes (5): aimFireball(), Fireball, LARGE_FIREBALL, PAPER_BALL, SMALL_FIREBALL

### Community 87 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 88 - "survival.js"
Cohesion: 0.21
Nodes (8): setFishing(), drinkMessage(), initSurvival(), mobXp(), oreXp(), orbTexture(), splitXp(), XpOrbs

### Community 89 - "portal.js"
Cohesion: 0.23
Nodes (14): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+6 more)

### Community 90 - "isLiquid"
Cohesion: 0.21
Nodes (4): pointInBoxes(), rayBox(), raycastVoxels(), isLiquid()

### Community 91 - "Options"
Cohesion: 0.24
Nodes (4): escapeHtml(), loadOptions(), Options, saveOptions()

### Community 92 - "pyramid.js"
Cohesion: 0.18
Nodes (13): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece(), planPyramid() (+5 more)

### Community 93 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 94 - "heldItem.js"
Cohesion: 0.22
Nodes (13): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+5 more)

### Community 95 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 97 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 99 - "mobVoices.js"
Cohesion: 0.29
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), mobVoice(), shape(), vocal() (+3 more)

### Community 100 - "player.test.js"
Cohesion: 0.24
Nodes (7): ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), makePlayer(), platform()

### Community 101 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 102 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 109 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 112 - "sleep.js"
Cohesion: 0.28
Nodes (8): MONSTER_RANGE, bedRespawnSpot(), FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS, standable(), WAKE_FADE

### Community 113 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 115 - "Surroundings"
Cohesion: 0.36
Nodes (3): buildKindTable(), MAX_TORCHES, Surroundings

### Community 123 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 130 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

### Community 132 - "Ambience"
Cohesion: 0.40
Nodes (3): Ambience, noiseBuffer(), shared()

### Community 137 - ".setBlock"
Cohesion: 0.40
Nodes (3): makeField(), place(), place()

### Community 139 - ".updateTarget"
Cohesion: 0.67
Nodes (3): outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1120 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `BLOCK` to `crafting.js`, `audio.test.js`, `blockIndex`, `EntityManager.js`, `main.js`, `elise-entities.test.js`, `mesher.js`, `voltite.js`, `items.js`, `hash2D`, `structures/index.js`, `blocks.js`, `portalOpening.js`, `behaviors.js`, `Mob.js`, `blocks-behaviors.js`, `simulation.test.js`, `minimap.test.js`, `citadelle.js`, `trees.js`, `blockAnimations.test.js`, `ai.js`, `simulation-hooks.js`, `voltite-machines.js`, `obtention.test.js`, `withState`, `EliseCity.js`, `EliseGenerator.js`, `dynamite.test.js`, `blocs.js`, `enchanting.js`, `nether.test.js`, `portal.js`, `pyramid.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `crafting.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03821782178217822 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `EntityManager.js`, `main.js`, `Vehicle`, `elise-entities.test.js`, `BLOCK`, `items.js`, `BlockReader`, `Arrow.js`, `Fireball.js`, `.die`, `ai.js`, `dynamite.test.js`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `EntityManager` be split into smaller, more focused modules?**
  _Cohesion score 0.041237113402061855 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK` to `crafting.js`, `audio.test.js`, `items/icons.js`, `blockIndex`, `EntityManager.js`, `mesher.js`, `voltite.js`, `items.js`, `hash2D`, `structures/index.js`, `blocks.js`, `portalOpening.js`, `behaviors.js`, `Mob.js`, `blocks-behaviors.js`, `simulation.test.js`, `minimap.test.js`, `citadelle.js`, `trees.js`, `blockAnimations.test.js`, `ai.js`, `simulation-hooks.js`, `voltite-machines.js`, `mobilier.js`, `Options.js`, `obtention.test.js`, `WorldStorage.js`, `attelage.js`, `fonctionnels.js`, `dynamite.test.js`, `PlayerView.js`, `fishing.js`, `blocs.js`, `stations.js`, `enchanting.js`, `nether.test.js`, `portal.js`, `heldItem.js`, `sleep.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._