# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 382 files · ~876,113 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6091 nodes · 17518 edges · 205 communities (159 shown, 46 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 848 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dcfdd572`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- synth.js
- BLOCK
- behaviors.js
- blocks.js
- mesher.js
- main.js
- blockIndex
- audio.test.js
- crafting.js
- potions-lot10.test.js
- getItem
- introWater.js
- EntityManager.js
- ParticleSystem
- survie.test.js
- InventoryScreen
- items.js
- BLOCK_DEFS
- EntityManager
- treeFall.js
- SaveFile.js
- balise.js
- structures/index.js
- items/icons.js
- chestAnimations.js
- voltite.js
- transport.test.js
- ai.js
- World
- frissons.js
- asie.test.js
- Mob
- ai-merveilles.js
- blocks-behaviors.js
- trees.js
- StationAnimations
- offline.js
- voltite-machines.js
- models.js
- ItemEntity.js
- features/vegetation.js
- withState
- Goal
- InventoryScreen.js
- Weather
- citadelle.js
- blockAnimations.test.js
- Menus.js
- PotionFX
- profondeurs.js
- Vehicle.js
- harness.js
- spritePixels
- stationAnimations.js
- drawBlockIcon
- heldItem.js
- workbenchAnimations.js
- buildGoals
- merveilles.js
- rgb
- Hud.js
- gameplay/epreuves.js
- TrialFX
- minimap.test.js
- ChaseGoal
- Mob.js
- ai-profondeurs.js
- Simulation
- pages.yml
- t
- keybinds.js
- PlayerView
- Player
- PortalOpening
- vnoise
- TerrainMaterial.js
- fire.js
- enchantTable.js
- attelage.js
- portal.js
- IoannaFX
- steps
- Blokara
- ioanna.test.js
- mobilier.js
- passage.js
- buildChunkMesh
- Mannequins
- blockTextures.js
- EliseGenerator
- ioannaPortalOpening.js
- particles.js
- EliseGenerator.js
- commerce.js
- trident.js
- PoleSlideFX
- Options.js
- ioannaModels
- EnchantTables
- LightEngine
- ExplosionFX
- .spawnHostiles
- mul
- PlayerView.js
- weaponAnim.js
- fonctionnels.js
- flowerSprites.js
- Quality.js
- frame
- Fireball.js
- mix
- package.json
- Blast.js
- headPainter
- bannerPatterns.js
- discFX.js
- EliseCity.js
- IoannaGenerator
- .tick
- mannequin.test.js
- morts-vivants.js
- portalOpening.js
- armorModel.js
- Vitals
- DayCycle.js
- DiscFX
- shellBoxes.js
- nether.test.js
- AvoidPlayerGoal
- BlockReader
- Body
- AchievementsView.js
- Achievements
- blockDecor.js
- ioannaFX.js
- useBlock
- IoannaGenerator.js
- ChunkWriter
- surroundings.js
- faune.js
- retintAll
- mannequins.js
- PassageFX
- ramp
- Keybinds
- patternIcons.js
- explosionFX.js
- mul
- FugitiveGoal
- world.test.js
- TradeScreen.js
- rampes.js
- Experience
- BannerCloth
- WeaponFX
- AchievementToast
- texTile
- steps
- Throwables
- explosiveTexture.js
- elise-ville.test.js
- weatherSounds.js
- ai-ioanna.js
- iconURL
- .constructor
- bowModel.js
- NetherStructures
- LucineGoal
- FletriGoal
- Arrow
- passageFX.js
- ElytraFX
- MobArmorFX
- FlyGoal
- GoHomeGoal
- ItemEntity
- PostFX
- Chat
- Minimap
- EatGrassGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- trialFX.js
- buildingTextures
- IdleLookGoal
- StriderGoal
- .cityColumn
- .update
- hexRgb
- ParticlePool
- Stats
- .get
- .updateTarget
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
7. `BLOCK_DEFS` - 127 edges
8. `bindSoundEvents()` - 124 edges
9. `BLOCK` - 118 edges
10. `envAD()` - 117 edges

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

## Communities (205 total, 46 thin omitted)

### Community 0 - "synth.js"
Cohesion: 0.07
Nodes (152): hiss(), vocal(), bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST (+144 more)

### Community 1 - "BLOCK"
Cohesion: 0.04
Nodes (83): three, canSaddle(), BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot() (+75 more)

### Community 2 - "behaviors.js"
Cohesion: 0.03
Nodes (89): waterArea(), BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt() (+81 more)

### Community 3 - "blocks.js"
Cohesion: 0.03
Nodes (69): events, listeners, nearestPlace(), SEARCH_RADII, useExplorationMap(), LOOT_BLOCKS, CAN_CAPACITY, COMPOST_FULL (+61 more)

### Community 4 - "mesher.js"
Cohesion: 0.03
Nodes (102): rot(), drawStationIcon(), stationPixel(), PATTERN, texRoleVariant(), texVariant(), AO_LEVELS, aoTmp (+94 more)

### Community 5 - "main.js"
Cohesion: 0.02
Nodes (91): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+83 more)

### Community 6 - "blockIndex"
Cohesion: 0.05
Nodes (50): blockIndex(), decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), AQUIFER_CELL, aquiferAt() (+42 more)

### Community 7 - "audio.test.js"
Cohesion: 0.04
Nodes (35): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+27 more)

### Community 8 - "crafting.js"
Cohesion: 0.03
Nodes (40): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+32 more)

### Community 9 - "potions-lot10.test.js"
Cohesion: 0.04
Nodes (60): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+52 more)

### Community 10 - "getItem"
Cohesion: 0.05
Nodes (48): fellTree(), blockDrops(), breakTime(), canHarvest(), harvestDrops(), BOOST_SECONDS, canGlide(), CHEST (+40 more)

### Community 11 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 12 - "EntityManager.js"
Cohesion: 0.05
Nodes (71): ARROW_SPEED, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns(), canSpawnEliseAt() (+63 more)

### Community 14 - "survie.test.js"
Cohesion: 0.05
Nodes (52): SHEEP_COLORS, isShearable(), applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), compatible() (+44 more)

### Community 15 - "InventoryScreen"
Cohesion: 0.07
Nodes (25): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+17 more)

### Community 16 - "items.js"
Cohesion: 0.05
Nodes (42): CONTAINER_TYPES, currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater() (+34 more)

### Community 17 - "BLOCK_DEFS"
Cohesion: 0.08
Nodes (36): createWaterMaterial(), IS_WATER, STOPS, collisionBoxes(), placementFor(), selectionBoxes(), BLOCK_BY_KEY, BLOCK_COUNT (+28 more)

### Community 18 - "EntityManager"
Cohesion: 0.05
Nodes (9): directionText(), EntityManager, rayBox(), makeManager(), makeManager(), makeManager(), makeManager(), makeManager() (+1 more)

### Community 19 - "treeFall.js"
Cohesion: 0.06
Nodes (30): findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH (+22 more)

### Community 20 - "SaveFile.js"
Cohesion: 0.07
Nodes (28): title, dumpWorlds(), req(), downloadSaves(), idb(), localSnapshot(), mergeIntoBrowser(), packBrowserSaves() (+20 more)

### Community 21 - "balise.js"
Cohesion: 0.06
Nodes (44): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+36 more)

### Community 22 - "structures/index.js"
Cohesion: 0.08
Nodes (50): GRAD3, mulberry32(), int(), LOOSE, regionSeed(), planTrialHall(), TRIAL_SPAWNS, KINDS (+42 more)

### Community 23 - "items/icons.js"
Cohesion: 0.04
Nodes (55): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+47 more)

### Community 24 - "chestAnimations.js"
Cohesion: 0.07
Nodes (29): disposeHeldItem(), tintHeldItem(), isRummaged(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations() (+21 more)

### Community 25 - "voltite.js"
Cohesion: 0.08
Nodes (52): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+44 more)

### Community 26 - "transport.test.js"
Cohesion: 0.06
Nodes (38): ARROW_GRAVITY, FORWARD, TIP_GEO, hit, TICK, CREATIVE_EXPLOSIVES, CHAIN_FUSE, DYNAMITE_FUSE (+30 more)

### Community 27 - "ai.js"
Cohesion: 0.05
Nodes (15): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, GhastGoal, heightOf(), HoverGoal, carryItems() (+7 more)

### Community 28 - "World"
Cohesion: 0.10
Nodes (18): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), equalBytes(), World, makeWorld(), flatWorld() (+10 more)

### Community 29 - "frissons.js"
Cohesion: 0.10
Nodes (37): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+29 more)

### Community 30 - "asie.test.js"
Cohesion: 0.06
Nodes (34): runCommand(), MAX_BAMBOO_HEIGHT, PATTERNS, SEA_LEVEL, isSoil(), placeTrees(), SCRATCH, SCRATCH2 (+26 more)

### Community 31 - "Mob"
Cohesion: 0.07
Nodes (5): sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, wearsGold()

### Community 32 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (23): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+15 more)

### Community 33 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (41): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+33 more)

### Community 34 - "trees.js"
Cohesion: 0.10
Nodes (44): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), acacia(), acajou() (+36 more)

### Community 35 - "StationAnimations"
Cohesion: 0.11
Nodes (7): animatedStation(), boxesOf(), center(), ease(), StationAnimations, stationFrame(), hammerAngle()

### Community 36 - "offline.js"
Cohesion: 0.08
Nodes (39): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+31 more)

### Community 37 - "voltite-machines.js"
Cohesion: 0.08
Nodes (41): addToCampfire(), conductorPower(), doorTick(), emitPower(), inputPower(), isConductor(), axisOf(), blockEntities() (+33 more)

### Community 38 - "models.js"
Cohesion: 0.06
Nodes (42): animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+34 more)

### Community 39 - "ItemEntity.js"
Cohesion: 0.09
Nodes (24): canMergeStacks(), ITEM_LIFETIME, mergeStacks(), PICKUP_DELAY_PLAYER, warmModelTypes(), placeInHand(), addGlint(), glintMaterial() (+16 more)

### Community 40 - "features/vegetation.js"
Cohesion: 0.06
Nodes (36): SOUND_SPEED, DRY, DURATIONS, isRainingAt(), PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE (+28 more)

### Community 41 - "withState"
Cohesion: 0.08
Nodes (36): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+28 more)

### Community 42 - "Goal"
Cohesion: 0.05
Nodes (6): BarterGoal, FollowOwnerGoal, FollowParentGoal, Goal, SeekShadeGoal, WanderGoal

### Community 43 - "InventoryScreen.js"
Cohesion: 0.11
Nodes (32): BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), bookItems(), craftingSteps(), droppedBy() (+24 more)

### Community 44 - "Weather"
Cohesion: 0.08
Nodes (7): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), Weather, run()

### Community 45 - "citadelle.js"
Cohesion: 0.15
Nodes (35): BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 46 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 47 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 48 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 49 - "profondeurs.js"
Cohesion: 0.09
Nodes (34): findGround(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+26 more)

### Community 50 - "Vehicle.js"
Cohesion: 0.08
Nodes (15): setAbsorbed(), sulfurKind(), BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS (+7 more)

### Community 51 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 52 - "spritePixels"
Cohesion: 0.20
Nodes (29): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+21 more)

### Community 53 - "stationAnimations.js"
Cohesion: 0.08
Nodes (27): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+19 more)

### Community 54 - "drawBlockIcon"
Cohesion: 0.11
Nodes (35): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+27 more)

### Community 55 - "heldItem.js"
Cohesion: 0.08
Nodes (32): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+24 more)

### Community 56 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 57 - "buildGoals"
Cohesion: 0.07
Nodes (9): BreedGoal, CounselGoal, LaserGoal, LurkGoal, offset(), StingGoal, SitGoal, SwimGoal (+1 more)

### Community 58 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 59 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 60 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 61 - "gameplay/epreuves.js"
Cohesion: 0.11
Nodes (26): EXPLORE_NAMES, JOB_TRADES, defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE (+18 more)

### Community 63 - "minimap.test.js"
Cohesion: 0.12
Nodes (15): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+7 more)

### Community 64 - "ChaseGoal"
Cohesion: 0.07
Nodes (9): ChaseGoal, ExplodeGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, VexGoal (+1 more)

### Community 65 - "Mob.js"
Cohesion: 0.10
Nodes (26): GoalSelector, blockTop(), DIRS4, IS_LAVA, IS_WATER, LAVA, LIQUID, SOLID (+18 more)

### Community 66 - "ai-profondeurs.js"
Cohesion: 0.07
Nodes (14): MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN, isWatched(), lookDir(), ShellGoal (+6 more)

### Community 67 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 68 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 69 - "t"
Cohesion: 0.12
Nodes (13): TITLE_CHARS, blockName(), lang, nav, t(), debugLines(), BookScreen, leatherTexture() (+5 more)

### Community 70 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 71 - "PlayerView"
Cohesion: 0.14
Nodes (8): tintArmor(), ease(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 73 - "PortalOpening"
Cohesion: 0.17
Nodes (6): clamp01(), phase(), PortalOpening, rnd(), smooth(), setup()

### Community 74 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 75 - "TerrainMaterial.js"
Cohesion: 0.09
Nodes (20): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT (+12 more)

### Community 76 - "fire.js"
Cohesion: 0.13
Nodes (23): chainFuse(), EXPLOSIVE_BLOCKS, AGES, agesOf(), catchAt(), consume(), def(), ETERNAL (+15 more)

### Community 77 - "enchantTable.js"
Cohesion: 0.15
Nodes (27): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+19 more)

### Community 78 - "attelage.js"
Cohesion: 0.11
Nodes (17): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+9 more)

### Community 79 - "portal.js"
Cohesion: 0.15
Nodes (25): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+17 more)

### Community 81 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 82 - "Blokara"
Cohesion: 0.07
Nodes (26): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+18 more)

### Community 83 - "ioanna.test.js"
Cohesion: 0.11
Nodes (21): IOANNA_SPAWNS, EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt() (+13 more)

### Community 84 - "mobilier.js"
Cohesion: 0.10
Nodes (20): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+12 more)

### Community 85 - "passage.js"
Cohesion: 0.14
Nodes (23): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+15 more)

### Community 86 - "buildChunkMesh"
Cohesion: 0.13
Nodes (24): terrainGeometry(), meshOne(), meshOne(), buildTreeMesh(), meshOne(), BARK, entryFor(), INDEX (+16 more)

### Community 87 - "Mannequins"
Cohesion: 0.18
Nodes (4): isMannequin(), Mannequins, mix(), rnd()

### Community 88 - "blockTextures.js"
Cohesion: 0.11
Nodes (23): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, crystalline(), DEFS, facets() (+15 more)

### Community 89 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 90 - "ioannaPortalOpening.js"
Cohesion: 0.18
Nodes (11): FLOOR_RING, clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IoannaOpening, ORB_COLORS, orbPosition() (+3 more)

### Community 91 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 92 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (23): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+15 more)

### Community 93 - "commerce.js"
Cohesion: 0.14
Nodes (22): canAfford(), canTrade(), doTrade(), LEVEL_XP, levelOf(), offersFor(), pickN(), removeItems() (+14 more)

### Community 94 - "trident.js"
Cohesion: 0.13
Nodes (19): attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic(), recallTridents() (+11 more)

### Community 95 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 96 - "Options.js"
Cohesion: 0.15
Nodes (10): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 98 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), rune()

### Community 100 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 101 - "ExplosionFX"
Cohesion: 0.13
Nodes (5): Effects, SHAPES, texture(), textures, ExplosionFX

### Community 102 - ".spawnHostiles"
Cohesion: 0.15
Nodes (6): canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize(), herdSize(), shouldDespawnHostile()

### Community 103 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 104 - "PlayerView.js"
Cohesion: 0.09
Nodes (21): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+13 more)

### Community 105 - "weaponAnim.js"
Cohesion: 0.16
Nodes (16): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), Spring (+8 more)

### Community 106 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 107 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 108 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 109 - "frame"
Cohesion: 0.10
Nodes (11): frame(), openWorld(), quitToTitle(), save(), showLoading(), startWorld(), travel(), updateFog() (+3 more)

### Community 110 - "Fireball.js"
Cohesion: 0.12
Nodes (10): aimFireball(), Fireball, LARGE_FIREBALL, MUSIC_NOTE, PAPER_BALL, SMALL_FIREBALL, SOFT, SOFT_MODEL (+2 more)

### Community 111 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 112 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 113 - "Blast.js"
Cohesion: 0.19
Nodes (11): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+3 more)

### Community 114 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 115 - "bannerPatterns.js"
Cohesion: 0.12
Nodes (14): BANNER_H, BANNER_TO_DYE, BANNER_W, BASIC_PATTERNS, DYE_HEX, DYE_NAMES, ITEM_PATTERNS, MAX_LAYERS (+6 more)

### Community 116 - "discFX.js"
Cohesion: 0.12
Nodes (16): BANDS, DISC_COLORS, DISC_PIXELS, EQ_COLUMNS, GLYPH_PIXELS, GLYPHS, HOT, MAX_CUBES (+8 more)

### Community 117 - "EliseCity.js"
Cohesion: 0.19
Nodes (18): AWNINGS, blockColumn(), boxColumn(), courtyard(), FACADES, FLOWERS, GLASS, haussBuilding() (+10 more)

### Community 119 - ".tick"
Cohesion: 0.11
Nodes (12): run(), run(), run(), ticks(), run(), run(), run(), ticks() (+4 more)

### Community 120 - "mannequin.test.js"
Cohesion: 0.17
Nodes (12): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+4 more)

### Community 121 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 122 - "portalOpening.js"
Cohesion: 0.20
Nodes (13): setPortalOpener(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), HIT_STOP, ignitionDistances() (+5 more)

### Community 123 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 124 - "Vitals"
Cohesion: 0.20
Nodes (5): Vitals, makePlayer(), makeManager(), makeWorld(), player()

### Community 125 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 126 - "DiscFX"
Cohesion: 0.16
Nodes (7): bandLevels(), bassLevel(), BeatDetector, clamp01(), DiscFX, rnd(), shadedCube()

### Community 127 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 128 - "nether.test.js"
Cohesion: 0.13
Nodes (14): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+6 more)

### Community 129 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 132 - "AchievementsView.js"
Cohesion: 0.19
Nodes (15): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), bricks(), cardHtml(), dateFmt() (+7 more)

### Community 133 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 134 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 135 - "ioannaFX.js"
Cohesion: 0.21
Nodes (13): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), keyColors(), cache, hexRgb(), ioannaItemGeometry() (+5 more)

### Community 136 - "useBlock"
Cohesion: 0.16
Nodes (13): useBlock(), isSolid(), st(), use(), st(), use(), keyAt(), key() (+5 more)

### Community 137 - "IoannaGenerator.js"
Cohesion: 0.12
Nodes (14): ARRIVAL_PORTAL, B(), clamp01(), FEATURES, GROUND, IOANNA_BIOME_NAMES_FR, IOANNA_LOOT_TABLES, RELIEF (+6 more)

### Community 139 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 140 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 141 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 142 - "mannequins.js"
Cohesion: 0.15
Nodes (13): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), OAK (+5 more)

### Community 144 - "ramp"
Cohesion: 0.28
Nodes (16): baleEnd(), baleSide(), coral(), fbm(), fineRock(), hiveBottom(), hiveTop(), jelly() (+8 more)

### Community 146 - "patternIcons.js"
Cohesion: 0.31
Nodes (13): trimAt(), composeBanner(), hexRGB(), patternAt(), drawBannerIcon(), drawBannerPatternIcon(), drawTemplateIcon(), mix() (+5 more)

### Community 147 - "explosionFX.js"
Cohesion: 0.21
Nodes (12): cubeDir(), dustRing(), FIRE_RAMP, fireball(), KIND, mushroom(), pick(), rnd() (+4 more)

### Community 149 - "mul"
Cohesion: 0.26
Nodes (15): bee(), comb(), deadCoral(), hashI(), hex(), hiveBody(), kelpEnd(), kelpSide() (+7 more)

### Community 150 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Ελίζ : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 151 - "world.test.js"
Cohesion: 0.31
Nodes (9): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), blockFromStateKey(), DATA_VERSION (+1 more)

### Community 152 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 153 - "rampes.js"
Cohesion: 0.15
Nodes (12): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+4 more)

### Community 154 - "Experience"
Cohesion: 0.25
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 157 - "AchievementToast"
Cohesion: 0.32
Nodes (3): AchievementToast, pick(), rand()

### Community 158 - "texTile"
Cohesion: 0.22
Nodes (7): clamp01(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 159 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 160 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 161 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 162 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 163 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 164 - "ai-ioanna.js"
Cohesion: 0.20
Nodes (6): AXIS_Y, DIVA_MINIONS, DivaGoal, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP

### Community 165 - "iconURL"
Cohesion: 0.35
Nodes (9): bannerSig(), iconCanvas(), iconURL(), cache, canvas32(), stackIconCanvas(), stackIconSig(), stackIconURL() (+1 more)

### Community 167 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 172 - "passageFX.js"
Cohesion: 0.22
Nodes (7): CRYSTAL, PASSAGE, MASKS_OBJETS, SHERD_MOTIFS, bindPassageFX(), orbGeometry(), TINTS

### Community 178 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 185 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 186 - "trialFX.js"
Cohesion: 0.29
Nodes (6): bindTrialFX(), FACING_N, keyPalette(), keyVoxels(), TINTS, UNLOCK

### Community 191 - ".cityColumn"
Cohesion: 0.33
Nodes (5): districtOf(), floorDiv(), isBoulevard(), streetColumn(), plotsOf()

### Community 192 - ".update"
Cohesion: 0.40
Nodes (3): fireColor(), lerp(), voxelScale()

### Community 199 - ".updateTarget"
Cohesion: 0.67
Nodes (3): outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1784 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `nether.test.js`, `BLOCK`, `behaviors.js`, `blocks.js`, `AchievementsView.js`, `mesher.js`, `blockDecor.js`, `audio.test.js`, `crafting.js`, `potions-lot10.test.js`, `getItem`, `ioannaFX.js`, `EntityManager.js`, `blockIndex`, `survie.test.js`, `mannequins.js`, `items.js`, `treeFall.js`, `balise.js`, `items/icons.js`, `chestAnimations.js`, `rampes.js`, `voltite.js`, `world.test.js`, `transport.test.js`, `asie.test.js`, `ai-merveilles.js`, `blocks-behaviors.js`, `trees.js`, `voltite-machines.js`, `models.js`, `ItemEntity.js`, `iconURL`, `features/vegetation.js`, `InventoryScreen.js`, `passageFX.js`, `citadelle.js`, `blockAnimations.test.js`, `profondeurs.js`, `Vehicle.js`, `stationAnimations.js`, `heldItem.js`, `workbenchAnimations.js`, `merveilles.js`, `trialFX.js`, `gameplay/epreuves.js`, `minimap.test.js`, `Mob.js`, `t`, `fire.js`, `attelage.js`, `portal.js`, `ioanna.test.js`, `mobilier.js`, `passage.js`, `buildChunkMesh`, `blockTextures.js`, `particles.js`, `PoleSlideFX`, `PlayerView.js`, `fonctionnels.js`, `Blast.js`, `bannerPatterns.js`, `mannequin.test.js`, `morts-vivants.js`, `portalOpening.js`, `shellBoxes.js`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07469654528478058 - nodes in this community are weakly interconnected._
- **Why does `three` connect `BLOCK` to `blocks.js`, `main.js`, `blockDecor.js`, `audio.test.js`, `ioannaFX.js`, `potions-lot10.test.js`, `getItem`, `crafting.js`, `EntityManager.js`, `survie.test.js`, `mannequins.js`, `items.js`, `BLOCK_DEFS`, `explosionFX.js`, `treeFall.js`, `balise.js`, `chestAnimations.js`, `transport.test.js`, `frissons.js`, `ai-ioanna.js`, `models.js`, `ItemEntity.js`, `bowModel.js`, `InventoryScreen.js`, `passageFX.js`, `blockAnimations.test.js`, `PotionFX`, `PostFX`, `harness.js`, `stationAnimations.js`, `heldItem.js`, `workbenchAnimations.js`, `trialFX.js`, `Mob.js`, `TerrainMaterial.js`, `enchantTable.js`, `attelage.js`, `ioanna.test.js`, `ioannaPortalOpening.js`, `particles.js`, `trident.js`, `PoleSlideFX`, `ExplosionFX`, `PlayerView.js`, `Fireball.js`, `package.json`, `bannerPatterns.js`, `discFX.js`, `portalOpening.js`, `armorModel.js`, `DayCycle.js`, `shellBoxes.js`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.044722719141323794 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `nether.test.js`, `behaviors.js`, `blocks.js`, `mesher.js`, `main.js`, `blockIndex`, `audio.test.js`, `crafting.js`, `potions-lot10.test.js`, `getItem`, `IoannaGenerator.js`, `EntityManager.js`, `survie.test.js`, `items.js`, `BLOCK_DEFS`, `treeFall.js`, `structures/index.js`, `world.test.js`, `chestAnimations.js`, `voltite.js`, `transport.test.js`, `ai.js`, `asie.test.js`, `blocks-behaviors.js`, `trees.js`, `elise-ville.test.js`, `voltite-machines.js`, `features/vegetation.js`, `withState`, `citadelle.js`, `blockAnimations.test.js`, `profondeurs.js`, `stationAnimations.js`, `merveilles.js`, `gameplay/epreuves.js`, `minimap.test.js`, `Mob.js`, `fire.js`, `enchantTable.js`, `portal.js`, `ioanna.test.js`, `passage.js`, `buildChunkMesh`, `EliseGenerator.js`, `Blast.js`, `EliseCity.js`, `morts-vivants.js`, `portalOpening.js`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._