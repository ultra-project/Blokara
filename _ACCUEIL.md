# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 343 files · ~756,509 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5434 nodes · 15540 edges · 165 communities (134 shown, 31 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 747 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `53fa6a2d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- synth.js
- items.js
- withState
- getItem
- main.js
- EntityManager
- constants.js
- audio.test.js
- structures/index.js
- crafting.js
- Player.js
- TerrainGenerator.js
- EntityManager.js
- mesher.js
- blocks.js
- ParticleSystem
- bannerPatterns.js
- treeFall.js
- mannequin.test.js
- portalOpening.js
- PlayerView.js
- items/icons.js
- Goal
- ai-merveilles.js
- NetherGenerator.js
- voltite.js
- blockIndex
- workbenchAnimations.js
- blockReader.js
- discFX.js
- InventoryScreen
- explosionFX.js
- models.js
- Menus.js
- StationAnimations
- mannequins.js
- Weather
- stationAnimations.js
- trees.js
- blocks-behaviors.js
- citadelle.js
- PrimedDynamite.js
- vnoise
- t
- voltite-machines.js
- introWater.js
- Blast.js
- rgb
- beaconBeams.js
- findGround
- heldItem.js
- offline.js
- merveilles.js
- Hud.js
- minimap.test.js
- Simulation
- pages.yml
- FugitiveGoal
- Vehicle.js
- keybinds.js
- Player
- EliseGenerator
- ItemEntity.js
- stations.js
- PlayerView
- Mob
- balise.js
- chestAnimations.js
- enchantTable.js
- steps
- blocs.test.js
- blockTextures.js
- commerce.js
- trident.js
- fire.js
- particles.js
- AchievementsView.js
- ItemPreview.js
- Achievements
- transport.test.js
- PoleSlideFX
- Blokara
- music.js
- EliseGenerator.js
- BlockAnimations
- EnchantTables
- EliseCity.js
- LightEngine
- mul
- illageois.js
- profondeurs.js
- Options.js
- TerrainMaterial.js
- Weather.js
- flowerSprites.js
- Quality.js
- ChestAnimations
- Vitals
- ramp
- simulation.js
- enchanting.js
- InventoryScreen.js
- package.json
- mobArmorModel.js
- headPainter
- iconURL
- morts-vivants.js
- armorModel.js
- spritePixels
- DayCycle.js
- shellBoxes.js
- harness.js
- BookScreen
- Experience
- ChunkWriter
- bardes.js
- commands.js
- mix
- Keybinds
- blockAnimations.test.js
- surroundings.js
- leashes.js
- .constructor
- WorldStorage
- WeaponFX
- steps
- faune.js
- Throwables
- emitPower
- explosiveTexture.js
- glow
- elise-ville.test.js
- Tile
- seeds
- LucineGoal
- ElytraFX
- MobArmorFX
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- Minimap
- WorkerPool
- FollowOwnerGoal
- TemptGoal
- .think
- Atlas
- enchantFX.js
- .render
- hexRgb
- ParticlePool
- cartes-exploration.test.js
- .updateTarget
- lookFacing
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 127 edges
4. `bindSoundEvents()` - 123 edges
5. `noise()` - 120 edges
6. `withState()` - 117 edges
7. `getItem()` - 116 edges
8. `BLOCK_DEFS` - 116 edges
9. `rnd()` - 111 edges
10. `envAD()` - 109 edges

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

## Communities (165 total, 31 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (61): Faune marine, Faune réelle, airBox(), ChaseGoal, ExplodeGoal, floorBelow(), FollowParentGoal, FUGITIVE_REST (+53 more)

### Community 1 - "synth.js"
Cohesion: 0.08
Nodes (147): hiss(), bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS (+139 more)

### Community 2 - "items.js"
Cohesion: 0.04
Nodes (69): CONTAINER_TYPES, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), findRecipe(), blockDef(), CATEGORIES (+61 more)

### Community 3 - "withState"
Cohesion: 0.03
Nodes (82): randomBook(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+74 more)

### Community 4 - "getItem"
Cohesion: 0.05
Nodes (78): three, TICK, canSaddle(), BARTER, COUNSEL, LOOT, rollLoot(), VERDICT (+70 more)

### Community 5 - "main.js"
Cohesion: 0.02
Nodes (96): removeAchievements(), findNearbyPortal(), findPortalSite(), portalTypeOf(), achievements, achToast, bannerCloth, beaconBeams (+88 more)

### Community 6 - "EntityManager"
Cohesion: 0.04
Nodes (27): carryItems(), directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt() (+19 more)

### Community 7 - "constants.js"
Cohesion: 0.04
Nodes (67): runCommand(), isShearable(), BREWING, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk() (+59 more)

### Community 8 - "audio.test.js"
Cohesion: 0.04
Nodes (37): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+29 more)

### Community 9 - "structures/index.js"
Cohesion: 0.05
Nodes (81): SEA_LEVEL, B, GRAD3, mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple() (+73 more)

### Community 10 - "crafting.js"
Cohesion: 0.03
Nodes (38): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+30 more)

### Community 11 - "Player.js"
Cohesion: 0.04
Nodes (67): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+59 more)

### Community 12 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (70): BIOME_NAMES_FR, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves() (+62 more)

### Community 13 - "EntityManager.js"
Cohesion: 0.04
Nodes (71): rayBox(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns(), canSpawnEliseAt() (+63 more)

### Community 14 - "mesher.js"
Cohesion: 0.04
Nodes (78): rot(), drawStationIcon(), PATTERN, texVariant(), AO_LEVELS, aoTmp, at(), AXIS (+70 more)

### Community 15 - "blocks.js"
Cohesion: 0.05
Nodes (50): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), BOOK_PAGES (+42 more)

### Community 17 - "bannerPatterns.js"
Cohesion: 0.05
Nodes (47): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+39 more)

### Community 18 - "treeFall.js"
Cohesion: 0.06
Nodes (30): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+22 more)

### Community 19 - "mannequin.test.js"
Cohesion: 0.05
Nodes (46): dressMannequin(), lowerOf(), nextPose(), POSES, slotAtHeight(), slotFor(), snapYaw(), undressMannequin() (+38 more)

### Community 20 - "portalOpening.js"
Cohesion: 0.07
Nodes (33): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+25 more)

### Community 21 - "PlayerView.js"
Cohesion: 0.06
Nodes (50): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+42 more)

### Community 22 - "items/icons.js"
Cohesion: 0.07
Nodes (55): BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+47 more)

### Community 23 - "Goal"
Cohesion: 0.04
Nodes (8): BarterGoal, BreedGoal, CounselGoal, EatGrassGoal, Goal, IdleLookGoal, LookAtPlayerGoal, StriderGoal

### Community 24 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (26): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+18 more)

### Community 25 - "NetherGenerator.js"
Cohesion: 0.07
Nodes (17): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+9 more)

### Community 26 - "voltite.js"
Cohesion: 0.08
Nodes (51): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+43 more)

### Community 27 - "blockIndex"
Cohesion: 0.10
Nodes (20): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), equalBytes(), World (+12 more)

### Community 28 - "workbenchAnimations.js"
Cohesion: 0.07
Nodes (32): terrainGeometry(), meshOne(), buildTreeMesh(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo() (+24 more)

### Community 29 - "blockReader.js"
Cohesion: 0.06
Nodes (26): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4 (+18 more)

### Community 30 - "discFX.js"
Cohesion: 0.07
Nodes (28): MASKS_OBJETS, SHERD_MOTIFS, iconMask(), bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01() (+20 more)

### Community 31 - "InventoryScreen"
Cohesion: 0.12
Nodes (9): maxStack(), sameExtra(), stackExtra(), InventoryScreen, keepContents(), loadList(), same(), saveList() (+1 more)

### Community 32 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 33 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 34 - "Menus.js"
Cohesion: 0.08
Nodes (21): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+13 more)

### Community 35 - "StationAnimations"
Cohesion: 0.12
Nodes (5): animatedStation(), ease(), heatColor(), StationAnimations, hammerAngle()

### Community 36 - "mannequins.js"
Cohesion: 0.10
Nodes (16): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin(), Mannequins (+8 more)

### Community 37 - "Weather"
Cohesion: 0.08
Nodes (7): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), Weather, run()

### Community 38 - "stationAnimations.js"
Cohesion: 0.08
Nodes (30): stationPixel(), getTerrainMaterial(), ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf() (+22 more)

### Community 39 - "trees.js"
Cohesion: 0.13
Nodes (38): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+30 more)

### Community 40 - "blocks-behaviors.js"
Cohesion: 0.10
Nodes (33): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+25 more)

### Community 41 - "citadelle.js"
Cohesion: 0.16
Nodes (33): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+25 more)

### Community 42 - "PrimedDynamite.js"
Cohesion: 0.07
Nodes (13): Body, chainFuse(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER (+5 more)

### Community 43 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 44 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), LANGS, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 45 - "voltite-machines.js"
Cohesion: 0.08
Nodes (32): addToCampfire(), axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt(), def(), dispense() (+24 more)

### Community 46 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 47 - "Blast.js"
Cohesion: 0.10
Nodes (12): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+4 more)

### Community 48 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 49 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 50 - "findGround"
Cohesion: 0.07
Nodes (16): findGround(), FollowPartnerGoal, SeekShadeGoal, WanderGoal, canStandAt(), DIG_CHANCE, isMovable(), MOVABLE (+8 more)

### Community 51 - "heldItem.js"
Cohesion: 0.08
Nodes (31): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+23 more)

### Community 52 - "offline.js"
Cohesion: 0.12
Nodes (23): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+15 more)

### Community 53 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 54 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 55 - "minimap.test.js"
Cohesion: 0.12
Nodes (15): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+7 more)

### Community 56 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 57 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 58 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 59 - "Vehicle.js"
Cohesion: 0.10
Nodes (14): IS_WATER, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 60 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 62 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 63 - "ItemEntity.js"
Cohesion: 0.12
Nodes (14): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), tintHeldItem(), placeInHand() (+6 more)

### Community 64 - "stations.js"
Cohesion: 0.11
Nodes (23): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), dyeOf() (+15 more)

### Community 65 - "PlayerView"
Cohesion: 0.15
Nodes (8): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), impactTime()

### Community 66 - "Mob"
Cohesion: 0.11
Nodes (3): sulfurAfterStep(), sulfurPhysics(), Mob

### Community 67 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 68 - "chestAnimations.js"
Cohesion: 0.10
Nodes (23): _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 69 - "enchantTable.js"
Cohesion: 0.16
Nodes (26): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+18 more)

### Community 70 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 71 - "blocs.test.js"
Cohesion: 0.11
Nodes (21): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+13 more)

### Community 72 - "blockTextures.js"
Cohesion: 0.11
Nodes (23): PATTERNS, cache, clamp01(), CORAL_KEYS, coralTones, DEFS, HAY, lum() (+15 more)

### Community 73 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 74 - "trident.js"
Cohesion: 0.14
Nodes (20): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+12 more)

### Community 75 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 76 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 77 - "AchievementsView.js"
Cohesion: 0.16
Nodes (14): achievementsHtml(), AchievementToast, bricks(), cardHtml(), dateFmt(), easeOut(), escapeHtml(), fmt() (+6 more)

### Community 78 - "ItemPreview.js"
Cohesion: 0.15
Nodes (13): warmModelTypes(), guardShaders(), ready(), keep, lightStamp(), linked, linkProgram(), nextFrame() (+5 more)

### Community 79 - "Achievements"
Cohesion: 0.13
Nodes (9): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), bus() (+1 more)

### Community 80 - "transport.test.js"
Cohesion: 0.14
Nodes (19): canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, arrowPayload(), arrowSlot(), BOW_MIN (+11 more)

### Community 81 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 82 - "Blokara"
Cohesion: 0.09
Nodes (22): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+14 more)

### Community 83 - "music.js"
Cohesion: 0.14
Nodes (22): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+14 more)

### Community 84 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 85 - "BlockAnimations"
Cohesion: 0.20
Nodes (4): animatable(), BlockAnimations, cubeLight(), key()

### Community 86 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 88 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 89 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 90 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 91 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 92 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 93 - "Options.js"
Cohesion: 0.15
Nodes (10): lang, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 94 - "TerrainMaterial.js"
Cohesion: 0.13
Nodes (13): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+5 more)

### Community 95 - "Weather.js"
Cohesion: 0.18
Nodes (15): SOUND_SPEED, DRY, DURATIONS, isRainingAt(), PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE (+7 more)

### Community 96 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 97 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 98 - "ChestAnimations"
Cohesion: 0.18
Nodes (3): disposeHeldItem(), animatedContainer(), ChestAnimations

### Community 99 - "Vitals"
Cohesion: 0.16
Nodes (3): Vitals, makePlayer(), player()

### Community 100 - "ramp"
Cohesion: 0.22
Nodes (21): baleEnd(), baleSide(), bee(), comb(), deadCoral(), hex(), hiveBody(), hiveBottom() (+13 more)

### Community 101 - "simulation.js"
Cohesion: 0.10
Nodes (19): BLOCKED, DEFAULT_SIM_DISTANCE, DX, DZ, FLUID, GRAVITY_DELAY, HARDENS, isLiquidSource() (+11 more)

### Community 102 - "enchanting.js"
Cohesion: 0.19
Nodes (17): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+9 more)

### Community 103 - "InventoryScreen.js"
Cohesion: 0.19
Nodes (17): FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut() (+9 more)

### Community 104 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 105 - "mobArmorModel.js"
Cohesion: 0.17
Nodes (17): buildPieces(), clamp(), crackedScale(), disposeArmor(), disposePieces(), hashN(), HORSE_PIECES, lookOf() (+9 more)

### Community 106 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 107 - "iconURL"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 108 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 109 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 110 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 111 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 112 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 113 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 114 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 115 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 117 - "bardes.js"
Cohesion: 0.16
Nodes (12): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt() (+4 more)

### Community 118 - "commands.js"
Cohesion: 0.15
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+6 more)

### Community 119 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 121 - "blockAnimations.test.js"
Cohesion: 0.21
Nodes (12): bindBlockAnimations(), BREAK_TIME, easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, NEIGHBORS (+4 more)

### Community 123 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 124 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 126 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 128 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 129 - "faune.js"
Cohesion: 0.22
Nodes (12): climateOf(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose(), PUFF_HOLD (+4 more)

### Community 130 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 131 - "emitPower"
Cohesion: 0.33
Nodes (13): conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom(), updateNetwork() (+5 more)

### Community 132 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 133 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 134 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 135 - "Tile"
Cohesion: 0.23
Nodes (7): coral(), hashI(), kelpEnd(), kelpSide(), Tile, tileNoiseBase(), W()

### Community 136 - "seeds"
Cohesion: 0.24
Nodes (12): crystalline(), facets(), fbm(), fineRock(), mushroom(), nearest(), nuggets(), reefStone() (+4 more)

### Community 143 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 150 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 152 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 157 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 158 - "lookFacing"
Cohesion: 0.50
Nodes (4): lookFacing(), toward(), toward(), lookFacing6()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1600 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `items.js`, `withState`, `getItem`, `constants.js`, `audio.test.js`, `structures/index.js`, `crafting.js`, `Player.js`, `TerrainGenerator.js`, `EntityManager.js`, `mesher.js`, `bannerPatterns.js`, `treeFall.js`, `mannequin.test.js`, `portalOpening.js`, `PlayerView.js`, `items/icons.js`, `ai-merveilles.js`, `NetherGenerator.js`, `voltite.js`, `workbenchAnimations.js`, `blockReader.js`, `models.js`, `mannequins.js`, `stationAnimations.js`, `trees.js`, `blocks-behaviors.js`, `citadelle.js`, `t`, `voltite-machines.js`, `Blast.js`, `heldItem.js`, `merveilles.js`, `minimap.test.js`, `Vehicle.js`, `ItemEntity.js`, `stations.js`, `balise.js`, `chestAnimations.js`, `blocs.test.js`, `blockTextures.js`, `fire.js`, `particles.js`, `Achievements`, `transport.test.js`, `PoleSlideFX`, `illageois.js`, `profondeurs.js`, `Weather.js`, `simulation.js`, `enchanting.js`, `InventoryScreen.js`, `morts-vivants.js`, `shellBoxes.js`, `blockAnimations.test.js`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.019955654101995565 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `getItem` to `Mob.js`, `items.js`, `withState`, `main.js`, `elise-ville.test.js`, `constants.js`, `audio.test.js`, `structures/index.js`, `crafting.js`, `Player.js`, `TerrainGenerator.js`, `EntityManager.js`, `mesher.js`, `blocks.js`, `treeFall.js`, `mannequin.test.js`, `portalOpening.js`, `NetherGenerator.js`, `voltite.js`, `workbenchAnimations.js`, `blockReader.js`, `stationAnimations.js`, `trees.js`, `blocks-behaviors.js`, `citadelle.js`, `PrimedDynamite.js`, `voltite-machines.js`, `Blast.js`, `findGround`, `merveilles.js`, `minimap.test.js`, `enchantTable.js`, `blocs.test.js`, `blockTextures.js`, `fire.js`, `Achievements`, `transport.test.js`, `EliseGenerator.js`, `EliseCity.js`, `illageois.js`, `profondeurs.js`, `Weather.js`, `simulation.js`, `enchanting.js`, `morts-vivants.js`, `blockAnimations.test.js`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Are the 120 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 120 INFERRED edges - model-reasoned connections that need verification._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07713646532438478 - nodes in this community are weakly interconnected._