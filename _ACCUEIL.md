# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 382 files · ~876,262 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6092 nodes · 17519 edges · 194 communities (150 shown, 44 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 848 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0a7c0279`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- items.js
- synth.js
- blocks.js
- withState
- main.js
- audio.test.js
- Player
- mesher.js
- InventoryScreen.js
- BLOCK
- IoannaGenerator.js
- EntityManager
- introWater.js
- ParticleSystem
- heldItem.js
- blockIndex
- EntityManager.js
- survie.test.js
- crafting.js
- structures/index.js
- treeFall.js
- balise.js
- SaveFile.js
- Player.js
- Mob.js
- bannerPatterns.js
- blockTextures.js
- items/icons.js
- ioanna.test.js
- voltite.js
- chestAnimations.js
- portalOpening.js
- Mob
- simulation-hooks.js
- obtention.test.js
- blocs.test.js
- models.js
- getItem
- Goal
- ai-merveilles.js
- explosionFX.js
- mannequins.js
- discFX.js
- stations.js
- blocks-behaviors.js
- citadelle.js
- harness.js
- voltite-machines.js
- spritePixels
- asie.js
- buildGoals
- TerrainMaterial.js
- PotionFX
- StationAnimations
- findGround
- Blast.js
- trees.js
- EliseGenerator.js
- airBox
- drawBlockIcon
- simulation.js
- merveilles.js
- rgb
- passage.test.js
- Hud.js
- TrialFX
- Simulation
- fire.js
- profondeurs.js
- t
- Menus.js
- NetherGenerator
- pages.yml
- ioannaPortalOpening.js
- Vehicle.js
- vnoise
- Chunk
- fonctionnels.test.js
- World
- EliseGenerator
- attelage.js
- enchantTable.js
- LightEngine
- steps
- Blokara
- ai.js
- PlayerView
- stationAnimations.js
- commerce.js
- trident.js
- particles.js
- AchievementsView.js
- Achievements
- sleep.js
- PoleSlideFX
- Options.js
- filter
- frissons.js
- PlayerView.js
- Experience
- buildChunkMesh
- BlockAnimations
- EnchantTables
- EliseCity.js
- NetherGenerator.js
- ioannaModels
- features/vegetation.js
- mul
- illageois.js
- weather.js
- Fireball
- explosifs.test.js
- Weather
- flowerSprites.js
- frame
- offline.js
- Body
- mix
- Quality.js
- package.json
- headPainter
- morts-vivants.js
- keybinds.js
- weaponAnim.js
- shellBoxes.js
- tridentModel.js
- AvoidPlayerGoal
- blockDecor.js
- workbenchAnimations.js
- WorkbenchAnimations
- ChunkWriter
- surroundings.js
- faune.js
- retintAll
- PassageFX
- Keybinds
- WorldMap
- FugitiveGoal
- commands.js
- TradeScreen.js
- WeatherState
- WeaponFX
- texTile
- steps
- .update
- Throwables
- explosiveTexture.js
- Tutorial
- BarterGoal
- bardes.js
- potionEffects.js
- vitres-troncs.test.js
- weatherSounds.js
- ai-ioanna.js
- bowModel.js
- LucineGoal
- runCommand
- passageFX.js
- emitPower
- ElytraFX
- MobArmorFX
- treePlacement.js
- FlyGoal
- GoHomeGoal
- PostFX
- Minimap
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- WaterfallFX
- buildingTextures
- StriderGoal
- Spring
- enchantFX.js
- CounselGoal
- hexRgb
- ParticlePool
- ease
- Sheet
- explosives.js
- Stats
- hybridOf
- CLAUDE.md
- graphify-hook.sh
- SurvivalHud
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

## Communities (194 total, 44 thin omitted)

### Community 0 - "items.js"
Cohesion: 0.03
Nodes (106): three, ARROW_GRAVITY, FORWARD, TIP_GEO, hit, TICK, LARGE_FIREBALL, MUSIC_NOTE (+98 more)

### Community 1 - "synth.js"
Cohesion: 0.08
Nodes (140): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+132 more)

### Community 2 - "blocks.js"
Cohesion: 0.04
Nodes (79): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, MAX_BAMBOO_HEIGHT, IS_WATER, STOPS (+71 more)

### Community 3 - "withState"
Cohesion: 0.03
Nodes (76): addCompost(), CAN_CAPACITY, COMPOST_FULL, WATER_GROW_CHANCE, waterArea(), dressMannequin(), lowerOf(), nextPose() (+68 more)

### Community 4 - "main.js"
Cohesion: 0.02
Nodes (99): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+91 more)

### Community 5 - "audio.test.js"
Cohesion: 0.04
Nodes (49): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+41 more)

### Community 6 - "Player"
Cohesion: 0.05
Nodes (20): canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS, wearElytra() (+12 more)

### Community 7 - "mesher.js"
Cohesion: 0.03
Nodes (93): rot(), drawStationIcon(), stationPixel(), PATTERN, texRoleVariant(), AO_LEVELS, aoTmp, AXIS (+85 more)

### Community 8 - "InventoryScreen.js"
Cohesion: 0.06
Nodes (42): tickFurnace(), findItem(), fuelValue(), smeltResult(), bookCost(), describeEnchants(), enchantLabel(), bookItems() (+34 more)

### Community 9 - "BLOCK"
Cohesion: 0.05
Nodes (57): events, listeners, nearestPlace(), SEARCH_RADII, useExplorationMap(), BOOST_SECONDS, byKey, byKind (+49 more)

### Community 10 - "IoannaGenerator.js"
Cohesion: 0.06
Nodes (33): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), IoannaFX, keyColors(), rnd(), cache (+25 more)

### Community 11 - "EntityManager"
Cohesion: 0.04
Nodes (23): setAbsorbed(), sulfurKind(), directionText(), EntityManager, rayBox(), run(), makeManager(), run() (+15 more)

### Community 12 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 14 - "heldItem.js"
Cohesion: 0.06
Nodes (43): canMergeStacks(), ITEM_LIFETIME, ItemEntity, mergeStacks(), PICKUP_DELAY_PLAYER, round2(), warmModelTypes(), isFlatBlockIcon() (+35 more)

### Community 15 - "blockIndex"
Cohesion: 0.05
Nodes (55): blockIndex(), decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), AQUIFER_CELL, aquiferAt() (+47 more)

### Community 16 - "EntityManager.js"
Cohesion: 0.05
Nodes (70): ARROW_SPEED, supports(), MERGE_RADIUS, PICKUP_DELAY_DEFAULT, AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, canSpawnEliseAt() (+62 more)

### Community 17 - "survie.test.js"
Cohesion: 0.05
Nodes (48): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), compatible(), countBookshelves(), enchantLevel() (+40 more)

### Community 18 - "crafting.js"
Cohesion: 0.04
Nodes (23): CONTAINER_TYPES, findRecipe(), loot, RECIPES, shapedMatch(), TIER_LEVEL, trim(), useBlock() (+15 more)

### Community 19 - "structures/index.js"
Cohesion: 0.08
Nodes (55): SEA_LEVEL, GRAD3, mulberry32(), int(), LOOSE, regionSeed(), planTrialHall(), TRIAL_REGION (+47 more)

### Community 20 - "treeFall.js"
Cohesion: 0.06
Nodes (29): findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH (+21 more)

### Community 21 - "balise.js"
Cohesion: 0.06
Nodes (44): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+36 more)

### Community 22 - "SaveFile.js"
Cohesion: 0.07
Nodes (27): dumpWorlds(), req(), downloadSaves(), idb(), localSnapshot(), mergeIntoBrowser(), packBrowserSaves(), PICKER_TYPES (+19 more)

### Community 23 - "Player.js"
Cohesion: 0.05
Nodes (41): fellTree(), blockDrops(), breakTime(), canHarvest(), harvestDrops(), fortuneDrops(), drinkPotion(), hugPoint() (+33 more)

### Community 24 - "Mob.js"
Cohesion: 0.05
Nodes (27): ChaseGoal, ExplodeGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN, isWatched() (+19 more)

### Community 25 - "bannerPatterns.js"
Cohesion: 0.07
Nodes (36): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+28 more)

### Community 26 - "blockTextures.js"
Cohesion: 0.10
Nodes (53): alphaCache, baleEnd(), baleSide(), bee(), BUILDING, cache, comb(), coral() (+45 more)

### Community 27 - "items/icons.js"
Cohesion: 0.04
Nodes (52): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+44 more)

### Community 28 - "ioanna.test.js"
Cohesion: 0.07
Nodes (44): EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt(), socleNum() (+36 more)

### Community 29 - "voltite.js"
Cohesion: 0.08
Nodes (51): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+43 more)

### Community 30 - "chestAnimations.js"
Cohesion: 0.07
Nodes (27): doubleChest(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+19 more)

### Community 31 - "portalOpening.js"
Cohesion: 0.09
Nodes (23): demonGrowlSound(), demonRoarSound(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound(), portalOpenSound() (+15 more)

### Community 32 - "Mob"
Cohesion: 0.06
Nodes (4): GoalSelector, sulfurAfterStep(), sulfurPhysics(), Mob

### Community 33 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (40): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), context, CROPS (+32 more)

### Community 34 - "obtention.test.js"
Cohesion: 0.07
Nodes (36): SHEEP_COLORS, EXPLORE_NAMES, isShearable(), LOOT_BLOCKS, defaultMob(), DUNGEON_MOBS, freeSpot(), h() (+28 more)

### Community 35 - "blocs.test.js"
Cohesion: 0.06
Nodes (31): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+23 more)

### Community 36 - "models.js"
Cohesion: 0.06
Nodes (42): animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+34 more)

### Community 37 - "getItem"
Cohesion: 0.08
Nodes (38): BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), SMELT_SECONDS (+30 more)

### Community 38 - "Goal"
Cohesion: 0.05
Nodes (7): BreedGoal, Goal, IdleLookGoal, SulfurGoal, SeekShadeGoal, SitGoal, WanderGoal

### Community 39 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+14 more)

### Community 40 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 41 - "mannequins.js"
Cohesion: 0.10
Nodes (17): tintArmor(), bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 42 - "discFX.js"
Cohesion: 0.08
Nodes (26): MOODS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS (+18 more)

### Community 43 - "stations.js"
Cohesion: 0.08
Nodes (34): matches(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), dyeOf(), grindstoneResult() (+26 more)

### Community 44 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+26 more)

### Community 45 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 46 - "harness.js"
Cohesion: 0.08
Nodes (31): BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER, LEATHER_DARK (+23 more)

### Community 47 - "voltite-machines.js"
Cohesion: 0.08
Nodes (33): lookFacing(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), comparatorOutput(), containerAt() (+25 more)

### Community 48 - "spritePixels"
Cohesion: 0.19
Nodes (31): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+23 more)

### Community 49 - "asie.js"
Cohesion: 0.08
Nodes (32): B, BIOME_NAMES_FR, BIOMES, bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform() (+24 more)

### Community 50 - "buildGoals"
Cohesion: 0.08
Nodes (15): CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN, VexGoal, carryItems() (+7 more)

### Community 51 - "TerrainMaterial.js"
Cohesion: 0.08
Nodes (26): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT (+18 more)

### Community 52 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 53 - "StationAnimations"
Cohesion: 0.14
Nodes (4): animatedStation(), bellAngle(), StationAnimations, hammerAngle()

### Community 54 - "findGround"
Cohesion: 0.11
Nodes (12): findGround(), canSpawnBatAt(), canSpawnInWaterAt(), canSpawnIoannaAt(), chunkRoll(), eliseGroupSize(), herdSize(), ioannaGroupSize() (+4 more)

### Community 55 - "Blast.js"
Cohesion: 0.10
Nodes (12): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+4 more)

### Community 56 - "trees.js"
Cohesion: 0.15
Nodes (34): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+26 more)

### Community 57 - "EliseGenerator.js"
Cohesion: 0.07
Nodes (32): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR (+24 more)

### Community 58 - "airBox"
Cohesion: 0.07
Nodes (7): airBox(), floorBelow(), HoverGoal, SwoopGoal, CloudGoal, hoverHeight(), PaperGoal

### Community 59 - "drawBlockIcon"
Cohesion: 0.11
Nodes (35): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+27 more)

### Community 60 - "simulation.js"
Cohesion: 0.07
Nodes (30): bindBlockAnimations(), BREAK_TIME, FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, NEIGHBORS, PLACE_TIME (+22 more)

### Community 61 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 62 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 63 - "passage.test.js"
Cohesion: 0.12
Nodes (27): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+19 more)

### Community 64 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 66 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 67 - "fire.js"
Cohesion: 0.13
Nodes (26): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+18 more)

### Community 68 - "profondeurs.js"
Cohesion: 0.09
Nodes (30): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+22 more)

### Community 69 - "t"
Cohesion: 0.11
Nodes (14): TITLE_CHARS, blockName(), lang, LANGS, nav, t(), debugLines(), BookScreen (+6 more)

### Community 70 - "Menus.js"
Cohesion: 0.12
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+12 more)

### Community 71 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 72 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 73 - "ioannaPortalOpening.js"
Cohesion: 0.16
Nodes (15): echo(), ioannaChimeSound(), ioannaImpactSound(), whistleNoteSound(), clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP (+7 more)

### Community 74 - "Vehicle.js"
Cohesion: 0.10
Nodes (13): BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits(), railHeight() (+5 more)

### Community 75 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 76 - "Chunk"
Cohesion: 0.15
Nodes (14): BlockEntities, setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 77 - "fonctionnels.test.js"
Cohesion: 0.10
Nodes (18): addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held() (+10 more)

### Community 78 - "World"
Cohesion: 0.14
Nodes (3): isSolid(), equalBytes(), World

### Community 79 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 80 - "attelage.js"
Cohesion: 0.11
Nodes (17): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+9 more)

### Community 81 - "enchantTable.js"
Cohesion: 0.15
Nodes (26): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+18 more)

### Community 82 - "LightEngine"
Cohesion: 0.12
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 83 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 84 - "Blokara"
Cohesion: 0.07
Nodes (26): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+18 more)

### Community 85 - "ai.js"
Cohesion: 0.12
Nodes (18): FUGITIVE_REST, FUGITIVE_RUN, heightOf(), SlimeGoal, widthOf(), blockTop(), DIRS4, IS_LAVA (+10 more)

### Community 86 - "PlayerView"
Cohesion: 0.17
Nodes (8): tintHeldItem(), ease(), PlayerView, rummageGrab(), smooth(), holdTremble(), releaseFollow(), stringVibration()

### Community 87 - "stationAnimations.js"
Cohesion: 0.10
Nodes (21): ANVIL, _axis, BELL, bindStationAnimations(), boxesOf(), BREW, buffer(), center() (+13 more)

### Community 88 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 89 - "trident.js"
Cohesion: 0.13
Nodes (20): attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic(), recallTridents() (+12 more)

### Community 90 - "particles.js"
Cohesion: 0.11
Nodes (20): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+12 more)

### Community 91 - "AchievementsView.js"
Cohesion: 0.16
Nodes (14): achievementsHtml(), AchievementToast, bricks(), cardHtml(), dateFmt(), easeOut(), escapeHtml(), fmt() (+6 more)

### Community 92 - "Achievements"
Cohesion: 0.13
Nodes (9): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), bus() (+1 more)

### Community 93 - "sleep.js"
Cohesion: 0.12
Nodes (17): canSleepAt(), dayTicks(), MONSTER_RANGE, monsterNear(), nextMorning(), plantLight(), say(), useBed() (+9 more)

### Community 94 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 95 - "Options.js"
Cohesion: 0.15
Nodes (10): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 96 - "filter"
Cohesion: 0.17
Nodes (22): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+14 more)

### Community 97 - "frissons.js"
Cohesion: 0.15
Nodes (20): BEHIND_COS, buildEyes(), cellNoise(), eyeClusters(), faceCache, faceOf(), FACING_COS, haloTexture() (+12 more)

### Community 98 - "PlayerView.js"
Cohesion: 0.08
Nodes (23): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+15 more)

### Community 99 - "Experience"
Cohesion: 0.13
Nodes (8): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel(), makeManager(), seeded()

### Community 100 - "buildChunkMesh"
Cohesion: 0.17
Nodes (24): terrainGeometry(), meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh() (+16 more)

### Community 101 - "BlockAnimations"
Cohesion: 0.18
Nodes (5): animatable(), BlockAnimations, cubeLight(), easeOutBack(), key()

### Community 102 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 103 - "EliseCity.js"
Cohesion: 0.15
Nodes (23): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+15 more)

### Community 104 - "NetherGenerator.js"
Cohesion: 0.11
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 107 - "features/vegetation.js"
Cohesion: 0.09
Nodes (21): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, FANS, FLOWERS (+13 more)

### Community 108 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 109 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 110 - "weather.js"
Cohesion: 0.12
Nodes (14): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE (+6 more)

### Community 111 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 112 - "explosifs.test.js"
Cohesion: 0.14
Nodes (15): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), MAX_VOXELS (+7 more)

### Community 114 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 115 - "frame"
Cohesion: 0.10
Nodes (6): frame(), updateFog(), updateNightVision(), DayCycle, updateGlint(), Preparation

### Community 116 - "offline.js"
Cohesion: 0.21
Nodes (14): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+6 more)

### Community 118 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 119 - "Quality.js"
Cohesion: 0.19
Nodes (12): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+4 more)

### Community 120 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 121 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 122 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 123 - "keybinds.js"
Cohesion: 0.16
Nodes (11): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+3 more)

### Community 124 - "weaponAnim.js"
Cohesion: 0.22
Nodes (15): CAM, COMBO_WINDOW, drawCurve(), FP, IMPACT_T, impactTime(), sampleTrack(), SWING_KIND (+7 more)

### Community 125 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 126 - "tridentModel.js"
Cohesion: 0.12
Nodes (16): BRONZE, BRONZE_L, cache, LEATHER, LEATHER_L, material(), mix(), paintTexture() (+8 more)

### Community 127 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 128 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 129 - "workbenchAnimations.js"
Cohesion: 0.15
Nodes (14): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+6 more)

### Community 132 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 133 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 134 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 139 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Ελίζ : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 140 - "commands.js"
Cohesion: 0.15
Nodes (12): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+4 more)

### Community 141 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 142 - "WeatherState"
Cohesion: 0.15
Nodes (3): WeatherState, Bolt, createPrecipLayer()

### Community 144 - "texTile"
Cohesion: 0.22
Nodes (7): clamp01(), lum(), rng(), texAlpha(), texTile(), Tile, W()

### Community 145 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 146 - ".update"
Cohesion: 0.32
Nodes (5): clamp(), Frissons, rand(), smooth(), threatLevel()

### Community 147 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 148 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 151 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 152 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 153 - "vitres-troncs.test.js"
Cohesion: 0.27
Nodes (9): BARK, entryFor(), INDEX, LOG_WOODS, logIndexOf(), logKind(), logVariant(), STYLE_OF (+1 more)

### Community 154 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 155 - "ai-ioanna.js"
Cohesion: 0.20
Nodes (6): AXIS_Y, DIVA_MINIONS, DivaGoal, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP

### Community 156 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 159 - "passageFX.js"
Cohesion: 0.22
Nodes (7): CRYSTAL, PASSAGE, MASKS_OBJETS, SHERD_MOTIFS, bindPassageFX(), orbGeometry(), TINTS

### Community 160 - "emitPower"
Cohesion: 0.40
Nodes (10): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+2 more)

### Community 163 - "treePlacement.js"
Cohesion: 0.27
Nodes (8): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), growTree(), MAX_TREE_RADIUS

### Community 166 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 174 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 179 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 185 - "explosives.js"
Cohesion: 0.40
Nodes (3): CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES

### Community 187 - "hybridOf"
Cohesion: 0.50
Nodes (3): canMate(), hybridOf(), pairKey()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1785 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **44 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `items.js`, `blockDecor.js`, `workbenchAnimations.js`, `withState`, `vitres-troncs.test.js`, `audio.test.js`, `mesher.js`, `InventoryScreen.js`, `BLOCK`, `IoannaGenerator.js`, `heldItem.js`, `blockIndex`, `EntityManager.js`, `survie.test.js`, `crafting.js`, `structures/index.js`, `treeFall.js`, `balise.js`, `Player.js`, `bannerPatterns.js`, `blockTextures.js`, `items/icons.js`, `ioanna.test.js`, `voltite.js`, `chestAnimations.js`, `passageFX.js`, `portalOpening.js`, `simulation-hooks.js`, `obtention.test.js`, `blocs.test.js`, `models.js`, `getItem`, `ai-merveilles.js`, `mannequins.js`, `stations.js`, `blocks-behaviors.js`, `citadelle.js`, `voltite-machines.js`, `TerrainMaterial.js`, `Blast.js`, `trees.js`, `simulation.js`, `merveilles.js`, `passage.test.js`, `fire.js`, `profondeurs.js`, `t`, `Vehicle.js`, `fonctionnels.test.js`, `attelage.js`, `ai.js`, `stationAnimations.js`, `particles.js`, `Achievements`, `sleep.js`, `PoleSlideFX`, `PlayerView.js`, `NetherGenerator.js`, `features/vegetation.js`, `illageois.js`, `explosifs.test.js`, `morts-vivants.js`, `shellBoxes.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `items.js` be split into smaller, more focused modules?**
  _Cohesion score 0.033115735074119405 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `items.js`, `blocks.js`, `withState`, `main.js`, `audio.test.js`, `mesher.js`, `IoannaGenerator.js`, `blockIndex`, `EntityManager.js`, `survie.test.js`, `crafting.js`, `structures/index.js`, `treeFall.js`, `Player.js`, `potionEffects.js`, `Mob.js`, `vitres-troncs.test.js`, `ioanna.test.js`, `voltite.js`, `chestAnimations.js`, `simulation-hooks.js`, `obtention.test.js`, `blocs.test.js`, `treePlacement.js`, `getItem`, `blocks-behaviors.js`, `citadelle.js`, `voltite-machines.js`, `asie.js`, `TerrainMaterial.js`, `Blast.js`, `trees.js`, `EliseGenerator.js`, `simulation.js`, `merveilles.js`, `passage.test.js`, `fire.js`, `profondeurs.js`, `fonctionnels.test.js`, `enchantTable.js`, `ai.js`, `Achievements`, `EliseCity.js`, `NetherGenerator.js`, `features/vegetation.js`, `illageois.js`, `explosifs.test.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08280891019878134 - nodes in this community are weakly interconnected._
- **Why does `three` connect `items.js` to `blockDecor.js`, `workbenchAnimations.js`, `blocks.js`, `main.js`, `audio.test.js`, `BLOCK`, `IoannaGenerator.js`, `heldItem.js`, `EntityManager.js`, `survie.test.js`, `treeFall.js`, `balise.js`, `Player.js`, `Mob.js`, `bannerPatterns.js`, `ai-ioanna.js`, `bowModel.js`, `ioanna.test.js`, `chestAnimations.js`, `passageFX.js`, `portalOpening.js`, `simulation-hooks.js`, `blocs.test.js`, `models.js`, `getItem`, `PostFX`, `explosionFX.js`, `mannequins.js`, `discFX.js`, `stations.js`, `harness.js`, `TerrainMaterial.js`, `PotionFX`, `simulation.js`, `ioannaPortalOpening.js`, `attelage.js`, `enchantTable.js`, `stationAnimations.js`, `trident.js`, `particles.js`, `PoleSlideFX`, `frissons.js`, `PlayerView.js`, `explosifs.test.js`, `package.json`, `shellBoxes.js`, `tridentModel.js`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._