# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 380 files · ~872,407 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6070 nodes · 17464 edges · 204 communities (164 shown, 40 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 848 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `81cb57a9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getItem
- blocks.js
- synth.js
- EntityManager
- main.js
- audio.test.js
- three
- simulation-hooks.js
- TerrainGenerator.js
- EntityManager.js
- introWater.js
- mesher.js
- blocks-behaviors.js
- ParticleSystem
- WorldStorage.js
- stationAnimations.js
- treeFall.js
- structures/index.js
- events.js
- Mob.js
- withState
- behaviors.js
- Weather.js
- voltite-machines.js
- crafting.js
- heldItem.js
- PlayerView.js
- Mob
- voltite.js
- InventoryScreen
- items/icons.js
- frissons.js
- chestAnimations.js
- ioanna.test.js
- survie.test.js
- Keybinds
- ai.js
- ai-merveilles.js
- models.js
- NetherGenerator.js
- blockReader.js
- Player.js
- mannequins.js
- minimap.test.js
- Goal
- citadelle.js
- t
- spritePixels
- Menus.js
- PotionFX
- trees.js
- harness.js
- creatures-lot6d.test.js
- beaconBeams.js
- asie.js
- asie.test.js
- Vehicle.js
- drawBlockIcon
- rand
- merveilles.js
- rgb
- particles.js
- Hud.js
- InventoryScreen.js
- stations.js
- TrialFX
- fire.js
- Player
- Simulation
- pages.yml
- AchievementsView.js
- IoannaFX
- vnoise
- PortalOpening
- mannequin.test.js
- passage.js
- PlayerView
- ChunkWriter
- World
- steps
- Blokara
- buildGoals
- balise.js
- enchantTable.js
- commerce.js
- trident.js
- ioannaPortalOpening.js
- blockIndex
- PoleSlideFX
- EliseGenerator.js
- ItemEntity.js
- portal.js
- EnchantTables
- Options.js
- ioannaModels
- commands.js
- WorkbenchAnimations
- EliseCity.js
- LightEngine
- ExplosionFX
- mul
- illageois.js
- patternIcons.js
- bannerCloth.js
- BlockAnimations
- blockTextures.js
- IoannaGenerator
- Fireball
- flowerSprites.js
- ramp
- mix
- attelage.js
- Quality.js
- EliseGenerator
- package.json
- headPainter
- enchanting.js
- portalOpening.js
- discFX.js
- tridentModel.js
- Blast.js
- morts-vivants.js
- DayCycle.js
- DiscFX
- shellBoxes.js
- AvoidPlayerGoal
- BlockReader
- Achievements
- Experience
- blockDecor.js
- surroundings.js
- faune.js
- retintAll
- BookScreen
- blockAnimations.test.js
- PassageFX
- TerrainMaterial.js
- .updateActions
- explosionFX.js
- FugitiveGoal
- WeaponFX
- steps
- Throwables
- emitPower
- explosiveTexture.js
- WaterMaterial.js
- texTile
- mobVoices.js
- bardes.js
- elytres.js
- potionEffects.js
- armorModel.js
- elise-ville.test.js
- ai-ioanna.js
- iconURL
- stationModels.js
- .step
- LucineGoal
- FletriGoal
- computeBoxes
- passageFX.js
- ElytraFX
- ioannaVoxels.js
- MobArmorFX
- hex
- weatherSounds.js
- FlyGoal
- GoHomeGoal
- SlimeGoal
- masse.js
- PostFX
- ItemPreview
- .landmarkColumn
- treePlacement.js
- water.test.js
- ioannaFX.js
- EatGrassGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- Preparation
- seeds
- buildingTextures
- IdleLookGoal
- VexGoal
- StriderGoal
- WanderGoal
- raycastVoxels
- enchantFX.js
- CounselGoal
- .update
- hexRgb
- ParticlePool
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 133 edges
2. `noise()` - 131 edges
3. `withState()` - 131 edges
4. `rgb()` - 129 edges
5. `ParticleSystem` - 129 edges
6. `getItem()` - 127 edges
7. `BLOCK_DEFS` - 125 edges
8. `bindSoundEvents()` - 124 edges
9. `envAD()` - 117 edges
10. `BLOCK` - 117 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (204 total, 40 thin omitted)

### Community 0 - "getItem"
Cohesion: 0.03
Nodes (99): BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace() (+91 more)

### Community 1 - "blocks.js"
Cohesion: 0.04
Nodes (87): stationOf(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory(), MECHANISM_MODELS, MECHANISMS (+79 more)

### Community 2 - "synth.js"
Cohesion: 0.08
Nodes (134): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+126 more)

### Community 3 - "EntityManager"
Cohesion: 0.04
Nodes (31): findGround(), carryItems(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict() (+23 more)

### Community 4 - "main.js"
Cohesion: 0.02
Nodes (101): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+93 more)

### Community 5 - "audio.test.js"
Cohesion: 0.03
Nodes (50): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+42 more)

### Community 6 - "three"
Cohesion: 0.05
Nodes (68): three, canSaddle(), BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel() (+60 more)

### Community 7 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (66): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+58 more)

### Community 8 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (62): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+54 more)

### Community 9 - "EntityManager.js"
Cohesion: 0.05
Nodes (71): MODEL_TYPES, AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns(), canSpawnEliseAt(), canSpawnHostileAt(), canSpawnIoannaAt() (+63 more)

### Community 10 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 11 - "mesher.js"
Cohesion: 0.04
Nodes (75): PATTERN, texRoleVariant(), AO_LEVELS, aoTmp, at(), AXIS, BARREL_AXIS, BEACON_CORE_VARIANT (+67 more)

### Community 12 - "blocks-behaviors.js"
Cohesion: 0.05
Nodes (63): canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), currentWorld(), def(), freeAt() (+55 more)

### Community 14 - "WorldStorage.js"
Cohesion: 0.06
Nodes (35): dumpWorlds(), req(), decode(), rleDecode(), rleDecode8(), rleEncode(), downloadSaves(), idb() (+27 more)

### Community 15 - "stationAnimations.js"
Cohesion: 0.07
Nodes (28): animatedStation(), ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW (+20 more)

### Community 16 - "treeFall.js"
Cohesion: 0.06
Nodes (34): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+26 more)

### Community 17 - "structures/index.js"
Cohesion: 0.07
Nodes (57): SEA_LEVEL, GRAD3, mulberry32(), int(), LOOSE, regionSeed(), planTrialHall(), TRIAL_REGION (+49 more)

### Community 18 - "events.js"
Cohesion: 0.05
Nodes (40): VERDICT, events, listeners, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), byKey (+32 more)

### Community 19 - "Mob.js"
Cohesion: 0.04
Nodes (28): ChaseGoal, ExplodeGoal, ConjureGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN (+20 more)

### Community 20 - "withState"
Cohesion: 0.06
Nodes (49): boxesOf(), lookFacing(), defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE (+41 more)

### Community 21 - "behaviors.js"
Cohesion: 0.05
Nodes (49): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+41 more)

### Community 22 - "Weather.js"
Cohesion: 0.06
Nodes (22): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE (+14 more)

### Community 23 - "voltite-machines.js"
Cohesion: 0.05
Nodes (44): addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held() (+36 more)

### Community 24 - "crafting.js"
Cohesion: 0.04
Nodes (21): breakTime(), canHarvest(), harvestDrops(), isShearable(), loot, shapedMatch(), SMELT_SECONDS, TIER_LEVEL (+13 more)

### Community 25 - "heldItem.js"
Cohesion: 0.07
Nodes (37): ItemEntity, round2(), warmModelTypes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh() (+29 more)

### Community 26 - "PlayerView.js"
Cohesion: 0.06
Nodes (49): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+41 more)

### Community 27 - "Mob"
Cohesion: 0.06
Nodes (6): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, wearsGold()

### Community 28 - "voltite.js"
Cohesion: 0.08
Nodes (51): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+43 more)

### Community 29 - "InventoryScreen"
Cohesion: 0.10
Nodes (11): countBookshelves(), sameExtra(), beaconPyramid(), escapeHtml(), InventoryScreen, itemName(), keepContents(), loadList() (+3 more)

### Community 30 - "items/icons.js"
Cohesion: 0.04
Nodes (50): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+42 more)

### Community 31 - "frissons.js"
Cohesion: 0.10
Nodes (38): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+30 more)

### Community 32 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 33 - "ioanna.test.js"
Cohesion: 0.07
Nodes (37): IOANNA_SPAWNS, EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt() (+29 more)

### Community 34 - "survie.test.js"
Cohesion: 0.08
Nodes (26): takeFurnaceXp(), randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum() (+18 more)

### Community 35 - "Keybinds"
Cohesion: 0.08
Nodes (13): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+5 more)

### Community 36 - "ai.js"
Cohesion: 0.06
Nodes (14): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, GhastGoal, HoverGoal, CAST_TICKS, FANG_COOLDOWN (+6 more)

### Community 37 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (24): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+16 more)

### Community 38 - "models.js"
Cohesion: 0.06
Nodes (42): animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+34 more)

### Community 39 - "NetherGenerator.js"
Cohesion: 0.08
Nodes (16): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+8 more)

### Community 40 - "blockReader.js"
Cohesion: 0.07
Nodes (36): ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA, IS_WATER (+28 more)

### Community 41 - "Player.js"
Cohesion: 0.06
Nodes (29): armorEnchantReduction(), bonusDamage(), miningMultiplier(), DRINK_TIME, hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED (+21 more)

### Community 42 - "mannequins.js"
Cohesion: 0.10
Nodes (16): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin(), Mannequins (+8 more)

### Community 43 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 44 - "Goal"
Cohesion: 0.06
Nodes (6): BarterGoal, BreedGoal, FollowOwnerGoal, FollowParentGoal, Goal, SulfurGoal

### Community 45 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 46 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 47 - "spritePixels"
Cohesion: 0.19
Nodes (31): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+23 more)

### Community 48 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 49 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 50 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 51 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 52 - "creatures-lot6d.test.js"
Cohesion: 0.09
Nodes (33): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+25 more)

### Community 53 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 54 - "asie.js"
Cohesion: 0.09
Nodes (30): B, BIOME_NAMES_FR, bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+22 more)

### Community 55 - "asie.test.js"
Cohesion: 0.08
Nodes (25): findItem(), runCommand(), MAX_BAMBOO_HEIGHT, normalize(), PATTERNS, LOOT_TABLES, at(), cache (+17 more)

### Community 56 - "Vehicle.js"
Cohesion: 0.08
Nodes (13): BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits(), railHeight() (+5 more)

### Community 57 - "drawBlockIcon"
Cohesion: 0.11
Nodes (35): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+27 more)

### Community 58 - "rand"
Cohesion: 0.14
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 59 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 60 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 61 - "particles.js"
Cohesion: 0.09
Nodes (22): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+14 more)

### Community 62 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 63 - "InventoryScreen.js"
Cohesion: 0.12
Nodes (25): LOOT_BLOCKS, EFFECT_INFO, ROMAN, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems() (+17 more)

### Community 64 - "stations.js"
Cohesion: 0.10
Nodes (27): matches(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), dyeOf(), grindstoneResult() (+19 more)

### Community 66 - "fire.js"
Cohesion: 0.11
Nodes (26): chainFuse(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, AGES, agesOf(), catchAt(), consume() (+18 more)

### Community 68 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 69 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 70 - "AchievementsView.js"
Cohesion: 0.13
Nodes (18): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), AchievementToast, bricks(), cardHtml() (+10 more)

### Community 71 - "IoannaFX"
Cohesion: 0.23
Nodes (4): hexRgb(), IoannaFX, keyColors(), rnd()

### Community 72 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 73 - "PortalOpening"
Cohesion: 0.18
Nodes (6): clamp01(), easeOutBack(), phase(), PortalOpening, rnd(), smooth()

### Community 74 - "mannequin.test.js"
Cohesion: 0.11
Nodes (15): BlockEntities, dressMannequin(), lowerOf(), nextPose(), POSES, slotAtHeight(), slotFor(), snapYaw() (+7 more)

### Community 75 - "passage.js"
Cohesion: 0.13
Nodes (24): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+16 more)

### Community 76 - "PlayerView"
Cohesion: 0.17
Nodes (6): ease(), PlayerView, rummageGrab(), smooth(), releaseFollow(), stringVibration()

### Community 77 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 78 - "World"
Cohesion: 0.15
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 79 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 80 - "Blokara"
Cohesion: 0.07
Nodes (26): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+18 more)

### Community 81 - "buildGoals"
Cohesion: 0.09
Nodes (8): LaserGoal, LurkGoal, offset(), StingGoal, SeekShadeGoal, SitGoal, SwimGoal, buildGoals()

### Community 82 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 83 - "enchantTable.js"
Cohesion: 0.16
Nodes (25): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+17 more)

### Community 84 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 85 - "trident.js"
Cohesion: 0.14
Nodes (20): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+12 more)

### Community 86 - "ioannaPortalOpening.js"
Cohesion: 0.18
Nodes (10): clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IoannaOpening, ORB_COLORS, orbPosition(), phase() (+2 more)

### Community 87 - "blockIndex"
Cohesion: 0.21
Nodes (15): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld() (+7 more)

### Community 88 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 89 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 90 - "ItemEntity.js"
Cohesion: 0.12
Nodes (10): Body, canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, PrimedDynamite (+2 more)

### Community 91 - "portal.js"
Cohesion: 0.17
Nodes (23): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+15 more)

### Community 92 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 93 - "Options.js"
Cohesion: 0.16
Nodes (9): DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS, timeOf() (+1 more)

### Community 95 - "commands.js"
Cohesion: 0.11
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+5 more)

### Community 96 - "WorkbenchAnimations"
Cohesion: 0.13
Nodes (6): tintHeldItem(), halo(), haloMaterial(), isWorkbench(), timeline(), WorkbenchAnimations

### Community 98 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 99 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 100 - "ExplosionFX"
Cohesion: 0.13
Nodes (5): Effects, SHAPES, texture(), textures, ExplosionFX

### Community 101 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 102 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 103 - "patternIcons.js"
Cohesion: 0.18
Nodes (17): TRIM_KEYS, TRIM_MATERIALS, trimAt(), trimLabel(), TRIMS, composeBanner(), hexRGB(), patternAt() (+9 more)

### Community 104 - "bannerCloth.js"
Cohesion: 0.16
Nodes (8): BANNER_H, BANNER_W, BannerCloth, bindBannerCloth(), clothRect(), ROT, rowsAt(), WEAVE

### Community 105 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 106 - "blockTextures.js"
Cohesion: 0.10
Nodes (18): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, DEFS, HAY, rawCache (+10 more)

### Community 107 - "IoannaGenerator"
Cohesion: 0.20
Nodes (4): B(), biomeAngle(), IoannaGenerator, SHRINE_MAT()

### Community 108 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 109 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 110 - "ramp"
Cohesion: 0.24
Nodes (21): baleEnd(), baleSide(), coral(), deadCoral(), fbm(), fineRock(), hashI(), hiveBottom() (+13 more)

### Community 111 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 112 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 113 - "Quality.js"
Cohesion: 0.19
Nodes (12): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+4 more)

### Community 115 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 116 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 117 - "enchanting.js"
Cohesion: 0.21
Nodes (16): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), ENCHANTMENTS (+8 more)

### Community 118 - "portalOpening.js"
Cohesion: 0.18
Nodes (14): PORTAL_TYPES, setPortalOpener(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), HIT_STOP, ignitionDistances() (+6 more)

### Community 119 - "discFX.js"
Cohesion: 0.12
Nodes (16): BANDS, DISC_COLORS, DISC_PIXELS, EQ_COLUMNS, GLYPH_PIXELS, GLYPHS, HOT, MAX_CUBES (+8 more)

### Community 120 - "tridentModel.js"
Cohesion: 0.12
Nodes (17): BRONZE, BRONZE_L, buildTrident(), cache, LEATHER, LEATHER_L, material(), mix() (+9 more)

### Community 121 - "Blast.js"
Cohesion: 0.20
Nodes (10): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+2 more)

### Community 122 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 124 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 125 - "DiscFX"
Cohesion: 0.16
Nodes (7): bandLevels(), bassLevel(), BeatDetector, clamp01(), DiscFX, rnd(), shadedCube()

### Community 126 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 127 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 129 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 130 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 131 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 132 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 133 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 134 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 135 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 136 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 138 - "TerrainMaterial.js"
Cohesion: 0.17
Nodes (14): createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, weatherUniforms(), TEX_DRAWS, TEX_ROLES, TEX_VARIANT (+6 more)

### Community 140 - "explosionFX.js"
Cohesion: 0.21
Nodes (12): cubeDir(), dustRing(), FIRE_RAMP, fireball(), KIND, mushroom(), pick(), rnd() (+4 more)

### Community 142 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Ελίζ : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 144 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 145 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 146 - "emitPower"
Cohesion: 0.31
Nodes (13): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+5 more)

### Community 147 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 148 - "WaterMaterial.js"
Cohesion: 0.21
Nodes (5): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createWaterMaterial()

### Community 149 - "texTile"
Cohesion: 0.24
Nodes (6): clamp01(), lum(), rng(), texTile(), Tile, W()

### Community 150 - "mobVoices.js"
Cohesion: 0.24
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+3 more)

### Community 151 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 152 - "elytres.js"
Cohesion: 0.21
Nodes (11): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+3 more)

### Community 153 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 154 - "armorModel.js"
Cohesion: 0.27
Nodes (11): trimPixels(), applyArmor(), buildWings(), grainTexture(), PIECES, setWings(), tintArmor(), trimMaterial() (+3 more)

### Community 155 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+3 more)

### Community 156 - "ai-ioanna.js"
Cohesion: 0.20
Nodes (6): AXIS_Y, DIVA_MINIONS, DivaGoal, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP

### Community 157 - "iconURL"
Cohesion: 0.35
Nodes (9): bannerSig(), iconCanvas(), iconURL(), cache, canvas32(), stackIconCanvas(), stackIconSig(), stackIconURL() (+1 more)

### Community 158 - "stationModels.js"
Cohesion: 0.25
Nodes (9): drawStationIcon(), stationPixel(), pushStation(), LYRETTE_CONN, STATION_MODELS, STATION_VARIANT, stationEndsX(), stationOffset() (+1 more)

### Community 162 - "computeBoxes"
Cohesion: 0.24
Nodes (10): rot(), B(), computeBoxes(), lanternBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox() (+2 more)

### Community 163 - "passageFX.js"
Cohesion: 0.22
Nodes (7): CRYSTAL, PASSAGE, MASKS_OBJETS, SHERD_MOTIFS, bindPassageFX(), orbGeometry(), TINTS

### Community 165 - "ioannaVoxels.js"
Cohesion: 0.42
Nodes (8): cache, hexRgb(), ioannaItemGeometry(), keyVoxelGeometry(), mix(), mul(), voxelGeometry(), wandVoxelGeometry()

### Community 167 - "hex"
Cohesion: 0.33
Nodes (10): bee(), comb(), hex(), hiveBody(), nestBottom(), nestFront(), nestPaper(), nestSide() (+2 more)

### Community 168 - "weatherSounds.js"
Cohesion: 0.36
Nodes (4): patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 171 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 172 - "masse.js"
Cohesion: 0.31
Nodes (6): isSmash(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight()

### Community 173 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 175 - ".landmarkColumn"
Cohesion: 0.28
Nodes (3): hash3(), textPixel(), textWidth()

### Community 176 - "treePlacement.js"
Cohesion: 0.28
Nodes (7): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), MAX_TREE_RADIUS

### Community 177 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 178 - "ioannaFX.js"
Cohesion: 0.29
Nodes (7): echo(), gavelSlamSound(), ioannaChimeSound(), portalBlastSound(), whistleNoteSound(), BEAM_STEP, FALL_TIME

### Community 183 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 185 - "seeds"
Cohesion: 0.39
Nodes (8): crystalline(), facets(), nearest(), nuggets(), reefStone(), seeds(), torus(), wrapD()

### Community 191 - "raycastVoxels"
Cohesion: 0.33
Nodes (6): createHighlight(), outlineBoxes(), outlineGeometry(), rayBox(), raycastVoxels(), unionBox()

### Community 192 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 194 - ".update"
Cohesion: 0.40
Nodes (3): fireColor(), lerp(), voxelScale()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1775 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **40 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `getItem`, `blockDecor.js`, `audio.test.js`, `simulation-hooks.js`, `blockAnimations.test.js`, `EntityManager.js`, `TerrainGenerator.js`, `mesher.js`, `blocks-behaviors.js`, `WorldStorage.js`, `stationAnimations.js`, `treeFall.js`, `structures/index.js`, `events.js`, `withState`, `behaviors.js`, `Weather.js`, `voltite-machines.js`, `crafting.js`, `heldItem.js`, `PlayerView.js`, `voltite.js`, `iconURL`, `items/icons.js`, `chestAnimations.js`, `ioanna.test.js`, `survie.test.js`, `passageFX.js`, `ai-merveilles.js`, `models.js`, `NetherGenerator.js`, `blockReader.js`, `Player.js`, `mannequins.js`, `minimap.test.js`, `citadelle.js`, `t`, `ioannaFX.js`, `trees.js`, `creatures-lot6d.test.js`, `asie.test.js`, `Vehicle.js`, `merveilles.js`, `particles.js`, `InventoryScreen.js`, `stations.js`, `fire.js`, `AchievementsView.js`, `mannequin.test.js`, `passage.js`, `balise.js`, `PoleSlideFX`, `ItemEntity.js`, `portal.js`, `illageois.js`, `bannerCloth.js`, `blockTextures.js`, `attelage.js`, `enchanting.js`, `portalOpening.js`, `Blast.js`, `morts-vivants.js`, `shellBoxes.js`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.032038173142467624 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `.lightAt`, `hexRgb`, `audio.test.js`, `ParticlePool`, `.itemArc`, `.jelly`, `.emitAmbient`, `enchantTable.js`, `portalOpening.js`, `particles.js`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03998730561726436 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `getItem`, `main.js`, `audio.test.js`, `three`, `simulation-hooks.js`, `TerrainGenerator.js`, `EntityManager.js`, `blockAnimations.test.js`, `mesher.js`, `blocks-behaviors.js`, `treeFall.js`, `structures/index.js`, `events.js`, `Mob.js`, `withState`, `behaviors.js`, `Weather.js`, `voltite-machines.js`, `potionEffects.js`, `elise-ville.test.js`, `voltite.js`, `ioanna.test.js`, `survie.test.js`, `ai.js`, `NetherGenerator.js`, `blockReader.js`, `Player.js`, `minimap.test.js`, `citadelle.js`, `treePlacement.js`, `water.test.js`, `trees.js`, `creatures-lot6d.test.js`, `asie.js`, `asie.test.js`, `merveilles.js`, `fire.js`, `passage.js`, `enchantTable.js`, `EliseGenerator.js`, `portal.js`, `EliseCity.js`, `illageois.js`, `enchanting.js`, `portalOpening.js`, `Blast.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._