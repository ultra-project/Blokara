# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 390 files · ~891,621 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6189 nodes · 17804 edges · 202 communities (166 shown, 36 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 851 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `46df6356`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blocks.js
- getItem
- Player.js
- synth.js
- simulation-hooks.js
- main.js
- mesher.js
- audio/index.js
- TrialFX
- introWater.js
- ParticleSystem
- EntityManager.js
- EntityManager
- crafting.js
- WorldStorage.js
- events.js
- InventoryScreen
- ai.js
- obtention.test.js
- voltite.js
- structures/index.js
- balise.js
- TerrainGenerator.js
- ItemEntity.js
- PlayerView.js
- items/icons.js
- Mob.js
- Mob
- passage.js
- rand
- StationAnimations
- itemUse.js
- chestAnimations.js
- ai-profondeurs.js
- t
- railing.js
- audio.test.js
- LucineGoal
- models.js
- explosionFX.js
- bannerPatterns.js
- mannequins.js
- Menus.js
- noise.js
- buildGoals
- Player
- PotionFX
- trees.js
- Blast.js
- harness.js
- blocks-behaviors.js
- voltite-machines.js
- spritePixels
- profondeurs.js
- Vehicle.js
- AchievementsView.js
- drawBlockIcon
- rgb
- behaviors.js
- TreeFalls
- water.js
- workbenchAnimations.js
- asie.js
- entity.test.js
- merveilles.js
- Hud.js
- trident.js
- NetherGenerator
- Simulation
- pages.yml
- fire.js
- treeFall.js
- PlayerView
- TerrainMaterial.js
- vnoise
- mobilier.js
- enchantTable.js
- IoannaFX
- PortalOpening
- blockTextures.js
- World
- heldItem.js
- attelage.js
- ioannaPortalOpening.js
- ChunkWriter
- steps
- sweepOsc
- ioanna.test.js
- Blokara
- commerce.js
- portal.js
- blockIndex
- PoleSlideFX
- Options.js
- .spawnHostiles
- frissons.js
- LightEngine
- EliseGenerator.js
- ioannaModels
- blocs.js
- commands.js
- EnchantTables
- EliseCity.js
- explosifs.test.js
- mul
- illageois.js
- BlockAnimations
- stationAnimations.js
- weather.js
- Fireball
- flowerSprites.js
- Quality.js
- IoannaGenerator.js
- mix
- BubbleColumnFX
- tridentModel.js
- Weather
- ramp
- EliseGenerator
- package.json
- headPainter
- Vitals
- IoannaGenerator
- faune.js
- morts-vivants.js
- portalOpening.js
- Experience
- keybinds.js
- armorModel.js
- isLiquid
- DayCycle.js
- shellBoxes.js
- minimap.test.js
- TerrainGenerator
- AvoidPlayerGoal
- Achievements
- blockDecor.js
- retintAll
- asie.test.js
- blockAnimations.test.js
- particles.js
- Keybinds
- WorldMap
- texTile
- FugitiveGoal
- Body
- WeatherState
- BannerCloth
- FLAG
- WeaponFX
- steps
- elise-ville.test.js
- .update
- Throwables
- explosiveTexture.js
- .damage
- MobArmorFX
- Tutorial
- NetherGenerator.js
- bardes.js
- potionEffects.js
- ai-ioanna.js
- FletriGoal
- SOLID
- computeBoxes
- Fishing
- saplings.js
- .constructor
- ioannaVoxels.js
- hex
- FlyGoal
- GoHomeGoal
- .attackEntity
- PostFX
- Minimap
- .landmarkColumn
- logWoods.js
- .getBlock
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- Preparation
- enchantFX.js
- buildingTextures
- StriderGoal
- weaponFX.js
- dimensions.js
- cartes-exploration.test.js
- CLAUDE.md
- graphify-hook.sh
- at
- at
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `withState()` - 138 edges
2. `noise()` - 133 edges
3. `EntityManager` - 133 edges
4. `BLOCK_DEFS` - 131 edges
5. `rgb()` - 129 edges
6. `ParticleSystem` - 129 edges
7. `getItem()` - 127 edges
8. `bindSoundEvents()` - 124 edges
9. `BLOCK` - 120 edges
10. `envAD()` - 119 edges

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

## Communities (202 total, 36 thin omitted)

### Community 0 - "blocks.js"
Cohesion: 0.04
Nodes (87): DIRS4, LAVA, WATER, CONTAINER_TYPES, COPPER_AGE_CHANCE, runCommand(), findRecipe(), stationOf() (+79 more)

### Community 1 - "getItem"
Cohesion: 0.04
Nodes (106): three, ARROW_GRAVITY, FORWARD, TIP_GEO, hit, TICK, LARGE_FIREBALL, MUSIC_NOTE (+98 more)

### Community 2 - "Player.js"
Cohesion: 0.03
Nodes (102): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+94 more)

### Community 3 - "synth.js"
Cohesion: 0.08
Nodes (123): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+115 more)

### Community 4 - "simulation-hooks.js"
Cohesion: 0.03
Nodes (88): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), setFishing() (+80 more)

### Community 5 - "main.js"
Cohesion: 0.02
Nodes (103): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+95 more)

### Community 6 - "mesher.js"
Cohesion: 0.03
Nodes (101): drawStationIcon(), stationPixel(), PATTERN, texRoleVariant(), texSetOf(), texVariant(), AO_LEVELS, aoTmp (+93 more)

### Community 7 - "audio/index.js"
Cohesion: 0.04
Nodes (40): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+32 more)

### Community 8 - "TrialFX"
Cohesion: 0.05
Nodes (33): MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS (+25 more)

### Community 9 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 11 - "EntityManager.js"
Cohesion: 0.05
Nodes (69): ARROW_SPEED, AMBIENT_CAP, BAT_MAX_Y, biomeSpawns(), canSpawnEliseAt(), canSpawnHostileAt(), canSpawnIoannaAt(), canSpawnNetherAt() (+61 more)

### Community 12 - "EntityManager"
Cohesion: 0.05
Nodes (14): directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), canMate(), hybridOf() (+6 more)

### Community 13 - "crafting.js"
Cohesion: 0.03
Nodes (29): loot, matches(), shapedMatch(), TIER_LEVEL, trim(), bookCost(), ENCHANTMENTS, ANVIL_WEAR (+21 more)

### Community 14 - "WorldStorage.js"
Cohesion: 0.06
Nodes (35): dumpWorlds(), req(), decode(), rleDecode(), rleDecode8(), rleEncode(), downloadSaves(), idb() (+27 more)

### Community 15 - "events.js"
Cohesion: 0.04
Nodes (45): events, listeners, canSurvive(), sturdy(), topSupport(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult() (+37 more)

### Community 16 - "InventoryScreen"
Cohesion: 0.07
Nodes (26): findItem(), describeEnchants(), enchantLabel(), bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+18 more)

### Community 17 - "ai.js"
Cohesion: 0.03
Nodes (15): BarterGoal, BreedGoal, CounselGoal, FollowParentGoal, FUGITIVE_REST, FUGITIVE_RUN, Goal, heightOf() (+7 more)

### Community 18 - "obtention.test.js"
Cohesion: 0.05
Nodes (53): SEEDS, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), JOB_TRADES, isShearable(), randomBook() (+45 more)

### Community 19 - "voltite.js"
Cohesion: 0.07
Nodes (63): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+55 more)

### Community 20 - "structures/index.js"
Cohesion: 0.07
Nodes (55): SEA_LEVEL, mulberry32(), int(), LOOSE, regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS (+47 more)

### Community 21 - "balise.js"
Cohesion: 0.06
Nodes (44): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+36 more)

### Community 22 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (52): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+44 more)

### Community 23 - "ItemEntity.js"
Cohesion: 0.08
Nodes (28): ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), warmModelTypes(), buildHeldItem(), disposeHeldItem() (+20 more)

### Community 24 - "PlayerView.js"
Cohesion: 0.06
Nodes (49): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+41 more)

### Community 25 - "items/icons.js"
Cohesion: 0.04
Nodes (55): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+47 more)

### Community 26 - "Mob.js"
Cohesion: 0.05
Nodes (35): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+27 more)

### Community 27 - "Mob"
Cohesion: 0.06
Nodes (6): GoalSelector, disposeGear(), Mob, sizesOf(), validVariant(), wearsGold()

### Community 28 - "passage.js"
Cohesion: 0.07
Nodes (32): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+24 more)

### Community 29 - "rand"
Cohesion: 0.11
Nodes (38): Ambience, BIG_FIRE, birdSong(), bloopSound(), bubblesSound(), caveWhisper(), columnSound(), cricketSound() (+30 more)

### Community 30 - "StationAnimations"
Cohesion: 0.11
Nodes (8): animatedStation(), boxesOf(), center(), ease(), heatColor(), StationAnimations, stationFrame(), hammerAngle()

### Community 31 - "itemUse.js"
Cohesion: 0.07
Nodes (35): BOOST_SECONDS, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), BOOK_PAGES, cleanPages() (+27 more)

### Community 32 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 33 - "ai-profondeurs.js"
Cohesion: 0.05
Nodes (17): ChaseGoal, ExplodeGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN, isWatched() (+9 more)

### Community 34 - "t"
Cohesion: 0.08
Nodes (21): LEVEL_KEYS, PAGE_CHARS, TITLE_CHARS, blockName(), lang, LANGS, nav, t() (+13 more)

### Community 35 - "railing.js"
Cohesion: 0.08
Nodes (41): B(), def(), faceName(), free(), isSlopeStair(), lateral(), lateralEdges(), nearestEdge() (+33 more)

### Community 36 - "audio.test.js"
Cohesion: 0.06
Nodes (31): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+23 more)

### Community 37 - "LucineGoal"
Cohesion: 0.06
Nodes (8): airBox(), floorBelow(), HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight(), PaperGoal

### Community 38 - "models.js"
Cohesion: 0.06
Nodes (42): animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+34 more)

### Community 39 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 40 - "bannerPatterns.js"
Cohesion: 0.10
Nodes (34): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+26 more)

### Community 41 - "mannequins.js"
Cohesion: 0.10
Nodes (16): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin(), Mannequins (+8 more)

### Community 42 - "Menus.js"
Cohesion: 0.09
Nodes (21): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+13 more)

### Community 43 - "noise.js"
Cohesion: 0.15
Nodes (34): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+26 more)

### Community 44 - "buildGoals"
Cohesion: 0.07
Nodes (16): Faune marine, Faune réelle, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN (+8 more)

### Community 45 - "Player"
Cohesion: 0.10
Nodes (4): hugPoint(), slideVelocity(), Player, columnLift()

### Community 46 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 47 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 48 - "Blast.js"
Cohesion: 0.10
Nodes (12): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+4 more)

### Community 49 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 50 - "blocks-behaviors.js"
Cohesion: 0.10
Nodes (30): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+22 more)

### Community 51 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 52 - "spritePixels"
Cohesion: 0.20
Nodes (29): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+21 more)

### Community 53 - "profondeurs.js"
Cohesion: 0.09
Nodes (33): findGround(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+25 more)

### Community 54 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): IS_WATER, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 55 - "AchievementsView.js"
Cohesion: 0.11
Nodes (20): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, iconURL(), achievementsHtml(), AchievementToast, bricks() (+12 more)

### Community 56 - "drawBlockIcon"
Cohesion: 0.11
Nodes (35): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+27 more)

### Community 57 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 58 - "behaviors.js"
Cohesion: 0.07
Nodes (23): LOOT_BLOCKS, blockBroken(), breaks, collisionCache, FULL, hasRandomTick(), lookup(), neighborChanged() (+15 more)

### Community 59 - "TreeFalls"
Cohesion: 0.15
Nodes (6): getTerrainMaterial(), octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 60 - "water.js"
Cohesion: 0.08
Nodes (25): rnd(), WaterfallFX, AQUIFER_CELL, aquiferAt(), blockIndexOffset, cavernBoost(), cellLevel(), DX (+17 more)

### Community 61 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 62 - "asie.js"
Cohesion: 0.09
Nodes (29): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+21 more)

### Community 63 - "entity.test.js"
Cohesion: 0.07
Nodes (22): carryItems(), canMergeStacks(), ITEM_LIFETIME, mergeStacks(), BIOME_IDS, BREED_COOLDOWN, GROW_TICKS, run() (+14 more)

### Community 64 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 65 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 66 - "trident.js"
Cohesion: 0.11
Nodes (25): enchantLevel(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), attachModel(), canChannel() (+17 more)

### Community 67 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 68 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 69 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 70 - "fire.js"
Cohesion: 0.12
Nodes (25): chainFuse(), EXPLOSIVE_BLOCKS, EXPLOSIVES, rayGrid(), AGES, agesOf(), catchAt(), consume() (+17 more)

### Community 71 - "treeFall.js"
Cohesion: 0.09
Nodes (25): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+17 more)

### Community 72 - "PlayerView"
Cohesion: 0.14
Nodes (9): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow() (+1 more)

### Community 73 - "TerrainMaterial.js"
Cohesion: 0.09
Nodes (21): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT (+13 more)

### Community 74 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 75 - "mobilier.js"
Cohesion: 0.09
Nodes (25): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+17 more)

### Community 76 - "enchantTable.js"
Cohesion: 0.14
Nodes (28): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+20 more)

### Community 77 - "IoannaFX"
Cohesion: 0.25
Nodes (3): IoannaFX, keyColors(), rnd()

### Community 78 - "PortalOpening"
Cohesion: 0.17
Nodes (6): clamp01(), phase(), PortalOpening, rnd(), smooth(), setup()

### Community 79 - "blockTextures.js"
Cohesion: 0.10
Nodes (25): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, crystalline(), DEFS, facets() (+17 more)

### Community 80 - "World"
Cohesion: 0.14
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 81 - "heldItem.js"
Cohesion: 0.12
Nodes (28): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+20 more)

### Community 82 - "attelage.js"
Cohesion: 0.11
Nodes (17): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+9 more)

### Community 83 - "ioannaPortalOpening.js"
Cohesion: 0.16
Nodes (12): FLOOR_RING, clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening, ORB_COLORS (+4 more)

### Community 84 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 85 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 86 - "sweepOsc"
Cohesion: 0.15
Nodes (25): RECIPES, bigExplosionSound(), blockSound(), clickSound(), deathSound(), demonGrowlSound(), demonRoarSound(), eatSound() (+17 more)

### Community 87 - "ioanna.test.js"
Cohesion: 0.11
Nodes (20): IOANNA_SPAWNS, EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt() (+12 more)

### Community 88 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 89 - "commerce.js"
Cohesion: 0.14
Nodes (22): canAfford(), canTrade(), doTrade(), LEVEL_XP, levelOf(), offersFor(), pickN(), removeItems() (+14 more)

### Community 90 - "portal.js"
Cohesion: 0.16
Nodes (24): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+16 more)

### Community 91 - "blockIndex"
Cohesion: 0.21
Nodes (15): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld() (+7 more)

### Community 92 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 93 - "Options.js"
Cohesion: 0.15
Nodes (10): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 94 - ".spawnHostiles"
Cohesion: 0.14
Nodes (6): canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize(), herdSize(), shouldDespawnHostile()

### Community 95 - "frissons.js"
Cohesion: 0.15
Nodes (20): BEHIND_COS, buildEyes(), cellNoise(), eyeClusters(), faceCache, faceOf(), FACING_COS, haloTexture() (+12 more)

### Community 96 - "LightEngine"
Cohesion: 0.15
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 97 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 99 - "blocs.js"
Cohesion: 0.14
Nodes (19): currentWorld(), absorbWater(), axeResult(), chainBox(), def(), isWater(), N6, PHARE_BASE (+11 more)

### Community 100 - "commands.js"
Cohesion: 0.11
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+5 more)

### Community 101 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 103 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 104 - "explosifs.test.js"
Cohesion: 0.13
Nodes (16): CREATIVE_EXPLOSIVES, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn() (+8 more)

### Community 105 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 106 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 107 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 108 - "stationAnimations.js"
Cohesion: 0.12
Nodes (19): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+11 more)

### Community 109 - "weather.js"
Cohesion: 0.13
Nodes (14): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, isRainingAt(), PRECIP, SNOW_LINE (+6 more)

### Community 110 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 111 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 112 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 113 - "IoannaGenerator.js"
Cohesion: 0.11
Nodes (17): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), B(), clamp01(), FEATURES, GROUND (+9 more)

### Community 114 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 115 - "BubbleColumnFX"
Cohesion: 0.27
Nodes (7): BubbleColumnFX, helix(), riseSpeed(), rnd(), SAND, sign(), SOUL

### Community 116 - "tridentModel.js"
Cohesion: 0.12
Nodes (18): BRONZE, BRONZE_L, buildTrident(), cache, disposeTrident(), LEATHER, LEATHER_L, material() (+10 more)

### Community 118 - "ramp"
Cohesion: 0.24
Nodes (20): baleEnd(), baleSide(), coral(), deadCoral(), fbm(), fineRock(), hashI(), hiveBottom() (+12 more)

### Community 120 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 121 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 122 - "Vitals"
Cohesion: 0.18
Nodes (5): Vitals, makePlayer(), makeManager(), makeWorld(), player()

### Community 124 - "faune.js"
Cohesion: 0.16
Nodes (16): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, climateOf(), pickVariant(), biomeUnder(), DIM_TICKS, FROG_COLOR (+8 more)

### Community 125 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 126 - "portalOpening.js"
Cohesion: 0.20
Nodes (13): setPortalOpener(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), HIT_STOP, ignitionDistances() (+5 more)

### Community 127 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 128 - "keybinds.js"
Cohesion: 0.16
Nodes (11): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+3 more)

### Community 129 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 130 - "isLiquid"
Cohesion: 0.16
Nodes (6): pointInBoxes(), rayBox(), raycastVoxels(), isLiquid(), soulColumnDepth(), chestPartner()

### Community 131 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 132 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 133 - "minimap.test.js"
Cohesion: 0.23
Nodes (13): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+5 more)

### Community 134 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 135 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 136 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 137 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 138 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 139 - "asie.test.js"
Cohesion: 0.15
Nodes (12): MAX_BAMBOO_HEIGHT, iconMask(), PATTERNS, at(), cache, census(), chunk(), g (+4 more)

### Community 140 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 141 - "particles.js"
Cohesion: 0.14
Nodes (5): bindParticleEvents(), DEFAULT_CAPACITY, hexRgb(), mobMid(), ParticlePool

### Community 145 - "texTile"
Cohesion: 0.20
Nodes (8): clamp01(), kelpSide(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 146 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Ελίζ : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 148 - "WeatherState"
Cohesion: 0.15
Nodes (3): WeatherState, Bolt, createPrecipLayer()

### Community 150 - "FLAG"
Cohesion: 0.26
Nodes (5): bindElytraFX(), ElytraFX, rnd(), SHELL, FLAG

### Community 152 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 153 - "elise-ville.test.js"
Cohesion: 0.17
Nodes (12): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+4 more)

### Community 154 - ".update"
Cohesion: 0.32
Nodes (5): clamp(), Frissons, rand(), smooth(), threatLevel()

### Community 155 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 156 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 158 - "MobArmorFX"
Cohesion: 0.31
Nodes (4): bindMobArmorFX(), COLORS, MobArmorFX, rnd()

### Community 160 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 161 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 162 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 163 - "ai-ioanna.js"
Cohesion: 0.20
Nodes (6): AXIS_Y, DIVA_MINIONS, DivaGoal, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP

### Community 165 - "SOLID"
Cohesion: 0.29
Nodes (8): blockTop(), IS_LAVA, SOLID, supports(), classify(), DIRS, findPath(), floorOffset()

### Community 166 - "computeBoxes"
Cohesion: 0.24
Nodes (10): rot(), B(), computeBoxes(), lanternBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox() (+2 more)

### Community 168 - "saplings.js"
Cohesion: 0.31
Nodes (8): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree(), worldIO()

### Community 169 - ".constructor"
Cohesion: 0.22
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 170 - "ioannaVoxels.js"
Cohesion: 0.42
Nodes (8): cache, hexRgb(), ioannaItemGeometry(), keyVoxelGeometry(), mix(), mul(), voxelGeometry(), wandVoxelGeometry()

### Community 171 - "hex"
Cohesion: 0.33
Nodes (10): bee(), comb(), hex(), hiveBody(), nestBottom(), nestFront(), nestPaper(), nestSide() (+2 more)

### Community 175 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 177 - ".landmarkColumn"
Cohesion: 0.28
Nodes (3): hash3(), textPixel(), textWidth()

### Community 178 - "logWoods.js"
Cohesion: 0.33
Nodes (8): BARK, entryFor(), INDEX, LOG_WOODS, logIndexOf(), logKind(), logVariant(), STYLE_OF

### Community 179 - ".getBlock"
Cohesion: 0.22
Nodes (7): st(), st(), keyAt(), key(), st(), key(), st()

### Community 186 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 188 - "enchantFX.js"
Cohesion: 0.43
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 192 - "weaponFX.js"
Cohesion: 0.33
Nodes (5): thrown, bindWeaponFX(), FOAM, LOYAL, STEEL

### Community 193 - "dimensions.js"
Cohesion: 0.40
Nodes (4): createGenerator(), DIMENSIONS, transferList(), generatedBlocks()

### Community 197 - "at"
Cohesion: 0.67
Nodes (3): at(), chunk(), key()

### Community 198 - "at"
Cohesion: 0.67
Nodes (3): at(), chunk(), key()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1816 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `getItem`, `Player.js`, `simulation-hooks.js`, `shellBoxes.js`, `minimap.test.js`, `audio/index.js`, `TrialFX`, `blockDecor.js`, `mesher.js`, `EntityManager.js`, `blockAnimations.test.js`, `crafting.js`, `particles.js`, `events.js`, `WorldStorage.js`, `asie.test.js`, `obtention.test.js`, `voltite.js`, `structures/index.js`, `balise.js`, `TerrainGenerator.js`, `ItemEntity.js`, `PlayerView.js`, `items/icons.js`, `Mob.js`, `passage.js`, `itemUse.js`, `chestAnimations.js`, `NetherGenerator.js`, `t`, `railing.js`, `audio.test.js`, `models.js`, `saplings.js`, `bannerPatterns.js`, `mannequins.js`, `noise.js`, `trees.js`, `Blast.js`, `blocks-behaviors.js`, `voltite-machines.js`, `logWoods.js`, `profondeurs.js`, `Vehicle.js`, `AchievementsView.js`, `behaviors.js`, `water.js`, `workbenchAnimations.js`, `merveilles.js`, `fire.js`, `treeFall.js`, `mobilier.js`, `blockTextures.js`, `heldItem.js`, `attelage.js`, `ioanna.test.js`, `portal.js`, `PoleSlideFX`, `blocs.js`, `explosifs.test.js`, `illageois.js`, `stationAnimations.js`, `IoannaGenerator.js`, `morts-vivants.js`, `portalOpening.js`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03995092400889502 - nodes in this community are weakly interconnected._
- **Why does `three` connect `getItem` to `blocks.js`, `armorModel.js`, `Player.js`, `DayCycle.js`, `shellBoxes.js`, `main.js`, `audio/index.js`, `TrialFX`, `blockDecor.js`, `EntityManager.js`, `blockAnimations.test.js`, `particles.js`, `crafting.js`, `events.js`, `obtention.test.js`, `balise.js`, `ItemEntity.js`, `PlayerView.js`, `Mob.js`, `passage.js`, `itemUse.js`, `chestAnimations.js`, `ai-ioanna.js`, `models.js`, `explosionFX.js`, `bannerPatterns.js`, `mannequins.js`, `ioannaVoxels.js`, `PotionFX`, `PostFX`, `harness.js`, `behaviors.js`, `workbenchAnimations.js`, `entity.test.js`, `trident.js`, `treeFall.js`, `TerrainMaterial.js`, `enchantTable.js`, `heldItem.js`, `attelage.js`, `ioannaPortalOpening.js`, `ioanna.test.js`, `PoleSlideFX`, `frissons.js`, `explosifs.test.js`, `stationAnimations.js`, `IoannaGenerator.js`, `tridentModel.js`, `package.json`, `portalOpening.js`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.036256736893679566 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `getItem`, `Player.js`, `simulation-hooks.js`, `main.js`, `minimap.test.js`, `mesher.js`, `EntityManager.js`, `asie.test.js`, `blockAnimations.test.js`, `events.js`, `ai.js`, `obtention.test.js`, `voltite.js`, `structures/index.js`, `TerrainGenerator.js`, `elise-ville.test.js`, `Mob.js`, `passage.js`, `itemUse.js`, `NetherGenerator.js`, `potionEffects.js`, `railing.js`, `audio.test.js`, `saplings.js`, `noise.js`, `trees.js`, `Blast.js`, `blocks-behaviors.js`, `voltite-machines.js`, `profondeurs.js`, `behaviors.js`, `water.js`, `asie.js`, `bubble-columns.test.js`, `merveilles.js`, `entity.test.js`, `fire.js`, `treeFall.js`, `enchantTable.js`, `ioanna.test.js`, `portal.js`, `EliseGenerator.js`, `blocs.js`, `EliseCity.js`, `explosifs.test.js`, `illageois.js`, `IoannaGenerator.js`, `morts-vivants.js`, `portalOpening.js`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._