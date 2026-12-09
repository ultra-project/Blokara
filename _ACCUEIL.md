# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 362 files · ~820,255 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5740 nodes · 16514 edges · 192 communities (149 shown, 43 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 768 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `70d145da`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blocks.js
- behaviors.js
- synth.js
- Player.js
- getItem
- main.js
- audio.test.js
- mesher.js
- EntityManager
- potions-lot10.test.js
- InventoryScreen.js
- TerrainGenerator.js
- ParticleSystem
- crafting.js
- InventoryScreen
- items/icons.js
- EntityManager.js
- voltite.js
- structures/index.js
- balise.js
- portalOpening.js
- buildGoals
- obtention.test.js
- introWater.js
- chestAnimations.js
- PlayerView.js
- NetherGenerator.js
- Mob
- AchievementsView.js
- StationAnimations
- dynamite.test.js
- bannerPatterns.js
- ai.js
- ai-merveilles.js
- explosionFX.js
- models.js
- mannequins.js
- minimap.test.js
- mobilier.js
- blocks-behaviors.js
- citadelle.js
- frissons.js
- entity.test.js
- Blast.js
- vnoise
- t
- discFX.js
- PotionFX
- Goal
- harness.js
- rgb
- voltite-machines.js
- trees.js
- LucineGoal
- profondeurs.js
- workbenchAnimations.js
- rand
- heldItem.js
- TreeFalls
- Hud.js
- merveilles.js
- TrialFX
- treeFall.js
- Simulation
- pages.yml
- Vehicle.js
- keybinds.js
- Menus.js
- AvatarPreview.js
- TerrainMaterial.js
- enchantTable.js
- blockReader.js
- passage.js
- PlayerView
- ChunkWriter
- World
- steps
- fire.js
- trident.js
- Blokara
- commerce.js
- particles.js
- filter
- PoleSlideFX
- blockTextures.js
- EliseGenerator.js
- blockIndex
- WorldStorage.js
- stationAnimations.js
- LightEngine
- blocs.js
- spritePixels
- buildChunkMesh
- EnchantTables
- music.js
- Mob.js
- mul
- illageois.js
- Options.js
- BlockAnimations
- Fireball
- attelage.js
- Weather
- flowerSprites.js
- ramp
- EliseGenerator
- fonctionnels.js
- WeatherState
- Quality.js
- Player
- package.json
- headPainter
- transport.test.js
- EliseCity.js
- Weather.js
- morts-vivants.js
- trialFX.js
- armorModel.js
- DayCycle.js
- shellBoxes.js
- asie.js
- pyramid.js
- TerrainGenerator
- AvoidPlayerGoal
- blockDecor.js
- BookScreen
- SleepController
- blockAnimations.test.js
- PassageFX
- potionEffects.js
- mix
- Keybinds
- FugitiveGoal
- .step
- BannerCloth
- WeaponFX
- texTile
- steps
- faune.js
- Throwables
- explosiveTexture.js
- glow
- elise-ville.test.js
- bardes.js
- Experience
- Fishing
- saplings.js
- .constructor
- bowModel.js
- ElytraFX
- MobArmorFX
- hex
- .updateFournaise
- weatherSounds.js
- FlyGoal
- GoHomeGoal
- CloudGoal
- PostFX
- Chat
- ItemPreview
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- Preparation
- buildingTextures
- BreedGoal
- IdleLookGoal
- StriderGoal
- WanderGoal
- Atlas
- enchantFX.js
- .cityColumn
- .landmarkColumn
- .get
- hexRgb
- ParticlePool
- Sheet
- cartes-exploration.test.js
- .updateTarget
- Stats
- CLAUDE.md
- graphify-hook.sh
- at
- at
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 129 edges
2. `rgb()` - 129 edges
3. `ParticleSystem` - 129 edges
4. `noise()` - 128 edges
5. `withState()` - 128 edges
6. `bindSoundEvents()` - 124 edges
7. `BLOCK_DEFS` - 123 edges
8. `getItem()` - 122 edges
9. `envAD()` - 115 edges
10. `BLOCK` - 114 edges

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

## Communities (192 total, 43 thin omitted)

### Community 0 - "blocks.js"
Cohesion: 0.04
Nodes (97): CONTAINER_TYPES, COPPER_AGE_CHANCE, runCommand(), blockDrops(), findRecipe(), smeltResult(), campfireResult(), cauldronUse() (+89 more)

### Community 1 - "behaviors.js"
Cohesion: 0.02
Nodes (113): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), setFishing() (+105 more)

### Community 2 - "synth.js"
Cohesion: 0.08
Nodes (128): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+120 more)

### Community 3 - "Player.js"
Cohesion: 0.03
Nodes (83): matches(), shapedMatch(), BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector() (+75 more)

### Community 4 - "getItem"
Cohesion: 0.05
Nodes (82): three, canSaddle(), BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot() (+74 more)

### Community 5 - "main.js"
Cohesion: 0.02
Nodes (98): removeAchievements(), findNearbyPortal(), findPortalSite(), portalTypeOf(), achievements, achToast, bannerCloth, beaconBeams (+90 more)

### Community 6 - "audio.test.js"
Cohesion: 0.03
Nodes (40): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+32 more)

### Community 7 - "mesher.js"
Cohesion: 0.03
Nodes (92): rot(), PATTERN, texRoleVariant(), texVariant(), AO_LEVELS, aoTmp, at(), AXIS (+84 more)

### Community 8 - "EntityManager"
Cohesion: 0.04
Nodes (16): setAbsorbed(), sulfurKind(), directionText(), EntityManager, rayBox(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll() (+8 more)

### Community 9 - "potions-lot10.test.js"
Cohesion: 0.05
Nodes (44): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+36 more)

### Community 10 - "InventoryScreen.js"
Cohesion: 0.05
Nodes (57): events, listeners, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), byKey, byKind (+49 more)

### Community 11 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (67): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+59 more)

### Community 13 - "crafting.js"
Cohesion: 0.04
Nodes (27): breakTime(), canHarvest(), loot, LOOT_BLOCKS, RECIPES, TIER_LEVEL, trim(), dressMannequin() (+19 more)

### Community 14 - "InventoryScreen"
Cohesion: 0.07
Nodes (27): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+19 more)

### Community 15 - "items/icons.js"
Cohesion: 0.06
Nodes (69): badgeRows(), BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+61 more)

### Community 16 - "EntityManager.js"
Cohesion: 0.05
Nodes (61): AMBIENT_CAP, BAT_MAX_Y, biomeSpawns(), canSpawnEliseAt(), canSpawnHostileAt(), canSpawnNetherAt(), canSpawnPassiveAt(), COLD_HOSTILES (+53 more)

### Community 17 - "voltite.js"
Cohesion: 0.07
Nodes (63): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+55 more)

### Community 18 - "structures/index.js"
Cohesion: 0.08
Nodes (53): SEA_LEVEL, GRAD3, mulberry32(), int(), regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS (+45 more)

### Community 19 - "balise.js"
Cohesion: 0.06
Nodes (44): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+36 more)

### Community 20 - "portalOpening.js"
Cohesion: 0.07
Nodes (33): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+25 more)

### Community 21 - "buildGoals"
Cohesion: 0.05
Nodes (20): ChaseGoal, ExplodeGoal, ConjureGoal, VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal (+12 more)

### Community 22 - "obtention.test.js"
Cohesion: 0.06
Nodes (43): SEEDS, SHEEP_COLORS, harvestDrops(), isShearable(), randomBook(), defaultMob(), DUNGEON_MOBS, freeSpot() (+35 more)

### Community 23 - "introWater.js"
Cohesion: 0.08
Nodes (25): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+17 more)

### Community 24 - "chestAnimations.js"
Cohesion: 0.07
Nodes (27): disposeHeldItem(), tintHeldItem(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer() (+19 more)

### Community 25 - "PlayerView.js"
Cohesion: 0.07
Nodes (42): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+34 more)

### Community 26 - "NetherGenerator.js"
Cohesion: 0.07
Nodes (19): createGenerator(), DIMENSIONS, bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4 (+11 more)

### Community 27 - "Mob"
Cohesion: 0.07
Nodes (4): sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob

### Community 28 - "AchievementsView.js"
Cohesion: 0.08
Nodes (21): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+13 more)

### Community 29 - "StationAnimations"
Cohesion: 0.11
Nodes (7): animatedStation(), boxesOf(), center(), ease(), StationAnimations, stationFrame(), hammerAngle()

### Community 30 - "dynamite.test.js"
Cohesion: 0.05
Nodes (26): carryItems(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO (+18 more)

### Community 31 - "bannerPatterns.js"
Cohesion: 0.09
Nodes (37): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+29 more)

### Community 32 - "ai.js"
Cohesion: 0.07
Nodes (18): floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, heightOf(), CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, LaserGoal (+10 more)

### Community 33 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+14 more)

### Community 34 - "explosionFX.js"
Cohesion: 0.08
Nodes (21): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+13 more)

### Community 35 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 36 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 37 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 38 - "mobilier.js"
Cohesion: 0.07
Nodes (32): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+24 more)

### Community 39 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+26 more)

### Community 40 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 41 - "frissons.js"
Cohesion: 0.12
Nodes (26): sampleFace(), BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf() (+18 more)

### Community 42 - "entity.test.js"
Cohesion: 0.08
Nodes (15): Body, canMergeStacks(), ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+7 more)

### Community 43 - "Blast.js"
Cohesion: 0.10
Nodes (13): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+5 more)

### Community 44 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 45 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), LANGS, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 46 - "discFX.js"
Cohesion: 0.08
Nodes (23): bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS, DiscFX (+15 more)

### Community 47 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 48 - "Goal"
Cohesion: 0.06
Nodes (6): BarterGoal, CounselGoal, FollowParentGoal, Goal, SeekShadeGoal, SitGoal

### Community 49 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 50 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 51 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 52 - "trees.js"
Cohesion: 0.15
Nodes (34): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+26 more)

### Community 53 - "LucineGoal"
Cohesion: 0.07
Nodes (5): airBox(), GhastGoal, HoverGoal, LucineGoal, PaperGoal

### Community 54 - "profondeurs.js"
Cohesion: 0.09
Nodes (33): findGround(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+25 more)

### Community 55 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 56 - "rand"
Cohesion: 0.14
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 57 - "heldItem.js"
Cohesion: 0.08
Nodes (31): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock(), faceTexture() (+23 more)

### Community 58 - "TreeFalls"
Cohesion: 0.15
Nodes (6): getTerrainMaterial(), octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 59 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 60 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 62 - "treeFall.js"
Cohesion: 0.09
Nodes (26): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+18 more)

### Community 63 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 64 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 65 - "Vehicle.js"
Cohesion: 0.10
Nodes (14): IS_WATER, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 66 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 67 - "Menus.js"
Cohesion: 0.13
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 68 - "AvatarPreview.js"
Cohesion: 0.14
Nodes (19): warmModelTypes(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), uniforms, guardShaders() (+11 more)

### Community 69 - "TerrainMaterial.js"
Cohesion: 0.10
Nodes (19): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+11 more)

### Community 70 - "enchantTable.js"
Cohesion: 0.15
Nodes (27): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+19 more)

### Community 71 - "blockReader.js"
Cohesion: 0.12
Nodes (23): ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA, LAVA (+15 more)

### Community 72 - "passage.js"
Cohesion: 0.13
Nodes (24): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+16 more)

### Community 73 - "PlayerView"
Cohesion: 0.16
Nodes (6): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 74 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 75 - "World"
Cohesion: 0.15
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 76 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 77 - "fire.js"
Cohesion: 0.14
Nodes (23): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 78 - "trident.js"
Cohesion: 0.13
Nodes (21): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 79 - "Blokara"
Cohesion: 0.08
Nodes (25): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+17 more)

### Community 80 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 81 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 82 - "filter"
Cohesion: 0.16
Nodes (23): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+15 more)

### Community 83 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 84 - "blockTextures.js"
Cohesion: 0.12
Nodes (22): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, crystalline(), DEFS, facets() (+14 more)

### Community 85 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 86 - "blockIndex"
Cohesion: 0.22
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 87 - "WorldStorage.js"
Cohesion: 0.16
Nodes (12): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+4 more)

### Community 88 - "stationAnimations.js"
Cohesion: 0.11
Nodes (21): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+13 more)

### Community 89 - "LightEngine"
Cohesion: 0.15
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 90 - "blocs.js"
Cohesion: 0.14
Nodes (19): currentWorld(), absorbWater(), axeResult(), chainBox(), def(), isWater(), N6, PHARE_BASE (+11 more)

### Community 91 - "spritePixels"
Cohesion: 0.20
Nodes (17): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+9 more)

### Community 92 - "buildChunkMesh"
Cohesion: 0.13
Nodes (22): terrainGeometry(), meshOne(), meshOne(), buildTreeMesh(), meshOne(), LAVA_FALLING, WATER_FALLING, buildChunkMesh() (+14 more)

### Community 93 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 95 - "music.js"
Cohesion: 0.15
Nodes (21): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+13 more)

### Community 96 - "Mob.js"
Cohesion: 0.10
Nodes (14): GoalSelector, SulfurGoal, COLD_TINT, CURE_TINT, FIRE_TINT, FLAME_GEO, FLAME_MAT_A, FLAME_MAT_B (+6 more)

### Community 97 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 98 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 99 - "Options.js"
Cohesion: 0.15
Nodes (10): lang, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 100 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 101 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 102 - "attelage.js"
Cohesion: 0.15
Nodes (16): MOB_INTERACTIONS, canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK (+8 more)

### Community 104 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 105 - "ramp"
Cohesion: 0.24
Nodes (21): baleEnd(), baleSide(), coral(), deadCoral(), fbm(), fineRock(), hashI(), hiveBottom() (+13 more)

### Community 106 - "EliseGenerator"
Cohesion: 0.16
Nodes (3): EliseGenerator, hash3(), reader()

### Community 107 - "fonctionnels.js"
Cohesion: 0.13
Nodes (11): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, def(), drop(), held(), heldItem(), isCampfire(), SOFT (+3 more)

### Community 108 - "WeatherState"
Cohesion: 0.11
Nodes (6): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), run()

### Community 109 - "Quality.js"
Cohesion: 0.19
Nodes (12): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+4 more)

### Community 111 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 112 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 113 - "transport.test.js"
Cohesion: 0.19
Nodes (14): arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow(), isArrow() (+6 more)

### Community 114 - "EliseCity.js"
Cohesion: 0.19
Nodes (18): AWNINGS, blockColumn(), boxColumn(), courtyard(), FACADES, FLOWERS, GLASS, haussBuilding() (+10 more)

### Community 115 - "Weather.js"
Cohesion: 0.16
Nodes (13): SOUND_SPEED, DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE, SNOWY, WEATHER_STATES (+5 more)

### Community 116 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 117 - "trialFX.js"
Cohesion: 0.13
Nodes (13): CRYSTAL, PASSAGE, MASKS_OBJETS, SHERD_MOTIFS, bindPassageFX(), orbGeometry(), TINTS, bindTrialFX() (+5 more)

### Community 118 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 119 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 120 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 121 - "asie.js"
Cohesion: 0.16
Nodes (16): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+8 more)

### Community 122 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 123 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 124 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 125 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 126 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 127 - "SleepController"
Cohesion: 0.18
Nodes (9): canSleepAt(), dayTicks(), monsterNear(), nextMorning(), plantLight(), say(), useBed(), SleepController (+1 more)

### Community 128 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 130 - "potionEffects.js"
Cohesion: 0.18
Nodes (13): ENTITY_RENDERERS, ENTITY_TICKERS, deathEffect(), DONE, GUST, gust(), OOZE, ooze() (+5 more)

### Community 131 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 134 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 138 - "texTile"
Cohesion: 0.22
Nodes (7): clamp01(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 139 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 140 - "faune.js"
Cohesion: 0.22
Nodes (12): climateOf(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose(), PUFF_HOLD (+4 more)

### Community 141 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 142 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 143 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 144 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 145 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 146 - "Experience"
Cohesion: 0.27
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 147 - "Fishing"
Cohesion: 0.24
Nodes (3): biteDelay(), Fishing, isWaterNum()

### Community 148 - "saplings.js"
Cohesion: 0.27
Nodes (9): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree(), SOFT (+1 more)

### Community 150 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 153 - "hex"
Cohesion: 0.33
Nodes (10): bee(), comb(), hex(), hiveBody(), nestBottom(), nestFront(), nestPaper(), nestSide() (+2 more)

### Community 154 - ".updateFournaise"
Cohesion: 0.25
Nodes (8): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalOpenSound()

### Community 155 - "weatherSounds.js"
Cohesion: 0.36
Nodes (4): patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 159 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 173 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 174 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 175 - ".cityColumn"
Cohesion: 0.33
Nodes (5): districtOf(), floorDiv(), isBoulevard(), streetColumn(), plotsOf()

### Community 182 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 187 - "at"
Cohesion: 0.67
Nodes (3): at(), chunk(), key()

### Community 188 - "at"
Cohesion: 0.67
Nodes (3): at(), chunk(), key()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1675 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **43 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `blockAnimations.test.js`, `behaviors.js`, `Player.js`, `getItem`, `audio.test.js`, `mesher.js`, `potions-lot10.test.js`, `InventoryScreen.js`, `TerrainGenerator.js`, `crafting.js`, `items/icons.js`, `EntityManager.js`, `voltite.js`, `structures/index.js`, `balise.js`, `portalOpening.js`, `saplings.js`, `obtention.test.js`, `chestAnimations.js`, `PlayerView.js`, `NetherGenerator.js`, `AchievementsView.js`, `dynamite.test.js`, `bannerPatterns.js`, `ai-merveilles.js`, `models.js`, `mannequins.js`, `minimap.test.js`, `mobilier.js`, `blocks-behaviors.js`, `citadelle.js`, `entity.test.js`, `Blast.js`, `t`, `voltite-machines.js`, `trees.js`, `profondeurs.js`, `workbenchAnimations.js`, `heldItem.js`, `merveilles.js`, `treeFall.js`, `Vehicle.js`, `blockReader.js`, `passage.js`, `fire.js`, `particles.js`, `PoleSlideFX`, `blockTextures.js`, `WorldStorage.js`, `stationAnimations.js`, `blocs.js`, `illageois.js`, `attelage.js`, `fonctionnels.js`, `transport.test.js`, `Weather.js`, `morts-vivants.js`, `trialFX.js`, `shellBoxes.js`, `blockDecor.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.035590986127675604 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `blockAnimations.test.js`, `behaviors.js`, `potionEffects.js`, `Player.js`, `getItem`, `main.js`, `audio.test.js`, `mesher.js`, `potions-lot10.test.js`, `InventoryScreen.js`, `TerrainGenerator.js`, `crafting.js`, `EntityManager.js`, `voltite.js`, `structures/index.js`, `elise-ville.test.js`, `portalOpening.js`, `saplings.js`, `obtention.test.js`, `NetherGenerator.js`, `dynamite.test.js`, `ai.js`, `minimap.test.js`, `blocks-behaviors.js`, `citadelle.js`, `entity.test.js`, `Blast.js`, `voltite-machines.js`, `trees.js`, `profondeurs.js`, `merveilles.js`, `treeFall.js`, `enchantTable.js`, `blockReader.js`, `passage.js`, `fire.js`, `EliseGenerator.js`, `blocs.js`, `buildChunkMesh`, `Mob.js`, `illageois.js`, `transport.test.js`, `EliseCity.js`, `Weather.js`, `morts-vivants.js`, `asie.js`, `pyramid.js`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `behaviors.js` be split into smaller, more focused modules?**
  _Cohesion score 0.023929359823399558 - nodes in this community are weakly interconnected._
- **Why does `three` connect `getItem` to `blocks.js`, `blockAnimations.test.js`, `behaviors.js`, `Player.js`, `main.js`, `audio.test.js`, `potions-lot10.test.js`, `InventoryScreen.js`, `crafting.js`, `EntityManager.js`, `balise.js`, `portalOpening.js`, `obtention.test.js`, `bowModel.js`, `chestAnimations.js`, `PlayerView.js`, `dynamite.test.js`, `bannerPatterns.js`, `PostFX`, `explosionFX.js`, `models.js`, `mannequins.js`, `frissons.js`, `entity.test.js`, `discFX.js`, `PotionFX`, `harness.js`, `workbenchAnimations.js`, `heldItem.js`, `treeFall.js`, `AvatarPreview.js`, `TerrainMaterial.js`, `enchantTable.js`, `blockReader.js`, `trident.js`, `particles.js`, `PoleSlideFX`, `stationAnimations.js`, `Mob.js`, `attelage.js`, `package.json`, `transport.test.js`, `Weather.js`, `trialFX.js`, `armorModel.js`, `DayCycle.js`, `shellBoxes.js`, `blockDecor.js`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._