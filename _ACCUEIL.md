# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 290 files · ~610,482 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4411 nodes · 12559 edges · 136 communities (114 shown, 22 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 632 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1240a3a0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- EntityManager.js
- synth.js
- Player.js
- ParticleSystem
- simulation-hooks.js
- EntityManager
- main.js
- behaviors.js
- getItem
- BLOCK
- audio.test.js
- blockIndex
- elise-entities.test.js
- mesher.js
- Keybinds
- fonctionnels.test.js
- events.js
- Mob
- portalOpening.js
- constants.js
- PlayerView.js
- EliseGenerator.js
- Goal
- crafting.js
- InventoryScreen
- Vehicle.js
- items/icons.js
- three
- voltite.js
- NetherGenerator.js
- World
- models.js
- blocks-behaviors.js
- citadelle.js
- biomes.test.js
- voltite-machines.js
- workbenchAnimations.js
- withState
- buildModel
- introWater.js
- trees.js
- Blokara
- attelage.test.js
- Menus.js
- Hud.js
- offline.js
- TreeFalls
- structures/index.js
- chestAnimations.js
- pages.yml
- explosionFX.js
- treeFall.js
- InventoryScreen.js
- EliseGenerator
- Simulation
- blocs.test.js
- rgb
- blocks.js
- music.js
- mul
- commands.js
- PlayerView
- LightEngine
- ChunkWriter
- steps
- vnoise
- frame
- commerce.js
- fire.js
- enchantTable.js
- PoleSlideFX
- EnchantTables
- t
- spritePixels
- features/vegetation.js
- illageois.js
- profondeurs.js
- BlockAnimations
- Fireball
- flowerSprites.js
- ChestAnimations
- blockDecor.js
- Player
- particles.js
- package.json
- obtention.test.js
- headPainter
- TerrainMaterial.js
- enchanting.js
- morts-vivants.js
- portal.js
- DayCycle.js
- AvoidPlayerGoal
- enchantGlint.js
- BlockReader
- BookScreen
- Experience
- WorldStorage
- blockAnimations.test.js
- buildChunkMesh
- pyramid.js
- faune.js
- retintAll
- objets-lot5.test.js
- emitPower
- surroundings.js
- heldItem.js
- steps
- glow
- Throwables
- WorldMap
- WorkerPool
- GoHomeGoal
- LucineGoal
- .constructor
- PostFX
- Minimap
- SignEditor
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- Atlas
- .get
- Preparation
- enchantFX.js
- .updateTarget
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh
- equalBytes

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 124 edges
2. `EntityManager` - 118 edges
3. `ParticleSystem` - 104 edges
4. `withState()` - 103 edges
5. `BLOCK` - 98 edges
6. `BLOCK_DEFS` - 94 edges
7. `getItem()` - 93 edges
8. `vnoise()` - 88 edges
9. `rnd()` - 88 edges
10. `noise()` - 82 edges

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

## Communities (136 total, 22 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (60): Faune marine, Faune réelle, airBox(), BarterGoal, ChaseGoal, CounselGoal, ExplodeGoal, floorBelow() (+52 more)

### Community 1 - "EntityManager.js"
Cohesion: 0.04
Nodes (83): findGround(), extraOf(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+75 more)

### Community 2 - "synth.js"
Cohesion: 0.11
Nodes (95): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+87 more)

### Community 3 - "Player.js"
Cohesion: 0.04
Nodes (49): armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), ignoresWear(), miningMultiplier(), useItem(), BREW_SECONDS (+41 more)

### Community 4 - "ParticleSystem"
Cohesion: 0.07
Nodes (3): hexRgb(), ParticleSystem, rnd()

### Community 5 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (64): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+56 more)

### Community 6 - "EntityManager"
Cohesion: 0.04
Nodes (16): directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), chunkRoll() (+8 more)

### Community 7 - "main.js"
Cohesion: 0.03
Nodes (72): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, chestAnims (+64 more)

### Community 8 - "behaviors.js"
Cohesion: 0.04
Nodes (54): CONTAINER_TYPES, paintingMotif(), AMETHYST_STAGES, blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), MECHANISM_MODELS (+46 more)

### Community 9 - "getItem"
Cohesion: 0.07
Nodes (42): canSaddle(), animateModel(), disposeModel(), SPECIES, VARIANTS, clearShots(), MAX_BAMBOO_HEIGHT, iconMask() (+34 more)

### Community 10 - "BLOCK"
Cohesion: 0.05
Nodes (42): randomBook(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+34 more)

### Community 11 - "audio.test.js"
Cohesion: 0.05
Nodes (25): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+17 more)

### Community 12 - "blockIndex"
Cohesion: 0.06
Nodes (51): blockIndex(), decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), AQUIFER_CELL, aquiferAt() (+43 more)

### Community 13 - "elise-entities.test.js"
Cohesion: 0.04
Nodes (51): BARTER, COUNSEL, LOOT, rollLoot(), MODEL_TYPES, BIOME_SPAWNS, ELISE_BIOME_IDS, ELISE_CIVIL_CAP (+43 more)

### Community 14 - "mesher.js"
Cohesion: 0.04
Nodes (66): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BLOCK_BY_KEY_NUM (+58 more)

### Community 15 - "Keybinds"
Cohesion: 0.06
Nodes (22): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+14 more)

### Community 16 - "fonctionnels.test.js"
Cohesion: 0.05
Nodes (42): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace(), currentWorld() (+34 more)

### Community 17 - "events.js"
Cohesion: 0.06
Nodes (44): events, listeners, BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), boxes() (+36 more)

### Community 18 - "Mob"
Cohesion: 0.05
Nodes (15): BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER, LEATHER_DARK (+7 more)

### Community 19 - "portalOpening.js"
Cohesion: 0.09
Nodes (28): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), portalBlastSound(), portalDroneSound(), portalFlameSound(), portalOpenSound() (+20 more)

### Community 20 - "constants.js"
Cohesion: 0.09
Nodes (40): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), CANOPY, canPreview() (+32 more)

### Community 21 - "PlayerView.js"
Cohesion: 0.06
Nodes (49): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+41 more)

### Community 22 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (50): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf(), DISTRICTS (+42 more)

### Community 23 - "Goal"
Cohesion: 0.04
Nodes (7): BreedGoal, FlyGoal, Goal, IdleLookGoal, StriderGoal, TemptGoal, WanderGoal

### Community 24 - "crafting.js"
Cohesion: 0.05
Nodes (14): blockDrops(), breakTime(), canHarvest(), findRecipe(), harvestDrops(), loot, matches(), RECIPES (+6 more)

### Community 25 - "InventoryScreen"
Cohesion: 0.11
Nodes (11): fuelValue(), itemsInCategory(), iconURL(), fitsSlot(), icon(), escapeHtml(), InventoryScreen, itemName() (+3 more)

### Community 26 - "Vehicle.js"
Cohesion: 0.06
Nodes (16): IS_WATER, Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp() (+8 more)

### Community 27 - "items/icons.js"
Cohesion: 0.09
Nodes (44): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+36 more)

### Community 28 - "three"
Cohesion: 0.08
Nodes (33): three, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA (+25 more)

### Community 29 - "voltite.js"
Cohesion: 0.09
Nodes (42): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+34 more)

### Community 30 - "NetherGenerator.js"
Cohesion: 0.08
Nodes (16): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+8 more)

### Community 31 - "World"
Cohesion: 0.12
Nodes (15): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), World, makeWorld(), flatWorld() (+7 more)

### Community 32 - "models.js"
Cohesion: 0.06
Nodes (40): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+32 more)

### Community 33 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 34 - "citadelle.js"
Cohesion: 0.15
Nodes (36): GRAD3, regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony() (+28 more)

### Community 35 - "biomes.test.js"
Cohesion: 0.07
Nodes (27): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+19 more)

### Community 36 - "voltite-machines.js"
Cohesion: 0.08
Nodes (35): lookFacing(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), comparatorOutput(), containerAt() (+27 more)

### Community 37 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (19): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes() (+11 more)

### Community 38 - "withState"
Cohesion: 0.08
Nodes (35): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+27 more)

### Community 39 - "buildModel"
Cohesion: 0.12
Nodes (18): buildModel(), ALL_TYPES, ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), buildHeldItem() (+10 more)

### Community 40 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 41 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 42 - "Blokara"
Cohesion: 0.06
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 43 - "attelage.test.js"
Cohesion: 0.10
Nodes (28): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+20 more)

### Community 44 - "Menus.js"
Cohesion: 0.10
Nodes (19): quitToTitle(), showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml() (+11 more)

### Community 45 - "Hud.js"
Cohesion: 0.08
Nodes (17): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+9 more)

### Community 46 - "offline.js"
Cohesion: 0.12
Nodes (27): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+19 more)

### Community 47 - "TreeFalls"
Cohesion: 0.15
Nodes (6): getTerrainMaterial(), octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 48 - "structures/index.js"
Cohesion: 0.13
Nodes (30): mulberry32(), int(), KINDS, recorded, SURFACE_KINDS, nearVillage(), planQuarry(), planShaft() (+22 more)

### Community 49 - "chestAnimations.js"
Cohesion: 0.10
Nodes (24): _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+16 more)

### Community 50 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 51 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 52 - "treeFall.js"
Cohesion: 0.09
Nodes (25): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+17 more)

### Community 53 - "InventoryScreen.js"
Cohesion: 0.14
Nodes (24): takeFurnaceXp(), LOOT_BLOCKS, FUEL_BREWS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems() (+16 more)

### Community 54 - "EliseGenerator"
Cohesion: 0.11
Nodes (8): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), get(), plotsOf(), topY()

### Community 55 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 56 - "blocs.test.js"
Cohesion: 0.10
Nodes (22): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+14 more)

### Community 57 - "rgb"
Cohesion: 0.12
Nodes (30): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+22 more)

### Community 58 - "blocks.js"
Cohesion: 0.10
Nodes (20): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, BASE_PATTERNS, BASES, BY_STATE_KEY (+12 more)

### Community 59 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 60 - "mul"
Cohesion: 0.10
Nodes (29): bateau(), boulette_papier(), calmar_luisant(), canard(), clapet(), earOf(), guetteur(), hippocampe() (+21 more)

### Community 61 - "commands.js"
Cohesion: 0.10
Nodes (18): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+10 more)

### Community 62 - "PlayerView"
Cohesion: 0.16
Nodes (8): tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow(), stringVibration()

### Community 63 - "LightEngine"
Cohesion: 0.12
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 64 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 65 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 66 - "vnoise"
Cohesion: 0.09
Nodes (27): arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cochon(), cochonGarrigue(), cochonLaineux() (+19 more)

### Community 67 - "frame"
Cohesion: 0.13
Nodes (18): blockName(), applyQuality(), applyRenderDistance(), debugLines(), frame(), options, qualityLevel(), updateFog() (+10 more)

### Community 68 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 69 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 70 - "enchantTable.js"
Cohesion: 0.17
Nodes (24): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+16 more)

### Community 71 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 72 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 73 - "t"
Cohesion: 0.15
Nodes (9): NAME_CHARS, LEVEL_KEYS, t(), NameTagEditor, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng() (+1 more)

### Community 74 - "spritePixels"
Cohesion: 0.20
Nodes (17): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+9 more)

### Community 75 - "features/vegetation.js"
Cohesion: 0.09
Nodes (21): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, FANS, FLOWERS (+13 more)

### Community 76 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 77 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 78 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 79 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 80 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 81 - "ChestAnimations"
Cohesion: 0.18
Nodes (3): disposeHeldItem(), animatedContainer(), ChestAnimations

### Community 82 - "blockDecor.js"
Cohesion: 0.15
Nodes (14): iconCanvas(), prepareIcon(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas() (+6 more)

### Community 84 - "particles.js"
Cohesion: 0.15
Nodes (8): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), ParticlePool, SHAPE, rnd(), WaterfallFX

### Community 85 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 86 - "obtention.test.js"
Cohesion: 0.12
Nodes (15): VERDICT, isShearable(), ENCHANTMENTS, BREWING, createGenerator(), DIMENSIONS, ELISE_LOOT_TABLES, CREATIVE_ONLY (+7 more)

### Community 87 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 88 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 89 - "enchanting.js"
Cohesion: 0.20
Nodes (16): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+8 more)

### Community 90 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 91 - "portal.js"
Cohesion: 0.20
Nodes (17): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+9 more)

### Community 92 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 93 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 94 - "enchantGlint.js"
Cohesion: 0.17
Nodes (9): ItemEntity, round2(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), removeGlint(), uniforms (+1 more)

### Community 96 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 97 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 98 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 99 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 100 - "buildChunkMesh"
Cohesion: 0.26
Nodes (16): meshOne(), buildTreeMesh(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner() (+8 more)

### Community 101 - "pyramid.js"
Cohesion: 0.17
Nodes (13): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece(), planPyramid() (+5 more)

### Community 102 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 103 - "retintAll"
Cohesion: 0.21
Nodes (15): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard(), groinard_barbare(), lepisme(), lum() (+7 more)

### Community 104 - "objets-lot5.test.js"
Cohesion: 0.20
Nodes (10): DEATH_SAVERS, ARCHEO, ARCHEO_ITEMS, archeoPick(), brush(), BRUSH_STROKES, def(), HORN_COOLDOWN (+2 more)

### Community 105 - "emitPower"
Cohesion: 0.27
Nodes (15): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+7 more)

### Community 106 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 107 - "heldItem.js"
Cohesion: 0.22
Nodes (13): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+5 more)

### Community 108 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 109 - "glow"
Cohesion: 0.18
Nodes (13): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+5 more)

### Community 110 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 118 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 120 - "SignEditor"
Cohesion: 0.28
Nodes (3): SIGN_CHARS, SIGN_LINES, SignEditor

### Community 125 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 129 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 130 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1323 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `EntityManager.js`, `Player.js`, `simulation-hooks.js`, `main.js`, `behaviors.js`, `getItem`, `audio.test.js`, `blockIndex`, `elise-entities.test.js`, `mesher.js`, `fonctionnels.test.js`, `events.js`, `portalOpening.js`, `constants.js`, `EliseGenerator.js`, `crafting.js`, `three`, `voltite.js`, `NetherGenerator.js`, `blocks-behaviors.js`, `citadelle.js`, `biomes.test.js`, `voltite-machines.js`, `workbenchAnimations.js`, `withState`, `trees.js`, `attelage.test.js`, `structures/index.js`, `chestAnimations.js`, `treeFall.js`, `blocs.test.js`, `blocks.js`, `fire.js`, `enchantTable.js`, `features/vegetation.js`, `illageois.js`, `profondeurs.js`, `enchanting.js`, `morts-vivants.js`, `portal.js`, `blockAnimations.test.js`, `pyramid.js`, `objets-lot5.test.js`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.01852216748768473 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK` to `EntityManager.js`, `Player.js`, `simulation-hooks.js`, `behaviors.js`, `getItem`, `audio.test.js`, `blockIndex`, `mesher.js`, `fonctionnels.test.js`, `events.js`, `portalOpening.js`, `constants.js`, `PlayerView.js`, `crafting.js`, `Vehicle.js`, `items/icons.js`, `three`, `voltite.js`, `NetherGenerator.js`, `blocks-behaviors.js`, `citadelle.js`, `biomes.test.js`, `voltite-machines.js`, `workbenchAnimations.js`, `trees.js`, `attelage.test.js`, `chestAnimations.js`, `treeFall.js`, `blocs.test.js`, `blocks.js`, `commands.js`, `fire.js`, `PoleSlideFX`, `features/vegetation.js`, `illageois.js`, `profondeurs.js`, `blockDecor.js`, `particles.js`, `obtention.test.js`, `enchanting.js`, `morts-vivants.js`, `portal.js`, `blockAnimations.test.js`, `pyramid.js`, `objets-lot5.test.js`, `heldItem.js`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0380952380952381 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `Mob.js`, `EntityManager.js`, `Player.js`, `main.js`, `getItem`, `BLOCK`, `audio.test.js`, `elise-entities.test.js`, `events.js`, `Mob`, `portalOpening.js`, `constants.js`, `PlayerView.js`, `crafting.js`, `models.js`, `workbenchAnimations.js`, `buildModel`, `attelage.test.js`, `chestAnimations.js`, `explosionFX.js`, `treeFall.js`, `enchantTable.js`, `PoleSlideFX`, `blockDecor.js`, `particles.js`, `package.json`, `TerrainMaterial.js`, `DayCycle.js`, `enchantGlint.js`, `blockAnimations.test.js`, `heldItem.js`, `PostFX`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._