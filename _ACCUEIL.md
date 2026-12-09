# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 314 files · ~690,027 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4997 nodes · 14379 edges · 165 communities (130 shown, 35 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 712 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cb290c06`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- synth.js
- three
- behaviors.js
- audio.test.js
- EntityManager.js
- blocks.js
- main.js
- simulation-hooks.js
- blockTextures.js
- mesher.js
- EntityManager
- getItem
- events.js
- withState
- TerrainGenerator.js
- ParticleSystem
- Vehicle.js
- survie.test.js
- Goal
- ai-merveilles.js
- items/icons.js
- PlayerView.js
- mannequin.js
- stationAnimations.js
- portalOpening.js
- rand
- BlockReader
- mulberry32
- trees.js
- Player.js
- profondeurs.js
- models.js
- InventoryScreen
- minimap.test.js
- Player
- Menus.js
- blockAnimations.test.js
- vnoise
- voltite-machines.js
- introWater.js
- rgb
- InventoryScreen.js
- fonctionnels.test.js
- merveilles.js
- Hud.js
- asie.js
- fire.js
- NetherGenerator
- Simulation
- pages.yml
- FugitiveGoal
- AvatarPreview.js
- AchievementsView.js
- keybinds.js
- structures/index.js
- blocs.test.js
- t
- attelage.js
- PlayerView
- chestAnimations.js
- ChunkWriter
- steps
- enchantTable.js
- TreeFalls
- World
- commerce.js
- .updateActions
- PoleSlideFX
- Blokara
- blockIndex
- WorldStorage.js
- EnchantTables
- EliseCity.js
- EliseGenerator
- EliseGenerator.js
- voltite.js
- LightEngine
- mul
- particles.js
- icon
- illageois.js
- nature.test.js
- BeaconBeams
- abattage.js
- Experience
- flowerSprites.js
- Quality.js
- Options.js
- Fireball
- Mob
- Vitals
- ChestAnimations
- package.json
- headPainter
- portal.js
- rampes.js
- spritePixels
- shellBoxes.js
- treeFall.js
- workbenchAnimations.js
- pyramid.js
- enchanting.js
- stations.js
- morts-vivants.js
- TerrainGenerator
- harness.js
- Achievements
- BookScreen
- blockDecor.js
- DayCycle.js
- WorkbenchAnimations
- faune.js
- heldItem.js
- isSolid
- mix
- Keybinds
- surroundings.js
- commands.js
- emitPower
- steps
- maxStack
- Throwables
- def
- NetherGenerator.js
- glow
- elise-ville.test.js
- LucineGoal
- stationModels.js
- ElytraFX
- ItemPreview
- FlyGoal
- GoHomeGoal
- ItemEntity
- posKey
- PostFX
- Chat
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- .simulate
- TemptGoal
- armorModel.js
- Atlas
- Preparation
- WaterfallFX
- enchantFX.js
- hexRgb
- ParticlePool
- EFFECT_INFO
- Stats
- .landmarkColumn
- demonRoarSound
- CLAUDE.md
- graphify-hook.sh
- inputPower
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `withState()` - 117 edges
5. `bindSoundEvents()` - 111 edges
6. `rnd()` - 111 edges
7. `BLOCK_DEFS` - 111 edges
8. `noise()` - 109 edges
9. `getItem()` - 108 edges
10. `BLOCK` - 103 edges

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

## Communities (165 total, 35 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (58): airBox(), ChaseGoal, ExplodeGoal, floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, GhastGoal, GoalSelector (+50 more)

### Community 1 - "synth.js"
Cohesion: 0.09
Nodes (116): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+108 more)

### Community 2 - "three"
Cohesion: 0.04
Nodes (81): three, canSaddle(), BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel() (+73 more)

### Community 3 - "behaviors.js"
Cohesion: 0.04
Nodes (55): CONTAINER_TYPES, RECIPES, blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory(), MECHANISM_MODELS (+47 more)

### Community 4 - "audio.test.js"
Cohesion: 0.04
Nodes (50): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+42 more)

### Community 5 - "EntityManager.js"
Cohesion: 0.04
Nodes (90): aimArrow(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA (+82 more)

### Community 6 - "blocks.js"
Cohesion: 0.05
Nodes (62): runCommand(), MAX_BAMBOO_HEIGHT, createWaterMaterial(), BASE_PATTERNS, BLOCK, BLOCK_BY_KEY, BLOCK_DEFS, BLOCK_STYLE (+54 more)

### Community 7 - "main.js"
Cohesion: 0.02
Nodes (89): removeAchievements(), findPortalSite(), portalTypeOf(), achievements, achToast, beaconBeams, BIOME_NAMES, blockAnims (+81 more)

### Community 8 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (75): blockDrops(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+67 more)

### Community 9 - "blockTextures.js"
Cohesion: 0.05
Nodes (73): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+65 more)

### Community 10 - "mesher.js"
Cohesion: 0.04
Nodes (85): rot(), meshOne(), meshOne(), PATTERN, texVariant(), AO_LEVELS, aoTmp, at() (+77 more)

### Community 11 - "EntityManager"
Cohesion: 0.05
Nodes (12): directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), herdSize(), makeManager(), makeManager() (+4 more)

### Community 12 - "getItem"
Cohesion: 0.04
Nodes (31): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace(), breakTime() (+23 more)

### Community 13 - "events.js"
Cohesion: 0.05
Nodes (55): VERDICT, events, listeners, BOOST_SECONDS, byKey, byKind, DEATH_SAVERS, lookedAtLiquid() (+47 more)

### Community 14 - "withState"
Cohesion: 0.05
Nodes (62): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+54 more)

### Community 15 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (68): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+60 more)

### Community 17 - "Vehicle.js"
Cohesion: 0.04
Nodes (27): carryItems(), IS_WATER, Body, fuseLook(), PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX (+19 more)

### Community 18 - "survie.test.js"
Cohesion: 0.05
Nodes (41): SHEEP_COLORS, isShearable(), LOOT_BLOCKS, randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH (+33 more)

### Community 19 - "Goal"
Cohesion: 0.03
Nodes (9): BarterGoal, BreedGoal, CounselGoal, FollowParentGoal, Goal, IdleLookGoal, LookAtPlayerGoal, StriderGoal (+1 more)

### Community 20 - "ai-merveilles.js"
Cohesion: 0.04
Nodes (27): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+19 more)

### Community 21 - "items/icons.js"
Cohesion: 0.07
Nodes (58): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+50 more)

### Community 22 - "PlayerView.js"
Cohesion: 0.06
Nodes (48): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+40 more)

### Community 23 - "mannequin.js"
Cohesion: 0.07
Nodes (25): dressMannequin(), lowerOf(), nextPose(), POSES, slotAtHeight(), slotFor(), snapYaw(), undressMannequin() (+17 more)

### Community 24 - "stationAnimations.js"
Cohesion: 0.08
Nodes (23): animatedStation(), ANVIL, _axis, bindStationAnimations(), boxesOf(), buffer(), center(), DIR (+15 more)

### Community 25 - "portalOpening.js"
Cohesion: 0.10
Nodes (19): setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), HIT_STOP (+11 more)

### Community 26 - "rand"
Cohesion: 0.10
Nodes (41): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+33 more)

### Community 27 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 28 - "mulberry32"
Cohesion: 0.14
Nodes (41): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+33 more)

### Community 29 - "trees.js"
Cohesion: 0.10
Nodes (42): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), acacia(), acajou() (+34 more)

### Community 30 - "Player.js"
Cohesion: 0.08
Nodes (33): canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS, wearElytra() (+25 more)

### Community 31 - "profondeurs.js"
Cohesion: 0.07
Nodes (36): findGround(), SeekShadeGoal, canSpawnNetherAt(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS (+28 more)

### Community 32 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 33 - "InventoryScreen"
Cohesion: 0.11
Nodes (9): countBookshelves(), fitsSlot(), beaconPyramid(), InventoryScreen, keepContents(), loadList(), same(), saveList() (+1 more)

### Community 34 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 35 - "Player"
Cohesion: 0.09
Nodes (3): itemKeyForBlock(), Player, pointInBoxes()

### Community 36 - "Menus.js"
Cohesion: 0.09
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 37 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 38 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 39 - "voltite-machines.js"
Cohesion: 0.08
Nodes (32): lookFacing6(), axisOf(), blockEntities(), COMPARATOR_READERS, comparatorOutput(), containerAt(), def(), dispense() (+24 more)

### Community 40 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 41 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 42 - "InventoryScreen.js"
Cohesion: 0.11
Nodes (32): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+24 more)

### Community 43 - "fonctionnels.test.js"
Cohesion: 0.09
Nodes (17): BlockEntities, addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop() (+9 more)

### Community 44 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 45 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 46 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 47 - "fire.js"
Cohesion: 0.12
Nodes (26): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+18 more)

### Community 48 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 49 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 50 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 51 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 52 - "AvatarPreview.js"
Cohesion: 0.14
Nodes (21): warmModelTypes(), buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted() (+13 more)

### Community 53 - "AchievementsView.js"
Cohesion: 0.13
Nodes (18): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), AchievementToast, bricks(), cardHtml() (+10 more)

### Community 54 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 55 - "structures/index.js"
Cohesion: 0.12
Nodes (27): KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, nearVillage(), planQuarry(), planShaft(), QUARRY_EXTENT (+19 more)

### Community 56 - "blocs.test.js"
Cohesion: 0.11
Nodes (23): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+15 more)

### Community 57 - "t"
Cohesion: 0.12
Nodes (14): LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), SIGN_CHARS, SIGN_LINES (+6 more)

### Community 58 - "attelage.js"
Cohesion: 0.11
Nodes (17): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+9 more)

### Community 59 - "PlayerView"
Cohesion: 0.17
Nodes (7): tintHeldItem(), ease(), PlayerView, rummageGrab(), smooth(), releaseFollow(), stringVibration()

### Community 60 - "chestAnimations.js"
Cohesion: 0.10
Nodes (23): _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 61 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 62 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 63 - "enchantTable.js"
Cohesion: 0.16
Nodes (25): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+17 more)

### Community 64 - "TreeFalls"
Cohesion: 0.19
Nodes (4): octant(), octantGeometry(), rnd(), TreeFalls

### Community 65 - "World"
Cohesion: 0.15
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 66 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 67 - ".updateActions"
Cohesion: 0.12
Nodes (6): fortuneDrops(), strengthBonus(), stationOf(), doubleChest(), chestPartner(), selectedStack()

### Community 68 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 69 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 70 - "blockIndex"
Cohesion: 0.22
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 71 - "WorldStorage.js"
Cohesion: 0.16
Nodes (12): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+4 more)

### Community 72 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 73 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 74 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 75 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 76 - "voltite.js"
Cohesion: 0.09
Nodes (20): AROUND, boxesOf(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), FRAGILE_MODELS, frameHandlers (+12 more)

### Community 78 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 79 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 80 - "particles.js"
Cohesion: 0.12
Nodes (18): litBeacons(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT, CUBE, easeOut() (+10 more)

### Community 81 - "icon"
Cohesion: 0.20
Nodes (12): findItem(), bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), normalize() (+4 more)

### Community 82 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 83 - "nature.test.js"
Cohesion: 0.13
Nodes (16): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), registerUse() (+8 more)

### Community 84 - "BeaconBeams"
Cohesion: 0.21
Nodes (5): BeaconBeams, beamMaterial(), easeIn(), frameMaterial(), rnd()

### Community 85 - "abattage.js"
Cohesion: 0.14
Nodes (16): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+8 more)

### Community 86 - "Experience"
Cohesion: 0.15
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 87 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 88 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 89 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 90 - "Fireball"
Cohesion: 0.13
Nodes (3): Arrow, aimFireball(), Fireball

### Community 92 - "Vitals"
Cohesion: 0.17
Nodes (3): Vitals, makePlayer(), player()

### Community 94 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 95 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 96 - "portal.js"
Cohesion: 0.19
Nodes (16): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), isAnyPortal(), isFillable(), lightByPlayer() (+8 more)

### Community 97 - "rampes.js"
Cohesion: 0.13
Nodes (14): jumpFactor(), lvl(), speedFactor(), hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG (+6 more)

### Community 98 - "spritePixels"
Cohesion: 0.27
Nodes (13): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+5 more)

### Community 99 - "shellBoxes.js"
Cohesion: 0.18
Nodes (10): shellPixel(), bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd() (+2 more)

### Community 100 - "treeFall.js"
Cohesion: 0.12
Nodes (13): getTerrainMaterial(), buildTreeMesh(), CREAK_TIME, FELL_DISTANCE, MAX_ANGLE, MAX_FALLS, MAX_FRAGMENTS, REST_TIME (+5 more)

### Community 101 - "workbenchAnimations.js"
Cohesion: 0.15
Nodes (15): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+7 more)

### Community 102 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 103 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 104 - "stations.js"
Cohesion: 0.19
Nodes (16): ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult(), isStone() (+8 more)

### Community 105 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 106 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 107 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 108 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 109 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 110 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 111 - "DayCycle.js"
Cohesion: 0.12
Nodes (10): DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET, ZENITH_DAY (+2 more)

### Community 113 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 114 - "heldItem.js"
Cohesion: 0.19
Nodes (15): iconBoxes(), iconCanvas(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock() (+7 more)

### Community 115 - "isSolid"
Cohesion: 0.15
Nodes (11): isSolid(), st(), use(), st(), use(), keyAt(), key(), st() (+3 more)

### Community 116 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 119 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 120 - "commands.js"
Cohesion: 0.15
Nodes (12): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+4 more)

### Community 121 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 122 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 123 - "maxStack"
Cohesion: 0.32
Nodes (10): BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut(), weightOf() (+2 more)

### Community 124 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 125 - "def"
Cohesion: 0.29
Nodes (13): breakWithDrops(), def(), extend(), instrumentOf(), movability(), moveBlocks(), pistonTick(), playNote() (+5 more)

### Community 126 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 127 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 128 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 130 - "stationModels.js"
Cohesion: 0.29
Nodes (8): drawStationIcon(), stationPixel(), pushStation(), STATION_MODELS, STATION_VARIANT, stationEndsX(), stationOffset(), stationRole()

### Community 137 - "posKey"
Cohesion: 0.31
Nodes (9): forceSchedule(), wakeHooks(), plateTick(), posKey(), pressPlate(), schedule(), setPowerState(), voltiteFrame() (+1 more)

### Community 138 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 146 - "armorModel.js"
Cohesion: 0.39
Nodes (7): applyArmor(), buildWings(), grainTexture(), PIECES, setWings(), tintArmor(), wingTexture()

### Community 147 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 150 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 157 - "demonRoarSound"
Cohesion: 0.50
Nodes (4): demonRoarSound(), echo(), gavelSlamSound(), portalBlastSound()

### Community 161 - "inputPower"
Cohesion: 0.67
Nodes (3): doorTick(), inputPower(), bulbTick()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1463 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `behaviors.js`, `audio.test.js`, `EntityManager.js`, `simulation-hooks.js`, `blockTextures.js`, `mesher.js`, `getItem`, `events.js`, `withState`, `TerrainGenerator.js`, `Vehicle.js`, `survie.test.js`, `ai-merveilles.js`, `items/icons.js`, `PlayerView.js`, `mannequin.js`, `stationAnimations.js`, `portalOpening.js`, `mulberry32`, `trees.js`, `Player.js`, `profondeurs.js`, `models.js`, `minimap.test.js`, `blockAnimations.test.js`, `voltite-machines.js`, `InventoryScreen.js`, `fonctionnels.test.js`, `merveilles.js`, `fire.js`, `AchievementsView.js`, `blocs.test.js`, `t`, `attelage.js`, `chestAnimations.js`, `PoleSlideFX`, `WorldStorage.js`, `voltite.js`, `particles.js`, `illageois.js`, `nature.test.js`, `abattage.js`, `portal.js`, `rampes.js`, `shellBoxes.js`, `treeFall.js`, `workbenchAnimations.js`, `pyramid.js`, `enchanting.js`, `stations.js`, `morts-vivants.js`, `blockDecor.js`, `heldItem.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.021645021645021644 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `.itemArc`, `audio.test.js`, `.jelly`, `.lightAt`, `particles.js`, `.emitAmbient`, `hexRgb`, `ParticlePool`, `portalOpening.js`, `enchantTable.js`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 108 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 108 INFERRED edges - model-reasoned connections that need verification._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08981602201941186 - nodes in this community are weakly interconnected._