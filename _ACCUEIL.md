# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 390 files · ~891,882 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6190 nodes · 17807 edges · 200 communities (161 shown, 39 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 851 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0bbd2d52`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blocks.js
- synth.js
- main.js
- Player.js
- events.js
- behaviors.js
- TerrainGenerator.js
- crafting.js
- EntityManager.js
- mesher.js
- EntityManager
- audio.test.js
- TrialFX
- species.js
- introWater.js
- world.test.js
- potions-lot10.test.js
- ParticleSystem
- buildGoals
- getItem
- treeFall.js
- ai-profondeurs.js
- voltite.js
- items/icons.js
- PlayerView.js
- mulberry32
- blockIndex
- NetherGenerator.js
- offline.js
- AvatarPreview.js
- passage.js
- enchantTable.js
- rand
- bubble-columns.test.js
- Mob
- merveilles.js
- PortalOpening
- IoannaFX
- InventoryScreen
- Keybinds
- StationAnimations
- ai-inventees.js
- models.js
- ai-merveilles.js
- blocks-behaviors.js
- explosionFX.js
- Vehicle.js
- minimap.test.js
- withState
- simulation-hooks.js
- spritePixels
- blockAnimations.test.js
- t
- frissons.js
- PotionFX
- railing.js
- Blast.js
- harness.js
- voltite-machines.js
- trees.js
- IoannaGenerator.js
- heldItem.js
- Menus.js
- workbenchAnimations.js
- rgb
- structures/index.js
- gameplay/epreuves.js
- trident.js
- Hud.js
- Simulation
- pages.yml
- drawBlockIcon
- blockTextures.js
- Fireball.js
- vnoise
- mobilier.js
- Player
- ai.js
- fire.js
- PlayerView
- ChunkWriter
- steps
- AchievementsView.js
- commerce.js
- chestAnimations.js
- ioannaPortalOpening.js
- stationAnimations.js
- Blokara
- portal.js
- Mannequins
- PoleSlideFX
- Options.js
- EliseGenerator
- EliseGenerator.js
- .tick
- Achievements
- buildChunkMesh
- Mob.js
- ioannaModels
- armorModel.js
- EliseCity.js
- LightEngine
- mul
- illageois.js
- profondeurs.js
- patternIcons.js
- BeaconBeams
- ChestAnimations
- Weather.js
- attelage.js
- fonctionnels.js
- flowerSprites.js
- Quality.js
- ramp
- ai-illageois.js
- mix
- blocs.js
- ioanna.test.js
- WeatherState
- BubbleColumnFX
- Weather
- package.json
- headPainter
- bannerPatterns.js
- morts-vivants.js
- mannequins.js
- DayCycle.js
- shellBoxes.js
- TerrainMaterial.js
- commands.js
- mannequin.test.js
- blockDecor.js
- surroundings.js
- retintAll
- BookScreen
- Vitals
- particles.js
- potionEffects.js
- rampes.js
- rampesEscalier.js
- Experience
- pyramid.js
- FugitiveGoal
- faune.js
- beaconBeams.js
- SHAPE
- BannerCloth
- WeaponFX
- texTile
- steps
- elise-ville.test.js
- .constructor
- sleep.js
- Throwables
- explosiveTexture.js
- stationModels.js
- WaterMaterial.js
- bardes.js
- vitres-troncs.test.js
- ai-ioanna.js
- saplings.js
- iconURL
- FletriGoal
- ElytraFX
- MobArmorFX
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- hex
- water.test.js
- EatGrassGoal
- FollowOwnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- SleepController
- Preparation
- WaterfallFX
- enchantFX.js
- buildingTextures
- PanicGoal
- StriderGoal
- XpOrbs
- .updateTarget
- Stats
- .get
- .institutionTower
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
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (200 total, 39 thin omitted)

### Community 0 - "blocks.js"
Cohesion: 0.04
Nodes (97): CONTAINER_TYPES, runCommand(), findRecipe(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory() (+89 more)

### Community 1 - "synth.js"
Cohesion: 0.08
Nodes (135): hiss(), bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS (+127 more)

### Community 2 - "main.js"
Cohesion: 0.02
Nodes (101): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+93 more)

### Community 3 - "Player.js"
Cohesion: 0.03
Nodes (75): absorbWater(), breakTime(), matches(), shapedMatch(), canGlide(), CHEST, fallFromSpeed(), glideStep() (+67 more)

### Community 4 - "events.js"
Cohesion: 0.04
Nodes (67): three, insertInto(), canSaddle(), events, listeners, nearestPlace(), SEARCH_RADII, useExplorationMap() (+59 more)

### Community 5 - "behaviors.js"
Cohesion: 0.03
Nodes (72): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), setFishing() (+64 more)

### Community 6 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (72): SEA_LEVEL, B, BIOME_NAMES_FR, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+64 more)

### Community 7 - "crafting.js"
Cohesion: 0.03
Nodes (37): VERDICT, SEEDS, blockDrops(), canHarvest(), harvestDrops(), isShearable(), loot, LOOT_BLOCKS (+29 more)

### Community 8 - "EntityManager.js"
Cohesion: 0.04
Nodes (74): ITEM_LIFETIME, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns(), canSpawnEliseAt() (+66 more)

### Community 9 - "mesher.js"
Cohesion: 0.03
Nodes (85): connectedState(), rot(), PATTERN, texRoleVariant(), AO_LEVELS, aoTmp, AXIS, B() (+77 more)

### Community 10 - "EntityManager"
Cohesion: 0.05
Nodes (13): directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt() (+5 more)

### Community 11 - "audio.test.js"
Cohesion: 0.04
Nodes (35): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+27 more)

### Community 12 - "TrialFX"
Cohesion: 0.05
Nodes (33): MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS (+25 more)

### Community 13 - "species.js"
Cohesion: 0.05
Nodes (59): BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel(), disposeModel(), MODEL_TYPES (+51 more)

### Community 14 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 15 - "world.test.js"
Cohesion: 0.06
Nodes (36): dumpWorlds(), req(), decode(), rleDecode(), rleDecode8(), rleEncode(), downloadSaves(), idb() (+28 more)

### Community 16 - "potions-lot10.test.js"
Cohesion: 0.05
Nodes (61): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+53 more)

### Community 18 - "buildGoals"
Cohesion: 0.03
Nodes (12): BarterGoal, BreedGoal, CounselGoal, FollowPartnerGoal, Goal, IdleLookGoal, LurkGoal, SulfurGoal (+4 more)

### Community 19 - "getItem"
Cohesion: 0.08
Nodes (47): canMergeStacks(), mergeStacks(), PICKUP_DELAY_PLAYER, tickFurnace(), fuelValue(), smeltResult(), campfireResult(), stepCampfire() (+39 more)

### Community 20 - "treeFall.js"
Cohesion: 0.06
Nodes (31): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+23 more)

### Community 21 - "ai-profondeurs.js"
Cohesion: 0.04
Nodes (21): ChaseGoal, ExplodeGoal, heightOf(), VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal (+13 more)

### Community 22 - "voltite.js"
Cohesion: 0.08
Nodes (59): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+51 more)

### Community 23 - "items/icons.js"
Cohesion: 0.04
Nodes (58): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+50 more)

### Community 24 - "PlayerView.js"
Cohesion: 0.06
Nodes (48): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+40 more)

### Community 25 - "mulberry32"
Cohesion: 0.12
Nodes (45): GRAD3, mulberry32(), int(), regionSeed(), planTrialHall(), TRIAL_SPAWNS, BASTION_EXTENT, BASTION_REGION (+37 more)

### Community 26 - "blockIndex"
Cohesion: 0.10
Nodes (20): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), equalBytes(), World (+12 more)

### Community 27 - "NetherGenerator.js"
Cohesion: 0.07
Nodes (21): createGenerator(), DIMENSIONS, getDimension(), transferList(), bilerp(), BIOME_POINTS, HOST, LAVA_FALL (+13 more)

### Community 28 - "offline.js"
Cohesion: 0.07
Nodes (39): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+31 more)

### Community 29 - "AvatarPreview.js"
Cohesion: 0.08
Nodes (25): ItemEntity, round2(), warmModelTypes(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject() (+17 more)

### Community 30 - "passage.js"
Cohesion: 0.07
Nodes (31): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+23 more)

### Community 31 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+24 more)

### Community 32 - "rand"
Cohesion: 0.10
Nodes (39): Ambience, BIG_FIRE, birdSong(), bloopSound(), bubblesSound(), caveWhisper(), columnSound(), cricketSound() (+31 more)

### Community 33 - "bubble-columns.test.js"
Cohesion: 0.06
Nodes (30): hit, TICK, CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER (+22 more)

### Community 34 - "Mob"
Cohesion: 0.07
Nodes (4): sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob

### Community 35 - "merveilles.js"
Cohesion: 0.07
Nodes (43): findGround(), guardSpot(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE (+35 more)

### Community 36 - "PortalOpening"
Cohesion: 0.10
Nodes (18): PORTAL_TYPES, setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing() (+10 more)

### Community 37 - "IoannaFX"
Cohesion: 0.13
Nodes (17): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), IoannaFX, keyColors(), rnd(), cache (+9 more)

### Community 38 - "InventoryScreen"
Cohesion: 0.11
Nodes (8): beaconPyramid(), InventoryScreen, keepContents(), loadList(), powerButton(), powerSvg(), same(), saveList()

### Community 39 - "Keybinds"
Cohesion: 0.08
Nodes (13): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+5 more)

### Community 40 - "StationAnimations"
Cohesion: 0.12
Nodes (5): animatedStation(), ease(), heatColor(), StationAnimations, hammerAngle()

### Community 41 - "ai-inventees.js"
Cohesion: 0.06
Nodes (12): Faune marine, Faune réelle, airBox(), floorBelow(), HoverGoal, carryItems(), LucineGoal, offset() (+4 more)

### Community 42 - "models.js"
Cohesion: 0.06
Nodes (42): animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+34 more)

### Community 43 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (23): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+15 more)

### Community 44 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (37): boxesOf(), canSurvive(), chestBox(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+29 more)

### Community 45 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 46 - "Vehicle.js"
Cohesion: 0.07
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 47 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 48 - "withState"
Cohesion: 0.09
Nodes (34): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+26 more)

### Community 49 - "simulation-hooks.js"
Cohesion: 0.07
Nodes (33): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+25 more)

### Community 50 - "spritePixels"
Cohesion: 0.19
Nodes (31): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+23 more)

### Community 51 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 52 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 53 - "frissons.js"
Cohesion: 0.12
Nodes (25): BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf(), FACING_COS (+17 more)

### Community 54 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 55 - "railing.js"
Cohesion: 0.09
Nodes (33): texSetOf(), pushRailing(), pushRailingBoxes(), railingFaceVariant(), canonicalParts(), cellEdges(), CF, CF_DIRS (+25 more)

### Community 56 - "Blast.js"
Cohesion: 0.10
Nodes (12): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+4 more)

### Community 57 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 58 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 59 - "trees.js"
Cohesion: 0.15
Nodes (34): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+26 more)

### Community 60 - "IoannaGenerator.js"
Cohesion: 0.10
Nodes (16): ARRIVAL_PORTAL, B(), biomeAngle(), clamp01(), FEATURES, GROUND, IOANNA_BIOME_NAMES_FR, IOANNA_LOOT_TABLES (+8 more)

### Community 61 - "heldItem.js"
Cohesion: 0.08
Nodes (32): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+24 more)

### Community 62 - "Menus.js"
Cohesion: 0.10
Nodes (19): showPause(), clockText(), decorate(), UI_ICONS, ago(), controlsHtml(), creditsHtml(), escapeHtml() (+11 more)

### Community 63 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 64 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 65 - "structures/index.js"
Cohesion: 0.10
Nodes (30): TEMPLE_EXTENT, TEMPLE_REGION, KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, nearVillage(), planQuarry() (+22 more)

### Community 66 - "gameplay/epreuves.js"
Cohesion: 0.11
Nodes (25): EXPLORE_NAMES, defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE, openVault() (+17 more)

### Community 67 - "trident.js"
Cohesion: 0.11
Nodes (25): enchantLevel(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), attachModel(), canChannel() (+17 more)

### Community 68 - "Hud.js"
Cohesion: 0.09
Nodes (15): MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS, applySky() (+7 more)

### Community 69 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 70 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 71 - "drawBlockIcon"
Cohesion: 0.13
Nodes (31): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+23 more)

### Community 72 - "blockTextures.js"
Cohesion: 0.09
Nodes (26): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, crystalline(), DEFS, facets() (+18 more)

### Community 73 - "Fireball.js"
Cohesion: 0.08
Nodes (12): aimArrow(), Arrow, aimFireball(), Fireball, LARGE_FIREBALL, MUSIC_NOTE, PAPER_BALL, SMALL_FIREBALL (+4 more)

### Community 74 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 75 - "mobilier.js"
Cohesion: 0.09
Nodes (23): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+15 more)

### Community 77 - "ai.js"
Cohesion: 0.11
Nodes (22): fleeFrom(), FUGITIVE_REST, FUGITIVE_RUN, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop() (+14 more)

### Community 78 - "fire.js"
Cohesion: 0.14
Nodes (24): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+16 more)

### Community 79 - "PlayerView"
Cohesion: 0.15
Nodes (8): tintHeldItem(), isRummaged(), PlayerView, rummageGrab(), smooth(), holdTremble(), releaseFollow(), stringVibration()

### Community 80 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 81 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 82 - "AchievementsView.js"
Cohesion: 0.15
Nodes (15): ACH_BY_ID, achievementsHtml(), AchievementToast, bricks(), cardHtml(), dateFmt(), easeOut(), escapeHtml() (+7 more)

### Community 83 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 84 - "chestAnimations.js"
Cohesion: 0.11
Nodes (22): _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR, geometryFrom() (+14 more)

### Community 85 - "ioannaPortalOpening.js"
Cohesion: 0.18
Nodes (11): clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening, ORB_COLORS, orbPosition() (+3 more)

### Community 86 - "stationAnimations.js"
Cohesion: 0.10
Nodes (23): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW, buffer() (+15 more)

### Community 87 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 88 - "portal.js"
Cohesion: 0.16
Nodes (24): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+16 more)

### Community 89 - "Mannequins"
Cohesion: 0.18
Nodes (3): isMannequin(), Mannequins, rnd()

### Community 90 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 91 - "Options.js"
Cohesion: 0.15
Nodes (10): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 92 - "EliseGenerator"
Cohesion: 0.15
Nodes (3): EliseGenerator, hash3(), reader()

### Community 93 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 94 - ".tick"
Cohesion: 0.09
Nodes (13): PrimedDynamite, run(), run(), run(), ticks(), run(), run(), run() (+5 more)

### Community 95 - "Achievements"
Cohesion: 0.14
Nodes (8): ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), bus(), store

### Community 96 - "buildChunkMesh"
Cohesion: 0.17
Nodes (24): terrainGeometry(), meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh() (+16 more)

### Community 97 - "Mob.js"
Cohesion: 0.09
Nodes (14): FollowParentGoal, GoalSelector, COLD_TINT, CURE_TINT, FIRE_TINT, FLAME_GEO, FLAME_MAT_A, FLAME_MAT_B (+6 more)

### Community 99 - "armorModel.js"
Cohesion: 0.13
Nodes (16): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+8 more)

### Community 101 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 102 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 103 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 104 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 105 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 106 - "patternIcons.js"
Cohesion: 0.21
Nodes (19): trimAt(), bannerSig(), composeBanner(), hexRGB(), patternAt(), drawBannerIcon(), drawBannerPatternIcon(), drawTemplateIcon() (+11 more)

### Community 107 - "BeaconBeams"
Cohesion: 0.21
Nodes (5): BeaconBeams, beamMaterial(), easeIn(), frameMaterial(), rnd()

### Community 108 - "ChestAnimations"
Cohesion: 0.16
Nodes (3): animatedContainer(), barrelFrame(), ChestAnimations

### Community 109 - "Weather.js"
Cohesion: 0.18
Nodes (15): SOUND_SPEED, DRY, DURATIONS, isRainingAt(), PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE (+7 more)

### Community 110 - "attelage.js"
Cohesion: 0.15
Nodes (16): MOB_INTERACTIONS, canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK (+8 more)

### Community 111 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 112 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 113 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 114 - "ramp"
Cohesion: 0.24
Nodes (21): baleEnd(), baleSide(), coral(), deadCoral(), fbm(), fineRock(), hashI(), hiveBottom() (+13 more)

### Community 115 - "ai-illageois.js"
Cohesion: 0.12
Nodes (8): CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN, LOOK, SwimGoal

### Community 116 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 117 - "blocs.js"
Cohesion: 0.15
Nodes (19): currentWorld(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+11 more)

### Community 118 - "ioanna.test.js"
Cohesion: 0.16
Nodes (14): EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt(), socleNum() (+6 more)

### Community 119 - "WeatherState"
Cohesion: 0.11
Nodes (6): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), run()

### Community 120 - "BubbleColumnFX"
Cohesion: 0.27
Nodes (7): BubbleColumnFX, helix(), riseSpeed(), rnd(), SAND, sign(), SOUL

### Community 122 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 123 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 124 - "bannerPatterns.js"
Cohesion: 0.12
Nodes (14): BANNER_H, BANNER_TO_DYE, BANNER_W, BASIC_PATTERNS, DYE_HEX, DYE_NAMES, ITEM_PATTERNS, MAX_LAYERS (+6 more)

### Community 125 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 126 - "mannequins.js"
Cohesion: 0.16
Nodes (14): tintArmor(), bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), mix() (+6 more)

### Community 127 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 128 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 129 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (16): createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT, LOG_WOOD_LIST, PATTERN_DEFINES, weatherUniforms(), TEX_DRAWS (+8 more)

### Community 130 - "commands.js"
Cohesion: 0.14
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 131 - "mannequin.test.js"
Cohesion: 0.19
Nodes (11): dressMannequin(), lowerOf(), nextPose(), POSES, slotAtHeight(), slotFor(), snapYaw(), undressMannequin() (+3 more)

### Community 132 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 133 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 134 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 135 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 136 - "Vitals"
Cohesion: 0.23
Nodes (5): Vitals, makePlayer(), makeManager(), makeWorld(), player()

### Community 137 - "particles.js"
Cohesion: 0.14
Nodes (5): bindParticleEvents(), DEFAULT_CAPACITY, hexRgb(), mobMid(), ParticlePool

### Community 138 - "potionEffects.js"
Cohesion: 0.18
Nodes (13): ENTITY_RENDERERS, ENTITY_TICKERS, deathEffect(), DONE, GUST, gust(), OOZE, ooze() (+5 more)

### Community 139 - "rampes.js"
Cohesion: 0.16
Nodes (12): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+4 more)

### Community 140 - "rampesEscalier.js"
Cohesion: 0.30
Nodes (14): B(), def(), faceName(), free(), isSlopeStair(), lateral(), lateralEdges(), nearestEdge() (+6 more)

### Community 141 - "Experience"
Cohesion: 0.22
Nodes (5): Experience, newSeed(), pointsToNext(), makeManager(), seeded()

### Community 143 - "pyramid.js"
Cohesion: 0.18
Nodes (13): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece(), planPyramid() (+5 more)

### Community 144 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Ελίζ : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 145 - "faune.js"
Cohesion: 0.20
Nodes (13): climateOf(), pickVariant(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 146 - "beaconBeams.js"
Cohesion: 0.15
Nodes (13): litBeacons(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT, CUBE, easeOut() (+5 more)

### Community 147 - "SHAPE"
Cohesion: 0.16
Nodes (11): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, FLAG, SHAPE, bindWeaponFX() (+3 more)

### Community 150 - "texTile"
Cohesion: 0.22
Nodes (7): clamp01(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 151 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 152 - "elise-ville.test.js"
Cohesion: 0.17
Nodes (12): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+4 more)

### Community 154 - "sleep.js"
Cohesion: 0.21
Nodes (9): MONSTER_RANGE, bedRespawnSpot(), FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS, standable(), WAKE_FADE (+1 more)

### Community 155 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 156 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 157 - "stationModels.js"
Cohesion: 0.22
Nodes (11): drawStationIcon(), stationPixel(), boxStyleColor(), pushStation(), pushStyledBox(), LYRETTE_CONN, STATION_MODELS, STATION_VARIANT (+3 more)

### Community 158 - "WaterMaterial.js"
Cohesion: 0.21
Nodes (5): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createWaterMaterial()

### Community 159 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 160 - "vitres-troncs.test.js"
Cohesion: 0.27
Nodes (9): BARK, entryFor(), INDEX, LOG_WOODS, logIndexOf(), logKind(), logVariant(), STYLE_OF (+1 more)

### Community 161 - "ai-ioanna.js"
Cohesion: 0.20
Nodes (6): AXIS_Y, DIVA_MINIONS, DivaGoal, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP

### Community 162 - "saplings.js"
Cohesion: 0.27
Nodes (9): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree(), SOFT (+1 more)

### Community 163 - "iconURL"
Cohesion: 0.35
Nodes (5): iconURL(), icon(), escapeHtml(), itemName(), showTalismanFlash()

### Community 170 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 172 - "hex"
Cohesion: 0.39
Nodes (9): bee(), comb(), hex(), hiveBody(), nestBottom(), nestFront(), nestPaper(), nestSide() (+1 more)

### Community 173 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 179 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 183 - "enchantFX.js"
Cohesion: 0.43
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 190 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1816 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `shellBoxes.js`, `Player.js`, `events.js`, `behaviors.js`, `mannequin.test.js`, `crafting.js`, `EntityManager.js`, `blockDecor.js`, `particles.js`, `audio.test.js`, `rampes.js`, `rampesEscalier.js`, `TrialFX`, `world.test.js`, `potions-lot10.test.js`, `mesher.js`, `getItem`, `treeFall.js`, `voltite.js`, `items/icons.js`, `PlayerView.js`, `mulberry32`, `sleep.js`, `NetherGenerator.js`, `offline.js`, `passage.js`, `TerrainGenerator.js`, `vitres-troncs.test.js`, `bubble-columns.test.js`, `saplings.js`, `merveilles.js`, `PortalOpening`, `IoannaFX`, `models.js`, `ai-merveilles.js`, `blocks-behaviors.js`, `Vehicle.js`, `minimap.test.js`, `simulation-hooks.js`, `blockAnimations.test.js`, `t`, `railing.js`, `Blast.js`, `voltite-machines.js`, `trees.js`, `heldItem.js`, `workbenchAnimations.js`, `gameplay/epreuves.js`, `blockTextures.js`, `mobilier.js`, `ai.js`, `fire.js`, `chestAnimations.js`, `stationAnimations.js`, `portal.js`, `PoleSlideFX`, `Achievements`, `illageois.js`, `profondeurs.js`, `patternIcons.js`, `Weather.js`, `attelage.js`, `fonctionnels.js`, `blocs.js`, `ioanna.test.js`, `bannerPatterns.js`, `morts-vivants.js`, `mannequins.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03594195859389229 - nodes in this community are weakly interconnected._
- **Why does `three` connect `events.js` to `shellBoxes.js`, `TerrainMaterial.js`, `main.js`, `Player.js`, `blockDecor.js`, `blocks.js`, `behaviors.js`, `crafting.js`, `EntityManager.js`, `particles.js`, `audio.test.js`, `TrialFX`, `species.js`, `potions-lot10.test.js`, `beaconBeams.js`, `getItem`, `treeFall.js`, `PlayerView.js`, `offline.js`, `AvatarPreview.js`, `WaterMaterial.js`, `enchantTable.js`, `passage.js`, `ai-ioanna.js`, `bubble-columns.test.js`, `PortalOpening`, `IoannaFX`, `models.js`, `PostFX`, `explosionFX.js`, `blockAnimations.test.js`, `frissons.js`, `PotionFX`, `harness.js`, `heldItem.js`, `workbenchAnimations.js`, `trident.js`, `Fireball.js`, `ai.js`, `chestAnimations.js`, `ioannaPortalOpening.js`, `stationAnimations.js`, `PoleSlideFX`, `Mob.js`, `armorModel.js`, `Weather.js`, `attelage.js`, `ioanna.test.js`, `package.json`, `bannerPatterns.js`, `mannequins.js`, `DayCycle.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07782310004293688 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `main.js`, `Player.js`, `events.js`, `behaviors.js`, `TerrainGenerator.js`, `crafting.js`, `EntityManager.js`, `mesher.js`, `potionEffects.js`, `audio.test.js`, `rampesEscalier.js`, `species.js`, `pyramid.js`, `potions-lot10.test.js`, `world.test.js`, `getItem`, `treeFall.js`, `voltite.js`, `elise-ville.test.js`, `mulberry32`, `NetherGenerator.js`, `passage.js`, `enchantTable.js`, `vitres-troncs.test.js`, `bubble-columns.test.js`, `saplings.js`, `merveilles.js`, `PortalOpening`, `blocks-behaviors.js`, `water.test.js`, `minimap.test.js`, `withState`, `simulation-hooks.js`, `blockAnimations.test.js`, `Blast.js`, `voltite-machines.js`, `trees.js`, `IoannaGenerator.js`, `structures/index.js`, `gameplay/epreuves.js`, `ai.js`, `fire.js`, `portal.js`, `EliseGenerator.js`, `Achievements`, `Mob.js`, `EliseCity.js`, `illageois.js`, `profondeurs.js`, `Weather.js`, `blocs.js`, `ioanna.test.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._