# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 281 files · ~573,834 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4181 nodes · 11848 edges · 165 communities (116 shown, 49 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 594 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2d1d4f3b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BLOCK
- EntityManager.js
- TerrainGenerator.js
- getItem
- synth.js
- ParticleSystem
- main.js
- Player.js
- Mob.js
- events.js
- portalOpening.js
- Keybinds
- enchantTable.js
- treeFall.js
- voltite.js
- NetherGenerator.js
- audio/index.js
- blocks-behaviors.js
- behaviors.js
- items/icons.js
- mesher.js
- mulberry32
- structures/index.js
- models.js
- EntityManager
- voltite-machines.js
- InventoryScreen
- withState
- introWater.js
- Menus.js
- trees.js
- rgb
- chestAnimations.js
- Hud.js
- Simulation
- pages.yml
- simulation-hooks.js
- explosionFX.js
- mul
- biomes.test.js
- PlayerView.js
- minimap.test.js
- obtention.test.js
- audio.test.js
- music.js
- ChaseGoal
- mobilier.js
- vnoise
- attelage.js
- AvatarPreview.js
- steps
- HoverGoal
- World
- commerce.js
- t
- fire.js
- Player
- Goal
- sleep.js
- blockIndex
- blocks.js
- buildGoals
- offline.js
- .spawnNether
- enchanting.js
- weaponAnim.js
- LightEngine
- Blokara
- EliseGenerator.js
- headPainter
- fonctionnels.js
- illageois.js
- BlockAnimations
- EliseGenerator
- blocs.js
- stations.js
- fishing.js
- Quality.js
- PlayerView
- package.json
- Mob
- commands.js
- itemName
- Vitals
- spritePixels
- TerrainMaterial.js
- EliseCity.js
- Vehicle
- InventoryScreen.js
- morts-vivants.js
- ChestAnimations
- DayCycle.js
- BookScreen
- Experience
- blockDecor.js
- ChunkWriter
- BlockReader
- harness.js
- heldItem.js
- WorldStorage
- buildChunkMesh
- blockAnimations.test.js
- FugitiveGoal
- .tick
- faune.js
- survival.js
- surroundings.js
- steps
- Throwables
- isLiquid
- elise-ville.test.js
- .damage
- isSolid
- GoalSelector
- PrimedDynamite
- .constructor
- bowModel.js
- Fireball
- ItemPreview
- WorkerPool
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- LucineGoal
- Arrow
- Body
- ItemEntity
- PostFX
- Chat
- Minimap
- water.test.js
- pushModel
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BlockEntities
- BreedGoal
- IdleLookGoal
- VexGoal
- PanicGoal
- StriderGoal
- WanderGoal
- Preparation
- enchantFX.js
- .cityColumn
- FollowParentGoal
- .render
- Sheet
- momie
- vacheFroide
- .updateTarget
- pushChest
- .landmarkColumn
- .onRightPress
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 120 edges
2. `EntityManager` - 116 edges
3. `withState()` - 101 edges
4. `BLOCK` - 94 edges
5. `getItem()` - 91 edges
6. `BLOCK_DEFS` - 89 edges
7. `ParticleSystem` - 85 edges
8. `vnoise()` - 83 edges
9. `blockIndex()` - 74 edges
10. `rnd()` - 72 edges

## Surprising Connections (you probably didn't know these)
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (165 total, 49 thin omitted)

### Community 0 - "BLOCK"
Cohesion: 0.04
Nodes (85): CONTAINER_TYPES, tickFurnace(), runCommand(), blockDrops(), findRecipe(), smeltResult(), campfireResult(), stepCampfire() (+77 more)

### Community 1 - "EntityManager.js"
Cohesion: 0.04
Nodes (87): findGround(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, MODEL_TYPES (+79 more)

### Community 2 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (70): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+62 more)

### Community 3 - "getItem"
Cohesion: 0.06
Nodes (60): three, canSaddle(), LOOT, animateModel(), buildModel(), disposeModel(), BIOME_SPAWNS, ALL_TYPES (+52 more)

### Community 4 - "synth.js"
Cohesion: 0.12
Nodes (85): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+77 more)

### Community 5 - "ParticleSystem"
Cohesion: 0.07
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 6 - "main.js"
Cohesion: 0.03
Nodes (75): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, chestAnims (+67 more)

### Community 7 - "Player.js"
Cohesion: 0.03
Nodes (41): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), breakTime(), canHarvest(), fuelValue() (+33 more)

### Community 8 - "Mob.js"
Cohesion: 0.04
Nodes (62): FUGITIVE_REST, FUGITIVE_RUN, CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, carryItems(), LOOK (+54 more)

### Community 9 - "events.js"
Cohesion: 0.05
Nodes (53): RIDEABLE, events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse() (+45 more)

### Community 10 - "portalOpening.js"
Cohesion: 0.07
Nodes (38): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+30 more)

### Community 11 - "Keybinds"
Cohesion: 0.06
Nodes (22): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+14 more)

### Community 12 - "enchantTable.js"
Cohesion: 0.07
Nodes (38): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+30 more)

### Community 13 - "treeFall.js"
Cohesion: 0.07
Nodes (30): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+22 more)

### Community 14 - "voltite.js"
Cohesion: 0.07
Nodes (54): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+46 more)

### Community 15 - "NetherGenerator.js"
Cohesion: 0.07
Nodes (17): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+9 more)

### Community 16 - "audio/index.js"
Cohesion: 0.06
Nodes (16): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+8 more)

### Community 17 - "blocks-behaviors.js"
Cohesion: 0.07
Nodes (44): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+36 more)

### Community 18 - "behaviors.js"
Cohesion: 0.05
Nodes (46): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), CROPS (+38 more)

### Community 19 - "items/icons.js"
Cohesion: 0.08
Nodes (46): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+38 more)

### Community 20 - "mesher.js"
Cohesion: 0.05
Nodes (45): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BLOCK_BY_KEY_NUM (+37 more)

### Community 21 - "mulberry32"
Cohesion: 0.14
Nodes (41): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+33 more)

### Community 22 - "structures/index.js"
Cohesion: 0.07
Nodes (40): TEMPLE_EXTENT, TEMPLE_REGION, LOOSE, KINDS, recorded, SURFACE_KINDS, crowded(), CRYPT (+32 more)

### Community 23 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+35 more)

### Community 24 - "EntityManager"
Cohesion: 0.07
Nodes (10): EntityManager, rayBox(), makeManager(), makeManager(), makeManager(), seeded(), makeManager(), makeManager() (+2 more)

### Community 25 - "voltite-machines.js"
Cohesion: 0.10
Nodes (33): inputPower(), isConductor(), axisOf(), blockEntities(), bulbTick(), comparatorOutput(), comparatorRear(), containerAt() (+25 more)

### Community 26 - "InventoryScreen"
Cohesion: 0.14
Nodes (5): maxStack(), InventoryScreen, loadList(), same(), saveList()

### Community 27 - "withState"
Cohesion: 0.09
Nodes (33): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+25 more)

### Community 28 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 29 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 30 - "trees.js"
Cohesion: 0.15
Nodes (34): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+26 more)

### Community 31 - "rgb"
Cohesion: 0.11
Nodes (33): abeille(), ane(), axolotl(), chat(), chauve_souris(), cheval(), cheval_squelette(), chevre() (+25 more)

### Community 32 - "chestAnimations.js"
Cohesion: 0.10
Nodes (25): getTerrainMaterial(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING (+17 more)

### Community 33 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 34 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 35 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 36 - "simulation-hooks.js"
Cohesion: 0.09
Nodes (25): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), context, dropsOf() (+17 more)

### Community 37 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 38 - "mul"
Cohesion: 0.12
Nodes (31): araignee(), araignee_venimeuse(), bateau(), boulette_papier(), calmar_luisant(), canard(), cerf(), cheval_zombie() (+23 more)

### Community 39 - "biomes.test.js"
Cohesion: 0.09
Nodes (24): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), sameBase(), SEA_LEVEL (+16 more)

### Community 40 - "PlayerView.js"
Cohesion: 0.07
Nodes (27): BOW_FULL, CROSSBOW_LOAD, tintArmor(), tintHeldItem(), _a, _b, BOW3_AIM_Q, BOW3_REST_Q (+19 more)

### Community 41 - "minimap.test.js"
Cohesion: 0.13
Nodes (15): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+7 more)

### Community 42 - "obtention.test.js"
Cohesion: 0.09
Nodes (23): directionText(), BARTER, COUNSEL, rollBarter(), rollCounsel(), rollLoot(), rollVerdict(), VERDICT (+15 more)

### Community 43 - "audio.test.js"
Cohesion: 0.10
Nodes (20): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+12 more)

### Community 44 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 45 - "ChaseGoal"
Cohesion: 0.08
Nodes (7): ChaseGoal, ExplodeGoal, heightOf(), ConjureGoal, RangedGoal, SlimeGoal, widthOf()

### Community 46 - "mobilier.js"
Cohesion: 0.10
Nodes (22): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+14 more)

### Community 47 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+20 more)

### Community 48 - "attelage.js"
Cohesion: 0.11
Nodes (17): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+9 more)

### Community 49 - "AvatarPreview.js"
Cohesion: 0.14
Nodes (17): buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), removeGlint() (+9 more)

### Community 50 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 51 - "HoverGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, SwoopGoal, PaperGoal

### Community 52 - "World"
Cohesion: 0.15
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 53 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 54 - "t"
Cohesion: 0.13
Nodes (12): LEVEL_KEYS, blockName(), t(), debugLines(), SIGN_CHARS, SIGN_LINES, SignEditor, LEVEL_NAMES (+4 more)

### Community 55 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 57 - "Goal"
Cohesion: 0.08
Nodes (4): BarterGoal, CounselGoal, Goal, SeekShadeGoal

### Community 58 - "sleep.js"
Cohesion: 0.12
Nodes (17): canSleepAt(), dayTicks(), MONSTER_RANGE, monsterNear(), nextMorning(), plantLight(), say(), useBed() (+9 more)

### Community 59 - "blockIndex"
Cohesion: 0.21
Nodes (15): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld() (+7 more)

### Community 60 - "blocks.js"
Cohesion: 0.16
Nodes (15): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS, BLOCK_BY_KEY (+7 more)

### Community 61 - "buildGoals"
Cohesion: 0.11
Nodes (9): Faune marine, Faune réelle, LaserGoal, LurkGoal, offset(), StingGoal, SitGoal, SwimGoal (+1 more)

### Community 62 - "offline.js"
Cohesion: 0.19
Nodes (17): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+9 more)

### Community 63 - ".spawnNether"
Cohesion: 0.13
Nodes (6): canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize(), lavaSurfaceY(), netherGroupSize()

### Community 64 - "enchanting.js"
Cohesion: 0.17
Nodes (20): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), compatible(), countBookshelves(), describeEnchants() (+12 more)

### Community 65 - "weaponAnim.js"
Cohesion: 0.17
Nodes (17): CAM, drawCurve(), FP, holdTremble(), IMPACT_T, impactTime(), releaseFollow(), sampleTrack() (+9 more)

### Community 66 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 67 - "Blokara"
Cohesion: 0.09
Nodes (21): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+13 more)

### Community 68 - "EliseGenerator.js"
Cohesion: 0.10
Nodes (20): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+12 more)

### Community 70 - "headPainter"
Cohesion: 0.21
Nodes (22): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), earOf() (+14 more)

### Community 71 - "fonctionnels.js"
Cohesion: 0.12
Nodes (13): addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem() (+5 more)

### Community 72 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 73 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 74 - "EliseGenerator"
Cohesion: 0.15
Nodes (3): EliseGenerator, hash3(), reader()

### Community 75 - "blocs.js"
Cohesion: 0.15
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 76 - "stations.js"
Cohesion: 0.17
Nodes (19): matches(), shapedMatch(), bookCost(), ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts() (+11 more)

### Community 77 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 78 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 79 - "PlayerView"
Cohesion: 0.19
Nodes (3): ease(), isRummaged(), PlayerView

### Community 80 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 82 - "commands.js"
Cohesion: 0.13
Nodes (16): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+8 more)

### Community 83 - "itemName"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 85 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 86 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 87 - "EliseCity.js"
Cohesion: 0.19
Nodes (18): AWNINGS, blockColumn(), boxColumn(), courtyard(), FACADES, FLOWERS, GLASS, haussBuilding() (+10 more)

### Community 89 - "InventoryScreen.js"
Cohesion: 0.23
Nodes (15): takeFurnaceXp(), FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+7 more)

### Community 90 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 92 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 93 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 94 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 95 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 98 - "harness.js"
Cohesion: 0.17
Nodes (12): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+4 more)

### Community 99 - "heldItem.js"
Cohesion: 0.18
Nodes (15): iconBoxes(), iconCanvas(), isFlatBlockIcon(), prepareIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh() (+7 more)

### Community 100 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 101 - "buildChunkMesh"
Cohesion: 0.26
Nodes (16): terrainGeometry(), meshOne(), buildTreeMesh(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner() (+8 more)

### Community 102 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 103 - "FugitiveGoal"
Cohesion: 0.17
Nodes (4): Élise : des raisons d'y aller, BossGoal, fleeFrom(), FugitiveGoal

### Community 104 - ".tick"
Cohesion: 0.13
Nodes (10): extraOf(), run(), run(), run(), ticks(), run(), run(), run() (+2 more)

### Community 105 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 106 - "survival.js"
Cohesion: 0.22
Nodes (8): setFishing(), drinkMessage(), setSimulationContext(), initSurvival(), mobXp(), oreXp(), orbTexture(), XpOrbs

### Community 107 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 108 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 109 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 110 - "isLiquid"
Cohesion: 0.29
Nodes (3): rayBox(), raycastVoxels(), isLiquid()

### Community 111 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 113 - "isSolid"
Cohesion: 0.21
Nodes (8): isSolid(), st(), st(), keyAt(), key(), st(), key(), st()

### Community 117 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 128 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 131 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 132 - "pushModel"
Cohesion: 0.28
Nodes (9): pushFire(), pushModel(), pushPotPlant(), pushQuad(), pushTorch(), SAME_MODEL(), wireColor(), wireLinksTo() (+1 more)

### Community 140 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 150 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 151 - ".cityColumn"
Cohesion: 0.33
Nodes (5): districtOf(), floorDiv(), isBoulevard(), streetColumn(), plotsOf()

### Community 155 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 156 - "vacheFroide"
Cohesion: 0.40
Nodes (5): vache(), vache_champignon(), vacheChaude(), vacheFroide(), vacheTemperee()

### Community 157 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 158 - "pushChest"
Cohesion: 0.40
Nodes (4): chestPartner(), chestStyle(), JOIN_CODE(), pushChest()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1256 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **49 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `BLOCK` to `EntityManager.js`, `TerrainGenerator.js`, `getItem`, `water.test.js`, `main.js`, `Player.js`, `Mob.js`, `events.js`, `portalOpening.js`, `enchantTable.js`, `treeFall.js`, `voltite.js`, `NetherGenerator.js`, `blocks-behaviors.js`, `behaviors.js`, `mesher.js`, `mulberry32`, `structures/index.js`, `voltite-machines.js`, `withState`, `trees.js`, `chestAnimations.js`, `simulation-hooks.js`, `biomes.test.js`, `minimap.test.js`, `obtention.test.js`, `audio.test.js`, `fire.js`, `blocks.js`, `enchanting.js`, `EliseGenerator.js`, `illageois.js`, `blocs.js`, `EliseCity.js`, `morts-vivants.js`, `blockAnimations.test.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.042647674905739424 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK` to `EntityManager.js`, `TerrainGenerator.js`, `getItem`, `Player.js`, `Mob.js`, `events.js`, `portalOpening.js`, `enchantTable.js`, `treeFall.js`, `voltite.js`, `NetherGenerator.js`, `audio/index.js`, `blocks-behaviors.js`, `behaviors.js`, `items/icons.js`, `mesher.js`, `mulberry32`, `structures/index.js`, `voltite-machines.js`, `trees.js`, `chestAnimations.js`, `simulation-hooks.js`, `biomes.test.js`, `PlayerView.js`, `minimap.test.js`, `obtention.test.js`, `audio.test.js`, `mobilier.js`, `attelage.js`, `fire.js`, `sleep.js`, `blocks.js`, `enchanting.js`, `fonctionnels.js`, `illageois.js`, `blocs.js`, `stations.js`, `fishing.js`, `commands.js`, `morts-vivants.js`, `blockDecor.js`, `heldItem.js`, `blockAnimations.test.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.036017669045191984 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `.die`, `EntityManager.js`, `BlockReader`, `getItem`, `.interact`, `explosionFX.js`, `main.js`, `.tick`, `events.js`, `Mob.js`, `obtention.test.js`, `PrimedDynamite`, `Fireball`, `Vehicle`, `Arrow`, `.spawnNether`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._