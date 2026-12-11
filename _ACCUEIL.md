# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 391 files · ~896,603 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6202 nodes · 17840 edges · 186 communities (149 shown, 37 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 851 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aabdf01e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getItem
- Mob.js
- EntityManager.js
- synth.js
- blocks.js
- blockIndex
- TerrainGenerator.js
- simulation-hooks.js
- mesher.js
- main.js
- EntityManager
- Player.js
- audio.test.js
- BLOCK_DEFS
- voltite-machines.js
- introWater.js
- ParticleSystem
- WorldStorage.js
- stationAnimations.js
- portalOpening.js
- voltite.js
- EliseGenerator.js
- PlayerView.js
- items/icons.js
- hash2D
- LucineGoal
- enchantTable.js
- withState
- InventoryScreen
- offline.js
- Vehicle.js
- models.js
- ai-merveilles.js
- bannerPatterns.js
- rand
- explosionFX.js
- rgb
- mannequins.js
- NetherGenerator
- Weather
- noise.js
- stations.js
- fishing.js
- blocks-behaviors.js
- fire.js
- discFX.js
- PotionFX
- trees.js
- t
- portal.js
- trident.js
- spritePixels
- Player
- drawBlockIcon
- railing.js
- mulberry32
- blockAnimations.js
- merveilles.js
- Hud.js
- TrialFX
- asie.js
- buildModel
- mix
- heldItem.js
- Menus.js
- blockTextures.js
- Simulation
- pages.yml
- Fireball.js
- BlockReader
- ItemEntity.js
- explosifs.test.js
- AchievementsView.js
- ioanna.test.js
- TerrainMaterial.js
- InventoryScreen.js
- PlayerView
- IoannaFX
- TreeFalls
- ramp
- blocs.test.js
- EliseGenerator
- ChunkWriter
- steps
- vnoise
- balise.js
- passage.js
- FugitiveGoal
- commerce.js
- frame
- chestAnimations.js
- Blokara
- frissons.js
- Options.js
- PoleSlideFX
- Mob
- armorModel.js
- ioannaModels
- WorkbenchAnimations
- IoannaGenerator
- LightEngine
- Quality.js
- illageois.js
- profondeurs.js
- BeaconBeams
- ChestAnimations
- specials.js
- mul
- abattage.js
- .damage
- flowerSprites.js
- IoannaGenerator.js
- BubbleColumnFX
- package.json
- mobArmorModel.js
- headPainter
- morts-vivants.js
- trialFX.js
- keybinds.js
- treeFall.js
- Vitals
- shellBoxes.js
- pyramid.js
- harness.js
- Achievements
- commands.js
- elytres.js
- BookScreen
- Experience
- blockDecor.js
- DayCycle.js
- particles.js
- PassageFX
- potionEffects.js
- itemName
- rampesEscalier.js
- Keybinds
- WorldMap
- leashes.js
- beaconBeams.js
- SHAPE
- BannerCloth
- WeaponFX
- texTile
- steps
- bardes.js
- .update
- Throwables
- explosiveTexture.js
- Tutorial
- NetherGenerator.js
- StriderGoal
- grain
- faune.js
- mobVoices.js
- .simulate
- weatherSounds.js
- ElytraFX
- ioannaVoxels.js
- MobArmorFX
- FlyGoal
- .constructor
- GoHomeGoal
- computeBoxes
- PostFX
- Chat
- Minimap
- logWoods.js
- EatGrassGoal
- FollowOwnerGoal
- TemptGoal
- .constructor
- WaterfallFX
- buildingTextures
- .render
- SurvivalHud.js
- Stats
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
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (186 total, 37 thin omitted)

### Community 0 - "getItem"
Cohesion: 0.03
Nodes (102): three, canSaddle(), LOOT, VERDICT, disposeModel(), SPECIES, VARIANTS, BUBBLE (+94 more)

### Community 1 - "Mob.js"
Cohesion: 0.02
Nodes (64): Faune marine, Faune réelle, Ελίζ : des raisons d'y aller, BarterGoal, BossGoal, BreedGoal, ChaseGoal, CounselGoal (+56 more)

### Community 2 - "EntityManager.js"
Cohesion: 0.03
Nodes (129): ARROW_SPEED, directionText(), canMergeStacks(), mergeStacks(), BARTER, COUNSEL, rollBarter(), rollCounsel() (+121 more)

### Community 3 - "synth.js"
Cohesion: 0.08
Nodes (132): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+124 more)

### Community 4 - "blocks.js"
Cohesion: 0.04
Nodes (75): BURNT, RING_CACHE, VITRIFY, rayGrid(), stationOf(), AMETHYST_STAGES, MAX_AIR, meshOne() (+67 more)

### Community 5 - "blockIndex"
Cohesion: 0.04
Nodes (57): BlockEntities, smithingResult(), comparatorOutput(), setMachineBlockEntities(), targetPower(), bindBlockAnimations(), createWaterMaterial(), useBlock() (+49 more)

### Community 6 - "TerrainGenerator.js"
Cohesion: 0.03
Nodes (76): runCommand(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, DRY, DURATIONS (+68 more)

### Community 7 - "simulation-hooks.js"
Cohesion: 0.03
Nodes (87): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+79 more)

### Community 8 - "mesher.js"
Cohesion: 0.03
Nodes (103): drawStationIcon(), stationPixel(), PATTERN, texRoleVariant(), texVariant(), AO_LEVELS, aoTmp, at() (+95 more)

### Community 9 - "main.js"
Cohesion: 0.02
Nodes (96): removeAchievements(), buildFloorPortal(), findPortalSite(), floorFrameAround(), portalTypeOf(), achievements, achToast, bannerCloth (+88 more)

### Community 10 - "EntityManager"
Cohesion: 0.04
Nodes (18): findGround(), EntityManager, rayBox(), herdSize(), run(), makeManager(), run(), run() (+10 more)

### Community 11 - "Player.js"
Cohesion: 0.03
Nodes (77): ARROW_GRAVITY, FORWARD, TIP_GEO, DIRS4, LAVA, WATER, WET, hit (+69 more)

### Community 12 - "audio.test.js"
Cohesion: 0.04
Nodes (36): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+28 more)

### Community 13 - "BLOCK_DEFS"
Cohesion: 0.05
Nodes (59): events, listeners, canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, nearestPlace() (+51 more)

### Community 14 - "voltite-machines.js"
Cohesion: 0.04
Nodes (64): lookFacing(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop() (+56 more)

### Community 15 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 17 - "WorldStorage.js"
Cohesion: 0.06
Nodes (36): title, dumpWorlds(), req(), decode(), rleDecode(), rleDecode8(), rleEncode(), downloadSaves() (+28 more)

### Community 18 - "stationAnimations.js"
Cohesion: 0.07
Nodes (29): animatedStation(), ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW (+21 more)

### Community 19 - "portalOpening.js"
Cohesion: 0.07
Nodes (28): FLOOR_RING, setPortalOpener(), clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening (+20 more)

### Community 20 - "voltite.js"
Cohesion: 0.08
Nodes (59): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+51 more)

### Community 21 - "EliseGenerator.js"
Cohesion: 0.05
Nodes (56): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf(), DISTRICTS (+48 more)

### Community 22 - "PlayerView.js"
Cohesion: 0.06
Nodes (51): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+43 more)

### Community 23 - "items/icons.js"
Cohesion: 0.04
Nodes (55): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+47 more)

### Community 24 - "hash2D"
Cohesion: 0.05
Nodes (47): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+39 more)

### Community 25 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 26 - "enchantTable.js"
Cohesion: 0.09
Nodes (33): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+25 more)

### Community 27 - "withState"
Cohesion: 0.07
Nodes (39): EXPLORE_NAMES, isShearable(), defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE (+31 more)

### Community 28 - "InventoryScreen"
Cohesion: 0.10
Nodes (12): describeEnchants(), enchantLabel(), sameExtra(), stackExtra(), fitsSlot(), beaconPyramid(), InventoryScreen, keepContents() (+4 more)

### Community 29 - "offline.js"
Cohesion: 0.07
Nodes (38): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+30 more)

### Community 30 - "Vehicle.js"
Cohesion: 0.06
Nodes (16): IS_WATER, Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp() (+8 more)

### Community 31 - "models.js"
Cohesion: 0.06
Nodes (44): animateIoanna(), animateHorse(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache (+36 more)

### Community 32 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (24): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+16 more)

### Community 33 - "bannerPatterns.js"
Cohesion: 0.09
Nodes (36): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+28 more)

### Community 34 - "rand"
Cohesion: 0.12
Nodes (37): Ambience, BIG_FIRE, birdSong(), bloopSound(), bubblesSound(), caveWhisper(), columnSound(), cricketSound() (+29 more)

### Community 35 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 36 - "rgb"
Cohesion: 0.08
Nodes (42): abeille(), ane(), axolotl(), baudroie(), biped(), bonhomme_givre(), boule_feu(), cerf() (+34 more)

### Community 37 - "mannequins.js"
Cohesion: 0.10
Nodes (16): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin(), Mannequins (+8 more)

### Community 38 - "NetherGenerator"
Cohesion: 0.09
Nodes (6): bilerp(), NetherGenerator, SimplexNoise, smooth(), spline(), chunk()

### Community 39 - "Weather"
Cohesion: 0.08
Nodes (7): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), Weather, run()

### Community 40 - "noise.js"
Cohesion: 0.15
Nodes (34): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+26 more)

### Community 41 - "stations.js"
Cohesion: 0.09
Nodes (35): matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves() (+27 more)

### Community 42 - "fishing.js"
Cohesion: 0.08
Nodes (17): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+9 more)

### Community 43 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (32): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+24 more)

### Community 44 - "fire.js"
Cohesion: 0.10
Nodes (30): chainFuse(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, AGES, agesOf(), catchAt(), consume() (+22 more)

### Community 45 - "discFX.js"
Cohesion: 0.08
Nodes (23): bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS, DiscFX (+15 more)

### Community 46 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 47 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 48 - "t"
Cohesion: 0.09
Nodes (15): NAME_CHARS, LEVEL_KEYS, blockName(), nav, t(), debugLines(), NameTagEditor, SIGN_CHARS (+7 more)

### Community 49 - "portal.js"
Cohesion: 0.11
Nodes (30): canSurvive(), igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildPortal(), buildPortalInner(), fillFloor() (+22 more)

### Community 50 - "trident.js"
Cohesion: 0.09
Nodes (28): armorEnchantReduction(), bonusDamage(), enchantLevel(), isSmash(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus() (+20 more)

### Community 51 - "spritePixels"
Cohesion: 0.20
Nodes (29): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+21 more)

### Community 53 - "drawBlockIcon"
Cohesion: 0.11
Nodes (35): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+27 more)

### Community 54 - "railing.js"
Cohesion: 0.09
Nodes (31): texSetOf(), railingFaceVariant(), canonicalParts(), cellEdges(), CF, CF_DIRS, decodeRailing(), DIR_LIST (+23 more)

### Community 55 - "mulberry32"
Cohesion: 0.12
Nodes (32): mulberry32(), int(), regionSeed(), planTrialHall(), planBastion(), nearVillage(), planQuarry(), planShaft() (+24 more)

### Community 56 - "blockAnimations.js"
Cohesion: 0.12
Nodes (14): animatable(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key(), LAND_TIME (+6 more)

### Community 57 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 58 - "Hud.js"
Cohesion: 0.09
Nodes (15): MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS, applySky() (+7 more)

### Community 60 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 61 - "buildModel"
Cohesion: 0.11
Nodes (17): animateModel(), buildModel(), warmModelTypes(), guardShaders(), ready(), keep, lightStamp(), linked (+9 more)

### Community 62 - "mix"
Cohesion: 0.10
Nodes (32): araignee(), araignee_venimeuse(), bump(), calmar_luisant(), cheval(), cheval_squelette(), cheval_zombie(), groinard() (+24 more)

### Community 63 - "heldItem.js"
Cohesion: 0.08
Nodes (29): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), faceTexture(), faceTextures, flatGeometry() (+21 more)

### Community 64 - "Menus.js"
Cohesion: 0.11
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 65 - "blockTextures.js"
Cohesion: 0.09
Nodes (27): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, crystalline(), DEFS, fbm() (+19 more)

### Community 66 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 67 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 68 - "Fireball.js"
Cohesion: 0.08
Nodes (13): aimArrow(), Arrow, TICK, aimFireball(), Fireball, LARGE_FIREBALL, MUSIC_NOTE, PAPER_BALL (+5 more)

### Community 69 - "BlockReader"
Cohesion: 0.12
Nodes (8): Blast, burntOf(), keyOf(), now(), ringColumns(), vitrified(), BlockReader, assertValidPath()

### Community 70 - "ItemEntity.js"
Cohesion: 0.13
Nodes (16): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), buildHeldItem(), disposeHeldItem() (+8 more)

### Community 71 - "explosifs.test.js"
Cohesion: 0.09
Nodes (24): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), blockDef() (+16 more)

### Community 72 - "AchievementsView.js"
Cohesion: 0.13
Nodes (18): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), AchievementToast, bricks(), cardHtml() (+10 more)

### Community 73 - "ioanna.test.js"
Cohesion: 0.10
Nodes (23): AXIS_Y, DIVA_MINIONS, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP, IOANNA_SPAWNS, EX_LESSONS, FILLED (+15 more)

### Community 74 - "TerrainMaterial.js"
Cohesion: 0.09
Nodes (20): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT (+12 more)

### Community 75 - "InventoryScreen.js"
Cohesion: 0.14
Nodes (24): FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut() (+16 more)

### Community 76 - "PlayerView"
Cohesion: 0.16
Nodes (7): tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow()

### Community 78 - "TreeFalls"
Cohesion: 0.18
Nodes (4): octant(), rnd(), tipModel(), TreeFalls

### Community 79 - "ramp"
Cohesion: 0.18
Nodes (29): baleEnd(), baleSide(), bee(), comb(), coral(), deadCoral(), facets(), fineRock() (+21 more)

### Community 80 - "blocs.test.js"
Cohesion: 0.11
Nodes (22): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+14 more)

### Community 81 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), textPixel(), textWidth()

### Community 82 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 83 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 84 - "vnoise"
Cohesion: 0.09
Nodes (27): arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cochon(), cochonGarrigue(), cochonLaineux() (+19 more)

### Community 85 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 86 - "passage.js"
Cohesion: 0.14
Nodes (23): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+15 more)

### Community 87 - "FugitiveGoal"
Cohesion: 0.11
Nodes (4): AvoidPlayerGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 88 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 89 - "frame"
Cohesion: 0.09
Nodes (12): frame(), openWorld(), quitToTitle(), save(), showLoading(), startWorld(), travel(), updateFog() (+4 more)

### Community 90 - "chestAnimations.js"
Cohesion: 0.11
Nodes (22): _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR, geometryFrom() (+14 more)

### Community 91 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 92 - "frissons.js"
Cohesion: 0.14
Nodes (21): BEHIND_COS, buildEyes(), cellNoise(), eyeClusters(), faceCache, faceOf(), FACING_COS, haloTexture() (+13 more)

### Community 93 - "Options.js"
Cohesion: 0.15
Nodes (10): lang, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 94 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 96 - "armorModel.js"
Cohesion: 0.13
Nodes (17): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+9 more)

### Community 99 - "WorkbenchAnimations"
Cohesion: 0.14
Nodes (5): geometryFrom(), halo(), haloMaterial(), isWorkbench(), WorkbenchAnimations

### Community 100 - "IoannaGenerator"
Cohesion: 0.18
Nodes (6): biomeAngle(), clamp01(), IoannaGenerator, SHRINES, smooth(), SOCLES

### Community 101 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 102 - "Quality.js"
Cohesion: 0.17
Nodes (14): setFireSpread(), applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex() (+6 more)

### Community 103 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 104 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 105 - "BeaconBeams"
Cohesion: 0.21
Nodes (5): BeaconBeams, beamMaterial(), easeIn(), frameMaterial(), rnd()

### Community 106 - "ChestAnimations"
Cohesion: 0.16
Nodes (3): animatedContainer(), barrelFrame(), ChestAnimations

### Community 107 - "specials.js"
Cohesion: 0.13
Nodes (18): blockTop(), IS_LAVA, LIQUID, SOLID, supports(), classify(), DIRS, findPath() (+10 more)

### Community 108 - "mul"
Cohesion: 0.11
Nodes (21): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), dromadaire(), dromadaire_momie(), earOf() (+13 more)

### Community 109 - "abattage.js"
Cohesion: 0.14
Nodes (16): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+8 more)

### Community 110 - ".damage"
Cohesion: 0.18
Nodes (3): ignoresWear(), miningMultiplier(), selectedStack()

### Community 111 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 112 - "IoannaGenerator.js"
Cohesion: 0.11
Nodes (17): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), keyColors(), ARRIVAL_PORTAL, B(), FEATURES (+9 more)

### Community 113 - "BubbleColumnFX"
Cohesion: 0.27
Nodes (7): BubbleColumnFX, helix(), riseSpeed(), rnd(), SAND, sign(), SOUL

### Community 114 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 115 - "mobArmorModel.js"
Cohesion: 0.17
Nodes (17): buildPieces(), clamp(), crackedScale(), disposeArmor(), disposePieces(), hashN(), HORSE_PIECES, lookOf() (+9 more)

### Community 116 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 117 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 118 - "trialFX.js"
Cohesion: 0.13
Nodes (13): CRYSTAL, PASSAGE, MASKS_OBJETS, SHERD_MOTIFS, bindPassageFX(), orbGeometry(), TINTS, bindTrialFX() (+5 more)

### Community 119 - "keybinds.js"
Cohesion: 0.16
Nodes (11): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+3 more)

### Community 120 - "treeFall.js"
Cohesion: 0.13
Nodes (14): buildTerrainBlock(), getTerrainMaterial(), terrainGeometry(), CREAK_TIME, FELL_DISTANCE, MAX_ANGLE, MAX_FALLS, MAX_FRAGMENTS (+6 more)

### Community 121 - "Vitals"
Cohesion: 0.20
Nodes (5): Vitals, makePlayer(), makeManager(), makeWorld(), player()

### Community 122 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 123 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 124 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 125 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 126 - "commands.js"
Cohesion: 0.14
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 127 - "elytres.js"
Cohesion: 0.16
Nodes (10): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+2 more)

### Community 128 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 129 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 130 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 131 - "DayCycle.js"
Cohesion: 0.12
Nodes (10): DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET, ZENITH_DAY (+2 more)

### Community 132 - "particles.js"
Cohesion: 0.14
Nodes (5): bindParticleEvents(), DEFAULT_CAPACITY, hexRgb(), mobMid(), ParticlePool

### Community 134 - "potionEffects.js"
Cohesion: 0.18
Nodes (13): ENTITY_RENDERERS, ENTITY_TICKERS, deathEffect(), DONE, GUST, gust(), OOZE, ooze() (+5 more)

### Community 135 - "itemName"
Cohesion: 0.29
Nodes (9): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), escapeHtml() (+1 more)

### Community 136 - "rampesEscalier.js"
Cohesion: 0.30
Nodes (14): B(), def(), faceName(), free(), isSlopeStair(), lateral(), lateralEdges(), nearestEdge() (+6 more)

### Community 140 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 141 - "beaconBeams.js"
Cohesion: 0.15
Nodes (13): litBeacons(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT, CUBE, easeOut() (+5 more)

### Community 142 - "SHAPE"
Cohesion: 0.16
Nodes (11): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, FLAG, SHAPE, bindWeaponFX() (+3 more)

### Community 145 - "texTile"
Cohesion: 0.22
Nodes (7): clamp01(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 146 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 147 - "bardes.js"
Cohesion: 0.19
Nodes (10): MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE (+2 more)

### Community 148 - ".update"
Cohesion: 0.32
Nodes (5): clamp(), Frissons, rand(), smooth(), threatLevel()

### Community 149 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 150 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 152 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 154 - "grain"
Cohesion: 0.23
Nodes (8): Atlas, fletrisseur(), gelisoufre(), golem_cuivre(), grain(), paintedBox(), prepare(), sampleFace()

### Community 155 - "faune.js"
Cohesion: 0.23
Nodes (11): biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose(), PUFF_HOLD, PUFF_RANGE (+3 more)

### Community 156 - "mobVoices.js"
Cohesion: 0.27
Nodes (10): ALIASES, clack(), defaultVoice(), hash01(), hiss(), mobVoice(), shape(), vocal() (+2 more)

### Community 158 - "weatherSounds.js"
Cohesion: 0.31
Nodes (5): patterBuffer(), smooth(), SOUND_SPEED, thunderSound(), WeatherAudio

### Community 160 - "ioannaVoxels.js"
Cohesion: 0.42
Nodes (8): cache, hexRgb(), ioannaItemGeometry(), keyVoxelGeometry(), mix(), mul(), voxelGeometry(), wandVoxelGeometry()

### Community 163 - ".constructor"
Cohesion: 0.22
Nodes (5): GoalSelector, climateOf(), pickVariant(), sizesOf(), validVariant()

### Community 165 - "computeBoxes"
Cohesion: 0.28
Nodes (9): rot(), B(), computeBoxes(), lanternBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox() (+1 more)

### Community 166 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 169 - "logWoods.js"
Cohesion: 0.33
Nodes (8): BARK, entryFor(), INDEX, LOG_WOODS, logIndexOf(), logKind(), logVariant(), STYLE_OF

### Community 173 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1821 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `getItem`, `EntityManager.js`, `blockDecor.js`, `blocks.js`, `particles.js`, `TerrainGenerator.js`, `simulation-hooks.js`, `rampesEscalier.js`, `blockIndex`, `mesher.js`, `Player.js`, `audio.test.js`, `voltite-machines.js`, `WorldStorage.js`, `stationAnimations.js`, `portalOpening.js`, `voltite.js`, `PlayerView.js`, `items/icons.js`, `hash2D`, `NetherGenerator.js`, `withState`, `Vehicle.js`, `models.js`, `ai-merveilles.js`, `bannerPatterns.js`, `mannequins.js`, `noise.js`, `stations.js`, `fishing.js`, `blocks-behaviors.js`, `fire.js`, `logWoods.js`, `trees.js`, `t`, `portal.js`, `railing.js`, `blockAnimations.js`, `merveilles.js`, `heldItem.js`, `blockTextures.js`, `ItemEntity.js`, `explosifs.test.js`, `AchievementsView.js`, `ioanna.test.js`, `InventoryScreen.js`, `blocs.test.js`, `balise.js`, `passage.js`, `chestAnimations.js`, `PoleSlideFX`, `illageois.js`, `profondeurs.js`, `abattage.js`, `IoannaGenerator.js`, `morts-vivants.js`, `trialFX.js`, `treeFall.js`, `shellBoxes.js`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.026530612244897958 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `getItem`, `Mob.js`, `EntityManager.js`, `blockIndex`, `potionEffects.js`, `simulation-hooks.js`, `rampesEscalier.js`, `TerrainGenerator.js`, `main.js`, `Player.js`, `mesher.js`, `BLOCK_DEFS`, `voltite-machines.js`, `audio.test.js`, `voltite.js`, `EliseGenerator.js`, `hash2D`, `NetherGenerator.js`, `enchantTable.js`, `withState`, `noise.js`, `stations.js`, `blocks-behaviors.js`, `fire.js`, `trees.js`, `portal.js`, `mulberry32`, `merveilles.js`, `asie.js`, `explosifs.test.js`, `ioanna.test.js`, `blocs.test.js`, `passage.js`, `illageois.js`, `profondeurs.js`, `specials.js`, `abattage.js`, `IoannaGenerator.js`, `morts-vivants.js`, `treeFall.js`, `pyramid.js`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.016623488773747842 - nodes in this community are weakly interconnected._
- **Why does `three` connect `getItem` to `Mob.js`, `EntityManager.js`, `blockDecor.js`, `DayCycle.js`, `particles.js`, `blocks.js`, `simulation-hooks.js`, `blockIndex`, `main.js`, `TerrainGenerator.js`, `Player.js`, `audio.test.js`, `beaconBeams.js`, `leashes.js`, `BLOCK_DEFS`, `stationAnimations.js`, `portalOpening.js`, `PlayerView.js`, `enchantTable.js`, `models.js`, `ioannaVoxels.js`, `bannerPatterns.js`, `explosionFX.js`, `mannequins.js`, `PostFX`, `fishing.js`, `discFX.js`, `PotionFX`, `portal.js`, `trident.js`, `buildModel`, `heldItem.js`, `Fireball.js`, `ItemEntity.js`, `explosifs.test.js`, `ioanna.test.js`, `TerrainMaterial.js`, `chestAnimations.js`, `frissons.js`, `PoleSlideFX`, `armorModel.js`, `IoannaGenerator.js`, `package.json`, `mobArmorModel.js`, `trialFX.js`, `treeFall.js`, `shellBoxes.js`, `harness.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._