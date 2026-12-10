# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-10)

## Corpus Check
- 365 files · ~829,860 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5806 nodes · 16694 edges · 200 communities (155 shown, 45 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 791 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2c076017`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EntityManager.js
- synth.js
- blocks.js
- main.js
- ref_node_assert
- audio.test.js
- Player.js
- mesher.js
- crafting.js
- potions-lot10.test.js
- introWater.js
- ParticleSystem
- bannerPatterns.js
- treeFall.js
- behaviors.js
- InventoryScreen.js
- TerrainGenerator.js
- chestAnimations.js
- voltite.js
- InventoryScreen
- structures/index.js
- Mob
- frissons.js
- Mob.js
- stationAnimations.js
- passage.js
- items/icons.js
- ai.js
- PlayerView.js
- trees.js
- blockIndex
- PortalOpening
- Keybinds
- models.js
- ai-merveilles.js
- StationAnimations
- EntityManager
- voltite-machines.js
- mannequins.js
- discFX.js
- noise.js
- simulation.test.js
- constants.js
- t
- blocks-behaviors.js
- spritePixels
- blockAnimations.test.js
- withState
- Menus.js
- PotionFX
- Goal
- harness.js
- rgb
- beaconBeams.js
- workbenchAnimations.js
- simulation-hooks.js
- drawBlockIcon
- heldItem.js
- merveilles.js
- gameplay/epreuves.js
- Hud.js
- TrialFX
- minimap.test.js
- offline.js
- ChaseGoal
- Player
- hash2D
- Simulation
- pages.yml
- getItem
- AchievementsView.js
- buildGoals
- explosifs.test.js
- AvatarPreview.js
- PlayerView
- enchantTable.js
- world.test.js
- vnoise
- mobilier.js
- ChunkWriter
- steps
- trident.js
- Blokara
- fire.js
- commands.js
- commerce.js
- particles.js
- PoleSlideFX
- EliseGenerator.js
- blockTextures.js
- EnchantTables
- EliseCity.js
- LightEngine
- mul
- illageois.js
- textures.test.js
- Body
- Vehicle
- blocs.js
- fishing.js
- fonctionnels.js
- portal.js
- flowerSprites.js
- Quality.js
- ramp
- Weather.js
- attelage.js
- WeatherState
- Weather
- Options.js
- EliseGenerator
- package.json
- ExplosionFX
- explosionFX.js
- headPainter
- retintAll
- pyramides.test.js
- .tick
- survival.js
- morts-vivants.js
- armorModel.js
- DayCycle.js
- shellBoxes.js
- biomes.test.js
- AvoidPlayerGoal
- BlockReader
- Achievements
- asie.js
- surroundings.js
- faune.js
- Vitals
- pyramid.js
- mix
- isLiquid
- BookScreen
- FugitiveGoal
- WeaponFX
- texTile
- steps
- Blast
- .constructor
- Throwables
- Experience
- explosiveTexture.js
- .damage
- NetherGenerator.js
- mobVoices.js
- bardes.js
- potionEffects.js
- asie.test.js
- WaterMaterial.js
- elise-ville.test.js
- weatherSounds.js
- trialFX.js
- bowModel.js
- Fireball
- ElytraFX
- MobArmorFX
- hex
- FlyGoal
- GoHomeGoal
- SlimeGoal
- CloudGoal
- Arrow
- ItemEntity
- sleep.js
- PostFX
- ItemPreview
- Minimap
- .landmarkColumn
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- BlockEntities
- SleepController
- buildingTextures
- BreedGoal
- StriderGoal
- enchantFX.js
- BarterGoal
- .restore
- masse.js
- hexRgb
- ParticlePool
- effects.js
- .updateTarget
- Stats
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

## Communities (200 total, 45 thin omitted)

### Community 0 - "EntityManager.js"
Cohesion: 0.03
Nodes (114): findGround(), aimArrow(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, DIRS4, IS_WATER (+106 more)

### Community 1 - "synth.js"
Cohesion: 0.08
Nodes (140): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+132 more)

### Community 2 - "blocks.js"
Cohesion: 0.03
Nodes (84): events, listeners, nearestPlace(), SEARCH_RADII, useExplorationMap(), LOOT_BLOCKS, addCompost(), CAN_CAPACITY (+76 more)

### Community 3 - "main.js"
Cohesion: 0.02
Nodes (102): removeAchievements(), findNearbyPortal(), findPortalSite(), portalTypeOf(), achievements, achToast, bannerCloth, beaconBeams (+94 more)

### Community 4 - "ref_node_assert"
Cohesion: 0.05
Nodes (76): three, directionText(), canSaddle(), LOOT, rollBarter(), rollCounsel(), rollLoot(), rollVerdict() (+68 more)

### Community 5 - "audio.test.js"
Cohesion: 0.04
Nodes (49): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+41 more)

### Community 6 - "Player.js"
Cohesion: 0.03
Nodes (79): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+71 more)

### Community 7 - "mesher.js"
Cohesion: 0.03
Nodes (93): rot(), PATTERN, texRoleVariant(), texVariant(), AO_LEVELS, aoTmp, at(), AXIS (+85 more)

### Community 8 - "crafting.js"
Cohesion: 0.04
Nodes (32): BARTER, COUNSEL, SHEEP_COLORS, tickFurnace(), blockDrops(), breakTime(), canHarvest(), findRecipe() (+24 more)

### Community 9 - "potions-lot10.test.js"
Cohesion: 0.05
Nodes (64): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+56 more)

### Community 10 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 12 - "bannerPatterns.js"
Cohesion: 0.05
Nodes (46): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+38 more)

### Community 13 - "treeFall.js"
Cohesion: 0.06
Nodes (33): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+25 more)

### Community 14 - "behaviors.js"
Cohesion: 0.05
Nodes (45): waterArea(), dressMannequin(), lowerOf(), nextPose(), POSES, slotAtHeight(), slotFor(), snapYaw() (+37 more)

### Community 15 - "InventoryScreen.js"
Cohesion: 0.07
Nodes (48): BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), TITLE_CHARS, bookItems(), craftingSteps() (+40 more)

### Community 16 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (43): BIOME_NAMES_FR, AQUIFER_CELL, aquiferAt(), blockIndexOffset, cavernBoost(), cellLevel(), decorateLakes(), DX (+35 more)

### Community 17 - "chestAnimations.js"
Cohesion: 0.06
Nodes (35): disposeHeldItem(), tintHeldItem(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer() (+27 more)

### Community 18 - "voltite.js"
Cohesion: 0.08
Nodes (56): EXPLOSIVE_BLOCKS, AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks() (+48 more)

### Community 19 - "InventoryScreen"
Cohesion: 0.09
Nodes (14): iconURL(), maxStack(), beaconPyramid(), escapeHtml(), InventoryScreen, itemName(), keepContents(), loadList() (+6 more)

### Community 20 - "structures/index.js"
Cohesion: 0.09
Nodes (48): SEA_LEVEL, mulberry32(), torii(), int(), regionSeed(), planTrialHall(), TRIAL_SPAWNS, KINDS (+40 more)

### Community 21 - "Mob"
Cohesion: 0.06
Nodes (6): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, sizesOf()

### Community 22 - "frissons.js"
Cohesion: 0.10
Nodes (38): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+30 more)

### Community 23 - "Mob.js"
Cohesion: 0.05
Nodes (30): MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN, isWatched(), lookDir(), ShellGoal (+22 more)

### Community 24 - "stationAnimations.js"
Cohesion: 0.07
Nodes (41): boxesOf(), chestBox(), drawStationIcon(), stationPixel(), getTerrainMaterial(), ANVIL, _axis, BELL (+33 more)

### Community 25 - "passage.js"
Cohesion: 0.07
Nodes (31): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+23 more)

### Community 26 - "items/icons.js"
Cohesion: 0.04
Nodes (49): AWN, BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN, cache (+41 more)

### Community 27 - "ai.js"
Cohesion: 0.06
Nodes (11): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, GhastGoal, HoverGoal, LucineGoal, SwoopGoal (+3 more)

### Community 28 - "PlayerView.js"
Cohesion: 0.07
Nodes (42): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+34 more)

### Community 29 - "trees.js"
Cohesion: 0.10
Nodes (44): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), sameBase(), acacia() (+36 more)

### Community 30 - "blockIndex"
Cohesion: 0.12
Nodes (16): setMachineBlockEntities(), Chunk, blockIndex(), computeChunkLight(), World, makeWorld(), flatWorld(), makeWorld() (+8 more)

### Community 31 - "PortalOpening"
Cohesion: 0.10
Nodes (18): PORTAL_TYPES, setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing() (+10 more)

### Community 32 - "Keybinds"
Cohesion: 0.08
Nodes (13): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+5 more)

### Community 33 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+35 more)

### Community 34 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+14 more)

### Community 35 - "StationAnimations"
Cohesion: 0.12
Nodes (4): animatedStation(), ease(), StationAnimations, hammerAngle()

### Community 36 - "EntityManager"
Cohesion: 0.06
Nodes (12): EntityManager, rayBox(), makeManager(), makeManager(), makeManager(), seeded(), makeManager(), makeManager() (+4 more)

### Community 37 - "voltite-machines.js"
Cohesion: 0.09
Nodes (38): addToCampfire(), conductorPower(), emitPower(), isConductor(), axisOf(), blockEntities(), comparatorOutput(), comparatorRear() (+30 more)

### Community 38 - "mannequins.js"
Cohesion: 0.10
Nodes (16): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin(), Mannequins (+8 more)

### Community 39 - "discFX.js"
Cohesion: 0.08
Nodes (25): bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS, DiscFX (+17 more)

### Community 40 - "noise.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 41 - "simulation.test.js"
Cohesion: 0.06
Nodes (31): isMoist(), isSolid(), BLOCKED, DEFAULT_SIM_DISTANCE, DX, DZ, FLUID, GRAVITY_DELAY (+23 more)

### Community 42 - "constants.js"
Cohesion: 0.11
Nodes (24): createWaterMaterial(), makeMesh(), CHUNK_HEIGHT, CHUNK_SIZE, DEFAULT_RENDER_DISTANCE, MAX_Y, MIN_Y, createGenerator() (+16 more)

### Community 43 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 44 - "blocks-behaviors.js"
Cohesion: 0.10
Nodes (32): canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING, isAir() (+24 more)

### Community 45 - "spritePixels"
Cohesion: 0.19
Nodes (31): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+23 more)

### Community 46 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 47 - "withState"
Cohesion: 0.06
Nodes (36): stateKeyOf(), withState(), AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS (+28 more)

### Community 48 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 49 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 50 - "Goal"
Cohesion: 0.06
Nodes (6): CounselGoal, FollowParentGoal, Goal, SulfurGoal, SitGoal, WanderGoal

### Community 51 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 52 - "rgb"
Cohesion: 0.10
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+28 more)

### Community 53 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 54 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+9 more)

### Community 55 - "simulation-hooks.js"
Cohesion: 0.08
Nodes (30): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+22 more)

### Community 56 - "drawBlockIcon"
Cohesion: 0.11
Nodes (35): badgeRows(), beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBadge() (+27 more)

### Community 57 - "heldItem.js"
Cohesion: 0.08
Nodes (32): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+24 more)

### Community 58 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 59 - "gameplay/epreuves.js"
Cohesion: 0.11
Nodes (26): EXPLORE_NAMES, defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE, openVault() (+18 more)

### Community 60 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 62 - "minimap.test.js"
Cohesion: 0.12
Nodes (15): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+7 more)

### Community 63 - "offline.js"
Cohesion: 0.12
Nodes (25): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+17 more)

### Community 64 - "ChaseGoal"
Cohesion: 0.07
Nodes (9): ChaseGoal, ExplodeGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, VexGoal (+1 more)

### Community 66 - "hash2D"
Cohesion: 0.14
Nodes (5): bilerp(), NetherGenerator, hash2D(), SimplexNoise, chunk()

### Community 67 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 68 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 69 - "getItem"
Cohesion: 0.13
Nodes (21): arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow(), isArrow() (+13 more)

### Community 70 - "AchievementsView.js"
Cohesion: 0.13
Nodes (18): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), AchievementToast, bricks(), cardHtml() (+10 more)

### Community 71 - "buildGoals"
Cohesion: 0.08
Nodes (8): IdleLookGoal, LaserGoal, LurkGoal, offset(), StingGoal, SeekShadeGoal, SwimGoal, buildGoals()

### Community 72 - "explosifs.test.js"
Cohesion: 0.11
Nodes (20): BURNT, RING_CACHE, VITRIFY, CREATIVE_EXPLOSIVES, EXPLOSIVES, rayGrid(), CHAIN_FUSE, DYNAMITE_FUSE (+12 more)

### Community 73 - "AvatarPreview.js"
Cohesion: 0.14
Nodes (19): warmModelTypes(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), uniforms, guardShaders() (+11 more)

### Community 74 - "PlayerView"
Cohesion: 0.15
Nodes (6): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 75 - "enchantTable.js"
Cohesion: 0.15
Nodes (27): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+19 more)

### Community 76 - "world.test.js"
Cohesion: 0.14
Nodes (13): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+5 more)

### Community 77 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+20 more)

### Community 78 - "mobilier.js"
Cohesion: 0.10
Nodes (21): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+13 more)

### Community 79 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 80 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 81 - "trident.js"
Cohesion: 0.13
Nodes (21): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 82 - "Blokara"
Cohesion: 0.08
Nodes (25): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+17 more)

### Community 83 - "fire.js"
Cohesion: 0.15
Nodes (22): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+14 more)

### Community 84 - "commands.js"
Cohesion: 0.11
Nodes (16): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+8 more)

### Community 85 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 86 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 87 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 88 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 89 - "blockTextures.js"
Cohesion: 0.12
Nodes (21): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, crystalline(), DEFS, facets() (+13 more)

### Community 90 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 92 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 93 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 94 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 95 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 96 - "textures.test.js"
Cohesion: 0.13
Nodes (19): createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, weatherUniforms(), PATTERNS, TEX_DRAWS, TEX_FRONT (+11 more)

### Community 98 - "Vehicle"
Cohesion: 0.14
Nodes (5): clamp(), railHeight(), railUp(), Vehicle, wrap()

### Community 99 - "blocs.js"
Cohesion: 0.15
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 100 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 101 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 102 - "portal.js"
Cohesion: 0.16
Nodes (19): igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildPortal(), buildPortalInner(), fillFrame(), findFrame() (+11 more)

### Community 103 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 104 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 105 - "ramp"
Cohesion: 0.24
Nodes (21): baleEnd(), baleSide(), coral(), deadCoral(), fbm(), fineRock(), hashI(), hiveBottom() (+13 more)

### Community 106 - "Weather.js"
Cohesion: 0.18
Nodes (14): SOUND_SPEED, DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE, SNOWY (+6 more)

### Community 108 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 109 - "WeatherState"
Cohesion: 0.11
Nodes (6): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), run()

### Community 111 - "Options.js"
Cohesion: 0.17
Nodes (8): DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS, VOLUME_LABELS

### Community 113 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 114 - "ExplosionFX"
Cohesion: 0.15
Nodes (3): Effects, ExplosionFX, shadedCube()

### Community 115 - "explosionFX.js"
Cohesion: 0.17
Nodes (14): cubeDir(), dustRing(), FIRE_RAMP, fireball(), fireColor(), KIND, lerp(), mushroom() (+6 more)

### Community 116 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 117 - "retintAll"
Cohesion: 0.16
Nodes (19): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lepisme(), lum(), mite_ombre() (+11 more)

### Community 118 - "pyramides.test.js"
Cohesion: 0.14
Nodes (11): at(), cache, chunk(), g, key(), all, at(), cache (+3 more)

### Community 119 - ".tick"
Cohesion: 0.11
Nodes (12): carryItems(), run(), run(), run(), ticks(), run(), run(), run() (+4 more)

### Community 120 - "survival.js"
Cohesion: 0.18
Nodes (9): setFishing(), setSimulationContext(), initSurvival(), mobXp(), ORE_XP, oreXp(), SMELT_XP, orbTexture() (+1 more)

### Community 121 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 122 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 123 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 124 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 125 - "biomes.test.js"
Cohesion: 0.14
Nodes (13): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), LEAVES, LOGS (+5 more)

### Community 126 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 128 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 129 - "asie.js"
Cohesion: 0.16
Nodes (15): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+7 more)

### Community 130 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 131 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 132 - "Vitals"
Cohesion: 0.23
Nodes (3): Vitals, makePlayer(), player()

### Community 133 - "pyramid.js"
Cohesion: 0.17
Nodes (14): B, LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece() (+6 more)

### Community 134 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 135 - "isLiquid"
Cohesion: 0.22
Nodes (4): doubleChest(), rayBox(), raycastVoxels(), isLiquid()

### Community 137 - "BookScreen"
Cohesion: 0.28
Nodes (4): BookScreen, leatherTexture(), paperTexture(), rng()

### Community 138 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Ελίζ : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 140 - "texTile"
Cohesion: 0.22
Nodes (7): clamp01(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 141 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 142 - "Blast"
Cohesion: 0.27
Nodes (6): Blast, burntOf(), keyOf(), now(), ringColumns(), vitrified()

### Community 144 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 145 - "Experience"
Cohesion: 0.26
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 146 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 148 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 149 - "mobVoices.js"
Cohesion: 0.24
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+3 more)

### Community 150 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 151 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 152 - "asie.test.js"
Cohesion: 0.21
Nodes (9): MAX_BAMBOO_HEIGHT, at(), cache, census(), chunk(), g, key(), NEW_BLOCKS (+1 more)

### Community 153 - "WaterMaterial.js"
Cohesion: 0.23
Nodes (4): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky

### Community 154 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+3 more)

### Community 155 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 156 - "trialFX.js"
Cohesion: 0.22
Nodes (8): MASKS_OBJETS, SHERD_MOTIFS, bindTrialFX(), FACING_N, keyPalette(), keyVoxels(), TINTS, UNLOCK

### Community 157 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 161 - "hex"
Cohesion: 0.33
Nodes (10): bee(), comb(), hex(), hiveBody(), nestBottom(), nestFront(), nestPaper(), nestSide() (+2 more)

### Community 164 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 168 - "sleep.js"
Cohesion: 0.28
Nodes (8): MONSTER_RANGE, bedRespawnSpot(), FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS, standable(), WAKE_FADE

### Community 169 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 172 - ".landmarkColumn"
Cohesion: 0.28
Nodes (3): hash3(), textPixel(), textWidth()

### Community 178 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 184 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 187 - "masse.js"
Cohesion: 0.47
Nodes (5): SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight()

### Community 190 - "effects.js"
Cohesion: 0.40
Nodes (3): SHAPES, texture(), textures

### Community 191 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1704 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **45 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `EntityManager.js`, `ref_node_assert`, `audio.test.js`, `Player.js`, `mesher.js`, `crafting.js`, `potions-lot10.test.js`, `bannerPatterns.js`, `treeFall.js`, `behaviors.js`, `InventoryScreen.js`, `TerrainGenerator.js`, `chestAnimations.js`, `voltite.js`, `NetherGenerator.js`, `structures/index.js`, `stationAnimations.js`, `passage.js`, `items/icons.js`, `asie.test.js`, `PlayerView.js`, `trees.js`, `trialFX.js`, `PortalOpening`, `models.js`, `ai-merveilles.js`, `voltite-machines.js`, `mannequins.js`, `sleep.js`, `simulation.test.js`, `constants.js`, `t`, `blocks-behaviors.js`, `noise.js`, `blockAnimations.test.js`, `withState`, `workbenchAnimations.js`, `simulation-hooks.js`, `heldItem.js`, `merveilles.js`, `gameplay/epreuves.js`, `minimap.test.js`, `offline.js`, `getItem`, `AchievementsView.js`, `explosifs.test.js`, `world.test.js`, `mobilier.js`, `fire.js`, `particles.js`, `PoleSlideFX`, `blockTextures.js`, `illageois.js`, `textures.test.js`, `blocs.js`, `fishing.js`, `fonctionnels.js`, `portal.js`, `Weather.js`, `attelage.js`, `pyramides.test.js`, `morts-vivants.js`, `shellBoxes.js`, `biomes.test.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0282560706401766 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `EntityManager.js`, `asie.js`, `main.js`, `ref_node_assert`, `pyramid.js`, `Player.js`, `mesher.js`, `audio.test.js`, `crafting.js`, `potions-lot10.test.js`, `treeFall.js`, `behaviors.js`, `InventoryScreen.js`, `TerrainGenerator.js`, `chestAnimations.js`, `voltite.js`, `NetherGenerator.js`, `structures/index.js`, `Mob.js`, `potionEffects.js`, `passage.js`, `asie.test.js`, `ai.js`, `elise-ville.test.js`, `trees.js`, `stationAnimations.js`, `PortalOpening`, `voltite-machines.js`, `noise.js`, `simulation.test.js`, `constants.js`, `blocks-behaviors.js`, `blockAnimations.test.js`, `withState`, `simulation-hooks.js`, `merveilles.js`, `gameplay/epreuves.js`, `minimap.test.js`, `getItem`, `explosifs.test.js`, `enchantTable.js`, `world.test.js`, `fire.js`, `EliseGenerator.js`, `EliseCity.js`, `illageois.js`, `textures.test.js`, `blocs.js`, `portal.js`, `Weather.js`, `pyramides.test.js`, `morts-vivants.js`, `biomes.test.js`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08280891019878134 - nodes in this community are weakly interconnected._
- **Why does `three` connect `ref_node_assert` to `EntityManager.js`, `blocks.js`, `main.js`, `audio.test.js`, `Player.js`, `potions-lot10.test.js`, `bannerPatterns.js`, `treeFall.js`, `InventoryScreen.js`, `chestAnimations.js`, `frissons.js`, `Mob.js`, `stationAnimations.js`, `WaterMaterial.js`, `passage.js`, `PlayerView.js`, `bowModel.js`, `trialFX.js`, `PortalOpening`, `models.js`, `mannequins.js`, `discFX.js`, `PostFX`, `constants.js`, `blockAnimations.test.js`, `PotionFX`, `harness.js`, `beaconBeams.js`, `workbenchAnimations.js`, `heldItem.js`, `effects.js`, `offline.js`, `getItem`, `explosifs.test.js`, `AvatarPreview.js`, `enchantTable.js`, `trident.js`, `particles.js`, `PoleSlideFX`, `textures.test.js`, `fishing.js`, `Weather.js`, `attelage.js`, `package.json`, `explosionFX.js`, `armorModel.js`, `DayCycle.js`, `shellBoxes.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._