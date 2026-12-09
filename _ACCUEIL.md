# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 365 files · ~824,663 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5768 nodes · 16573 edges · 182 communities (147 shown, 35 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 769 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a42b9671`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getItem
- blocks.js
- events.js
- main.js
- synth.js
- elise-entities.test.js
- behaviors.js
- mesher.js
- EntityManager
- voltite-machines.js
- TerrainGenerator.js
- TrialFX
- EntityManager.js
- introWater.js
- ParticleSystem
- withState
- buildGoals
- treeFall.js
- items/icons.js
- Player.js
- PlayerView.js
- portalOpening.js
- three
- asie.js
- Mob
- noise
- potions-lot10.test.js
- models.js
- InventoryScreen
- Menus.js
- chestAnimations.js
- StationAnimations
- BLOCK_DEFS
- AchievementsView.js
- voltite.js
- structures/index.js
- dynamite.test.js
- explosionFX.js
- ai-merveilles.js
- mannequins.js
- obtention.test.js
- minimap.test.js
- noise.js
- bannerPatterns.js
- Vehicle.js
- frissons.js
- BlockReader
- t
- trees.js
- Weather.js
- blockAnimations.js
- PotionFX
- harness.js
- creatures-lot6d.test.js
- beaconBeams.js
- workbenchAnimations.js
- rand
- ai.js
- merveilles.js
- rgb
- heldItem.js
- Goal
- trident.js
- NetherGenerator
- pages.yml
- vnoise
- keybinds.js
- Simulation
- passage.js
- EliseGenerator
- PlayerView
- TerrainMaterial.js
- enchantTable.js
- steps
- balise.js
- creatures-lot6c.test.js
- Arrow.js
- commerce.js
- Player
- blockTextures.js
- Blokara
- airBox
- commands.js
- InventoryScreen.js
- armorModel.js
- PoleSlideFX
- audio.test.js
- EliseGenerator.js
- mul
- stations.js
- EnchantTables
- NetherGenerator.js
- World
- AudioEngine
- passageFX.js
- Weather
- spritePixels
- EliseCity.js
- LightEngine
- stationAnimations.js
- music.js
- flowerSprites.js
- Quality.js
- Mob.js
- attelage.js
- WeaponFX
- Options.js
- package.json
- initAudioAndParticles
- SlimeGoal
- headPainter
- shellBoxes.js
- morts-vivants.js
- Chunk
- Vitals
- DayCycle.js
- AvoidPlayerGoal
- iconURL
- BookScreen
- portal.js
- .applyPhysics
- blockDecor.js
- Hud
- ChunkWriter
- surroundings.js
- faune.js
- retintAll
- enchanting.js
- emitPower
- Experience
- particles.js
- Keybinds
- .damage
- ramp
- mul
- FugitiveGoal
- cloudModel
- WorldStorage
- BannerCloth
- SHAPE
- FLAG
- texTile
- steps
- Throwables
- explosiveTexture.js
- elise-ville.test.js
- bardes.js
- potionEffects.js
- stationModels.js
- weatherSounds.js
- AudioEngine.js
- LucineGoal
- FletriGoal
- VolumeSettings
- FlyGoal
- GoHomeGoal
- PostFX
- EatGrassGoal
- LookAtPlayerGoal
- TemptGoal
- .constructor
- WaterfallFX
- buildingTextures
- BreedGoal
- FollowOwnerGoal
- IdleLookGoal
- StriderGoal
- enchantFX.js
- .invalidateChunkCache
- Sheet
- momie
- Stats
- .setBlock
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 129 edges
2. `rgb()` - 129 edges
3. `ParticleSystem` - 129 edges
4. `noise()` - 128 edges
5. `withState()` - 127 edges
6. `bindSoundEvents()` - 124 edges
7. `BLOCK_DEFS` - 123 edges
8. `getItem()` - 122 edges
9. `envAD()` - 115 edges
10. `BLOCK` - 114 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (182 total, 35 thin omitted)

### Community 0 - "getItem"
Cohesion: 0.02
Nodes (105): CONTAINER_TYPES, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), breakTime(), canHarvest(), findRecipe() (+97 more)

### Community 1 - "blocks.js"
Cohesion: 0.03
Nodes (106): DIRS4, LAVA, WATER, VERDICT, runCommand(), findSquare(), growSapling(), hasRoom() (+98 more)

### Community 2 - "events.js"
Cohesion: 0.03
Nodes (99): events, listeners, randomBook(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance() (+91 more)

### Community 3 - "main.js"
Cohesion: 0.02
Nodes (100): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+92 more)

### Community 4 - "synth.js"
Cohesion: 0.09
Nodes (103): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+95 more)

### Community 5 - "elise-entities.test.js"
Cohesion: 0.04
Nodes (71): TICK, LARGE_FIREBALL, PAPER_BALL, SMALL_FIREBALL, BARTER, COUNSEL, LOOT, rollLoot() (+63 more)

### Community 6 - "behaviors.js"
Cohesion: 0.03
Nodes (66): lookFacing(), dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin() (+58 more)

### Community 7 - "mesher.js"
Cohesion: 0.03
Nodes (90): rot(), PATTERN, texRoleVariant(), AO_LEVELS, aoTmp, at(), AXIS, B() (+82 more)

### Community 8 - "EntityManager"
Cohesion: 0.05
Nodes (15): findGround(), setAbsorbed(), sulfurKind(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel() (+7 more)

### Community 9 - "voltite-machines.js"
Cohesion: 0.04
Nodes (62): fuelValue(), smeltResult(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def() (+54 more)

### Community 10 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (65): BIOME_NAMES_FR, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves() (+57 more)

### Community 11 - "TrialFX"
Cohesion: 0.05
Nodes (33): MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS (+25 more)

### Community 12 - "EntityManager.js"
Cohesion: 0.05
Nodes (67): OPAQUE, supports(), canMergeStacks(), ITEM_LIFETIME, mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS (+59 more)

### Community 13 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 15 - "withState"
Cohesion: 0.06
Nodes (59): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), currentWorld(), def() (+51 more)

### Community 16 - "buildGoals"
Cohesion: 0.04
Nodes (21): BarterGoal, ChaseGoal, ConjureGoal, VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal (+13 more)

### Community 17 - "treeFall.js"
Cohesion: 0.06
Nodes (32): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+24 more)

### Community 18 - "items/icons.js"
Cohesion: 0.06
Nodes (65): badgeRows(), BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+57 more)

### Community 19 - "Player.js"
Cohesion: 0.05
Nodes (48): chainFuse(), BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage() (+40 more)

### Community 20 - "PlayerView.js"
Cohesion: 0.06
Nodes (51): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+43 more)

### Community 21 - "portalOpening.js"
Cohesion: 0.09
Nodes (27): bigExplosionSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalFlameSound(), PORTAL_TYPES (+19 more)

### Community 22 - "three"
Cohesion: 0.08
Nodes (27): three, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), warmModelTypes(), disposeHeldItem() (+19 more)

### Community 23 - "asie.js"
Cohesion: 0.05
Nodes (46): B, bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine() (+38 more)

### Community 24 - "Mob"
Cohesion: 0.06
Nodes (6): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, wearsGold()

### Community 25 - "noise"
Cohesion: 0.10
Nodes (48): caveWhisper(), breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound() (+40 more)

### Community 26 - "potions-lot10.test.js"
Cohesion: 0.07
Nodes (36): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+28 more)

### Community 27 - "models.js"
Cohesion: 0.05
Nodes (47): Dragons, AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+39 more)

### Community 28 - "InventoryScreen"
Cohesion: 0.10
Nodes (11): describeEnchants(), enchantLabel(), sameExtra(), stackExtra(), beaconPyramid(), InventoryScreen, keepContents(), loadList() (+3 more)

### Community 29 - "Menus.js"
Cohesion: 0.08
Nodes (33): quitToTitle(), showPause(), MAX_AIR, MAX_HEALTH, MAX_HUNGER, CARDINALS, clockText(), ICONS (+25 more)

### Community 30 - "chestAnimations.js"
Cohesion: 0.07
Nodes (26): getTerrainMaterial(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+18 more)

### Community 31 - "StationAnimations"
Cohesion: 0.11
Nodes (8): animatedStation(), boxesOf(), center(), ease(), heatColor(), StationAnimations, stationFrame(), hammerAngle()

### Community 32 - "BLOCK_DEFS"
Cohesion: 0.08
Nodes (37): BURNT, RING_CACHE, VITRIFY, CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, rayGrid(), AGES (+29 more)

### Community 33 - "AchievementsView.js"
Cohesion: 0.08
Nodes (21): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+13 more)

### Community 34 - "voltite.js"
Cohesion: 0.08
Nodes (45): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+37 more)

### Community 35 - "structures/index.js"
Cohesion: 0.11
Nodes (38): mulberry32(), int(), regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS, KINDS, recorded (+30 more)

### Community 36 - "dynamite.test.js"
Cohesion: 0.06
Nodes (22): carryItems(), CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn() (+14 more)

### Community 37 - "explosionFX.js"
Cohesion: 0.08
Nodes (21): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+13 more)

### Community 38 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+14 more)

### Community 39 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 40 - "obtention.test.js"
Cohesion: 0.08
Nodes (32): isShearable(), defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE, openVault() (+24 more)

### Community 41 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 42 - "noise.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 43 - "bannerPatterns.js"
Cohesion: 0.10
Nodes (32): BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX, DYE_NAMES (+24 more)

### Community 44 - "Vehicle.js"
Cohesion: 0.08
Nodes (15): IS_WATER, Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS (+7 more)

### Community 45 - "frissons.js"
Cohesion: 0.11
Nodes (27): sampleFace(), BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf() (+19 more)

### Community 46 - "BlockReader"
Cohesion: 0.09
Nodes (14): Blast, burntOf(), keyOf(), now(), ringColumns(), vitrified(), BlockReader, blockTop() (+6 more)

### Community 47 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 48 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 49 - "Weather.js"
Cohesion: 0.09
Nodes (19): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE (+11 more)

### Community 50 - "blockAnimations.js"
Cohesion: 0.10
Nodes (17): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+9 more)

### Community 51 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 52 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 53 - "creatures-lot6d.test.js"
Cohesion: 0.09
Nodes (33): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+25 more)

### Community 54 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 55 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): tintHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+9 more)

### Community 56 - "rand"
Cohesion: 0.13
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), cricketSound(), dripSound(), fireSound(), lavaSound() (+20 more)

### Community 57 - "ai.js"
Cohesion: 0.09
Nodes (14): floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, CAST_TICKS, FANG_COOLDOWN, LaserGoal, SUMMON_COOLDOWN, LurkGoal (+6 more)

### Community 58 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 59 - "rgb"
Cohesion: 0.12
Nodes (34): abeille(), ane(), axolotl(), calmar_luisant(), cerf(), chat(), chauve_souris(), chevre() (+26 more)

### Community 60 - "heldItem.js"
Cohesion: 0.09
Nodes (31): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock(), faceTexture() (+23 more)

### Community 61 - "Goal"
Cohesion: 0.07
Nodes (5): CounselGoal, FollowParentGoal, FollowPartnerGoal, Goal, SeekShadeGoal

### Community 62 - "trident.js"
Cohesion: 0.11
Nodes (26): enchantLevel(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), attachModel(), canChannel() (+18 more)

### Community 63 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 64 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 65 - "vnoise"
Cohesion: 0.09
Nodes (31): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+23 more)

### Community 66 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 67 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 68 - "passage.js"
Cohesion: 0.12
Nodes (25): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+17 more)

### Community 69 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), plotsOf()

### Community 70 - "PlayerView"
Cohesion: 0.16
Nodes (6): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow()

### Community 71 - "TerrainMaterial.js"
Cohesion: 0.10
Nodes (18): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+10 more)

### Community 72 - "enchantTable.js"
Cohesion: 0.15
Nodes (26): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+18 more)

### Community 73 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 74 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 75 - "creatures-lot6c.test.js"
Cohesion: 0.12
Nodes (23): LASER_CHARGE, canSaddle(), clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP (+15 more)

### Community 76 - "Arrow.js"
Cohesion: 0.10
Nodes (8): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, aimFireball(), Fireball

### Community 77 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 78 - "Player"
Cohesion: 0.12
Nodes (3): isSmash(), Player, chestPartner()

### Community 79 - "blockTextures.js"
Cohesion: 0.11
Nodes (23): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, crystalline(), DEFS, facets() (+15 more)

### Community 80 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 81 - "airBox"
Cohesion: 0.10
Nodes (4): airBox(), GhastGoal, HoverGoal, PaperGoal

### Community 82 - "commands.js"
Cohesion: 0.10
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 83 - "InventoryScreen.js"
Cohesion: 0.16
Nodes (20): FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut() (+12 more)

### Community 84 - "armorModel.js"
Cohesion: 0.12
Nodes (18): TRIM_KEYS, TRIM_MATERIALS, trimAt(), trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings() (+10 more)

### Community 85 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 86 - "audio.test.js"
Cohesion: 0.11
Nodes (15): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), KNOWN_VOICES (+7 more)

### Community 87 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 88 - "mul"
Cohesion: 0.10
Nodes (24): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), dromadaire(), dromadaire_momie(), earOf() (+16 more)

### Community 89 - "stations.js"
Cohesion: 0.14
Nodes (22): matches(), shapedMatch(), ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability() (+14 more)

### Community 90 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 91 - "NetherGenerator.js"
Cohesion: 0.11
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 94 - "passageFX.js"
Cohesion: 0.17
Nodes (7): CRYSTAL, PASSAGE, bindPassageFX(), orbGeometry(), PassageFX, rnd(), TINTS

### Community 96 - "spritePixels"
Cohesion: 0.20
Nodes (17): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+9 more)

### Community 98 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 99 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 100 - "stationAnimations.js"
Cohesion: 0.12
Nodes (19): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+11 more)

### Community 101 - "music.js"
Cohesion: 0.17
Nodes (20): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), nearestIndex() (+12 more)

### Community 102 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 103 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 104 - "Mob.js"
Cohesion: 0.11
Nodes (14): SulfurGoal, IS_LAVA, SOLID, hit, COLD_TINT, CURE_TINT, FIRE_TINT, FLAME_GEO (+6 more)

### Community 105 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 106 - "WeaponFX"
Cohesion: 0.18
Nodes (7): thrown, bindWeaponFX(), FOAM, LOYAL, rnd(), STEEL, WeaponFX

### Community 107 - "Options.js"
Cohesion: 0.17
Nodes (8): DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS, VOLUME_LABELS

### Community 108 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 109 - "initAudioAndParticles"
Cohesion: 0.19
Nodes (4): initAudioAndParticles(), safeLocalStorage(), MusicDirector, setPannerPosition()

### Community 110 - "SlimeGoal"
Cohesion: 0.11
Nodes (5): ExplodeGoal, heightOf(), RangedGoal, SlimeGoal, widthOf()

### Community 111 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 112 - "shellBoxes.js"
Cohesion: 0.18
Nodes (10): shellPixel(), bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd() (+2 more)

### Community 113 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 114 - "Chunk"
Cohesion: 0.25
Nodes (11): setMachineBlockEntities(), Chunk, makeWorld(), flatWorld(), makeWorld(), makeWorld(), makeWorld(), makeWorld() (+3 more)

### Community 115 - "Vitals"
Cohesion: 0.20
Nodes (5): Vitals, makePlayer(), makeManager(), makeWorld(), player()

### Community 116 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 117 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 118 - "iconURL"
Cohesion: 0.25
Nodes (10): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+2 more)

### Community 119 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 120 - "portal.js"
Cohesion: 0.21
Nodes (16): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+8 more)

### Community 122 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 123 - "Hud"
Cohesion: 0.16
Nodes (3): bar(), headingOf(), Hud

### Community 125 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 126 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 127 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), groinard(), groinard_barbare(), lepisme() (+8 more)

### Community 128 - "enchanting.js"
Cohesion: 0.23
Nodes (14): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), enchantOffers(), EXCLUSIVE (+6 more)

### Community 129 - "emitPower"
Cohesion: 0.25
Nodes (16): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+8 more)

### Community 130 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 131 - "particles.js"
Cohesion: 0.14
Nodes (5): bindParticleEvents(), DEFAULT_CAPACITY, hexRgb(), mobMid(), ParticlePool

### Community 135 - "ramp"
Cohesion: 0.30
Nodes (15): baleEnd(), baleSide(), coral(), fbm(), fineRock(), hiveTop(), jelly(), marble() (+7 more)

### Community 136 - "mul"
Cohesion: 0.26
Nodes (15): bee(), comb(), deadCoral(), hashI(), hex(), hiveBody(), hiveBottom(), kelpEnd() (+7 more)

### Community 137 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Ελίζ : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 138 - "cloudModel"
Cohesion: 0.18
Nodes (10): Atlas, cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), nuageon(), nuageonnet() (+2 more)

### Community 139 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 141 - "SHAPE"
Cohesion: 0.26
Nodes (5): bindElytraFX(), ElytraFX, rnd(), SHELL, SHAPE

### Community 142 - "FLAG"
Cohesion: 0.27
Nodes (5): bindMobArmorFX(), COLORS, MobArmorFX, rnd(), FLAG

### Community 143 - "texTile"
Cohesion: 0.22
Nodes (7): clamp01(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 144 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 145 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 146 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 147 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 148 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 149 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 150 - "stationModels.js"
Cohesion: 0.23
Nodes (10): drawStationIcon(), stationPixel(), pushStation(), LYRETTE_CONN, pixelDisc(), STATION_MODELS, STATION_VARIANT, stationEndsX() (+2 more)

### Community 151 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 152 - "AudioEngine.js"
Cohesion: 0.24
Nodes (6): buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), RateLimiter

### Community 158 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 162 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 171 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 174 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 176 - ".setBlock"
Cohesion: 0.40
Nodes (3): makeField(), place(), place()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1680 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `getItem`, `blocks.js`, `enchanting.js`, `events.js`, `particles.js`, `behaviors.js`, `mesher.js`, `voltite-machines.js`, `TerrainGenerator.js`, `TrialFX`, `EntityManager.js`, `withState`, `treeFall.js`, `items/icons.js`, `Player.js`, `PlayerView.js`, `portalOpening.js`, `three`, `potions-lot10.test.js`, `models.js`, `chestAnimations.js`, `AchievementsView.js`, `voltite.js`, `structures/index.js`, `dynamite.test.js`, `ai-merveilles.js`, `mannequins.js`, `obtention.test.js`, `minimap.test.js`, `noise.js`, `bannerPatterns.js`, `Vehicle.js`, `t`, `trees.js`, `Weather.js`, `blockAnimations.js`, `creatures-lot6d.test.js`, `workbenchAnimations.js`, `rand`, `merveilles.js`, `heldItem.js`, `passage.js`, `balise.js`, `creatures-lot6c.test.js`, `blockTextures.js`, `InventoryScreen.js`, `PoleSlideFX`, `audio.test.js`, `stations.js`, `NetherGenerator.js`, `passageFX.js`, `stationAnimations.js`, `attelage.js`, `shellBoxes.js`, `morts-vivants.js`, `portal.js`, `blockDecor.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.02116763400477979 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `enchanting.js`, `getItem`, `events.js`, `main.js`, `elise-entities.test.js`, `behaviors.js`, `mesher.js`, `voltite-machines.js`, `TerrainGenerator.js`, `EntityManager.js`, `withState`, `treeFall.js`, `Player.js`, `elise-ville.test.js`, `potionEffects.js`, `portalOpening.js`, `asie.js`, `potions-lot10.test.js`, `BLOCK_DEFS`, `voltite.js`, `structures/index.js`, `dynamite.test.js`, `obtention.test.js`, `minimap.test.js`, `noise.js`, `trees.js`, `Weather.js`, `creatures-lot6d.test.js`, `ai.js`, `merveilles.js`, `passage.js`, `enchantTable.js`, `creatures-lot6c.test.js`, `audio.test.js`, `EliseGenerator.js`, `NetherGenerator.js`, `EliseCity.js`, `Mob.js`, `morts-vivants.js`, `portal.js`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.031864841745081265 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `getItem`, `blocks.js`, `events.js`, `main.js`, `particles.js`, `elise-entities.test.js`, `behaviors.js`, `TrialFX`, `EntityManager.js`, `treeFall.js`, `Player.js`, `PlayerView.js`, `portalOpening.js`, `potions-lot10.test.js`, `models.js`, `chestAnimations.js`, `PostFX`, `BLOCK_DEFS`, `dynamite.test.js`, `explosionFX.js`, `mannequins.js`, `bannerPatterns.js`, `frissons.js`, `Weather.js`, `PotionFX`, `harness.js`, `creatures-lot6d.test.js`, `beaconBeams.js`, `workbenchAnimations.js`, `rand`, `heldItem.js`, `trident.js`, `TerrainMaterial.js`, `enchantTable.js`, `creatures-lot6c.test.js`, `Arrow.js`, `armorModel.js`, `PoleSlideFX`, `passageFX.js`, `stationAnimations.js`, `Mob.js`, `attelage.js`, `package.json`, `shellBoxes.js`, `DayCycle.js`, `blockDecor.js`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._