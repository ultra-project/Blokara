# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 412 files · ~966,229 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6611 nodes · 19127 edges · 189 communities (153 shown, 36 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 905 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e7f0ebdf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BLOCK
- blocks.js
- main.js
- synth.js
- mesher.js
- Player
- audio.test.js
- EntityManager
- EntityManager.js
- survie.test.js
- items/icons.js
- hash2D
- simulation-hooks.js
- buildGoals
- getItem
- introWater.js
- InventoryScreen.js
- ParticleSystem
- merveilles.js
- Mob.js
- bannerPatterns.js
- stationAnimations.js
- portal.js
- treeFall.js
- blockTextures.js
- SaveFile.js
- InventoryScreen
- World
- Goal
- chestAnimations.js
- BLOCK_DEFS
- obtention.test.js
- constants.js
- AbyssGenerator.js
- LucineGoal
- enchantTable.js
- voltite.js
- rand
- Mob
- Vehicle.js
- IoannaFX
- fenetresAnimations.js
- structures/index.js
- models.js
- explosifs.test.js
- railing.js
- PlayerView.js
- crafting.js
- mannequins.js
- withState
- IoannaGenerator.js
- world/fenetres.js
- Weather
- ioannaPortalOpening.js
- blockIndex
- trees.js
- blocks-behaviors.js
- voltite-machines.js
- citadelle.js
- workbenchAnimations.js
- discFX.js
- PotionFX
- noise
- Fireball.js
- harness.js
- beaconBeams.js
- spritePixels
- Menus.js
- biomes.test.js
- EliseGenerator.js
- fire.js
- rgb
- AchievementsView.js
- TerrainMaterial.js
- blocs.js
- Hud.js
- TrialFX
- minimap.test.js
- balise.test.js
- t
- Simulation
- pages.yml
- FugitiveGoal
- vnoise
- fonctionnels.test.js
- PlayerView
- EliseGenerator
- hammerSmash.js
- passage.js
- bubble-columns.test.js
- steps
- trident.js
- Blokara
- commands.js
- commerce.js
- particles.js
- PoleSlideFX
- Options.js
- StalkerGoal
- ExplosionFX
- frissons.js
- ioanna.test.js
- EliseCity.js
- ai-abysses.js
- ioannaModels
- rnd
- LightEngine
- mul
- buildHeldItem
- illageois.js
- profondeurs.js
- BlockAnimations
- Weather.js
- retintAll
- Quality.js
- rampes.js
- flowerSprites.js
- AbyssFX
- mix
- Achievements
- package.json
- explosionFX.js
- headPainter
- ItemPreview
- tridentModel.js
- BlockReader
- morts-vivants.js
- trialFX.js
- keybinds.js
- armorModel.js
- DayCycle.js
- shellBoxes.js
- Blast.js
- ChunkWriter
- surroundings.js
- LeviathanGoal
- BookScreen
- PassageFX
- potionEffects.js
- Keybinds
- texTile
- pyramid.js
- faune.js
- leashes.js
- heldItem.js
- WeaponFX
- steps
- bardes.js
- .update
- Throwables
- emitPower
- explosiveTexture.js
- blockAnimations.js
- Tutorial
- vitres-troncs.test.js
- trident-masse.test.js
- bowModel.js
- NetherStructures
- mobVoices.js
- abyssModels
- FletriGoal
- Fishing
- ElytraFX
- MobArmorFX
- weatherSounds.js
- GoHomeGoal
- ItemEntity
- PostFX
- Minimap
- EatGrassGoal
- FollowOwnerGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- def
- buildingTextures
- StriderGoal
- XpOrbs
- enchantFX.js
- hexRgb
- ParticlePool
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `withState()` - 154 edges
2. `noise()` - 147 edges
3. `EntityManager` - 137 edges
4. `BLOCK_DEFS` - 137 edges
5. `bindSoundEvents()` - 133 edges
6. `envAD()` - 132 edges
7. `getItem()` - 130 edges
8. `rgb()` - 129 edges
9. `ParticleSystem` - 129 edges
10. `BLOCK` - 124 edges

## Surprising Connections (you probably didn't know these)
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (189 total, 36 thin omitted)

### Community 0 - "BLOCK"
Cohesion: 0.03
Nodes (107): three, hit, TICK, canSaddle(), canMergeStacks(), ITEM_LIFETIME, mergeStacks(), PICKUP_DELAY_PLAYER (+99 more)

### Community 1 - "blocks.js"
Cohesion: 0.03
Nodes (93): events, listeners, canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, NAME_CHARS (+85 more)

### Community 2 - "main.js"
Cohesion: 0.02
Nodes (111): removeAchievements(), ABYSS_SUN, abyssFogState, abyssFX, achievements, achToast, bannerCloth, beaconBeams (+103 more)

### Community 3 - "synth.js"
Cohesion: 0.07
Nodes (122): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+114 more)

### Community 4 - "mesher.js"
Cohesion: 0.03
Nodes (111): connectedState(), drawStationIcon(), stationPixel(), PATTERN, texRoleVariant(), texSetOf(), texVariant(), AO_LEVELS (+103 more)

### Community 5 - "Player"
Cohesion: 0.04
Nodes (24): fallFromSpeed(), wallDamage(), armorEnchantReduction(), bonusDamage(), miningMultiplier(), isSmash(), drinkPotion(), speedFactor() (+16 more)

### Community 6 - "audio.test.js"
Cohesion: 0.03
Nodes (50): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+42 more)

### Community 7 - "EntityManager"
Cohesion: 0.04
Nodes (28): findGround(), directionText(), EntityManager, canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize(), herdSize() (+20 more)

### Community 8 - "EntityManager.js"
Cohesion: 0.03
Nodes (96): supports(), rayBox(), MERGE_RADIUS, PICKUP_DELAY_DEFAULT, ABYSS_CIVIL_CAP, ABYSS_COLOSSUS_CAP, ABYSS_HOSTILE_CAP, ABYSS_MAX_DIST (+88 more)

### Community 9 - "survie.test.js"
Cohesion: 0.04
Nodes (61): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+53 more)

### Community 10 - "items/icons.js"
Cohesion: 0.04
Nodes (89): AWN, badgeRows(), BARK, beaconCorePixel(), BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB (+81 more)

### Community 11 - "hash2D"
Cohesion: 0.04
Nodes (69): createWaterMaterial(), BIOME_NAMES_FR, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS (+61 more)

### Community 12 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (67): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+59 more)

### Community 13 - "buildGoals"
Cohesion: 0.03
Nodes (34): Faune marine, Faune réelle, ChaseGoal, ExplodeGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE (+26 more)

### Community 14 - "getItem"
Cohesion: 0.05
Nodes (65): fellTree(), CONTAINER_TYPES, blockDrops(), breakTime(), canHarvest(), fuelValue(), harvestDrops(), miningType() (+57 more)

### Community 15 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 16 - "InventoryScreen.js"
Cohesion: 0.06
Nodes (65): insertInto(), LOOT_BLOCKS, matches(), applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible() (+57 more)

### Community 18 - "merveilles.js"
Cohesion: 0.04
Nodes (54): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+46 more)

### Community 19 - "Mob.js"
Cohesion: 0.04
Nodes (36): BarterGoal, CounselGoal, FollowParentGoal, FUGITIVE_REST, FUGITIVE_RUN, GoalSelector, heightOf(), SeekShadeGoal (+28 more)

### Community 20 - "bannerPatterns.js"
Cohesion: 0.05
Nodes (47): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+39 more)

### Community 21 - "stationAnimations.js"
Cohesion: 0.07
Nodes (29): animatedStation(), ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW (+21 more)

### Community 22 - "portal.js"
Cohesion: 0.07
Nodes (40): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+32 more)

### Community 23 - "treeFall.js"
Cohesion: 0.06
Nodes (32): findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH (+24 more)

### Community 24 - "blockTextures.js"
Cohesion: 0.08
Nodes (58): abyssTextures(), alphaCache, baleEnd(), baleSide(), bee(), BUILDING, cache, comb() (+50 more)

### Community 25 - "SaveFile.js"
Cohesion: 0.07
Nodes (28): title, dumpWorlds(), req(), downloadSaves(), idb(), localSnapshot(), mergeIntoBrowser(), packBrowserSaves() (+20 more)

### Community 26 - "InventoryScreen"
Cohesion: 0.08
Nodes (15): describeEnchants(), enchantLabel(), iconURL(), beaconPyramid(), escapeHtml(), InventoryScreen, itemName(), keepContents() (+7 more)

### Community 27 - "World"
Cohesion: 0.08
Nodes (25): setMachineBlockEntities(), isSolid(), Chunk, computeChunkLight(), equalBytes(), World, makeWorld(), flatWorld() (+17 more)

### Community 28 - "Goal"
Cohesion: 0.04
Nodes (13): SirenGoal, BreedGoal, FlyGoal, FollowPartnerGoal, Goal, IdleLookGoal, AXIS_Y, DIVA_MINIONS (+5 more)

### Community 29 - "chestAnimations.js"
Cohesion: 0.06
Nodes (34): disposeHeldItem(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+26 more)

### Community 30 - "BLOCK_DEFS"
Cohesion: 0.06
Nodes (37): nearestPlace(), SEARCH_RADII, useExplorationMap(), byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse() (+29 more)

### Community 31 - "obtention.test.js"
Cohesion: 0.06
Nodes (45): SEEDS, EXPLORE_NAMES, isShearable(), randomBook(), defaultMob(), DUNGEON_MOBS, freeSpot(), h() (+37 more)

### Community 32 - "constants.js"
Cohesion: 0.09
Nodes (34): bindBlockAnimations(), decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), blockFromStateKey() (+26 more)

### Community 33 - "AbyssGenerator.js"
Cohesion: 0.09
Nodes (16): ABYSS_BIOME_NAMES_FR, ABYSS_LOOT_TABLES, AbyssGenerator, ARRIVAL_PORTAL, CITY_Y, clamp01(), CLOCHE_R, CLOCHE_Y (+8 more)

### Community 34 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 35 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+24 more)

### Community 36 - "voltite.js"
Cohesion: 0.09
Nodes (48): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+40 more)

### Community 37 - "rand"
Cohesion: 0.12
Nodes (41): Ambience, BIG_FIRE, birdSong(), bloopSound(), bubblesSound(), caveWhisper(), columnSound(), cricketSound() (+33 more)

### Community 38 - "Mob"
Cohesion: 0.07
Nodes (6): sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, effectiveSkyLight(), wearsGold()

### Community 39 - "Vehicle.js"
Cohesion: 0.06
Nodes (16): LIQUID, Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp() (+8 more)

### Community 40 - "IoannaFX"
Cohesion: 0.14
Nodes (17): ioannaChimeSound(), BEAM_STEP, bindIoannaFX(), bright(), FALL_TIME, hexRgb(), IoannaFX, keyColors() (+9 more)

### Community 41 - "fenetresAnimations.js"
Cohesion: 0.08
Nodes (23): bindFenetreAnimations(), CLOSE_SPRING, doorKind(), easeInOut(), FenetreAnimations, geometryFrom(), glint(), glintMaterial() (+15 more)

### Community 42 - "structures/index.js"
Cohesion: 0.11
Nodes (39): GRAD3, mulberry32(), int(), regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS, KINDS (+31 more)

### Community 43 - "models.js"
Cohesion: 0.06
Nodes (42): animateAbyss(), animateIoanna(), animateHorse(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS (+34 more)

### Community 44 - "explosifs.test.js"
Cohesion: 0.06
Nodes (35): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), findSquare() (+27 more)

### Community 45 - "railing.js"
Cohesion: 0.08
Nodes (41): B(), def(), faceName(), free(), isSlopeStair(), lateral(), lateralEdges(), nearestEdge() (+33 more)

### Community 46 - "PlayerView.js"
Cohesion: 0.07
Nodes (39): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+31 more)

### Community 47 - "crafting.js"
Cohesion: 0.05
Nodes (5): findRecipe(), loot, shapedMatch(), TIER_LEVEL, trim()

### Community 48 - "mannequins.js"
Cohesion: 0.10
Nodes (17): tintArmor(), bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 49 - "withState"
Cohesion: 0.08
Nodes (37): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+29 more)

### Community 50 - "IoannaGenerator.js"
Cohesion: 0.10
Nodes (17): ARRIVAL_PORTAL, B(), biomeAngle(), clamp01(), COLLECTORS, ECRIN_EXTRA, ECRIN_R, FEATURES (+9 more)

### Community 51 - "world/fenetres.js"
Cohesion: 0.10
Nodes (40): rot(), B(), rot(), slideShape(), blindBoxes(), blindKind(), clamp01(), CURTAIN_FABRICS (+32 more)

### Community 52 - "Weather"
Cohesion: 0.08
Nodes (7): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), Weather, run()

### Community 53 - "ioannaPortalOpening.js"
Cohesion: 0.12
Nodes (18): ABYSS_TIMES, AbyssOpening, COLORS, rnd(), smooth(), VORTEX_CUBES, vortexPosition(), vortexSeed() (+10 more)

### Community 54 - "blockIndex"
Cohesion: 0.10
Nodes (16): blockIndex(), bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR (+8 more)

### Community 55 - "trees.js"
Cohesion: 0.13
Nodes (38): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+30 more)

### Community 56 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (33): boxesOf(), canSurvive(), chestBox(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+25 more)

### Community 57 - "voltite-machines.js"
Cohesion: 0.08
Nodes (33): lookFacing(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), comparatorOutput(), containerAt() (+25 more)

### Community 58 - "citadelle.js"
Cohesion: 0.16
Nodes (33): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+25 more)

### Community 59 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (18): tintHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+10 more)

### Community 60 - "discFX.js"
Cohesion: 0.08
Nodes (23): bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS, DiscFX (+15 more)

### Community 61 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 62 - "noise"
Cohesion: 0.12
Nodes (35): doorSlideSound(), hiss(), vocal(), abyssRumbleSound(), bigExplosionSound(), brushSound(), bundleEmptySound(), crumbleSound() (+27 more)

### Community 63 - "Fireball.js"
Cohesion: 0.07
Nodes (17): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, aimFireball(), Fireball (+9 more)

### Community 64 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 65 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 66 - "spritePixels"
Cohesion: 0.20
Nodes (29): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+21 more)

### Community 67 - "Menus.js"
Cohesion: 0.11
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 68 - "biomes.test.js"
Cohesion: 0.08
Nodes (23): runCommand(), SEA_LEVEL, B, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+15 more)

### Community 69 - "EliseGenerator.js"
Cohesion: 0.07
Nodes (32): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR (+24 more)

### Community 70 - "fire.js"
Cohesion: 0.10
Nodes (28): chainFuse(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, rayGrid(), AGES, agesOf(), catchAt() (+20 more)

### Community 71 - "rgb"
Cohesion: 0.10
Nodes (35): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+27 more)

### Community 72 - "AchievementsView.js"
Cohesion: 0.11
Nodes (22): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, COLLECTORS, CORE, DISTANCE, HAVE, IOANNA_KEYS (+14 more)

### Community 73 - "TerrainMaterial.js"
Cohesion: 0.08
Nodes (24): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT (+16 more)

### Community 74 - "blocs.js"
Cohesion: 0.10
Nodes (27): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+19 more)

### Community 75 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 77 - "minimap.test.js"
Cohesion: 0.12
Nodes (15): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+7 more)

### Community 78 - "balise.test.js"
Cohesion: 0.12
Nodes (29): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+21 more)

### Community 79 - "t"
Cohesion: 0.10
Nodes (13): LEVEL_KEYS, blockName(), t(), debugLines(), NameTagEditor, SIGN_CHARS, SIGN_LINES, SignEditor (+5 more)

### Community 80 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 81 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 82 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Ελίζ : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 83 - "vnoise"
Cohesion: 0.09
Nodes (31): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+23 more)

### Community 84 - "fonctionnels.test.js"
Cohesion: 0.09
Nodes (20): currentWorld(), smeltResult(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def() (+12 more)

### Community 85 - "PlayerView"
Cohesion: 0.15
Nodes (8): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 86 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 87 - "hammerSmash.js"
Cohesion: 0.11
Nodes (16): faceAxis(), bindHammerSmashes(), ECHO_TIME, faceFrame(), FLASH_TIME, HammerSmashes, MAX_SMASHES, METAL_TIERS (+8 more)

### Community 88 - "passage.js"
Cohesion: 0.12
Nodes (25): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+17 more)

### Community 89 - "bubble-columns.test.js"
Cohesion: 0.16
Nodes (7): BubbleColumnFX, helix(), riseSpeed(), rnd(), SAND, sign(), SOUL

### Community 90 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 91 - "trident.js"
Cohesion: 0.13
Nodes (21): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 92 - "Blokara"
Cohesion: 0.08
Nodes (25): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+17 more)

### Community 93 - "commands.js"
Cohesion: 0.10
Nodes (16): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+8 more)

### Community 94 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 95 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 96 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 97 - "Options.js"
Cohesion: 0.15
Nodes (10): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 98 - "StalkerGoal"
Cohesion: 0.12
Nodes (8): ColossusGoal, inDarkness(), offset(), playerLooksAt(), RoyalJellyGoal, StalkerGoal, survivor(), waterPoint()

### Community 99 - "ExplosionFX"
Cohesion: 0.12
Nodes (6): Effects, SHAPES, texture(), textures, ExplosionFX, shadedCube()

### Community 100 - "frissons.js"
Cohesion: 0.15
Nodes (20): BEHIND_COS, buildEyes(), cellNoise(), eyeClusters(), faceCache, faceOf(), FACING_COS, haloTexture() (+12 more)

### Community 101 - "ioanna.test.js"
Cohesion: 0.13
Nodes (18): EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt(), socleNum() (+10 more)

### Community 102 - "EliseCity.js"
Cohesion: 0.15
Nodes (23): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+15 more)

### Community 103 - "ai-abysses.js"
Cohesion: 0.10
Nodes (20): AUTEL_HINT, bodyPoints(), COLOSSUS_SLEEP_AFTER, LEVIATHAN_EMERGE, LURE_RADIUS, MAELSTROM_RADIUS, MAELSTROM_TICKS, SEGMENT_GAP (+12 more)

### Community 107 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 108 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 109 - "buildHeldItem"
Cohesion: 0.18
Nodes (14): warmModelTypes(), buildHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), removeGlint() (+6 more)

### Community 110 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 111 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 112 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 113 - "Weather.js"
Cohesion: 0.17
Nodes (15): SOUND_SPEED, DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE, SNOWY (+7 more)

### Community 114 - "retintAll"
Cohesion: 0.14
Nodes (21): araignee(), araignee_venimeuse(), bump(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie() (+13 more)

### Community 115 - "Quality.js"
Cohesion: 0.18
Nodes (13): setFireSpread(), applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex() (+5 more)

### Community 116 - "rampes.js"
Cohesion: 0.11
Nodes (12): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+4 more)

### Community 117 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 119 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 120 - "Achievements"
Cohesion: 0.16
Nodes (3): Achievements, blockKey(), isHostile()

### Community 121 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 122 - "explosionFX.js"
Cohesion: 0.17
Nodes (14): cubeDir(), dustRing(), FIRE_RAMP, fireball(), fireColor(), KIND, lerp(), mushroom() (+6 more)

### Community 123 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 124 - "ItemPreview"
Cohesion: 0.18
Nodes (9): guardShaders(), ready(), keep, lightStamp(), linked, linkProgram(), nextFrame(), warmUp() (+1 more)

### Community 125 - "tridentModel.js"
Cohesion: 0.12
Nodes (17): BRONZE, BRONZE_L, buildTrident(), cache, LEATHER, LEATHER_L, material(), mix() (+9 more)

### Community 127 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 128 - "trialFX.js"
Cohesion: 0.13
Nodes (13): CRYSTAL, PASSAGE, MASKS_OBJETS, SHERD_MOTIFS, bindPassageFX(), orbGeometry(), TINTS, bindTrialFX() (+5 more)

### Community 129 - "keybinds.js"
Cohesion: 0.16
Nodes (11): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+3 more)

### Community 130 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 131 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 132 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 133 - "Blast.js"
Cohesion: 0.22
Nodes (9): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+1 more)

### Community 135 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 136 - "LeviathanGoal"
Cohesion: 0.20
Nodes (3): LeviathanGoal, summonInWater(), wetAt()

### Community 137 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 139 - "potionEffects.js"
Cohesion: 0.18
Nodes (13): ENTITY_RENDERERS, ENTITY_TICKERS, deathEffect(), DONE, GUST, gust(), OOZE, ooze() (+5 more)

### Community 141 - "texTile"
Cohesion: 0.21
Nodes (8): fenetrePixel(), clamp01(), lum(), rng(), texAlpha(), texTile(), Tile, W()

### Community 143 - "pyramid.js"
Cohesion: 0.18
Nodes (13): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece(), planPyramid() (+5 more)

### Community 144 - "faune.js"
Cohesion: 0.20
Nodes (13): climateOf(), pickVariant(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 145 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 146 - "heldItem.js"
Cohesion: 0.21
Nodes (13): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+5 more)

### Community 148 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 149 - "bardes.js"
Cohesion: 0.19
Nodes (10): MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE (+2 more)

### Community 150 - ".update"
Cohesion: 0.32
Nodes (5): clamp(), Frissons, rand(), smooth(), threatLevel()

### Community 151 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 152 - "emitPower"
Cohesion: 0.31
Nodes (13): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+5 more)

### Community 153 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 154 - "blockAnimations.js"
Cohesion: 0.15
Nodes (12): BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, NEIGHBORS (+4 more)

### Community 156 - "vitres-troncs.test.js"
Cohesion: 0.24
Nodes (10): BARK, entryFor(), INDEX, LOG_WOODS, logIndexOf(), logKind(), logVariant(), STYLE_OF (+2 more)

### Community 157 - "trident-masse.test.js"
Cohesion: 0.21
Nodes (7): SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), setup(), solid()

### Community 158 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 160 - "mobVoices.js"
Cohesion: 0.29
Nodes (9): ALIASES, clack(), defaultVoice(), hash01(), KNOWN_VOICES, mobVoice(), shape(), voiceKeyFor() (+1 more)

### Community 161 - "abyssModels"
Cohesion: 0.27
Nodes (5): abyssModels(), leviathan(), leviathan_anneau(), leviathan_queue(), levScales()

### Community 166 - "weatherSounds.js"
Cohesion: 0.36
Nodes (4): patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 169 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 175 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 176 - "def"
Cohesion: 0.36
Nodes (8): def(), fenetreGroup(), one(), placeCurtain(), placeSill(), sideOf(), toggleFenetre(), wallFacing()

### Community 180 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1916 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `BLOCK`, `blocks.js`, `trialFX.js`, `shellBoxes.js`, `Blast.js`, `audio.test.js`, `mesher.js`, `EntityManager.js`, `survie.test.js`, `items/icons.js`, `hash2D`, `simulation-hooks.js`, `getItem`, `InventoryScreen.js`, `merveilles.js`, `Mob.js`, `bannerPatterns.js`, `heldItem.js`, `portal.js`, `treeFall.js`, `stationAnimations.js`, `blockTextures.js`, `blockAnimations.js`, `vitres-troncs.test.js`, `chestAnimations.js`, `obtention.test.js`, `constants.js`, `voltite.js`, `Vehicle.js`, `IoannaFX`, `fenetresAnimations.js`, `structures/index.js`, `models.js`, `explosifs.test.js`, `railing.js`, `PlayerView.js`, `crafting.js`, `mannequins.js`, `blockIndex`, `trees.js`, `blocks-behaviors.js`, `voltite-machines.js`, `citadelle.js`, `workbenchAnimations.js`, `noise`, `biomes.test.js`, `fire.js`, `AchievementsView.js`, `TerrainMaterial.js`, `blocs.js`, `minimap.test.js`, `balise.test.js`, `fonctionnels.test.js`, `hammerSmash.js`, `passage.js`, `particles.js`, `PoleSlideFX`, `ioanna.test.js`, `illageois.js`, `profondeurs.js`, `Weather.js`, `rampes.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 130 inferred relationships involving `bindSoundEvents()` (e.g. with `blindLandSound()` and `blindSound()`) actually correct?**
  _`bindSoundEvents()` has 130 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.03269218561543833 - nodes in this community are weakly interconnected._
- **Why does `three` connect `BLOCK` to `trialFX.js`, `blocks.js`, `main.js`, `armorModel.js`, `DayCycle.js`, `shellBoxes.js`, `audio.test.js`, `EntityManager.js`, `survie.test.js`, `getItem`, `InventoryScreen.js`, `leashes.js`, `heldItem.js`, `Mob.js`, `bannerPatterns.js`, `stationAnimations.js`, `portal.js`, `treeFall.js`, `Goal`, `chestAnimations.js`, `bowModel.js`, `obtention.test.js`, `constants.js`, `trident-masse.test.js`, `enchantTable.js`, `IoannaFX`, `fenetresAnimations.js`, `PostFX`, `models.js`, `explosifs.test.js`, `PlayerView.js`, `mannequins.js`, `ioannaPortalOpening.js`, `workbenchAnimations.js`, `discFX.js`, `PotionFX`, `noise`, `Fireball.js`, `harness.js`, `beaconBeams.js`, `TerrainMaterial.js`, `hammerSmash.js`, `trident.js`, `particles.js`, `PoleSlideFX`, `ExplosionFX`, `frissons.js`, `ioanna.test.js`, `ai-abysses.js`, `buildHeldItem`, `Weather.js`, `rampes.js`, `package.json`, `explosionFX.js`, `tridentModel.js`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02791946308724832 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `blocks.js`, `main.js`, `mesher.js`, `Blast.js`, `audio.test.js`, `EntityManager.js`, `survie.test.js`, `potionEffects.js`, `simulation-hooks.js`, `hash2D`, `getItem`, `pyramid.js`, `InventoryScreen.js`, `merveilles.js`, `Mob.js`, `portal.js`, `treeFall.js`, `vitres-troncs.test.js`, `chestAnimations.js`, `BLOCK_DEFS`, `obtention.test.js`, `constants.js`, `AbyssGenerator.js`, `enchantTable.js`, `voltite.js`, `structures/index.js`, `explosifs.test.js`, `railing.js`, `withState`, `IoannaGenerator.js`, `blockIndex`, `trees.js`, `blocks-behaviors.js`, `voltite-machines.js`, `citadelle.js`, `biomes.test.js`, `EliseGenerator.js`, `fire.js`, `TerrainMaterial.js`, `blocs.js`, `minimap.test.js`, `fonctionnels.test.js`, `passage.js`, `bubble-columns.test.js`, `ioanna.test.js`, `EliseCity.js`, `illageois.js`, `profondeurs.js`, `Weather.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._