# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 332 files · ~735,561 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5285 nodes · 15143 edges · 178 communities (144 shown, 34 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 741 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `483eb2c5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- synth.js
- Mob.js
- BLOCK_DEFS
- survie.test.js
- EntityManager.js
- ai.js
- EntityManager
- main.js
- three
- Player.js
- audio.test.js
- mesher.js
- TerrainGenerator.js
- ParticleSystem
- blocks-behaviors.js
- blockIndex
- structures/index.js
- asie.test.js
- portalOpening.js
- dynamite.test.js
- profondeurs.js
- crafting.js
- ai-merveilles.js
- events.js
- NetherGenerator.js
- AchievementsView.js
- fonctionnels.js
- Vehicle.js
- behaviors.js
- models.js
- StationAnimations
- mannequins.js
- InventoryScreen.js
- blocks.js
- voltite-machines.js
- Menus.js
- blockAnimations.test.js
- vnoise
- t
- introWater.js
- trees.js
- rgb
- beaconBeams.js
- InventoryScreen
- items/icons.js
- workbenchAnimations.js
- citadelle.js
- drawBlockIcon
- TreeFalls
- merveilles.js
- buildHeldItem
- Keybinds
- asie.js
- offline.js
- treeFall.js
- Simulation
- pages.yml
- FugitiveGoal
- withState
- voltite.js
- BlockReader
- Player
- enchantTable.js
- ChunkWriter
- steps
- Mob
- balise.js
- stations.js
- heldItem.js
- weaponAnim.js
- blocs.test.js
- commerce.js
- trident.js
- PlayerView
- chestAnimations.js
- Blokara
- TerrainMaterial.js
- PoleSlideFX
- PlayerView.js
- EliseCity.js
- EliseGenerator
- LightEngine
- EliseGenerator.js
- nature.test.js
- Hud.js
- EnchantTables
- music.js
- weather.test.js
- mul
- illageois.js
- ChestAnimations
- blockTextures.js
- flowerSprites.js
- Quality.js
- Options.js
- Fireball
- attelage.js
- WeaponFX
- Vitals
- particles.js
- stationAnimations.js
- tridentModel.js
- Weather
- package.json
- headPainter
- iconURL
- enchanting.js
- getItem
- blockDecor.js
- mobArmorModel.js
- morts-vivants.js
- spritePixels
- shellBoxes.js
- harness.js
- commands.js
- .damage
- BookScreen
- DayCycle.js
- faune.js
- WorldStorage
- emitPower
- Experience
- mix
- surroundings.js
- Inventory
- WeatherState
- ramp
- steps
- Throwables
- explosiveTexture.js
- Tutorial
- WorldMap
- glow
- bardes.js
- trident-masse.test.js
- Tile
- Fishing
- def
- bowModel.js
- elise-ville.test.js
- .simulate
- .applyPhysics
- .step
- ElytraFX
- MobArmorFX
- SkyClock.js
- hex
- FlyGoal
- ItemEntity
- PostFX
- Chat
- ItemPreview
- Minimap
- seeds
- water.test.js
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- posKey
- Atlas
- armorModel.js
- Preparation
- enchantFX.js
- hexRgb
- ParticlePool
- EFFECT_INFO
- Stats
- .landmarkColumn
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 127 edges
4. `bindSoundEvents()` - 121 edges
5. `noise()` - 118 edges
6. `withState()` - 117 edges
7. `BLOCK_DEFS` - 114 edges
8. `getItem()` - 111 edges
9. `rnd()` - 111 edges
10. `envAD()` - 108 edges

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

## Communities (178 total, 34 thin omitted)

### Community 0 - "synth.js"
Cohesion: 0.08
Nodes (137): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+129 more)

### Community 1 - "Mob.js"
Cohesion: 0.02
Nodes (48): BarterGoal, ChaseGoal, CounselGoal, ExplodeGoal, FollowParentGoal, GoalSelector, CAST_TICKS, ConjureGoal (+40 more)

### Community 2 - "BLOCK_DEFS"
Cohesion: 0.06
Nodes (60): CONTAINER_TYPES, findRecipe(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), MECHANISM_MODELS, MECHANISMS (+52 more)

### Community 3 - "survie.test.js"
Cohesion: 0.03
Nodes (90): armorEnchantReduction(), bonusDamage(), miningMultiplier(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance() (+82 more)

### Community 4 - "EntityManager.js"
Cohesion: 0.03
Nodes (95): aimArrow(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA (+87 more)

### Community 5 - "ai.js"
Cohesion: 0.03
Nodes (21): airBox(), BreedGoal, floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, GhastGoal, Goal, heightOf() (+13 more)

### Community 6 - "EntityManager"
Cohesion: 0.04
Nodes (22): carryItems(), directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), chunkRoll() (+14 more)

### Community 7 - "main.js"
Cohesion: 0.02
Nodes (88): findPortalSite(), portalTypeOf(), achievements, achToast, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+80 more)

### Community 8 - "three"
Cohesion: 0.05
Nodes (67): three, canSaddle(), BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel() (+59 more)

### Community 9 - "Player.js"
Cohesion: 0.04
Nodes (59): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace() (+51 more)

### Community 10 - "audio.test.js"
Cohesion: 0.04
Nodes (37): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+29 more)

### Community 11 - "mesher.js"
Cohesion: 0.04
Nodes (81): rot(), PATTERN, texVariant(), AO_LEVELS, aoTmp, at(), AXIS, B() (+73 more)

### Community 12 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (68): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+60 more)

### Community 14 - "blocks-behaviors.js"
Cohesion: 0.06
Nodes (55): chainFuse(), boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def() (+47 more)

### Community 15 - "blockIndex"
Cohesion: 0.08
Nodes (28): setMachineBlockEntities(), isSolid(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), equalBytes() (+20 more)

### Community 16 - "structures/index.js"
Cohesion: 0.08
Nodes (52): mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS (+44 more)

### Community 17 - "asie.test.js"
Cohesion: 0.05
Nodes (40): runCommand(), MAX_BAMBOO_HEIGHT, CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels() (+32 more)

### Community 18 - "portalOpening.js"
Cohesion: 0.09
Nodes (29): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+21 more)

### Community 19 - "dynamite.test.js"
Cohesion: 0.06
Nodes (32): Effects, SHAPES, texture(), textures, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO (+24 more)

### Community 20 - "profondeurs.js"
Cohesion: 0.05
Nodes (37): findGround(), GoHomeGoal, SeekShadeGoal, WanderGoal, canStandAt(), DIG_CHANCE, isMovable(), MOVABLE (+29 more)

### Community 21 - "crafting.js"
Cohesion: 0.04
Nodes (23): SHEEP_COLORS, harvestDrops(), isShearable(), loot, TIER_LEVEL, trim(), ENCHANTMENTS, randomBook() (+15 more)

### Community 22 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (26): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+18 more)

### Community 23 - "events.js"
Cohesion: 0.06
Nodes (36): VERDICT, events, listeners, RECIPES, byKey, byKind, DEATH_SAVERS, lookedAtLiquid() (+28 more)

### Community 24 - "NetherGenerator.js"
Cohesion: 0.07
Nodes (18): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+10 more)

### Community 25 - "AchievementsView.js"
Cohesion: 0.07
Nodes (23): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+15 more)

### Community 26 - "fonctionnels.js"
Cohesion: 0.05
Nodes (35): currentWorld(), lookFacing(), smeltResult(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse() (+27 more)

### Community 27 - "Vehicle.js"
Cohesion: 0.06
Nodes (16): IS_WATER, Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp() (+8 more)

### Community 28 - "behaviors.js"
Cohesion: 0.07
Nodes (42): berryHarvest(), igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildPortal(), buildPortalInner(), fillFrame() (+34 more)

### Community 29 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 30 - "StationAnimations"
Cohesion: 0.12
Nodes (8): animatedStation(), boxesOf(), center(), ease(), heatColor(), StationAnimations, stationFrame(), hammerAngle()

### Community 31 - "mannequins.js"
Cohesion: 0.10
Nodes (16): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin(), Mannequins (+8 more)

### Community 32 - "InventoryScreen.js"
Cohesion: 0.11
Nodes (29): takeFurnaceXp(), fuelValue(), BOOK_PAGES, cleanPages(), saveDraft(), signBook(), canBrew(), BUNDLE_CAPACITY (+21 more)

### Community 33 - "blocks.js"
Cohesion: 0.09
Nodes (24): BURNT, RING_CACHE, VITRIFY, CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, rayGrid(), decode() (+16 more)

### Community 34 - "voltite-machines.js"
Cohesion: 0.08
Nodes (33): lookFacing6(), axisOf(), blockEntities(), COMPARATOR_READERS, comparatorOutput(), containerAt(), def(), dispense() (+25 more)

### Community 35 - "Menus.js"
Cohesion: 0.09
Nodes (20): showPause(), clockText(), decorate(), UI_ICONS, ago(), controlsHtml(), creditsHtml(), escapeHtml() (+12 more)

### Community 36 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 37 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 38 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 39 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 40 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 41 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 42 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 43 - "InventoryScreen"
Cohesion: 0.15
Nodes (4): icon(), InventoryScreen, loadList(), saveList()

### Community 44 - "items/icons.js"
Cohesion: 0.07
Nodes (31): MASKS_OBJETS, SHERD_MOTIFS, BARK, cache, drawIcon(), drawMask(), encodeIcons(), GREEN (+23 more)

### Community 45 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 46 - "citadelle.js"
Cohesion: 0.15
Nodes (31): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+23 more)

### Community 47 - "drawBlockIcon"
Cohesion: 0.11
Nodes (34): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+26 more)

### Community 48 - "TreeFalls"
Cohesion: 0.15
Nodes (6): getTerrainMaterial(), octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 49 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 50 - "buildHeldItem"
Cohesion: 0.13
Nodes (22): warmModelTypes(), buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted() (+14 more)

### Community 51 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 52 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 53 - "offline.js"
Cohesion: 0.13
Nodes (21): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+13 more)

### Community 54 - "treeFall.js"
Cohesion: 0.09
Nodes (26): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+18 more)

### Community 55 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 56 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 57 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 58 - "withState"
Cohesion: 0.09
Nodes (22): dressMannequin(), lowerOf(), nextPose(), POSES, slotAtHeight(), slotFor(), snapYaw(), undressMannequin() (+14 more)

### Community 59 - "voltite.js"
Cohesion: 0.08
Nodes (29): AROUND, boxesOf(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), detonate(), doorTick() (+21 more)

### Community 60 - "BlockReader"
Cohesion: 0.12
Nodes (8): Blast, burntOf(), keyOf(), now(), ringColumns(), vitrified(), BlockReader, assertValidPath()

### Community 62 - "enchantTable.js"
Cohesion: 0.16
Nodes (26): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+18 more)

### Community 63 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 64 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 66 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 67 - "stations.js"
Cohesion: 0.12
Nodes (24): matches(), shapedMatch(), BOOST_SECONDS, canGlide(), CHEST, glideStep(), lookVector(), WEAR_SECONDS (+16 more)

### Community 68 - "heldItem.js"
Cohesion: 0.13
Nodes (26): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture(), faceTextures (+18 more)

### Community 69 - "weaponAnim.js"
Cohesion: 0.14
Nodes (19): ease(), CAM, COMBO_WINDOW, drawCurve(), FP, holdTremble(), IMPACT_T, impactTime() (+11 more)

### Community 70 - "blocs.test.js"
Cohesion: 0.12
Nodes (20): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+12 more)

### Community 71 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 72 - "trident.js"
Cohesion: 0.14
Nodes (20): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+12 more)

### Community 73 - "PlayerView"
Cohesion: 0.16
Nodes (6): tintArmor(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow()

### Community 74 - "chestAnimations.js"
Cohesion: 0.11
Nodes (22): _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR, geometryFrom() (+14 more)

### Community 75 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 76 - "TerrainMaterial.js"
Cohesion: 0.11
Nodes (16): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+8 more)

### Community 77 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 78 - "PlayerView.js"
Cohesion: 0.08
Nodes (23): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+15 more)

### Community 79 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 80 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 81 - "LightEngine"
Cohesion: 0.15
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 82 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 83 - "nature.test.js"
Cohesion: 0.13
Nodes (16): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree(), LEAVES (+8 more)

### Community 84 - "Hud.js"
Cohesion: 0.12
Nodes (8): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS

### Community 85 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 87 - "music.js"
Cohesion: 0.16
Nodes (21): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+13 more)

### Community 88 - "weather.test.js"
Cohesion: 0.13
Nodes (15): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, isRainingAt(), PRECIP, precipitationFor() (+7 more)

### Community 89 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 90 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 91 - "ChestAnimations"
Cohesion: 0.16
Nodes (3): animatedContainer(), barrelFrame(), ChestAnimations

### Community 92 - "blockTextures.js"
Cohesion: 0.11
Nodes (19): cache, clamp01(), CORAL_KEYS, coralTones, DEFS, HAY, lum(), REF (+11 more)

### Community 93 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 94 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 95 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 96 - "Fireball"
Cohesion: 0.13
Nodes (3): Arrow, aimFireball(), Fireball

### Community 97 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 98 - "WeaponFX"
Cohesion: 0.18
Nodes (7): thrown, bindWeaponFX(), FOAM, LOYAL, rnd(), STEEL, WeaponFX

### Community 99 - "Vitals"
Cohesion: 0.17
Nodes (3): Vitals, makePlayer(), player()

### Community 100 - "particles.js"
Cohesion: 0.16
Nodes (11): bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid() (+3 more)

### Community 101 - "stationAnimations.js"
Cohesion: 0.13
Nodes (17): ANVIL, _axis, bindStationAnimations(), BREW, buffer(), DIR, DURATION, FORGE (+9 more)

### Community 102 - "tridentModel.js"
Cohesion: 0.12
Nodes (18): BRONZE, BRONZE_L, buildTrident(), cache, disposeTrident(), LEATHER, LEATHER_L, material() (+10 more)

### Community 104 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 105 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 106 - "iconURL"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), itemsInCategory() (+3 more)

### Community 107 - "enchanting.js"
Cohesion: 0.21
Nodes (16): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+8 more)

### Community 108 - "getItem"
Cohesion: 0.20
Nodes (16): arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow(), isArrow() (+8 more)

### Community 109 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 110 - "mobArmorModel.js"
Cohesion: 0.18
Nodes (16): buildPieces(), clamp(), crackedScale(), disposePieces(), hashN(), HORSE_PIECES, lookOf(), MAT_OF (+8 more)

### Community 111 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 112 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 113 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 114 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 115 - "commands.js"
Cohesion: 0.14
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 116 - ".damage"
Cohesion: 0.18
Nodes (4): wallDamage(), wearElytra(), ignoresWear(), selectedStack()

### Community 117 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 118 - "DayCycle.js"
Cohesion: 0.12
Nodes (10): DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET, ZENITH_DAY (+2 more)

### Community 119 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 120 - "WorldStorage"
Cohesion: 0.19
Nodes (6): removeAchievements(), deleteWorld(), title, done(), req(), WorldStorage

### Community 121 - "emitPower"
Cohesion: 0.25
Nodes (16): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+8 more)

### Community 122 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 123 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 125 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 126 - "Inventory"
Cohesion: 0.18
Nodes (9): clearShots(), Inventory, createCrack(), makeManager(), makeManager(), makeManager(), makePlayer(), fakePlayer() (+1 more)

### Community 127 - "WeatherState"
Cohesion: 0.15
Nodes (3): WeatherState, Bolt, createPrecipLayer()

### Community 128 - "ramp"
Cohesion: 0.30
Nodes (14): baleEnd(), baleSide(), deadCoral(), fbm(), fineRock(), hiveTop(), jelly(), marble() (+6 more)

### Community 129 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 130 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 131 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 134 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 135 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 136 - "trident-masse.test.js"
Cohesion: 0.21
Nodes (7): SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), setup(), solid()

### Community 137 - "Tile"
Cohesion: 0.23
Nodes (7): coral(), hashI(), kelpEnd(), kelpSide(), Tile, tileNoiseBase(), W()

### Community 138 - "Fishing"
Cohesion: 0.24
Nodes (3): biteDelay(), Fishing, isWaterNum()

### Community 139 - "def"
Cohesion: 0.35
Nodes (11): breakWithDrops(), def(), extend(), instrumentOf(), movability(), moveBlocks(), pistonTick(), playNote() (+3 more)

### Community 140 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 141 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 144 - ".step"
Cohesion: 0.22
Nodes (5): createHighlight(), outlineBoxes(), outlineGeometry(), pointInBoxes(), unionBox()

### Community 147 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 148 - "hex"
Cohesion: 0.33
Nodes (10): bee(), comb(), hex(), hiveBody(), hiveBottom(), nestBottom(), nestFront(), nestPaper() (+2 more)

### Community 152 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 156 - "seeds"
Cohesion: 0.33
Nodes (9): crystalline(), facets(), nearest(), nuggets(), reefStone(), seeds(), torus(), wrapD() (+1 more)

### Community 157 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 162 - "posKey"
Cohesion: 0.36
Nodes (8): wakeHooks(), plateTick(), posKey(), pressPlate(), schedule(), setPowerState(), voltiteFrame(), weightedPower()

### Community 164 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 165 - "armorModel.js"
Cohesion: 0.48
Nodes (6): applyArmor(), buildWings(), grainTexture(), PIECES, setWings(), wingTexture()

### Community 167 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1553 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `survie.test.js`, `EntityManager.js`, `Player.js`, `audio.test.js`, `mesher.js`, `TerrainGenerator.js`, `blocks-behaviors.js`, `structures/index.js`, `asie.test.js`, `portalOpening.js`, `dynamite.test.js`, `profondeurs.js`, `crafting.js`, `ai-merveilles.js`, `events.js`, `NetherGenerator.js`, `AchievementsView.js`, `fonctionnels.js`, `Vehicle.js`, `behaviors.js`, `models.js`, `mannequins.js`, `InventoryScreen.js`, `blocks.js`, `voltite-machines.js`, `blockAnimations.test.js`, `t`, `trees.js`, `items/icons.js`, `workbenchAnimations.js`, `citadelle.js`, `merveilles.js`, `treeFall.js`, `withState`, `voltite.js`, `balise.js`, `stations.js`, `heldItem.js`, `blocs.test.js`, `chestAnimations.js`, `PoleSlideFX`, `PlayerView.js`, `nature.test.js`, `illageois.js`, `blockTextures.js`, `attelage.js`, `particles.js`, `stationAnimations.js`, `enchanting.js`, `blockDecor.js`, `morts-vivants.js`, `shellBoxes.js`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08455844020435825 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK_DEFS` to `Mob.js`, `survie.test.js`, `EntityManager.js`, `ai.js`, `main.js`, `three`, `Player.js`, `audio.test.js`, `mesher.js`, `TerrainGenerator.js`, `elise-ville.test.js`, `blocks-behaviors.js`, `structures/index.js`, `asie.test.js`, `portalOpening.js`, `dynamite.test.js`, `profondeurs.js`, `events.js`, `NetherGenerator.js`, `AchievementsView.js`, `behaviors.js`, `water.test.js`, `blocks.js`, `voltite-machines.js`, `blockAnimations.test.js`, `trees.js`, `citadelle.js`, `merveilles.js`, `asie.js`, `treeFall.js`, `withState`, `voltite.js`, `enchantTable.js`, `blocs.test.js`, `EliseCity.js`, `EliseGenerator.js`, `nature.test.js`, `illageois.js`, `enchanting.js`, `getItem`, `morts-vivants.js`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Are the 118 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 118 INFERRED edges - model-reasoned connections that need verification._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.023096774193548386 - nodes in this community are weakly interconnected._