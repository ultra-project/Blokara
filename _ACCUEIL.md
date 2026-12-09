# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 351 files · ~782,805 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5572 nodes · 16005 edges · 187 communities (149 shown, 38 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 753 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3c3a2fde`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- blocks.js
- survie.test.js
- crafting.js
- synth.js
- EntityManager.js
- EntityManager
- Player.js
- elise-entities.test.js
- main.js
- events.js
- TrialFX
- ParticleSystem
- mesher.js
- hash2D
- treeFall.js
- withState
- structures/index.js
- elise-defis.test.js
- items/icons.js
- bannerPatterns.js
- portalOpening.js
- Mob
- PlayerView.js
- EliseGenerator.js
- InventoryScreen
- LucineGoal
- noise
- chestAnimations.js
- ai-merveilles.js
- three
- models.js
- StationAnimations
- NetherGenerator.js
- voltite.js
- mannequins.js
- behaviors.js
- InventoryScreen.js
- fonctionnels.test.js
- stations.js
- citadelle.js
- Vehicle.js
- trees.js
- voltite-machines.js
- blockAnimations.js
- introWater.js
- rgb
- t
- beaconBeams.js
- rand
- buildHeldItem
- Menus.js
- workbenchAnimations.js
- merveilles.js
- asie.js
- Simulation
- pages.yml
- blocs.test.js
- frissons.js
- PlayerView
- AchievementsView.js
- EliseGenerator
- enchantTable.js
- vnoise
- ChunkWriter
- steps
- trident.js
- stationAnimations.js
- fire.js
- commerce.js
- creatures-lot6d.test.js
- particles.js
- PoleSlideFX
- World
- audio.test.js
- Hud.js
- Blokara
- AudioEngine
- Chunk
- armorModel.js
- EnchantTables
- blockTextures.js
- ramp
- LightEngine
- ExplosionFX
- mul
- Achievements
- illageois.js
- Options.js
- Player
- music.js
- Weather.js
- attelage.js
- ItemEntity.js
- Weather
- flowerSprites.js
- Quality.js
- Fireball
- buildChunkMesh
- tridentModel.js
- package.json
- initAudioAndParticles
- attelage.test.js
- headPainter
- retintAll
- getItem
- nature.test.js
- WeatherState
- spritePixels
- Blast.js
- mobArmorModel.js
- sacs-livres.test.js
- morts-vivants.js
- keybinds.js
- shellBoxes.js
- minimap.test.js
- BlockReader
- WorldStorage
- commands.js
- BookScreen
- frame
- blockDecor.js
- DayCycle.js
- FollowOwnerGoal
- faune.js
- Experience
- surroundings.js
- mix
- elytres.js
- emitPower
- Keybinds
- explosionFX.js
- WorldMap
- harness.js
- .damage
- ignite
- heldItem.js
- WeaponFX
- steps
- Throwables
- explosiveTexture.js
- WaterMaterial.js
- Tutorial
- bardes.js
- TerrainMaterial.js
- seeds
- weatherSounds.js
- stationModels.js
- AudioEngine.js
- .step
- ElytraFX
- MobArmorFX
- SkyClock.js
- WorkerPool
- VolumeSettings
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- Minimap
- Tile
- water.test.js
- FollowPartnerGoal
- LookAtPlayerGoal
- sampleFace
- .constructor
- .attackEntity
- enchantFX.js
- Screamer.js
- .update
- masse.js
- hexRgb
- ParticlePool
- EFFECT_INFO
- Stats
- .setBlock
- lookFacing
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `noise()` - 128 edges
4. `EntityManager` - 127 edges
5. `bindSoundEvents()` - 124 edges
6. `withState()` - 124 edges
7. `BLOCK_DEFS` - 119 edges
8. `getItem()` - 118 edges
9. `envAD()` - 115 edges
10. `rnd()` - 111 edges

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

## Communities (187 total, 38 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (68): Faune marine, Faune réelle, Élise : des raisons d'y aller, BarterGoal, BossGoal, BreedGoal, ChaseGoal, CounselGoal (+60 more)

### Community 1 - "blocks.js"
Cohesion: 0.04
Nodes (97): MAX_BAMBOO_HEIGHT, stationOf(), decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk() (+89 more)

### Community 2 - "survie.test.js"
Cohesion: 0.03
Nodes (87): blockDrops(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+79 more)

### Community 3 - "crafting.js"
Cohesion: 0.03
Nodes (41): CONTAINER_TYPES, findRecipe(), loot, matches(), RECIPES, shapedMatch(), smeltResult(), TIER_LEVEL (+33 more)

### Community 4 - "synth.js"
Cohesion: 0.09
Nodes (103): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+95 more)

### Community 5 - "EntityManager.js"
Cohesion: 0.04
Nodes (84): findGround(), IS_WATER, canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns() (+76 more)

### Community 6 - "EntityManager"
Cohesion: 0.04
Nodes (13): directionText(), EntityManager, rayBox(), PrimedDynamite, run(), run(), run(), run() (+5 more)

### Community 7 - "Player.js"
Cohesion: 0.03
Nodes (63): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace() (+55 more)

### Community 8 - "elise-entities.test.js"
Cohesion: 0.05
Nodes (68): BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot(), rollVerdict(), animateModel() (+60 more)

### Community 9 - "main.js"
Cohesion: 0.02
Nodes (84): findPortalSite(), portalTypeOf(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims (+76 more)

### Community 10 - "events.js"
Cohesion: 0.04
Nodes (64): events, listeners, boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer() (+56 more)

### Community 11 - "TrialFX"
Cohesion: 0.05
Nodes (33): MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS (+25 more)

### Community 13 - "mesher.js"
Cohesion: 0.04
Nodes (71): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BEACON_CORE_VARIANT (+63 more)

### Community 14 - "hash2D"
Cohesion: 0.05
Nodes (50): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+42 more)

### Community 15 - "treeFall.js"
Cohesion: 0.06
Nodes (33): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+25 more)

### Community 16 - "withState"
Cohesion: 0.05
Nodes (47): SHEEP_COLORS, isShearable(), randomBook(), defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key() (+39 more)

### Community 17 - "structures/index.js"
Cohesion: 0.07
Nodes (56): GRAD3, mulberry32(), int(), LOOSE, regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS (+48 more)

### Community 18 - "elise-defis.test.js"
Cohesion: 0.05
Nodes (40): VERDICT, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), byKey, byKind, DEATH_SAVERS (+32 more)

### Community 19 - "items/icons.js"
Cohesion: 0.07
Nodes (57): BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+49 more)

### Community 20 - "bannerPatterns.js"
Cohesion: 0.07
Nodes (37): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+29 more)

### Community 21 - "portalOpening.js"
Cohesion: 0.09
Nodes (27): bigExplosionSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalFlameSound(), openFrame() (+19 more)

### Community 22 - "Mob"
Cohesion: 0.06
Nodes (9): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, disposeArmor(), sizesOf(), validVariant() (+1 more)

### Community 23 - "PlayerView.js"
Cohesion: 0.06
Nodes (50): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+42 more)

### Community 24 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (51): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf(), DISTRICTS (+43 more)

### Community 25 - "InventoryScreen"
Cohesion: 0.10
Nodes (11): takeFurnaceXp(), fuelValue(), maxStack(), sameExtra(), stackExtra(), InventoryScreen, keepContents(), loadList() (+3 more)

### Community 26 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 27 - "noise"
Cohesion: 0.10
Nodes (48): caveWhisper(), breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound() (+40 more)

### Community 28 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 29 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (24): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+16 more)

### Community 30 - "three"
Cohesion: 0.08
Nodes (36): three, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA (+28 more)

### Community 31 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+35 more)

### Community 32 - "StationAnimations"
Cohesion: 0.12
Nodes (4): animatedStation(), ease(), StationAnimations, hammerAngle()

### Community 33 - "NetherGenerator.js"
Cohesion: 0.08
Nodes (16): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+8 more)

### Community 34 - "voltite.js"
Cohesion: 0.08
Nodes (39): CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS (+31 more)

### Community 35 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 36 - "behaviors.js"
Cohesion: 0.08
Nodes (38): igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildPortal(), buildPortalInner(), fillFrame(), findFrame() (+30 more)

### Community 37 - "InventoryScreen.js"
Cohesion: 0.09
Nodes (38): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+30 more)

### Community 38 - "fonctionnels.test.js"
Cohesion: 0.07
Nodes (29): addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held() (+21 more)

### Community 39 - "stations.js"
Cohesion: 0.09
Nodes (36): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+28 more)

### Community 40 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 41 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 42 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 43 - "voltite-machines.js"
Cohesion: 0.08
Nodes (32): axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 44 - "blockAnimations.js"
Cohesion: 0.10
Nodes (17): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+9 more)

### Community 45 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 46 - "rgb"
Cohesion: 0.10
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+28 more)

### Community 47 - "t"
Cohesion: 0.09
Nodes (15): NAME_CHARS, LEVEL_KEYS, blockName(), nav, t(), debugLines(), NameTagEditor, SIGN_CHARS (+7 more)

### Community 48 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 49 - "rand"
Cohesion: 0.13
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), cricketSound(), dripSound(), fireSound(), lavaSound() (+20 more)

### Community 50 - "buildHeldItem"
Cohesion: 0.12
Nodes (17): warmModelTypes(), buildHeldItem(), disposeHeldItem(), placeInHand(), guardShaders(), ready(), keep, lightStamp() (+9 more)

### Community 51 - "Menus.js"
Cohesion: 0.11
Nodes (18): showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml(), groups() (+10 more)

### Community 52 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 53 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 54 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 55 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 56 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 57 - "blocs.test.js"
Cohesion: 0.10
Nodes (22): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+14 more)

### Community 58 - "frissons.js"
Cohesion: 0.14
Nodes (20): BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf(), FACING_COS (+12 more)

### Community 59 - "PlayerView"
Cohesion: 0.15
Nodes (6): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 60 - "AchievementsView.js"
Cohesion: 0.13
Nodes (16): achievementsHtml(), AchievementToast, bricks(), cardHtml(), dateFmt(), easeOut(), escapeHtml(), fmt() (+8 more)

### Community 61 - "EliseGenerator"
Cohesion: 0.12
Nodes (7): EliseGenerator, hash3(), textPixel(), textWidth(), get(), plotsOf(), topY()

### Community 62 - "enchantTable.js"
Cohesion: 0.15
Nodes (27): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+19 more)

### Community 63 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+20 more)

### Community 64 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 65 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 66 - "trident.js"
Cohesion: 0.13
Nodes (21): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 67 - "stationAnimations.js"
Cohesion: 0.10
Nodes (24): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW, buffer() (+16 more)

### Community 68 - "fire.js"
Cohesion: 0.15
Nodes (22): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+14 more)

### Community 69 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 70 - "creatures-lot6d.test.js"
Cohesion: 0.13
Nodes (24): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, clearShots(), crumble(), LEVITATION_SECONDS, MITE_CHANCE (+16 more)

### Community 71 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 72 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 74 - "audio.test.js"
Cohesion: 0.11
Nodes (15): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), KNOWN_VOICES (+7 more)

### Community 75 - "Hud.js"
Cohesion: 0.11
Nodes (8): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS

### Community 76 - "Blokara"
Cohesion: 0.09
Nodes (22): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+14 more)

### Community 78 - "Chunk"
Cohesion: 0.20
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 79 - "armorModel.js"
Cohesion: 0.13
Nodes (16): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+8 more)

### Community 80 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 82 - "blockTextures.js"
Cohesion: 0.10
Nodes (20): cache, clamp01(), CORAL_KEYS, coralTones, DEFS, HAY, lum(), nestSide() (+12 more)

### Community 83 - "ramp"
Cohesion: 0.21
Nodes (23): baleEnd(), baleSide(), bee(), comb(), deadCoral(), hashI(), hex(), hiveBody() (+15 more)

### Community 84 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 85 - "ExplosionFX"
Cohesion: 0.13
Nodes (5): Effects, SHAPES, texture(), textures, ExplosionFX

### Community 86 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 87 - "Achievements"
Cohesion: 0.14
Nodes (7): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile()

### Community 88 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 89 - "Options.js"
Cohesion: 0.15
Nodes (10): lang, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 91 - "music.js"
Cohesion: 0.17
Nodes (20): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), nearestIndex() (+12 more)

### Community 92 - "Weather.js"
Cohesion: 0.16
Nodes (15): SOUND_SPEED, DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE, SNOWY, WEATHER_STATES (+7 more)

### Community 93 - "attelage.js"
Cohesion: 0.15
Nodes (16): canSaddle(), canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK (+8 more)

### Community 94 - "ItemEntity.js"
Cohesion: 0.15
Nodes (12): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), tintHeldItem(), addGlint() (+4 more)

### Community 96 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 97 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 98 - "Fireball"
Cohesion: 0.13
Nodes (3): aimArrow(), Arrow, Fireball

### Community 99 - "buildChunkMesh"
Cohesion: 0.21
Nodes (20): meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh(), cornerLight() (+12 more)

### Community 100 - "tridentModel.js"
Cohesion: 0.12
Nodes (18): BRONZE, BRONZE_L, buildTrident(), cache, disposeTrident(), LEATHER, LEATHER_L, material() (+10 more)

### Community 101 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 102 - "initAudioAndParticles"
Cohesion: 0.19
Nodes (4): initAudioAndParticles(), safeLocalStorage(), MusicDirector, setPannerPosition()

### Community 103 - "attelage.test.js"
Cohesion: 0.18
Nodes (16): RIDEABLE, arrowPayload(), arrowSlot(), BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, CROSSBOW_LOAD (+8 more)

### Community 104 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 105 - "retintAll"
Cohesion: 0.16
Nodes (19): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lepisme(), lum(), mite_ombre() (+11 more)

### Community 106 - "getItem"
Cohesion: 0.22
Nodes (13): LOOT_BLOCKS, isBottle(), bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor() (+5 more)

### Community 107 - "nature.test.js"
Cohesion: 0.15
Nodes (15): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree() (+7 more)

### Community 108 - "WeatherState"
Cohesion: 0.12
Nodes (5): approach(), clamp01(), WeatherState, Bolt, run()

### Community 109 - "spritePixels"
Cohesion: 0.27
Nodes (13): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, railImage() (+5 more)

### Community 110 - "Blast.js"
Cohesion: 0.20
Nodes (10): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+2 more)

### Community 111 - "mobArmorModel.js"
Cohesion: 0.18
Nodes (16): buildPieces(), clamp(), crackedScale(), disposePieces(), hashN(), HORSE_PIECES, lookOf(), MAT_OF (+8 more)

### Community 112 - "sacs-livres.test.js"
Cohesion: 0.26
Nodes (14): BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+6 more)

### Community 113 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 114 - "keybinds.js"
Cohesion: 0.16
Nodes (11): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+3 more)

### Community 115 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 116 - "minimap.test.js"
Cohesion: 0.23
Nodes (13): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+5 more)

### Community 118 - "WorldStorage"
Cohesion: 0.18
Nodes (7): removeAchievements(), deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 119 - "commands.js"
Cohesion: 0.14
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 120 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 121 - "frame"
Cohesion: 0.12
Nodes (9): frame(), openWorld(), quitToTitle(), save(), travel(), updateFog(), updateNightVision(), updateGlint() (+1 more)

### Community 122 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 123 - "DayCycle.js"
Cohesion: 0.12
Nodes (10): DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET, ZENITH_DAY (+2 more)

### Community 125 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 126 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 127 - "surroundings.js"
Cohesion: 0.17
Nodes (10): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS (+2 more)

### Community 128 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 129 - "elytres.js"
Cohesion: 0.18
Nodes (10): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+2 more)

### Community 130 - "emitPower"
Cohesion: 0.28
Nodes (15): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+7 more)

### Community 132 - "explosionFX.js"
Cohesion: 0.21
Nodes (12): cubeDir(), dustRing(), FIRE_RAMP, fireball(), KIND, mushroom(), pick(), rnd() (+4 more)

### Community 135 - "harness.js"
Cohesion: 0.21
Nodes (11): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+3 more)

### Community 137 - "ignite"
Cohesion: 0.21
Nodes (14): detonate(), explosiveKey(), explosiveTick(), explosiveUse(), forceSchedule(), ignite(), wakeHooks(), plateTick() (+6 more)

### Community 138 - "heldItem.js"
Cohesion: 0.22
Nodes (13): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+5 more)

### Community 140 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 141 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 142 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 143 - "WaterMaterial.js"
Cohesion: 0.21
Nodes (5): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createWaterMaterial()

### Community 145 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 146 - "TerrainMaterial.js"
Cohesion: 0.23
Nodes (11): createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, weatherUniforms(), TEX_DRAWS, TEX_ROLES, TEX_VARIANT (+3 more)

### Community 147 - "seeds"
Cohesion: 0.24
Nodes (12): crystalline(), facets(), fbm(), fineRock(), mushroom(), nearest(), nuggets(), reefStone() (+4 more)

### Community 148 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 149 - "stationModels.js"
Cohesion: 0.25
Nodes (9): drawStationIcon(), stationPixel(), pushStation(), pushStyledBox(), STATION_MODELS, STATION_VARIANT, stationEndsX(), stationOffset() (+1 more)

### Community 150 - "AudioEngine.js"
Cohesion: 0.24
Nodes (6): buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), RateLimiter

### Community 154 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 160 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 163 - "Tile"
Cohesion: 0.31
Nodes (4): coral(), Tile, tileNoiseBase(), W()

### Community 164 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 167 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 168 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 172 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 173 - "Screamer.js"
Cohesion: 0.57
Nodes (5): buildScreamerFace(), clamp(), composeScreamer(), easeOut(), showScreamer()

### Community 174 - ".update"
Cohesion: 0.40
Nodes (3): fireColor(), lerp(), voxelScale()

### Community 175 - "masse.js"
Cohesion: 0.47
Nodes (5): SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight()

### Community 180 - ".setBlock"
Cohesion: 0.40
Nodes (3): makeField(), place(), place()

### Community 181 - "lookFacing"
Cohesion: 0.50
Nodes (4): lookFacing(), toward(), toward(), lookFacing6()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1629 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `survie.test.js`, `crafting.js`, `EntityManager.js`, `Player.js`, `events.js`, `heldItem.js`, `TrialFX`, `mesher.js`, `hash2D`, `treeFall.js`, `withState`, `structures/index.js`, `elise-defis.test.js`, `items/icons.js`, `bannerPatterns.js`, `portalOpening.js`, `PlayerView.js`, `chestAnimations.js`, `ai-merveilles.js`, `three`, `models.js`, `NetherGenerator.js`, `voltite.js`, `mannequins.js`, `behaviors.js`, `InventoryScreen.js`, `fonctionnels.test.js`, `stations.js`, `citadelle.js`, `Vehicle.js`, `trees.js`, `voltite-machines.js`, `blockAnimations.js`, `t`, `rand`, `workbenchAnimations.js`, `merveilles.js`, `blocs.test.js`, `stationAnimations.js`, `fire.js`, `creatures-lot6d.test.js`, `particles.js`, `PoleSlideFX`, `audio.test.js`, `blockTextures.js`, `Achievements`, `illageois.js`, `Weather.js`, `attelage.js`, `ItemEntity.js`, `nature.test.js`, `Blast.js`, `morts-vivants.js`, `shellBoxes.js`, `minimap.test.js`, `blockDecor.js`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.015346422929361317 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `Mob.js`, `survie.test.js`, `crafting.js`, `EntityManager.js`, `Player.js`, `elise-entities.test.js`, `main.js`, `events.js`, `mesher.js`, `hash2D`, `treeFall.js`, `withState`, `structures/index.js`, `elise-defis.test.js`, `portalOpening.js`, `EliseGenerator.js`, `three`, `NetherGenerator.js`, `voltite.js`, `behaviors.js`, `water.test.js`, `fonctionnels.test.js`, `stations.js`, `citadelle.js`, `trees.js`, `voltite-machines.js`, `merveilles.js`, `asie.js`, `blocs.test.js`, `enchantTable.js`, `fire.js`, `creatures-lot6d.test.js`, `audio.test.js`, `illageois.js`, `Weather.js`, `attelage.test.js`, `nature.test.js`, `Blast.js`, `morts-vivants.js`, `minimap.test.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 121 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 121 INFERRED edges - model-reasoned connections that need verification._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03514352798606377 - nodes in this community are weakly interconnected._