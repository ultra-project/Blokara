# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 286 files · ~592,284 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4297 nodes · 12233 edges · 140 communities (116 shown, 24 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 621 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a6cc63e1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EntityManager.js
- blocks.js
- ai.js
- ParticleSystem
- getItem
- behaviors.js
- synth.js
- main.js
- survie.test.js
- EntityManager
- mesher.js
- Mob.js
- audio.test.js
- Player.js
- treeFall.js
- Mob
- .tick
- voltite.js
- portalOpening.js
- simulation-hooks.js
- events.js
- dynamite.test.js
- World
- items/icons.js
- PlayerView.js
- models.js
- fonctionnels.test.js
- blocks-behaviors.js
- citadelle.js
- structures/index.js
- voltite-machines.js
- minimap.test.js
- TerrainGenerator.js
- t
- trees.js
- blockReader.js
- Menus.js
- introWater.js
- blockIndex
- offline.js
- rgb
- buildModel
- Hud.js
- InventoryScreen
- Simulation
- pages.yml
- FugitiveGoal
- blocs.test.js
- keybinds.js
- TerrainGenerator
- vnoise
- Player
- music.js
- mul
- steps
- chestAnimations.js
- commerce.js
- fire.js
- PlayerView
- features/vegetation.js
- Blokara
- mobilier.js
- EnchantTables
- EliseCity.js
- EliseGenerator
- EliseGenerator.js
- attelage.js
- ChestAnimations
- LightEngine
- illageois.js
- profondeurs.js
- BlockAnimations
- Fireball
- flowerSprites.js
- Quality.js
- Options.js
- enchantTable.js
- package.json
- three
- headPainter
- stations.js
- portal.js
- pyramid.js
- enchanting.js
- morts-vivants.js
- spritePixels
- DayCycle.js
- ChunkWriter
- BookScreen
- maxStack
- Experience
- blockDecor.js
- village.js
- heldItem.js
- WorldStorage
- blockAnimations.test.js
- asie.js
- commands.js
- Keybinds
- surroundings.js
- retintAll
- InventoryScreen.js
- .damage
- Vitals
- particles.js
- steps
- Throwables
- isLiquid
- NetherGenerator.js
- faune.js
- itemName
- bowModel.js
- elise-ville.test.js
- NetherStructures
- specials.js
- .constructor
- player.test.js
- FlyGoal
- GoHomeGoal
- ItemEntity
- PostFX
- Chat
- ItemPreview
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- Atlas
- StriderGoal
- enchantFX.test.js
- enchantFX.js
- momie
- Stats
- .landmarkColumn
- .updateTarget
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 124 edges
2. `EntityManager` - 118 edges
3. `withState()` - 103 edges
4. `ParticleSystem` - 100 edges
5. `BLOCK` - 97 edges
6. `getItem()` - 93 edges
7. `BLOCK_DEFS` - 91 edges
8. `vnoise()` - 88 edges
9. `rnd()` - 85 edges
10. `noise()` - 76 edges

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

## Communities (140 total, 24 thin omitted)

### Community 0 - "EntityManager.js"
Cohesion: 0.03
Nodes (117): GoalSelector, extraOf(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+109 more)

### Community 1 - "blocks.js"
Cohesion: 0.04
Nodes (78): runCommand(), MAX_BAMBOO_HEIGHT, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk() (+70 more)

### Community 2 - "ai.js"
Cohesion: 0.02
Nodes (31): airBox(), BarterGoal, BreedGoal, CounselGoal, floorBelow(), FollowParentGoal, FUGITIVE_REST, FUGITIVE_RUN (+23 more)

### Community 3 - "ParticleSystem"
Cohesion: 0.06
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 4 - "getItem"
Cohesion: 0.05
Nodes (61): canSaddle(), LOOT, VERDICT, SPECIES, VARIANTS, useItem(), speedFactor(), strengthBonus() (+53 more)

### Community 5 - "behaviors.js"
Cohesion: 0.04
Nodes (74): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+66 more)

### Community 6 - "synth.js"
Cohesion: 0.12
Nodes (88): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+80 more)

### Community 7 - "main.js"
Cohesion: 0.03
Nodes (74): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, chestAnims (+66 more)

### Community 8 - "survie.test.js"
Cohesion: 0.04
Nodes (53): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+45 more)

### Community 9 - "EntityManager"
Cohesion: 0.05
Nodes (16): findGround(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), canSpawnBatAt(), canSpawnInWaterAt() (+8 more)

### Community 10 - "mesher.js"
Cohesion: 0.04
Nodes (79): rot(), terrainGeometry(), meshOne(), buildTreeMesh(), PATTERN, AO_LEVELS, aoTmp, at() (+71 more)

### Community 11 - "Mob.js"
Cohesion: 0.03
Nodes (31): ChaseGoal, ExplodeGoal, heightOf(), ConjureGoal, VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN (+23 more)

### Community 12 - "audio.test.js"
Cohesion: 0.05
Nodes (24): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+16 more)

### Community 13 - "Player.js"
Cohesion: 0.04
Nodes (29): blockDrops(), breakTime(), canHarvest(), findRecipe(), fuelValue(), harvestDrops(), loot, TIER_LEVEL (+21 more)

### Community 14 - "treeFall.js"
Cohesion: 0.07
Nodes (31): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+23 more)

### Community 15 - "Mob"
Cohesion: 0.05
Nodes (15): BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER, LEATHER_DARK (+7 more)

### Community 16 - ".tick"
Cohesion: 0.04
Nodes (19): carryItems(), Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite (+11 more)

### Community 17 - "voltite.js"
Cohesion: 0.08
Nodes (56): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+48 more)

### Community 18 - "portalOpening.js"
Cohesion: 0.09
Nodes (28): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), portalBlastSound(), portalDroneSound(), portalFlameSound(), portalOpenSound() (+20 more)

### Community 19 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (40): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+32 more)

### Community 20 - "events.js"
Cohesion: 0.07
Nodes (36): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), BOOK_PAGES (+28 more)

### Community 21 - "dynamite.test.js"
Cohesion: 0.07
Nodes (19): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+11 more)

### Community 22 - "World"
Cohesion: 0.10
Nodes (19): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), equalBytes(), World, makeWorld() (+11 more)

### Community 23 - "items/icons.js"
Cohesion: 0.07
Nodes (49): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+41 more)

### Community 24 - "PlayerView.js"
Cohesion: 0.07
Nodes (40): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+32 more)

### Community 25 - "models.js"
Cohesion: 0.06
Nodes (42): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+34 more)

### Community 26 - "fonctionnels.test.js"
Cohesion: 0.06
Nodes (32): currentWorld(), smeltResult(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def() (+24 more)

### Community 27 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 28 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 29 - "structures/index.js"
Cohesion: 0.11
Nodes (36): mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS (+28 more)

### Community 30 - "voltite-machines.js"
Cohesion: 0.08
Nodes (35): lookFacing(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), comparatorOutput(), containerAt() (+27 more)

### Community 31 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 32 - "TerrainGenerator.js"
Cohesion: 0.07
Nodes (34): createWaterMaterial(), AQUIFER_CELL, aquiferAt(), blockIndexOffset, cavernBoost(), cellLevel(), DX, DZ (+26 more)

### Community 33 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 34 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 35 - "blockReader.js"
Cohesion: 0.09
Nodes (30): ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA, IS_WATER (+22 more)

### Community 36 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 37 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 38 - "blockIndex"
Cohesion: 0.13
Nodes (11): blockIndex(), decorateDeep(), decorateSulfur(), decorateLakes(), placeCaveFalls(), placeWaterfalls(), bilerp(), NetherGenerator (+3 more)

### Community 39 - "offline.js"
Cohesion: 0.12
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 40 - "rgb"
Cohesion: 0.11
Nodes (33): abeille(), ane(), axolotl(), chat(), chauve_souris(), chevre(), dauphin(), dromadaire() (+25 more)

### Community 41 - "buildModel"
Cohesion: 0.14
Nodes (21): animateModel(), buildModel(), disposeModel(), ALL_TYPES, buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint() (+13 more)

### Community 42 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 43 - "InventoryScreen"
Cohesion: 0.16
Nodes (4): InventoryScreen, loadList(), saveList(), stackSig()

### Community 44 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 45 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 46 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 47 - "blocs.test.js"
Cohesion: 0.10
Nodes (22): CONTAINER_TYPES, absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+14 more)

### Community 48 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 49 - "TerrainGenerator"
Cohesion: 0.10
Nodes (15): smooth(), spline(), TerrainGenerator, touchesAir(), triangular(), at(), chunk(), generator() (+7 more)

### Community 50 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 52 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 53 - "mul"
Cohesion: 0.10
Nodes (29): bateau(), boulette_papier(), calmar_luisant(), canard(), cerf(), clapet(), earOf(), guetteur() (+21 more)

### Community 54 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 55 - "chestAnimations.js"
Cohesion: 0.11
Nodes (23): getTerrainMaterial(), _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 56 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 57 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 58 - "PlayerView"
Cohesion: 0.16
Nodes (7): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), isEnchanted()

### Community 59 - "features/vegetation.js"
Cohesion: 0.08
Nodes (24): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), FANS (+16 more)

### Community 60 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 61 - "mobilier.js"
Cohesion: 0.11
Nodes (17): boxes(), consume(), def(), drop(), face6(), held(), paintingMotif(), showcase() (+9 more)

### Community 62 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 63 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 64 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 65 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 66 - "attelage.js"
Cohesion: 0.14
Nodes (17): ENTITY_TICKERS, MOB_INTERACTIONS, canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint() (+9 more)

### Community 67 - "ChestAnimations"
Cohesion: 0.15
Nodes (4): tintHeldItem(), animatedContainer(), barrelFrame(), ChestAnimations

### Community 68 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 69 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 70 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 71 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 72 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 73 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 74 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 75 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 76 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 77 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 78 - "three"
Cohesion: 0.16
Nodes (10): three, Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+2 more)

### Community 79 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 80 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 81 - "portal.js"
Cohesion: 0.18
Nodes (18): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+10 more)

### Community 82 - "pyramid.js"
Cohesion: 0.15
Nodes (16): B, BIOME_NAMES_FR, BIOMES, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock() (+8 more)

### Community 83 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 84 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 85 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 86 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 88 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 89 - "maxStack"
Cohesion: 0.25
Nodes (11): BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut(), weightOf() (+3 more)

### Community 90 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 91 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 92 - "village.js"
Cohesion: 0.16
Nodes (14): TILES, torii(), door(), farm(), lamp(), planVillage(), plaza(), road() (+6 more)

### Community 93 - "heldItem.js"
Cohesion: 0.18
Nodes (15): iconBoxes(), iconCanvas(), isFlatBlockIcon(), prepareIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh() (+7 more)

### Community 94 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 95 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 96 - "asie.js"
Cohesion: 0.17
Nodes (14): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+6 more)

### Community 97 - "commands.js"
Cohesion: 0.16
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+5 more)

### Community 99 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 100 - "retintAll"
Cohesion: 0.22
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), lepisme(), lum(), mite_ombre() (+6 more)

### Community 101 - "InventoryScreen.js"
Cohesion: 0.27
Nodes (11): countBookshelves(), FUEL_BREWS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor() (+3 more)

### Community 104 - "particles.js"
Cohesion: 0.23
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, rnd(), WaterfallFX

### Community 105 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 106 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 107 - "isLiquid"
Cohesion: 0.26
Nodes (3): rayBox(), raycastVoxels(), isLiquid()

### Community 108 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 109 - "faune.js"
Cohesion: 0.23
Nodes (11): biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose(), PUFF_HOLD, PUFF_RANGE (+3 more)

### Community 110 - "itemName"
Cohesion: 0.35
Nodes (4): iconURL(), escapeHtml(), itemName(), showTalismanFlash()

### Community 111 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 112 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 114 - "specials.js"
Cohesion: 0.27
Nodes (9): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+1 more)

### Community 116 - "player.test.js"
Cohesion: 0.27
Nodes (6): ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, makePlayer(), platform()

### Community 120 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 128 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 130 - "enchantFX.test.js"
Cohesion: 0.33
Nodes (6): removeGlint(), BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

### Community 131 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 133 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 136 - ".updateTarget"
Cohesion: 0.67
Nodes (3): outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1293 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `EntityManager.js`, `ai.js`, `enchantFX.test.js`, `getItem`, `behaviors.js`, `main.js`, `survie.test.js`, `mesher.js`, `Mob.js`, `audio.test.js`, `Player.js`, `treeFall.js`, `.tick`, `voltite.js`, `portalOpening.js`, `simulation-hooks.js`, `events.js`, `dynamite.test.js`, `fonctionnels.test.js`, `blocks-behaviors.js`, `citadelle.js`, `structures/index.js`, `voltite-machines.js`, `minimap.test.js`, `TerrainGenerator.js`, `trees.js`, `blockReader.js`, `blocs.test.js`, `fire.js`, `features/vegetation.js`, `EliseCity.js`, `EliseGenerator.js`, `illageois.js`, `profondeurs.js`, `enchantTable.js`, `portal.js`, `pyramid.js`, `enchanting.js`, `morts-vivants.js`, `village.js`, `blockAnimations.test.js`, `asie.js`, `NetherGenerator.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02701936702881436 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `blocks.js` to `EntityManager.js`, `getItem`, `behaviors.js`, `survie.test.js`, `mesher.js`, `audio.test.js`, `Player.js`, `treeFall.js`, `voltite.js`, `portalOpening.js`, `simulation-hooks.js`, `events.js`, `dynamite.test.js`, `items/icons.js`, `PlayerView.js`, `fonctionnels.test.js`, `blocks-behaviors.js`, `citadelle.js`, `structures/index.js`, `voltite-machines.js`, `minimap.test.js`, `TerrainGenerator.js`, `t`, `trees.js`, `blockReader.js`, `blocs.test.js`, `chestAnimations.js`, `fire.js`, `features/vegetation.js`, `mobilier.js`, `attelage.js`, `illageois.js`, `profondeurs.js`, `stations.js`, `portal.js`, `enchanting.js`, `morts-vivants.js`, `blockDecor.js`, `heldItem.js`, `blockAnimations.test.js`, `particles.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04389531852778647 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `EntityManager.js`, `getItem`, `main.js`, `Fireball`, `Mob`, `.tick`, `dynamite.test.js`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._