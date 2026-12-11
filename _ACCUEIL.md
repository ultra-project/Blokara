# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 375 files · ~867,296 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6009 nodes · 17299 edges · 181 communities (142 shown, 39 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 845 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5ed6e1ff`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- synth.js
- BLOCK
- main.js
- blocks.js
- EntityManager.js
- Mob.js
- EntityManager
- Player.js
- structures/index.js
- mesher.js
- blockTextures.js
- TrialFX
- introWater.js
- ParticleSystem
- survie.test.js
- bannerPatterns.js
- events.js
- TerrainGenerator.js
- constants.js
- Keybinds
- getItem
- Goal
- treeFall.js
- World
- voltite.js
- items/icons.js
- blockIndex
- PlayerView.js
- t
- crafting.js
- LucineGoal
- passage.test.js
- simulation-hooks.js
- ai-merveilles.js
- InventoryScreen
- passage.js
- enchantTable.js
- frissons.js
- Vehicle.js
- chestAnimations.js
- portalOpening.js
- trees.js
- StationAnimations
- models.js
- simulation.test.js
- explosionFX.js
- mannequins.js
- blocks-behaviors.js
- portal.js
- Menus.js
- Blast.js
- InventoryScreen.js
- citadelle.js
- ai.js
- biomes.test.js
- stationAnimations.js
- voltite-machines.js
- drawBlockIcon
- PotionFX
- beaconBeams.js
- spritePixels
- heldItem.js
- workbenchAnimations.js
- merveilles.js
- rgb
- AvatarPreview.js
- Hud.js
- minimap.test.js
- withState
- Simulation
- pages.yml
- FugitiveGoal
- Fireball.js
- vnoise
- AchievementsView.js
- PlayerView
- mobilier.js
- TerrainGenerator
- fire.js
- steps
- ioannaPortalOpening.js
- balise.js
- Player
- audio.test.js
- commands.js
- commerce.js
- trident.js
- Mob
- Achievements
- IoannaFX
- PoleSlideFX
- EliseGenerator
- Blokara
- EliseGenerator.js
- particles.js
- offline.js
- ioannaModels
- EliseCity.js
- LightEngine
- Weather.js
- mul
- illageois.js
- profondeurs.js
- BlockAnimations
- initAudioAndParticles
- music.js
- explosifs.test.js
- fonctionnels.js
- flowerSprites.js
- Quality.js
- buildChunkMesh
- mix
- blocs.js
- Weather
- package.json
- mobArmorModel.js
- headPainter
- WeatherState
- IoannaGenerator.js
- mannequin.test.js
- morts-vivants.js
- armorModel.js
- Vitals
- DayCycle.js
- shellBoxes.js
- IoannaGenerator
- harness.js
- ChunkWriter
- surroundings.js
- faune.js
- retintAll
- ioanna.js
- Experience
- .applyPhysics
- leashes.js
- WorldStorage
- WeaponFX
- steps
- elise-ville.test.js
- Throwables
- explosiveTexture.js
- MusicDirector
- bardes.js
- potionEffects.js
- weatherSounds.js
- .simulate
- ioannaFX.js
- AudioEngine.js
- VolumeSettings
- mobVoices.js
- ItemEntity
- ElytraFX
- ioannaVoxels.js
- MobArmorFX
- FlyGoal
- GoHomeGoal
- PostFX
- ItemPreview
- Minimap
- VoicePool
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- sampleFace
- .constructor
- StriderGoal
- .render
- hexRgb
- ParticlePool
- .institutionTower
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

## Communities (181 total, 39 thin omitted)

### Community 0 - "synth.js"
Cohesion: 0.08
Nodes (147): hiss(), bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS (+139 more)

### Community 1 - "BLOCK"
Cohesion: 0.04
Nodes (94): three, ARROW_GRAVITY, FORWARD, TIP_GEO, hit, TICK, ITEM_LIFETIME, PICKUP_DELAY_PLAYER (+86 more)

### Community 2 - "main.js"
Cohesion: 0.02
Nodes (103): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+95 more)

### Community 3 - "blocks.js"
Cohesion: 0.04
Nodes (66): CONTAINER_TYPES, absorbWater(), campfireResult(), stepCampfire(), ANVIL_WEAR, blockDef(), CATEGORIES, FUNCTIONAL (+58 more)

### Community 4 - "EntityManager.js"
Cohesion: 0.03
Nodes (91): findGround(), WanderGoal, ARROW_SPEED, rayBox(), canMergeStacks(), MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT (+83 more)

### Community 5 - "Mob.js"
Cohesion: 0.03
Nodes (46): Faune marine, Faune réelle, ChaseGoal, ExplodeGoal, GoalSelector, CAST_TICKS, ConjureGoal, FANG_COOLDOWN (+38 more)

### Community 6 - "EntityManager"
Cohesion: 0.04
Nodes (25): directionText(), EntityManager, chainFuse(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), herdSize(), run() (+17 more)

### Community 7 - "Player.js"
Cohesion: 0.03
Nodes (74): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+66 more)

### Community 8 - "structures/index.js"
Cohesion: 0.05
Nodes (79): SEA_LEVEL, GRAD3, mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform() (+71 more)

### Community 9 - "mesher.js"
Cohesion: 0.03
Nodes (84): rot(), drawStationIcon(), PATTERN, texRoleVariant(), AO_LEVELS, aoTmp, AXIS, B() (+76 more)

### Community 10 - "blockTextures.js"
Cohesion: 0.06
Nodes (66): createBlockTexAtlas(), alphaCache, baleEnd(), baleSide(), bee(), BUILDING, cache, clamp01() (+58 more)

### Community 11 - "TrialFX"
Cohesion: 0.05
Nodes (33): MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS (+25 more)

### Community 12 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 14 - "survie.test.js"
Cohesion: 0.05
Nodes (48): SHEEP_COLORS, isShearable(), randomBook(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance() (+40 more)

### Community 15 - "bannerPatterns.js"
Cohesion: 0.05
Nodes (46): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+38 more)

### Community 16 - "events.js"
Cohesion: 0.05
Nodes (43): events, listeners, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), byKey, byKind (+35 more)

### Community 17 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (58): BIOME_NAMES_FR, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves() (+50 more)

### Community 18 - "constants.js"
Cohesion: 0.06
Nodes (49): MAX_BAMBOO_HEIGHT, GLSL_LIGHT, GLSL_NOISE, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, weatherUniforms(), createWaterMaterial() (+41 more)

### Community 19 - "Keybinds"
Cohesion: 0.06
Nodes (22): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+14 more)

### Community 20 - "getItem"
Cohesion: 0.06
Nodes (39): canSaddle(), canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, breakTime(), fortuneDrops() (+31 more)

### Community 21 - "Goal"
Cohesion: 0.03
Nodes (14): BreedGoal, CounselGoal, EatGrassGoal, FollowParentGoal, Goal, IdleLookGoal, AXIS_Y, DIVA_MINIONS (+6 more)

### Community 22 - "treeFall.js"
Cohesion: 0.06
Nodes (30): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+22 more)

### Community 23 - "World"
Cohesion: 0.08
Nodes (25): setMachineBlockEntities(), isSolid(), Chunk, computeChunkLight(), equalBytes(), World, makeWorld(), flatWorld() (+17 more)

### Community 24 - "voltite.js"
Cohesion: 0.08
Nodes (59): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+51 more)

### Community 25 - "items/icons.js"
Cohesion: 0.04
Nodes (57): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+49 more)

### Community 26 - "blockIndex"
Cohesion: 0.07
Nodes (18): blockIndex(), bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR (+10 more)

### Community 27 - "PlayerView.js"
Cohesion: 0.06
Nodes (49): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+41 more)

### Community 28 - "t"
Cohesion: 0.07
Nodes (22): NAME_CHARS, LEVEL_KEYS, TITLE_CHARS, blockName(), lang, LANGS, nav, t() (+14 more)

### Community 29 - "crafting.js"
Cohesion: 0.05
Nodes (12): blockDrops(), canHarvest(), findRecipe(), harvestDrops(), loot, matches(), shapedMatch(), TIER_LEVEL (+4 more)

### Community 30 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 31 - "passage.test.js"
Cohesion: 0.06
Nodes (38): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+30 more)

### Community 32 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (38): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+30 more)

### Community 33 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (25): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+17 more)

### Community 34 - "InventoryScreen"
Cohesion: 0.11
Nodes (11): describeEnchants(), enchantLabel(), maxStack(), sameExtra(), stackExtra(), InventoryScreen, keepContents(), loadList() (+3 more)

### Community 35 - "passage.js"
Cohesion: 0.07
Nodes (31): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+23 more)

### Community 36 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+24 more)

### Community 37 - "frissons.js"
Cohesion: 0.10
Nodes (37): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+29 more)

### Community 38 - "Vehicle.js"
Cohesion: 0.06
Nodes (15): Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS (+7 more)

### Community 39 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 40 - "portalOpening.js"
Cohesion: 0.10
Nodes (19): cureBeatSound(), gavelSlamSound(), heartbeatSound(), portalFlameSound(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES (+11 more)

### Community 41 - "trees.js"
Cohesion: 0.10
Nodes (43): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), sameBase(), acacia() (+35 more)

### Community 42 - "StationAnimations"
Cohesion: 0.12
Nodes (5): animatedStation(), ease(), heatColor(), StationAnimations, hammerAngle()

### Community 43 - "models.js"
Cohesion: 0.06
Nodes (42): animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+34 more)

### Community 44 - "simulation.test.js"
Cohesion: 0.06
Nodes (37): CROPS, isMoist(), trample(), bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP (+29 more)

### Community 45 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 46 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 47 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 48 - "portal.js"
Cohesion: 0.10
Nodes (36): igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor() (+28 more)

### Community 49 - "Menus.js"
Cohesion: 0.09
Nodes (21): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+13 more)

### Community 50 - "Blast.js"
Cohesion: 0.09
Nodes (16): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+8 more)

### Community 51 - "InventoryScreen.js"
Cohesion: 0.11
Nodes (31): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), BUNDLE_CAPACITY (+23 more)

### Community 52 - "citadelle.js"
Cohesion: 0.15
Nodes (36): regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony(), blazeRoom() (+28 more)

### Community 53 - "ai.js"
Cohesion: 0.07
Nodes (20): BarterGoal, FUGITIVE_REST, FUGITIVE_RUN, heightOf(), SeekShadeGoal, SlimeGoal, widthOf(), blockTop() (+12 more)

### Community 54 - "biomes.test.js"
Cohesion: 0.07
Nodes (27): B, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), growTree() (+19 more)

### Community 55 - "stationAnimations.js"
Cohesion: 0.08
Nodes (29): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW, buffer() (+21 more)

### Community 56 - "voltite-machines.js"
Cohesion: 0.09
Nodes (32): addToCampfire(), axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt(), def(), dispense() (+24 more)

### Community 57 - "drawBlockIcon"
Cohesion: 0.10
Nodes (37): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+29 more)

### Community 58 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 59 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 60 - "spritePixels"
Cohesion: 0.20
Nodes (29): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+21 more)

### Community 61 - "heldItem.js"
Cohesion: 0.08
Nodes (32): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+24 more)

### Community 62 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): getTerrainMaterial(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+9 more)

### Community 63 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 64 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 65 - "AvatarPreview.js"
Cohesion: 0.13
Nodes (22): warmModelTypes(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), removeGlint() (+14 more)

### Community 66 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 67 - "minimap.test.js"
Cohesion: 0.12
Nodes (15): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+7 more)

### Community 68 - "withState"
Cohesion: 0.10
Nodes (30): defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE, openVault(), rollTable() (+22 more)

### Community 69 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 70 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 71 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Ελίζ : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 72 - "Fireball.js"
Cohesion: 0.08
Nodes (12): aimArrow(), Arrow, aimFireball(), Fireball, LARGE_FIREBALL, MUSIC_NOTE, PAPER_BALL, SMALL_FIREBALL (+4 more)

### Community 73 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 74 - "AchievementsView.js"
Cohesion: 0.14
Nodes (16): iconURL(), achievementsHtml(), AchievementToast, bricks(), cardHtml(), dateFmt(), easeOut(), escapeHtml() (+8 more)

### Community 75 - "PlayerView"
Cohesion: 0.15
Nodes (9): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow() (+1 more)

### Community 76 - "mobilier.js"
Cohesion: 0.10
Nodes (22): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+14 more)

### Community 77 - "TerrainGenerator"
Cohesion: 0.13
Nodes (13): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), blockFromStateKey(), DATA_VERSION (+5 more)

### Community 78 - "fire.js"
Cohesion: 0.14
Nodes (24): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+16 more)

### Community 79 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 80 - "ioannaPortalOpening.js"
Cohesion: 0.18
Nodes (12): ioannaChimeSound(), clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening, ORB_COLORS (+4 more)

### Community 81 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 83 - "audio.test.js"
Cohesion: 0.10
Nodes (17): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), KNOWN_VOICES (+9 more)

### Community 84 - "commands.js"
Cohesion: 0.11
Nodes (16): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+8 more)

### Community 85 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 86 - "trident.js"
Cohesion: 0.14
Nodes (20): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+12 more)

### Community 88 - "Achievements"
Cohesion: 0.13
Nodes (9): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), bus() (+1 more)

### Community 90 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 91 - "EliseGenerator"
Cohesion: 0.15
Nodes (3): EliseGenerator, hash3(), reader()

### Community 92 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 93 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 94 - "particles.js"
Cohesion: 0.13
Nodes (14): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, DEFAULT_CAPACITY, FLAG, SHAPE (+6 more)

### Community 95 - "offline.js"
Cohesion: 0.18
Nodes (16): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+8 more)

### Community 98 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 99 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 100 - "Weather.js"
Cohesion: 0.16
Nodes (16): SOUND_SPEED, DRY, DURATIONS, isRainingAt(), PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE (+8 more)

### Community 101 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 102 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 103 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 104 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 105 - "initAudioAndParticles"
Cohesion: 0.12
Nodes (3): AudioEngine, initAudioAndParticles(), safeLocalStorage()

### Community 106 - "music.js"
Cohesion: 0.16
Nodes (20): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), nearestIndex(), pad() (+12 more)

### Community 107 - "explosifs.test.js"
Cohesion: 0.14
Nodes (15): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), MAX_VOXELS (+7 more)

### Community 108 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 109 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 110 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 111 - "buildChunkMesh"
Cohesion: 0.20
Nodes (21): terrainGeometry(), meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh() (+13 more)

### Community 112 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 113 - "blocs.js"
Cohesion: 0.15
Nodes (19): currentWorld(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+11 more)

### Community 115 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 116 - "mobArmorModel.js"
Cohesion: 0.17
Nodes (17): buildPieces(), clamp(), crackedScale(), disposeArmor(), disposePieces(), hashN(), HORSE_PIECES, lookOf() (+9 more)

### Community 117 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 118 - "WeatherState"
Cohesion: 0.12
Nodes (5): approach(), clamp01(), WeatherState, Bolt, run()

### Community 119 - "IoannaGenerator.js"
Cohesion: 0.12
Nodes (16): ARRIVAL_PORTAL, B(), biomeAngle(), clamp01(), FEATURES, GROUND, IOANNA_BIOME_NAMES_FR, IOANNA_LOOT_TABLES (+8 more)

### Community 120 - "mannequin.test.js"
Cohesion: 0.17
Nodes (12): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+4 more)

### Community 121 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 122 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 123 - "Vitals"
Cohesion: 0.20
Nodes (5): Vitals, makePlayer(), makeManager(), makeWorld(), player()

### Community 124 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 125 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 127 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 129 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 130 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 131 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 132 - "ioanna.js"
Cohesion: 0.16
Nodes (13): EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt(), socleNum() (+5 more)

### Community 133 - "Experience"
Cohesion: 0.21
Nodes (6): Experience, newSeed(), pointsToNext(), totalForLevel(), makeManager(), seeded()

### Community 136 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 137 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 139 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 140 - "elise-ville.test.js"
Cohesion: 0.17
Nodes (12): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+4 more)

### Community 141 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 142 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 144 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 145 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 146 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 148 - "ioannaFX.js"
Cohesion: 0.20
Nodes (6): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), keyColors(), SCENE_Y

### Community 149 - "AudioEngine.js"
Cohesion: 0.24
Nodes (6): buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), RateLimiter

### Community 151 - "mobVoices.js"
Cohesion: 0.31
Nodes (9): ALIASES, clack(), defaultVoice(), hash01(), mobVoice(), shape(), vocal(), voiceKeyFor() (+1 more)

### Community 152 - "ItemEntity"
Cohesion: 0.29
Nodes (3): ItemEntity, round2(), tintHeldItem()

### Community 154 - "ioannaVoxels.js"
Cohesion: 0.42
Nodes (8): cache, hexRgb(), ioannaItemGeometry(), keyVoxelGeometry(), mix(), mul(), voxelGeometry(), wandVoxelGeometry()

### Community 158 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 165 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 166 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1763 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `BLOCK`, `EntityManager.js`, `Player.js`, `structures/index.js`, `mesher.js`, `blockTextures.js`, `TrialFX`, `survie.test.js`, `bannerPatterns.js`, `events.js`, `TerrainGenerator.js`, `constants.js`, `getItem`, `ioannaFX.js`, `treeFall.js`, `voltite.js`, `items/icons.js`, `blockIndex`, `PlayerView.js`, `t`, `crafting.js`, `passage.test.js`, `simulation-hooks.js`, `ai-merveilles.js`, `passage.js`, `Vehicle.js`, `chestAnimations.js`, `portalOpening.js`, `trees.js`, `models.js`, `simulation.test.js`, `mannequins.js`, `blocks-behaviors.js`, `portal.js`, `Blast.js`, `InventoryScreen.js`, `citadelle.js`, `ai.js`, `biomes.test.js`, `stationAnimations.js`, `voltite-machines.js`, `heldItem.js`, `workbenchAnimations.js`, `merveilles.js`, `minimap.test.js`, `withState`, `mobilier.js`, `TerrainGenerator`, `fire.js`, `balise.js`, `audio.test.js`, `Achievements`, `PoleSlideFX`, `particles.js`, `offline.js`, `Weather.js`, `illageois.js`, `profondeurs.js`, `explosifs.test.js`, `fonctionnels.js`, `blocs.js`, `mannequin.test.js`, `morts-vivants.js`, `shellBoxes.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07781607110466171 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `.lightAt`, `enchantTable.js`, `.emitAmbient`, `portalOpening.js`, `initAudioAndParticles`, `hexRgb`, `ParticlePool`, `portal.js`, `.itemArc`, `.jelly`, `audio.test.js`, `particles.js`, `offline.js`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.04062995061038114 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `main.js`, `blocks.js`, `EntityManager.js`, `Mob.js`, `ioanna.js`, `Player.js`, `structures/index.js`, `mesher.js`, `elise-ville.test.js`, `survie.test.js`, `events.js`, `potionEffects.js`, `TerrainGenerator.js`, `constants.js`, `getItem`, `treeFall.js`, `voltite.js`, `blockIndex`, `crafting.js`, `passage.test.js`, `simulation-hooks.js`, `passage.js`, `enchantTable.js`, `trees.js`, `simulation.test.js`, `blocks-behaviors.js`, `portal.js`, `Blast.js`, `citadelle.js`, `ai.js`, `biomes.test.js`, `stationAnimations.js`, `voltite-machines.js`, `merveilles.js`, `minimap.test.js`, `TerrainGenerator`, `fire.js`, `audio.test.js`, `Achievements`, `EliseGenerator.js`, `EliseCity.js`, `Weather.js`, `illageois.js`, `profondeurs.js`, `explosifs.test.js`, `blocs.js`, `IoannaGenerator.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._