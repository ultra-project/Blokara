# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 365 files · ~824,616 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5769 nodes · 16578 edges · 172 communities (144 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 769 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3eeceb18`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blocks.js
- synth.js
- items.js
- main.js
- withState
- EntityManager
- Mob.js
- Player
- mesher.js
- audio.test.js
- EntityManager.js
- constants.js
- crafting.js
- introWater.js
- events.js
- ParticleSystem
- InventoryScreen.js
- trees.js
- items/icons.js
- Keybinds
- potions-lot10.test.js
- blockIndex
- portalOpening.js
- InventoryScreen
- PlayerView.js
- treeFall.js
- blockTextures.js
- Mob
- voltite.js
- LucineGoal
- chestAnimations.js
- Goal
- frissons.js
- World
- Player.js
- t
- Vehicle.js
- StationAnimations
- models.js
- blocks-behaviors.js
- simulation-hooks.js
- ai-merveilles.js
- voltite-machines.js
- bannerPatterns.js
- mannequins.js
- getItem
- survival.js
- TrialFX
- buildHeldItem
- citadelle.js
- stationAnimations.js
- simulation.js
- discFX.js
- PotionFX
- merveilles.js
- harness.js
- rgb
- beaconBeams.js
- Menus.js
- Weather.js
- ai.js
- textures.test.js
- workbenchAnimations.js
- Hud.js
- minimap.test.js
- Simulation
- pages.yml
- FugitiveGoal
- AchievementsView.js
- PlayerView
- fire.js
- passage.js
- Weather
- enchantTable.js
- vnoise
- attelage.js
- mobilier.js
- ChunkWriter
- steps
- offline.js
- balise.js
- trident.js
- Arrow.js
- commerce.js
- particles.js
- ExplosionFX
- commands.js
- gameplay/epreuves.js
- PoleSlideFX
- Blokara
- music.js
- EnchantTables
- features/vegetation.js
- LightEngine
- EliseGenerator.js
- mul
- illageois.js
- BlockAnimations
- explosifs.test.js
- blocs.js
- fonctionnels.js
- flowerSprites.js
- Quality.js
- package.json
- pyramides.test.js
- headPainter
- retintAll
- buildChunkMesh
- tridentModel.js
- EliseCity.js
- EliseGenerator
- morts-vivants.js
- armorModel.js
- spritePixels
- shellBoxes.js
- Blast.js
- BlockReader
- Achievements
- sleep.js
- blockDecor.js
- surroundings.js
- PassageFX
- world.test.js
- potionEffects.js
- enchantGlint.js
- mix
- faune.js
- WorldStorage
- BannerCloth
- WeaponFX
- steps
- bardes.js
- Throwables
- explosiveTexture.js
- heldItem.js
- NetherGenerator.js
- elise-ville.test.js
- explosionFX.js
- isSolid
- texTile
- weatherSounds.js
- passageFX.js
- DayCycle.js
- ElytraFX
- MobArmorFX
- .fillChunk
- FlyGoal
- GoHomeGoal
- PostFX
- Minimap
- EatGrassGoal
- FollowOwnerGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- buildingTextures
- StriderGoal
- DayCycle
- enchantFX.js
- .cityColumn
- .update
- explosives.js
- hexRgb
- ParticlePool
- Stats
- CLAUDE.md
- graphify-hook.sh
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
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (172 total, 28 thin omitted)

### Community 0 - "blocks.js"
Cohesion: 0.04
Nodes (91): CONTAINER_TYPES, blockDrops(), findRecipe(), smeltResult(), campfireResult(), stepCampfire(), dressMannequin(), lowerOf() (+83 more)

### Community 1 - "synth.js"
Cohesion: 0.08
Nodes (142): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+134 more)

### Community 2 - "items.js"
Cohesion: 0.04
Nodes (79): three, hit, TICK, LARGE_FIREBALL, PAPER_BALL, SMALL_FIREBALL, canSaddle(), ITEM_LIFETIME (+71 more)

### Community 3 - "main.js"
Cohesion: 0.02
Nodes (103): removeAchievements(), findNearbyPortal(), findPortalSite(), portalTypeOf(), achievements, achToast, bannerCloth, beaconBeams (+95 more)

### Community 4 - "withState"
Cohesion: 0.05
Nodes (89): EXPLORE_NAMES, stateKeyOf(), withState(), SEA_LEVEL, GRAD3, mulberry32(), bambooClump(), HANGING_LANTERN (+81 more)

### Community 5 - "EntityManager"
Cohesion: 0.04
Nodes (26): findGround(), directionText(), EntityManager, canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize(), herdSize() (+18 more)

### Community 6 - "Mob.js"
Cohesion: 0.03
Nodes (46): Faune marine, Faune réelle, ChaseGoal, ExplodeGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE (+38 more)

### Community 7 - "Player"
Cohesion: 0.04
Nodes (21): fallFromSpeed(), wallDamage(), wearElytra(), isSmash(), stationOf(), Inventory, itemKeyForBlock(), reduceDamage() (+13 more)

### Community 8 - "mesher.js"
Cohesion: 0.03
Nodes (95): boxesOf(), chestBox(), rot(), drawStationIcon(), stationPixel(), PATTERN, texRoleVariant(), AO_LEVELS (+87 more)

### Community 9 - "audio.test.js"
Cohesion: 0.04
Nodes (37): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+29 more)

### Community 10 - "EntityManager.js"
Cohesion: 0.04
Nodes (80): supports(), rayBox(), canMergeStacks(), MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, AMBIENT_CAP, BAT_MAX_Y (+72 more)

### Community 11 - "constants.js"
Cohesion: 0.05
Nodes (67): createWaterMaterial(), CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y, MIN_Y, createGenerator(), getDimension(), isSoil() (+59 more)

### Community 12 - "crafting.js"
Cohesion: 0.03
Nodes (36): SEEDS, fellTree(), holdsAxe(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH, MIN_LEAVES (+28 more)

### Community 13 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 14 - "events.js"
Cohesion: 0.05
Nodes (50): events, listeners, nearestPlace(), SEARCH_RADII, useExplorationMap(), addCompost(), CAN_CAPACITY, COMPOST_FULL (+42 more)

### Community 16 - "InventoryScreen.js"
Cohesion: 0.06
Nodes (61): takeFurnaceXp(), LOOT_BLOCKS, matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction() (+53 more)

### Community 17 - "trees.js"
Cohesion: 0.06
Nodes (67): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+59 more)

### Community 18 - "items/icons.js"
Cohesion: 0.06
Nodes (65): badgeRows(), BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+57 more)

### Community 19 - "Keybinds"
Cohesion: 0.06
Nodes (21): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+13 more)

### Community 20 - "potions-lot10.test.js"
Cohesion: 0.05
Nodes (45): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace() (+37 more)

### Community 21 - "blockIndex"
Cohesion: 0.07
Nodes (22): blockIndex(), decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), decorateLakes(), placeCaveFalls() (+14 more)

### Community 22 - "portalOpening.js"
Cohesion: 0.08
Nodes (31): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+23 more)

### Community 23 - "InventoryScreen"
Cohesion: 0.09
Nodes (14): iconURL(), maxStack(), beaconPyramid(), escapeHtml(), InventoryScreen, itemName(), keepContents(), loadList() (+6 more)

### Community 24 - "PlayerView.js"
Cohesion: 0.06
Nodes (49): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+41 more)

### Community 25 - "treeFall.js"
Cohesion: 0.08
Nodes (23): findTree(), isTreeLeaf(), isTreeLog(), getTerrainMaterial(), terrainGeometry(), bindTreeFalls(), CREAK_TIME, FELL_DISTANCE (+15 more)

### Community 26 - "blockTextures.js"
Cohesion: 0.10
Nodes (53): alphaCache, baleEnd(), baleSide(), bee(), BUILDING, cache, clamp01(), comb() (+45 more)

### Community 27 - "Mob"
Cohesion: 0.06
Nodes (9): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, effectiveSkyLight(), sizesOf(), validVariant() (+1 more)

### Community 28 - "voltite.js"
Cohesion: 0.08
Nodes (53): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+45 more)

### Community 29 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 30 - "chestAnimations.js"
Cohesion: 0.07
Nodes (27): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+19 more)

### Community 31 - "Goal"
Cohesion: 0.04
Nodes (8): BarterGoal, BreedGoal, CounselGoal, FollowParentGoal, Goal, IdleLookGoal, SeekShadeGoal, WanderGoal

### Community 32 - "frissons.js"
Cohesion: 0.10
Nodes (38): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+30 more)

### Community 33 - "World"
Cohesion: 0.10
Nodes (18): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), equalBytes(), World, makeWorld(), flatWorld() (+10 more)

### Community 34 - "Player.js"
Cohesion: 0.06
Nodes (30): SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), hugPoint(), isPole(), POLE_ACCEL (+22 more)

### Community 35 - "t"
Cohesion: 0.08
Nodes (21): LEVEL_KEYS, PAGE_CHARS, TITLE_CHARS, blockName(), lang, LANGS, nav, t() (+13 more)

### Community 36 - "Vehicle.js"
Cohesion: 0.06
Nodes (16): LIQUID, Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp() (+8 more)

### Community 37 - "StationAnimations"
Cohesion: 0.12
Nodes (5): animatedStation(), ease(), heatColor(), StationAnimations, hammerAngle()

### Community 38 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+35 more)

### Community 39 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (38): canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING, isAir() (+30 more)

### Community 40 - "simulation-hooks.js"
Cohesion: 0.07
Nodes (37): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+29 more)

### Community 41 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (22): BLUE_SKULL_CHANCE, chestsAround(), CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY, FLETRI_DASH_TICKS, FLETRI_REGEN_EVERY (+14 more)

### Community 42 - "voltite-machines.js"
Cohesion: 0.09
Nodes (38): addToCampfire(), conductorPower(), emitPower(), isConductor(), axisOf(), blockEntities(), comparatorOutput(), comparatorRear() (+30 more)

### Community 43 - "bannerPatterns.js"
Cohesion: 0.10
Nodes (34): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+26 more)

### Community 44 - "mannequins.js"
Cohesion: 0.10
Nodes (16): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin(), Mannequins (+8 more)

### Community 45 - "getItem"
Cohesion: 0.08
Nodes (34): BOOST_SECONDS, canGlide(), CHEST, glideStep(), lookVector(), WEAR_SECONDS, wearsElytra(), BURST_SHAPES (+26 more)

### Community 46 - "survival.js"
Cohesion: 0.08
Nodes (15): biteDelay(), Fishing, isWaterNum(), setFishing(), initSurvival(), Experience, mobXp(), newSeed() (+7 more)

### Community 47 - "TrialFX"
Cohesion: 0.13
Nodes (8): bindTrialFX(), FACING_N, keyPalette(), keyVoxels(), rnd(), TINTS, TrialFX, UNLOCK

### Community 48 - "buildHeldItem"
Cohesion: 0.11
Nodes (20): warmModelTypes(), buildHeldItem(), disposeHeldItem(), flatGeometry(), placeInHand(), glintWarmObject(), guardShaders(), ready() (+12 more)

### Community 49 - "citadelle.js"
Cohesion: 0.15
Nodes (35): BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 50 - "stationAnimations.js"
Cohesion: 0.08
Nodes (29): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW, buffer() (+21 more)

### Community 51 - "simulation.js"
Cohesion: 0.07
Nodes (32): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+24 more)

### Community 52 - "discFX.js"
Cohesion: 0.08
Nodes (23): bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS, DiscFX (+15 more)

### Community 53 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 54 - "merveilles.js"
Cohesion: 0.08
Nodes (33): canAbsorb(), CLOUD_GROW_TICKS, guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6 (+25 more)

### Community 55 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 56 - "rgb"
Cohesion: 0.10
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+28 more)

### Community 57 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 58 - "Menus.js"
Cohesion: 0.11
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 59 - "Weather.js"
Cohesion: 0.09
Nodes (22): SOUND_SPEED, runCommand(), approach(), clamp01(), DRY, DURATIONS, PRECIP, precipitationFor() (+14 more)

### Community 60 - "ai.js"
Cohesion: 0.08
Nodes (18): FollowPartnerGoal, FUGITIVE_REST, FUGITIVE_RUN, heightOf(), SlimeGoal, widthOf(), blockTop(), DIRS4 (+10 more)

### Community 61 - "textures.test.js"
Cohesion: 0.09
Nodes (23): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+15 more)

### Community 62 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 63 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 64 - "minimap.test.js"
Cohesion: 0.12
Nodes (15): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+7 more)

### Community 65 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 66 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 67 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 68 - "AchievementsView.js"
Cohesion: 0.13
Nodes (18): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), AchievementToast, bricks(), cardHtml() (+10 more)

### Community 69 - "PlayerView"
Cohesion: 0.14
Nodes (9): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), holdTremble() (+1 more)

### Community 70 - "fire.js"
Cohesion: 0.14
Nodes (25): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+17 more)

### Community 71 - "passage.js"
Cohesion: 0.12
Nodes (25): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+17 more)

### Community 72 - "Weather"
Cohesion: 0.11
Nodes (3): Bolt, createPrecipLayer(), Weather

### Community 73 - "enchantTable.js"
Cohesion: 0.15
Nodes (27): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+19 more)

### Community 74 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+20 more)

### Community 75 - "attelage.js"
Cohesion: 0.11
Nodes (17): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+9 more)

### Community 76 - "mobilier.js"
Cohesion: 0.10
Nodes (21): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+13 more)

### Community 77 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 78 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 79 - "offline.js"
Cohesion: 0.14
Nodes (21): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+13 more)

### Community 80 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 81 - "trident.js"
Cohesion: 0.13
Nodes (21): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 82 - "Arrow.js"
Cohesion: 0.10
Nodes (8): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, aimFireball(), Fireball

### Community 83 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 84 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 85 - "ExplosionFX"
Cohesion: 0.11
Nodes (6): Effects, SHAPES, texture(), textures, ExplosionFX, shadedCube()

### Community 86 - "commands.js"
Cohesion: 0.10
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 87 - "gameplay/epreuves.js"
Cohesion: 0.13
Nodes (23): defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE, openVault(), rollTable() (+15 more)

### Community 88 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 89 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 90 - "music.js"
Cohesion: 0.14
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 91 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 93 - "features/vegetation.js"
Cohesion: 0.09
Nodes (21): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, FANS, FLOWERS (+13 more)

### Community 94 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 95 - "EliseGenerator.js"
Cohesion: 0.10
Nodes (20): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+12 more)

### Community 96 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 97 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 98 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 99 - "explosifs.test.js"
Cohesion: 0.14
Nodes (15): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), MAX_VOXELS (+7 more)

### Community 100 - "blocs.js"
Cohesion: 0.15
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 101 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 102 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 103 - "Quality.js"
Cohesion: 0.19
Nodes (12): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+4 more)

### Community 104 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 105 - "pyramides.test.js"
Cohesion: 0.13
Nodes (12): LOOT_TABLES, at(), cache, chunk(), g, key(), all, at() (+4 more)

### Community 106 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 107 - "retintAll"
Cohesion: 0.16
Nodes (19): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lepisme(), lum(), mite_ombre() (+11 more)

### Community 108 - "buildChunkMesh"
Cohesion: 0.20
Nodes (19): meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh(), cornerLight() (+11 more)

### Community 109 - "tridentModel.js"
Cohesion: 0.12
Nodes (17): BRONZE, BRONZE_L, buildTrident(), cache, LEATHER, LEATHER_L, material(), mix() (+9 more)

### Community 110 - "EliseCity.js"
Cohesion: 0.19
Nodes (18): AWNINGS, blockColumn(), boxColumn(), courtyard(), FACADES, FLOWERS, GLASS, haussBuilding() (+10 more)

### Community 112 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 113 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 114 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 115 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 116 - "Blast.js"
Cohesion: 0.22
Nodes (9): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+1 more)

### Community 118 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 119 - "sleep.js"
Cohesion: 0.18
Nodes (9): MONSTER_RANGE, bedRespawnSpot(), FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS, SleepController, standable() (+1 more)

### Community 120 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 121 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 123 - "world.test.js"
Cohesion: 0.28
Nodes (10): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), blockFromStateKey(), DATA_VERSION (+2 more)

### Community 124 - "potionEffects.js"
Cohesion: 0.18
Nodes (13): ENTITY_RENDERERS, ENTITY_TICKERS, deathEffect(), DONE, GUST, gust(), OOZE, ooze() (+5 more)

### Community 125 - "enchantGlint.js"
Cohesion: 0.19
Nodes (7): ItemEntity, round2(), tintHeldItem(), addGlint(), glintMaterial(), isEnchanted(), uniforms

### Community 126 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 128 - "faune.js"
Cohesion: 0.20
Nodes (13): climateOf(), pickVariant(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 129 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 132 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 133 - "bardes.js"
Cohesion: 0.19
Nodes (10): MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE (+2 more)

### Community 134 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 135 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 136 - "heldItem.js"
Cohesion: 0.23
Nodes (12): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+4 more)

### Community 137 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 138 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 139 - "explosionFX.js"
Cohesion: 0.29
Nodes (11): cubeDir(), dustRing(), FIRE_RAMP, fireball(), KIND, mushroom(), pick(), rnd() (+3 more)

### Community 140 - "isSolid"
Cohesion: 0.21
Nodes (8): isSolid(), st(), st(), keyAt(), key(), st(), key(), st()

### Community 141 - "texTile"
Cohesion: 0.27
Nodes (5): lum(), rng(), texTile(), Tile, W()

### Community 142 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 143 - "passageFX.js"
Cohesion: 0.22
Nodes (7): CRYSTAL, PASSAGE, MASKS_OBJETS, SHERD_MOTIFS, bindPassageFX(), orbGeometry(), TINTS

### Community 144 - "DayCycle.js"
Cohesion: 0.20
Nodes (9): HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET, ZENITH_DAY, ZENITH_NIGHT (+1 more)

### Community 147 - ".fillChunk"
Cohesion: 0.24
Nodes (4): hash3(), textPixel(), textWidth(), reader()

### Community 150 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 156 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 160 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 161 - ".cityColumn"
Cohesion: 0.33
Nodes (5): districtOf(), floorDiv(), isBoulevard(), streetColumn(), plotsOf()

### Community 162 - ".update"
Cohesion: 0.40
Nodes (3): fireColor(), lerp(), voxelScale()

### Community 163 - "explosives.js"
Cohesion: 0.33
Nodes (4): CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, rayGrid()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1680 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `items.js`, `withState`, `heldItem.js`, `audio.test.js`, `EntityManager.js`, `constants.js`, `crafting.js`, `mesher.js`, `events.js`, `passageFX.js`, `InventoryScreen.js`, `trees.js`, `items/icons.js`, `potions-lot10.test.js`, `portalOpening.js`, `PlayerView.js`, `treeFall.js`, `blockTextures.js`, `voltite.js`, `chestAnimations.js`, `Player.js`, `t`, `Vehicle.js`, `models.js`, `blocks-behaviors.js`, `simulation-hooks.js`, `ai-merveilles.js`, `voltite-machines.js`, `bannerPatterns.js`, `mannequins.js`, `getItem`, `TrialFX`, `citadelle.js`, `stationAnimations.js`, `simulation.js`, `NetherGenerator.js`, `merveilles.js`, `Weather.js`, `ai.js`, `textures.test.js`, `workbenchAnimations.js`, `minimap.test.js`, `AchievementsView.js`, `fire.js`, `passage.js`, `attelage.js`, `mobilier.js`, `balise.js`, `particles.js`, `gameplay/epreuves.js`, `PoleSlideFX`, `features/vegetation.js`, `illageois.js`, `explosifs.test.js`, `blocs.js`, `fonctionnels.js`, `pyramides.test.js`, `morts-vivants.js`, `shellBoxes.js`, `Blast.js`, `sleep.js`, `blockDecor.js`, `world.test.js`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03692655002821898 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `items.js`, `main.js`, `withState`, `Mob.js`, `mesher.js`, `NetherGenerator.js`, `EntityManager.js`, `constants.js`, `crafting.js`, `audio.test.js`, `events.js`, `elise-ville.test.js`, `InventoryScreen.js`, `trees.js`, `potions-lot10.test.js`, `portalOpening.js`, `treeFall.js`, `voltite.js`, `chestAnimations.js`, `Player.js`, `blocks-behaviors.js`, `simulation-hooks.js`, `voltite-machines.js`, `getItem`, `citadelle.js`, `stationAnimations.js`, `simulation.js`, `merveilles.js`, `Weather.js`, `ai.js`, `textures.test.js`, `minimap.test.js`, `fire.js`, `passage.js`, `enchantTable.js`, `features/vegetation.js`, `EliseGenerator.js`, `illageois.js`, `explosifs.test.js`, `blocs.js`, `pyramides.test.js`, `EliseCity.js`, `morts-vivants.js`, `Blast.js`, `world.test.js`, `potionEffects.js`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08139083139083139 - nodes in this community are weakly interconnected._
- **Why does `three` connect `items.js` to `blocks.js`, `main.js`, `Mob.js`, `heldItem.js`, `audio.test.js`, `EntityManager.js`, `explosionFX.js`, `crafting.js`, `constants.js`, `events.js`, `passageFX.js`, `DayCycle.js`, `potions-lot10.test.js`, `portalOpening.js`, `PostFX`, `PlayerView.js`, `treeFall.js`, `chestAnimations.js`, `frissons.js`, `Player.js`, `models.js`, `bannerPatterns.js`, `mannequins.js`, `getItem`, `TrialFX`, `buildHeldItem`, `stationAnimations.js`, `simulation.js`, `discFX.js`, `PotionFX`, `harness.js`, `beaconBeams.js`, `Weather.js`, `textures.test.js`, `workbenchAnimations.js`, `enchantTable.js`, `attelage.js`, `trident.js`, `Arrow.js`, `particles.js`, `ExplosionFX`, `PoleSlideFX`, `explosifs.test.js`, `package.json`, `tridentModel.js`, `armorModel.js`, `shellBoxes.js`, `blockDecor.js`, `enchantGlint.js`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._