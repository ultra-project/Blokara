# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 390 files · ~892,175 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6192 nodes · 17814 edges · 190 communities (155 shown, 35 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 851 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e60ade01`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EntityManager.js
- synth.js
- constants.js
- ai.js
- getItem
- BLOCK
- Player.js
- EntityManager
- main.js
- survie.test.js
- blockTextures.js
- mesher.js
- audio.test.js
- items/icons.js
- TerrainGenerator.js
- TrialFX
- introWater.js
- ParticleSystem
- blocks.js
- stationAnimations.js
- behaviors.js
- crafting.js
- ai-profondeurs.js
- SaveFile.js
- asie.test.js
- PlayerView.js
- bannerPatterns.js
- treeFall.js
- LucineGoal
- passage.js
- voltite.js
- enchantTable.js
- frissons.js
- Vehicle.js
- InventoryScreen
- chestAnimations.js
- structures/index.js
- ai-merveilles.js
- obtention.test.js
- Mob.js
- offline.js
- models.js
- profondeurs.js
- mannequins.js
- blocks-behaviors.js
- simulation-hooks.js
- citadelle.js
- InventoryScreen.js
- spritePixels
- PotionFX
- railing.js
- trees.js
- music.js
- beaconBeams.js
- commands.js
- heldItem.js
- AchievementsView.js
- Menus.js
- blockAnimations.js
- bubble-columns.test.js
- workbenchAnimations.js
- rgb
- voltite-machines.js
- buildModel
- asie.js
- merveilles.js
- t
- Simulation
- pages.yml
- explosifs.test.js
- keybinds.js
- NetherGenerator
- ioanna.test.js
- vnoise
- PlayerView
- Fireball.js
- IoannaFX
- balise.js
- fire.js
- PortalOpening
- ChunkWriter
- steps
- ioannaPortalOpening.js
- Options.js
- FugitiveGoal
- commerce.js
- trident.js
- Blokara
- ExplosionFX
- PoleSlideFX
- EliseGenerator.js
- Mob
- Quality.js
- portal.js
- EliseCity.js
- ioannaModels
- Hud.js
- buildChunkMesh
- IoannaGenerator
- LightEngine
- Weather.js
- mul
- illageois.js
- Player
- blocs.js
- portalOpening.js
- flowerSprites.js
- IoannaGenerator.js
- TerrainMaterial.js
- EliseGenerator
- mix
- attelage.js
- WeaponFX
- Weather
- package.json
- mobArmorModel.js
- headPainter
- mobilier.js
- WeatherState
- pyramid.js
- BlockReader
- morts-vivants.js
- armorModel.js
- DayCycle.js
- shellBoxes.js
- minimap.test.js
- harness.js
- Achievements
- BookScreen
- blockDecor.js
- water.test.js
- retintAll
- rampes.js
- particles.js
- potionEffects.js
- rampesEscalier.js
- Experience
- Keybinds
- frame
- WorldMap
- emitPower
- FLAG
- SHAPE
- steps
- Blast
- bardes.js
- Throwables
- explosiveTexture.js
- NetherGenerator.js
- disposeHeldItem
- faune.js
- WaterMaterial.js
- explosionFX.js
- weatherSounds.js
- .simulate
- elise-ville.test.js
- computeBoxes
- isLiquid
- .step
- ioannaVoxels.js
- SkyClock.js
- FlyGoal
- GoHomeGoal
- .get
- PostFX
- Chat
- ItemPreview
- Minimap
- FollowOwnerGoal
- TemptGoal
- sampleFace
- SleepController
- .constructor
- .landmarkColumn
- .update
- .render
- prepareIcons
- SurvivalHud.js
- Stats
- CLAUDE.md
- graphify-hook.sh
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
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (190 total, 35 thin omitted)

### Community 0 - "EntityManager.js"
Cohesion: 0.03
Nodes (122): TICK, rayBox(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+114 more)

### Community 1 - "synth.js"
Cohesion: 0.08
Nodes (143): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+135 more)

### Community 2 - "constants.js"
Cohesion: 0.05
Nodes (62): setMachineBlockEntities(), bindBlockAnimations(), createWaterMaterial(), collisionBoxes(), placementFor(), useBlock(), isSolid(), Chunk (+54 more)

### Community 3 - "ai.js"
Cohesion: 0.02
Nodes (34): Faune marine, Faune réelle, Ελίζ : des raisons d'y aller, BarterGoal, BossGoal, BreedGoal, CounselGoal, EatGrassGoal (+26 more)

### Community 4 - "getItem"
Cohesion: 0.04
Nodes (64): three, canSaddle(), LOOT, animateModel(), disposeModel(), SPECIES, VARIANTS, clearSkulls() (+56 more)

### Community 5 - "BLOCK"
Cohesion: 0.04
Nodes (76): events, listeners, nearestPlace(), SEARCH_RADII, useExplorationMap(), RECIPES, CAN_CAPACITY, COMPOST_FULL (+68 more)

### Community 6 - "Player.js"
Cohesion: 0.03
Nodes (78): fellTree(), holdsAxe(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH, MIN_LEAVES, N6 (+70 more)

### Community 7 - "EntityManager"
Cohesion: 0.04
Nodes (26): directionText(), EntityManager, chainFuse(), rollBarter(), rollCounsel(), canSpawnBatAt(), canSpawnInWaterAt(), canSpawnIoannaAt() (+18 more)

### Community 8 - "main.js"
Cohesion: 0.02
Nodes (93): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+85 more)

### Community 9 - "survie.test.js"
Cohesion: 0.04
Nodes (63): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit() (+55 more)

### Community 10 - "blockTextures.js"
Cohesion: 0.05
Nodes (72): createBlockTexAtlas(), alphaCache, baleEnd(), baleSide(), bee(), BUILDING, cache, clamp01() (+64 more)

### Community 11 - "mesher.js"
Cohesion: 0.03
Nodes (85): connectedState(), PATTERN, texRoleVariant(), AO_LEVELS, aoTmp, AXIS, BARREL_AXIS, BEACON_CORE_VARIANT (+77 more)

### Community 12 - "audio.test.js"
Cohesion: 0.04
Nodes (36): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+28 more)

### Community 13 - "items/icons.js"
Cohesion: 0.05
Nodes (82): AWN, badgeRows(), BARK, beaconCorePixel(), BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB (+74 more)

### Community 14 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (63): BIOME_NAMES_FR, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves() (+55 more)

### Community 15 - "TrialFX"
Cohesion: 0.05
Nodes (33): MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS (+25 more)

### Community 16 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 18 - "blocks.js"
Cohesion: 0.05
Nodes (44): hydrateTick(), growCrop(), MONSTER_RANGE, bedRespawnSpot(), FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS (+36 more)

### Community 19 - "stationAnimations.js"
Cohesion: 0.07
Nodes (28): animatedStation(), ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW (+20 more)

### Community 20 - "behaviors.js"
Cohesion: 0.04
Nodes (54): waterArea(), dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin() (+46 more)

### Community 21 - "crafting.js"
Cohesion: 0.04
Nodes (22): findRecipe(), loot, matches(), shapedMatch(), smeltResult(), TIER_LEVEL, trim(), addToCampfire() (+14 more)

### Community 22 - "ai-profondeurs.js"
Cohesion: 0.04
Nodes (21): ChaseGoal, ExplodeGoal, heightOf(), ConjureGoal, VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN (+13 more)

### Community 23 - "SaveFile.js"
Cohesion: 0.07
Nodes (28): title, dumpWorlds(), req(), downloadSaves(), idb(), localSnapshot(), mergeIntoBrowser(), packBrowserSaves() (+20 more)

### Community 24 - "asie.test.js"
Cohesion: 0.05
Nodes (44): runCommand(), blockDrops(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, dropsOf() (+36 more)

### Community 25 - "PlayerView.js"
Cohesion: 0.06
Nodes (52): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+44 more)

### Community 26 - "bannerPatterns.js"
Cohesion: 0.08
Nodes (35): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+27 more)

### Community 27 - "treeFall.js"
Cohesion: 0.08
Nodes (22): findTree(), isTreeLeaf(), isTreeLog(), getTerrainMaterial(), bindTreeFalls(), CREAK_TIME, FELL_DISTANCE, MAX_ANGLE (+14 more)

### Community 28 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 29 - "passage.js"
Cohesion: 0.07
Nodes (31): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+23 more)

### Community 30 - "voltite.js"
Cohesion: 0.08
Nodes (49): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+41 more)

### Community 31 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+24 more)

### Community 32 - "frissons.js"
Cohesion: 0.09
Nodes (37): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+29 more)

### Community 33 - "Vehicle.js"
Cohesion: 0.06
Nodes (16): IS_WATER, Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp() (+8 more)

### Community 34 - "InventoryScreen"
Cohesion: 0.11
Nodes (10): maxStack(), sameExtra(), stackExtra(), fitsSlot(), InventoryScreen, keepContents(), loadList(), same() (+2 more)

### Community 35 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 36 - "structures/index.js"
Cohesion: 0.10
Nodes (40): GRAD3, mulberry32(), int(), regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS, KINDS (+32 more)

### Community 37 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (24): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+16 more)

### Community 38 - "obtention.test.js"
Cohesion: 0.07
Nodes (36): VERDICT, SEEDS, EXPLORE_NAMES, isShearable(), defaultMob(), DUNGEON_MOBS, freeSpot(), h() (+28 more)

### Community 39 - "Mob.js"
Cohesion: 0.07
Nodes (36): GoalSelector, aimArrow(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4 (+28 more)

### Community 40 - "offline.js"
Cohesion: 0.09
Nodes (37): Ambience, BIG_FIRE, birdSong(), bloopSound(), bubblesSound(), caveWhisper(), columnSound(), cricketSound() (+29 more)

### Community 41 - "models.js"
Cohesion: 0.06
Nodes (42): animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+34 more)

### Community 42 - "profondeurs.js"
Cohesion: 0.07
Nodes (34): findGround(), FollowPartnerGoal, canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE (+26 more)

### Community 43 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 44 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (33): boxesOf(), canSurvive(), chestBox(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+25 more)

### Community 45 - "simulation-hooks.js"
Cohesion: 0.07
Nodes (34): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+26 more)

### Community 46 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 47 - "InventoryScreen.js"
Cohesion: 0.10
Nodes (32): applyOffer(), bookCost(), describeEnchants(), enchantLabel(), enchantOffers(), hashKey(), isEnchantable(), offerCosts() (+24 more)

### Community 48 - "spritePixels"
Cohesion: 0.19
Nodes (31): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+23 more)

### Community 49 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 50 - "railing.js"
Cohesion: 0.09
Nodes (33): texSetOf(), pushRailing(), pushRailingBoxes(), railingFaceVariant(), canonicalParts(), cellEdges(), CF, CF_DIRS (+25 more)

### Community 51 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 52 - "music.js"
Cohesion: 0.10
Nodes (24): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+16 more)

### Community 53 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 54 - "commands.js"
Cohesion: 0.09
Nodes (26): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+18 more)

### Community 55 - "heldItem.js"
Cohesion: 0.08
Nodes (33): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+25 more)

### Community 56 - "AchievementsView.js"
Cohesion: 0.11
Nodes (20): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), AchievementToast, bricks(), cardHtml() (+12 more)

### Community 57 - "Menus.js"
Cohesion: 0.10
Nodes (19): quitToTitle(), showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml() (+11 more)

### Community 58 - "blockAnimations.js"
Cohesion: 0.11
Nodes (15): animatable(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key(), LAND_TIME (+7 more)

### Community 59 - "bubble-columns.test.js"
Cohesion: 0.12
Nodes (13): BubbleColumnFX, helix(), riseSpeed(), rnd(), SAND, sign(), SOUL, COLUMN_RISE (+5 more)

### Community 60 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 61 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 62 - "voltite-machines.js"
Cohesion: 0.10
Nodes (29): fuelValue(), axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt(), def(), dispense() (+21 more)

### Community 63 - "buildModel"
Cohesion: 0.13
Nodes (23): buildModel(), warmModelTypes(), renderSkulls(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted() (+15 more)

### Community 64 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 65 - "merveilles.js"
Cohesion: 0.09
Nodes (29): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+21 more)

### Community 66 - "t"
Cohesion: 0.10
Nodes (12): NAME_CHARS, LEVEL_KEYS, t(), NameTagEditor, SIGN_CHARS, SIGN_LINES, SignEditor, LEVEL_NAMES (+4 more)

### Community 67 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 68 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 69 - "explosifs.test.js"
Cohesion: 0.10
Nodes (22): BURNT, RING_CACHE, VITRIFY, CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, rayGrid(), CHAIN_FUSE (+14 more)

### Community 70 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 71 - "NetherGenerator"
Cohesion: 0.14
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 72 - "ioanna.test.js"
Cohesion: 0.10
Nodes (23): AXIS_Y, DIVA_MINIONS, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP, IOANNA_SPAWNS, EX_LESSONS, FILLED (+15 more)

### Community 73 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 74 - "PlayerView"
Cohesion: 0.15
Nodes (6): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 75 - "Fireball.js"
Cohesion: 0.08
Nodes (11): Arrow, aimFireball(), Fireball, LARGE_FIREBALL, MUSIC_NOTE, PAPER_BALL, SMALL_FIREBALL, SOFT (+3 more)

### Community 77 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 78 - "fire.js"
Cohesion: 0.14
Nodes (23): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+15 more)

### Community 79 - "PortalOpening"
Cohesion: 0.16
Nodes (4): phase(), PortalOpening, rnd(), smooth()

### Community 80 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 81 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 82 - "ioannaPortalOpening.js"
Cohesion: 0.17
Nodes (12): FLOOR_RING, clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening, ORB_COLORS (+4 more)

### Community 83 - "Options.js"
Cohesion: 0.14
Nodes (11): lang, nav, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+3 more)

### Community 84 - "FugitiveGoal"
Cohesion: 0.11
Nodes (4): AvoidPlayerGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 85 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 86 - "trident.js"
Cohesion: 0.13
Nodes (20): attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic(), recallTridents() (+12 more)

### Community 87 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 88 - "ExplosionFX"
Cohesion: 0.11
Nodes (6): Effects, SHAPES, texture(), textures, ExplosionFX, shadedCube()

### Community 89 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 90 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 92 - "Quality.js"
Cohesion: 0.15
Nodes (16): setFireSpread(), blockName(), applyQuality(), applyRenderDistance(), debugLines(), options, qualityLevel(), detectLevel() (+8 more)

### Community 93 - "portal.js"
Cohesion: 0.17
Nodes (23): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+15 more)

### Community 94 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 96 - "Hud.js"
Cohesion: 0.12
Nodes (8): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS

### Community 97 - "buildChunkMesh"
Cohesion: 0.17
Nodes (23): meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh(), cornerLight() (+15 more)

### Community 99 - "IoannaGenerator"
Cohesion: 0.18
Nodes (6): biomeAngle(), clamp01(), IoannaGenerator, SHRINES, smooth(), SOCLES

### Community 100 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 101 - "Weather.js"
Cohesion: 0.16
Nodes (16): SOUND_SPEED, isRainWatered(), DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE (+8 more)

### Community 102 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 103 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 105 - "blocs.js"
Cohesion: 0.15
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 106 - "portalOpening.js"
Cohesion: 0.16
Nodes (16): PORTAL_TYPES, setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing() (+8 more)

### Community 107 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 108 - "IoannaGenerator.js"
Cohesion: 0.11
Nodes (17): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), keyColors(), ARRIVAL_PORTAL, B(), FEATURES (+9 more)

### Community 109 - "TerrainMaterial.js"
Cohesion: 0.13
Nodes (19): createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT, LOG_WOOD_LIST, PATTERN_DEFINES, weatherUniforms(), TEX_DRAWS, TEX_ROLES (+11 more)

### Community 111 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 112 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 113 - "WeaponFX"
Cohesion: 0.18
Nodes (7): thrown, bindWeaponFX(), FOAM, LOYAL, rnd(), STEEL, WeaponFX

### Community 115 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 116 - "mobArmorModel.js"
Cohesion: 0.17
Nodes (17): buildPieces(), clamp(), crackedScale(), disposeArmor(), disposePieces(), hashN(), HORSE_PIECES, lookOf() (+9 more)

### Community 117 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 118 - "mobilier.js"
Cohesion: 0.14
Nodes (16): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+8 more)

### Community 119 - "WeatherState"
Cohesion: 0.12
Nodes (5): approach(), clamp01(), WeatherState, Bolt, run()

### Community 120 - "pyramid.js"
Cohesion: 0.14
Nodes (17): B, LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece() (+9 more)

### Community 122 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 123 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 124 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 125 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 126 - "minimap.test.js"
Cohesion: 0.23
Nodes (13): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+5 more)

### Community 127 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 128 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 129 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 130 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 131 - "water.test.js"
Cohesion: 0.17
Nodes (10): rnd(), WaterfallFX, LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache (+2 more)

### Community 132 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 133 - "rampes.js"
Cohesion: 0.15
Nodes (13): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+5 more)

### Community 134 - "particles.js"
Cohesion: 0.14
Nodes (5): bindParticleEvents(), DEFAULT_CAPACITY, hexRgb(), mobMid(), ParticlePool

### Community 135 - "potionEffects.js"
Cohesion: 0.18
Nodes (13): ENTITY_RENDERERS, ENTITY_TICKERS, deathEffect(), DONE, GUST, gust(), OOZE, ooze() (+5 more)

### Community 136 - "rampesEscalier.js"
Cohesion: 0.30
Nodes (14): B(), def(), faceName(), free(), isSlopeStair(), lateral(), lateralEdges(), nearestEdge() (+6 more)

### Community 137 - "Experience"
Cohesion: 0.22
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 139 - "frame"
Cohesion: 0.13
Nodes (6): frame(), showLoading(), startWorld(), updateFog(), updateNightVision(), Preparation

### Community 142 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 143 - "FLAG"
Cohesion: 0.26
Nodes (5): bindElytraFX(), ElytraFX, rnd(), SHELL, FLAG

### Community 144 - "SHAPE"
Cohesion: 0.27
Nodes (5): bindMobArmorFX(), COLORS, MobArmorFX, rnd(), SHAPE

### Community 145 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 146 - "Blast"
Cohesion: 0.27
Nodes (6): Blast, burntOf(), keyOf(), now(), ringColumns(), vitrified()

### Community 147 - "bardes.js"
Cohesion: 0.19
Nodes (10): MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE (+2 more)

### Community 148 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 149 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 150 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 151 - "disposeHeldItem"
Cohesion: 0.23
Nodes (4): ItemEntity, round2(), disposeHeldItem(), tintHeldItem()

### Community 152 - "faune.js"
Cohesion: 0.23
Nodes (11): biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose(), PUFF_HOLD, PUFF_RANGE (+3 more)

### Community 153 - "WaterMaterial.js"
Cohesion: 0.23
Nodes (4): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky

### Community 154 - "explosionFX.js"
Cohesion: 0.29
Nodes (11): cubeDir(), dustRing(), FIRE_RAMP, fireball(), KIND, mushroom(), pick(), rnd() (+3 more)

### Community 155 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 157 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 158 - "computeBoxes"
Cohesion: 0.24
Nodes (10): rot(), B(), computeBoxes(), lanternBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox() (+2 more)

### Community 159 - "isLiquid"
Cohesion: 0.36
Nodes (3): rayBox(), raycastVoxels(), isLiquid()

### Community 161 - "ioannaVoxels.js"
Cohesion: 0.42
Nodes (8): cache, hexRgb(), ioannaItemGeometry(), keyVoxelGeometry(), mix(), mul(), voxelGeometry(), wandVoxelGeometry()

### Community 162 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 166 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 172 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 174 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 176 - ".landmarkColumn"
Cohesion: 0.38
Nodes (3): hash3(), textPixel(), textWidth()

### Community 178 - ".update"
Cohesion: 0.40
Nodes (3): fireColor(), lerp(), voxelScale()

### Community 180 - "prepareIcons"
Cohesion: 0.33
Nodes (6): iconCacheKey(), packIcons(), prepareIcons(), readIconCache(), unpackIcons(), writeIconCache()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1817 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `EntityManager.js`, `blockDecor.js`, `constants.js`, `getItem`, `BLOCK`, `Player.js`, `rampes.js`, `rampesEscalier.js`, `survie.test.js`, `particles.js`, `blockTextures.js`, `audio.test.js`, `items/icons.js`, `TerrainGenerator.js`, `TrialFX`, `mesher.js`, `stationAnimations.js`, `behaviors.js`, `crafting.js`, `NetherGenerator.js`, `asie.test.js`, `PlayerView.js`, `bannerPatterns.js`, `treeFall.js`, `passage.js`, `voltite.js`, `Vehicle.js`, `chestAnimations.js`, `structures/index.js`, `ai-merveilles.js`, `obtention.test.js`, `Mob.js`, `models.js`, `profondeurs.js`, `mannequins.js`, `blocks-behaviors.js`, `simulation-hooks.js`, `citadelle.js`, `InventoryScreen.js`, `railing.js`, `trees.js`, `heldItem.js`, `AchievementsView.js`, `blockAnimations.js`, `bubble-columns.test.js`, `workbenchAnimations.js`, `voltite-machines.js`, `merveilles.js`, `explosifs.test.js`, `ioanna.test.js`, `balise.js`, `fire.js`, `Options.js`, `PoleSlideFX`, `portal.js`, `Weather.js`, `illageois.js`, `blocs.js`, `portalOpening.js`, `IoannaGenerator.js`, `TerrainMaterial.js`, `attelage.js`, `mobilier.js`, `morts-vivants.js`, `shellBoxes.js`, `minimap.test.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.026845637583892617 - nodes in this community are weakly interconnected._
- **Why does `three` connect `getItem` to `EntityManager.js`, `blockDecor.js`, `constants.js`, `BLOCK`, `Player.js`, `particles.js`, `main.js`, `survie.test.js`, `audio.test.js`, `TrialFX`, `stationAnimations.js`, `PlayerView.js`, `bannerPatterns.js`, `WaterMaterial.js`, `explosionFX.js`, `passage.js`, `treeFall.js`, `enchantTable.js`, `frissons.js`, `ioannaVoxels.js`, `chestAnimations.js`, `PostFX`, `Mob.js`, `models.js`, `mannequins.js`, `PotionFX`, `beaconBeams.js`, `heldItem.js`, `workbenchAnimations.js`, `buildModel`, `explosifs.test.js`, `ioanna.test.js`, `Fireball.js`, `ioannaPortalOpening.js`, `trident.js`, `ExplosionFX`, `PoleSlideFX`, `Weather.js`, `portalOpening.js`, `IoannaGenerator.js`, `TerrainMaterial.js`, `attelage.js`, `package.json`, `mobArmorModel.js`, `armorModel.js`, `DayCycle.js`, `shellBoxes.js`, `harness.js`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08065134099616858 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `EntityManager.js`, `constants.js`, `ai.js`, `getItem`, `water.test.js`, `Player.js`, `potionEffects.js`, `rampesEscalier.js`, `main.js`, `survie.test.js`, `mesher.js`, `audio.test.js`, `TerrainGenerator.js`, `blocks.js`, `behaviors.js`, `NetherGenerator.js`, `asie.test.js`, `treeFall.js`, `passage.js`, `voltite.js`, `enchantTable.js`, `elise-ville.test.js`, `structures/index.js`, `obtention.test.js`, `Mob.js`, `profondeurs.js`, `blocks-behaviors.js`, `simulation-hooks.js`, `citadelle.js`, `trees.js`, `bubble-columns.test.js`, `voltite-machines.js`, `asie.js`, `merveilles.js`, `explosifs.test.js`, `ioanna.test.js`, `fire.js`, `EliseGenerator.js`, `portal.js`, `EliseCity.js`, `Weather.js`, `illageois.js`, `blocs.js`, `portalOpening.js`, `IoannaGenerator.js`, `pyramid.js`, `morts-vivants.js`, `minimap.test.js`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._