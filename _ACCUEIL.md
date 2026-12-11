# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 395 files · ~902,692 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6251 nodes · 17990 edges · 192 communities (155 shown, 37 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 852 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `679e2c42`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- blocks.js
- getItem
- synth.js
- mesher.js
- EntityManager
- main.js
- EntityManager.js
- audio.test.js
- Player.js
- potions-lot10.test.js
- events.js
- introWater.js
- TerrainGenerator.js
- portalOpening.js
- ParticleSystem
- WorldStorage.js
- crafting.js
- attelage.test.js
- voltite.js
- ai-profondeurs.js
- structures/index.js
- items/icons.js
- Mob
- blockReader.js
- ai-merveilles.js
- PlayerView.js
- InventoryScreen
- enchantTable.js
- rand
- merveilles.js
- models.js
- blocks-behaviors.js
- railing.js
- Vehicle.js
- IoannaFX
- InventoryScreen.js
- explosionFX.js
- mannequins.js
- rgb
- minimap.test.js
- simulation-hooks.js
- workbenchAnimations.js
- StationAnimations
- mobilier.js
- drawBlockIcon
- citadelle.js
- trees.js
- asie.test.js
- music.js
- discFX.js
- PotionFX
- harness.js
- beaconBeams.js
- spritePixels
- stations.js
- AvatarPreview.js
- voltite-machines.js
- bannerPatterns.js
- heldItem.js
- Hud.js
- trident.js
- withState
- TrialFX
- asie.js
- mix
- profondeurs.js
- chestAnimations.js
- NetherGenerator
- Simulation
- pages.yml
- AchievementsView.js
- PlayerView
- TerrainMaterial.js
- stationAnimations.js
- passage.js
- Menus.js
- TreeFalls
- EliseGenerator
- attelage.js
- particles.js
- bubble-columns.test.js
- ChunkWriter
- World
- steps
- Blokara
- vnoise
- hammerSmash.js
- ramp
- FugitiveGoal
- commerce.js
- t
- fire.js
- biomes.test.js
- blockIndex
- PoleSlideFX
- Options.js
- blockTextures.js
- EliseGenerator.js
- frissons.js
- Player
- portal.js
- LightEngine
- ioannaModels
- ItemEntity.js
- commands.js
- EliseCity.js
- treeFall.js
- illageois.js
- BlockAnimations
- weather.js
- Fireball
- mul
- explosifs.test.js
- Quality.js
- fonctionnels.js
- flowerSprites.js
- blocs.js
- WeaponFX
- ChestAnimations
- Weather
- package.json
- headPainter
- Experience
- isSolid
- shellBoxes.js
- IoannaGenerator.js
- morts-vivants.js
- keybinds.js
- armorModel.js
- frame
- DayCycle.js
- PassageFX
- IoannaGenerator
- TerrainGenerator
- Achievements
- blockDecor.js
- surroundings.js
- ioanna.js
- .damage
- .step
- Vitals
- blockAnimations.test.js
- faune.js
- Keybinds
- BookScreen
- rampes.js
- WeatherState
- BannerCloth
- steps
- elise-ville.test.js
- .update
- Throwables
- explosiveTexture.js
- Tutorial
- texTile
- NetherGenerator.js
- grain
- potionEffects.js
- Fishing
- iconURL
- .updateActions
- .constructor
- ElytraFX
- MobArmorFX
- weatherSounds.js
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- seeds
- logWoods.js
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- SleepController
- buildingTextures
- WaterfallFX
- enchantFX.js
- hexRgb
- ParticlePool
- Sheet
- Stats
- CLAUDE.md
- graphify-hook.sh
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `withState()` - 138 edges
2. `noise()` - 134 edges
3. `BLOCK_DEFS` - 134 edges
4. `EntityManager` - 133 edges
5. `rgb()` - 129 edges
6. `ParticleSystem` - 129 edges
7. `getItem()` - 128 edges
8. `bindSoundEvents()` - 125 edges
9. `BLOCK` - 121 edges
10. `envAD()` - 120 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (192 total, 37 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (54): Ελίζ : des raisons d'y aller, airBox(), BarterGoal, BossGoal, BreedGoal, CounselGoal, EatGrassGoal, floorBelow() (+46 more)

### Community 1 - "blocks.js"
Cohesion: 0.03
Nodes (104): CONTAINER_TYPES, findRecipe(), smeltResult(), campfireResult(), stepCampfire(), dressMannequin(), slotFor(), stationOf() (+96 more)

### Community 2 - "getItem"
Cohesion: 0.04
Nodes (95): three, ARROW_GRAVITY, FORWARD, TIP_GEO, hit, TICK, LARGE_FIREBALL, MUSIC_NOTE (+87 more)

### Community 3 - "synth.js"
Cohesion: 0.07
Nodes (140): hiss(), bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS (+132 more)

### Community 4 - "mesher.js"
Cohesion: 0.03
Nodes (127): boxesOf(), chestBox(), rot(), drawWorkbenchIcon(), iconBoxes(), terrainGeometry(), meshOne(), meshOne() (+119 more)

### Community 5 - "EntityManager"
Cohesion: 0.03
Nodes (31): findGround(), carryItems(), directionText(), EntityManager, chainFuse(), rollBarter(), rollCounsel(), rollVerdict() (+23 more)

### Community 6 - "main.js"
Cohesion: 0.02
Nodes (94): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+86 more)

### Community 7 - "EntityManager.js"
Cohesion: 0.04
Nodes (83): ARROW_SPEED, rayBox(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns() (+75 more)

### Community 8 - "audio.test.js"
Cohesion: 0.04
Nodes (37): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+29 more)

### Community 9 - "Player.js"
Cohesion: 0.04
Nodes (61): fellTree(), holdsAxe(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH, MIN_LEAVES, N6 (+53 more)

### Community 10 - "potions-lot10.test.js"
Cohesion: 0.05
Nodes (65): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+57 more)

### Community 11 - "events.js"
Cohesion: 0.05
Nodes (59): events, listeners, applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), bookCost() (+51 more)

### Community 12 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 13 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (68): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+60 more)

### Community 14 - "portalOpening.js"
Cohesion: 0.07
Nodes (31): FLOOR_RING, setPortalOpener(), clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening (+23 more)

### Community 16 - "WorldStorage.js"
Cohesion: 0.06
Nodes (35): dumpWorlds(), req(), decode(), rleDecode(), rleDecode8(), rleEncode(), downloadSaves(), idb() (+27 more)

### Community 17 - "crafting.js"
Cohesion: 0.03
Nodes (22): isShearable(), loot, LOOT_BLOCKS, TIER_LEVEL, trim(), ENCHANTMENTS, FISH, JUNK (+14 more)

### Community 18 - "attelage.test.js"
Cohesion: 0.05
Nodes (48): EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), byKey, byKind, DEATH_SAVERS, lookedAtLiquid() (+40 more)

### Community 19 - "voltite.js"
Cohesion: 0.07
Nodes (65): consume(), AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks() (+57 more)

### Community 20 - "ai-profondeurs.js"
Cohesion: 0.04
Nodes (21): ChaseGoal, ExplodeGoal, heightOf(), ConjureGoal, VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN (+13 more)

### Community 21 - "structures/index.js"
Cohesion: 0.08
Nodes (53): GRAD3, mulberry32(), int(), LOOSE, regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS (+45 more)

### Community 22 - "items/icons.js"
Cohesion: 0.04
Nodes (55): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+47 more)

### Community 23 - "Mob"
Cohesion: 0.06
Nodes (9): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, effectiveSkyLight(), sizesOf(), validVariant() (+1 more)

### Community 24 - "blockReader.js"
Cohesion: 0.07
Nodes (28): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+20 more)

### Community 25 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (26): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+18 more)

### Community 26 - "PlayerView.js"
Cohesion: 0.06
Nodes (47): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+39 more)

### Community 27 - "InventoryScreen"
Cohesion: 0.10
Nodes (12): maxStack(), sameExtra(), stackExtra(), beaconPyramid(), InventoryScreen, keepContents(), loadList(), powerButton() (+4 more)

### Community 28 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+24 more)

### Community 29 - "rand"
Cohesion: 0.11
Nodes (43): Ambience, BIG_FIRE, birdSong(), bloopSound(), bubblesSound(), caveWhisper(), columnSound(), cricketSound() (+35 more)

### Community 30 - "merveilles.js"
Cohesion: 0.06
Nodes (43): guardSpot(), ENTITY_RENDERERS, MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt() (+35 more)

### Community 31 - "models.js"
Cohesion: 0.06
Nodes (44): animateIoanna(), animateHorse(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache (+36 more)

### Community 32 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (40): canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING, isAir() (+32 more)

### Community 33 - "railing.js"
Cohesion: 0.08
Nodes (42): B(), def(), faceName(), free(), isSlopeStair(), lateral(), lateralEdges(), nearestEdge() (+34 more)

### Community 34 - "Vehicle.js"
Cohesion: 0.06
Nodes (16): IS_WATER, Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp() (+8 more)

### Community 35 - "IoannaFX"
Cohesion: 0.13
Nodes (16): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), IoannaFX, keyColors(), rnd(), cache (+8 more)

### Community 36 - "InventoryScreen.js"
Cohesion: 0.09
Nodes (36): BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), TITLE_CHARS, bookItems(), craftingSteps() (+28 more)

### Community 37 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 38 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 39 - "rgb"
Cohesion: 0.08
Nodes (42): abeille(), ane(), axolotl(), baudroie(), biped(), bonhomme_givre(), boule_feu(), cerf() (+34 more)

### Community 40 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 41 - "simulation-hooks.js"
Cohesion: 0.07
Nodes (35): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+27 more)

### Community 42 - "workbenchAnimations.js"
Cohesion: 0.08
Nodes (19): getTerrainMaterial(), tintHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial() (+11 more)

### Community 43 - "StationAnimations"
Cohesion: 0.14
Nodes (3): ease(), heatColor(), StationAnimations

### Community 44 - "mobilier.js"
Cohesion: 0.07
Nodes (28): lookFacing(), lowerOf(), nextPose(), slotAtHeight(), snapYaw(), undressMannequin(), YAW_STEP, boxes() (+20 more)

### Community 45 - "drawBlockIcon"
Cohesion: 0.09
Nodes (39): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+31 more)

### Community 46 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 47 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 48 - "asie.test.js"
Cohesion: 0.07
Nodes (26): runCommand(), blockDrops(), dropsOf(), setSimulationContext(), iconMask(), PATTERNS, at(), cache (+18 more)

### Community 49 - "music.js"
Cohesion: 0.10
Nodes (25): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+17 more)

### Community 50 - "discFX.js"
Cohesion: 0.08
Nodes (23): bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS, DiscFX (+15 more)

### Community 51 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 52 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 53 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 54 - "spritePixels"
Cohesion: 0.20
Nodes (29): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+21 more)

### Community 55 - "stations.js"
Cohesion: 0.09
Nodes (24): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), dyeOf() (+16 more)

### Community 56 - "AvatarPreview.js"
Cohesion: 0.12
Nodes (16): warmModelTypes(), disposeHeldItem(), placeInHand(), guardShaders(), ready(), keep, lightStamp(), linked (+8 more)

### Community 57 - "voltite-machines.js"
Cohesion: 0.09
Nodes (29): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+21 more)

### Community 58 - "bannerPatterns.js"
Cohesion: 0.11
Nodes (27): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, BASIC_PATTERNS, composeBanner(), DYE_HEX, DYE_NAMES (+19 more)

### Community 59 - "heldItem.js"
Cohesion: 0.08
Nodes (31): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock(), faceTexture() (+23 more)

### Community 60 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 61 - "trident.js"
Cohesion: 0.11
Nodes (26): enchantLevel(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), attachModel(), canChannel() (+18 more)

### Community 62 - "withState"
Cohesion: 0.10
Nodes (31): defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE, openVault(), rollTable() (+23 more)

### Community 64 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 65 - "mix"
Cohesion: 0.10
Nodes (32): araignee(), araignee_venimeuse(), bump(), calmar_luisant(), cheval(), cheval_squelette(), cheval_zombie(), groinard() (+24 more)

### Community 66 - "profondeurs.js"
Cohesion: 0.09
Nodes (30): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+22 more)

### Community 67 - "chestAnimations.js"
Cohesion: 0.10
Nodes (24): _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+16 more)

### Community 68 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 69 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 70 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 71 - "AchievementsView.js"
Cohesion: 0.13
Nodes (18): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), AchievementToast, bricks(), cardHtml() (+10 more)

### Community 72 - "PlayerView"
Cohesion: 0.14
Nodes (9): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow() (+1 more)

### Community 73 - "TerrainMaterial.js"
Cohesion: 0.09
Nodes (21): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT (+13 more)

### Community 74 - "stationAnimations.js"
Cohesion: 0.09
Nodes (24): animatedStation(), ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW (+16 more)

### Community 75 - "passage.js"
Cohesion: 0.12
Nodes (26): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+18 more)

### Community 76 - "Menus.js"
Cohesion: 0.14
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 77 - "TreeFalls"
Cohesion: 0.17
Nodes (4): octant(), octantGeometry(), rnd(), TreeFalls

### Community 78 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 79 - "attelage.js"
Cohesion: 0.11
Nodes (17): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+9 more)

### Community 80 - "particles.js"
Cohesion: 0.11
Nodes (19): MASKS_OBJETS, SHERD_MOTIFS, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, DEFAULT_CAPACITY, FLAG (+11 more)

### Community 81 - "bubble-columns.test.js"
Cohesion: 0.16
Nodes (7): BubbleColumnFX, helix(), riseSpeed(), rnd(), SAND, sign(), SOUL

### Community 82 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 83 - "World"
Cohesion: 0.15
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 84 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 85 - "Blokara"
Cohesion: 0.07
Nodes (26): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+18 more)

### Community 86 - "vnoise"
Cohesion: 0.09
Nodes (27): arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cochon(), cochonGarrigue(), cochonLaineux() (+19 more)

### Community 87 - "hammerSmash.js"
Cohesion: 0.12
Nodes (14): bindHammerSmashes(), ECHO_TIME, FLASH_TIME, HammerSmashes, MAX_SMASHES, METAL_TIERS, RIPPLE, rnd() (+6 more)

### Community 88 - "ramp"
Cohesion: 0.20
Nodes (27): baleEnd(), baleSide(), bee(), comb(), coral(), deadCoral(), fbm(), fineRock() (+19 more)

### Community 89 - "FugitiveGoal"
Cohesion: 0.11
Nodes (4): AvoidPlayerGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 90 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 91 - "t"
Cohesion: 0.13
Nodes (12): LEVEL_KEYS, blockName(), t(), debugLines(), SIGN_CHARS, SIGN_LINES, SignEditor, LEVEL_NAMES (+4 more)

### Community 92 - "fire.js"
Cohesion: 0.14
Nodes (21): AGES, agesOf(), catchAt(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK, fireAge() (+13 more)

### Community 93 - "biomes.test.js"
Cohesion: 0.12
Nodes (19): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), SEA_LEVEL, isSoil() (+11 more)

### Community 94 - "blockIndex"
Cohesion: 0.21
Nodes (15): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld() (+7 more)

### Community 95 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 96 - "Options.js"
Cohesion: 0.15
Nodes (10): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 97 - "blockTextures.js"
Cohesion: 0.09
Nodes (20): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, DEFS, HAY, nestPaper() (+12 more)

### Community 98 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 99 - "frissons.js"
Cohesion: 0.15
Nodes (20): BEHIND_COS, buildEyes(), cellNoise(), eyeClusters(), faceCache, faceOf(), FACING_COS, haloTexture() (+12 more)

### Community 101 - "portal.js"
Cohesion: 0.17
Nodes (23): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+15 more)

### Community 102 - "LightEngine"
Cohesion: 0.15
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 104 - "ItemEntity.js"
Cohesion: 0.13
Nodes (13): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), addGlint(), glintMaterial() (+5 more)

### Community 105 - "commands.js"
Cohesion: 0.13
Nodes (17): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+9 more)

### Community 107 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 108 - "treeFall.js"
Cohesion: 0.12
Nodes (17): findTree(), isTreeLeaf(), isTreeLog(), bindTreeFalls(), CREAK_TIME, FELL_DISTANCE, MAX_ANGLE, MAX_FALLS (+9 more)

### Community 109 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 110 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 111 - "weather.js"
Cohesion: 0.12
Nodes (14): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE (+6 more)

### Community 112 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 113 - "mul"
Cohesion: 0.11
Nodes (21): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), dromadaire(), dromadaire_momie(), earOf() (+13 more)

### Community 114 - "explosifs.test.js"
Cohesion: 0.14
Nodes (15): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), MAX_VOXELS (+7 more)

### Community 115 - "Quality.js"
Cohesion: 0.18
Nodes (13): setFireSpread(), applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex() (+5 more)

### Community 116 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 117 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 118 - "blocs.js"
Cohesion: 0.16
Nodes (19): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+11 more)

### Community 119 - "WeaponFX"
Cohesion: 0.18
Nodes (7): thrown, bindWeaponFX(), FOAM, LOYAL, rnd(), STEEL, WeaponFX

### Community 122 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 123 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 124 - "Experience"
Cohesion: 0.16
Nodes (5): Experience, newSeed(), pointsToNext(), makeManager(), seeded()

### Community 125 - "isSolid"
Cohesion: 0.13
Nodes (10): orbTexture(), XpOrbs, isSolid(), st(), st(), keyAt(), key(), st() (+2 more)

### Community 126 - "shellBoxes.js"
Cohesion: 0.18
Nodes (10): shellPixel(), bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd() (+2 more)

### Community 127 - "IoannaGenerator.js"
Cohesion: 0.12
Nodes (16): ARRIVAL_PORTAL, B(), biomeAngle(), clamp01(), FEATURES, GROUND, IOANNA_BIOME_NAMES_FR, IOANNA_LOOT_TABLES (+8 more)

### Community 128 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 129 - "keybinds.js"
Cohesion: 0.16
Nodes (11): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+3 more)

### Community 130 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 131 - "frame"
Cohesion: 0.12
Nodes (8): frame(), openWorld(), quitToTitle(), save(), travel(), updateFog(), updateNightVision(), Preparation

### Community 132 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 133 - "PassageFX"
Cohesion: 0.24
Nodes (3): orbGeometry(), PassageFX, rnd()

### Community 135 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 136 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 137 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 138 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 139 - "ioanna.js"
Cohesion: 0.16
Nodes (13): EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt(), socleNum() (+5 more)

### Community 141 - ".step"
Cohesion: 0.14
Nodes (6): createHighlight(), outlineBoxes(), outlineGeometry(), pointInBoxes(), unionBox(), soulColumnDepth()

### Community 142 - "Vitals"
Cohesion: 0.23
Nodes (5): Vitals, makePlayer(), makeManager(), makeWorld(), player()

### Community 143 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 144 - "faune.js"
Cohesion: 0.18
Nodes (14): ENTITY_TICKERS, climateOf(), pickVariant(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 147 - "BookScreen"
Cohesion: 0.28
Nodes (4): BookScreen, leatherTexture(), paperTexture(), rng()

### Community 148 - "rampes.js"
Cohesion: 0.18
Nodes (11): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+3 more)

### Community 149 - "WeatherState"
Cohesion: 0.15
Nodes (3): WeatherState, Bolt, createPrecipLayer()

### Community 151 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 152 - "elise-ville.test.js"
Cohesion: 0.17
Nodes (12): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+4 more)

### Community 153 - ".update"
Cohesion: 0.32
Nodes (5): clamp(), Frissons, rand(), smooth(), threatLevel()

### Community 154 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 155 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 157 - "texTile"
Cohesion: 0.24
Nodes (6): clamp01(), lum(), rng(), texTile(), Tile, W()

### Community 158 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 159 - "grain"
Cohesion: 0.23
Nodes (8): Atlas, fletrisseur(), gelisoufre(), golem_cuivre(), grain(), paintedBox(), prepare(), sampleFace()

### Community 160 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 161 - "Fishing"
Cohesion: 0.24
Nodes (3): biteDelay(), Fishing, isWaterNum()

### Community 162 - "iconURL"
Cohesion: 0.35
Nodes (9): bannerSig(), iconCanvas(), iconURL(), cache, canvas32(), stackIconCanvas(), stackIconSig(), stackIconURL() (+1 more)

### Community 167 - "weatherSounds.js"
Cohesion: 0.36
Nodes (4): patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 170 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 172 - "seeds"
Cohesion: 0.33
Nodes (9): crystalline(), facets(), nearest(), nuggets(), reefStone(), seeds(), torus(), wrapD() (+1 more)

### Community 173 - "logWoods.js"
Cohesion: 0.33
Nodes (8): BARK, entryFor(), INDEX, LOG_WOODS, logIndexOf(), logKind(), logVariant(), STYLE_OF

### Community 181 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1835 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `morts-vivants.js`, `getItem`, `mesher.js`, `EntityManager.js`, `audio.test.js`, `Player.js`, `potions-lot10.test.js`, `events.js`, `blockDecor.js`, `TerrainGenerator.js`, `portalOpening.js`, `blockAnimations.test.js`, `WorldStorage.js`, `crafting.js`, `attelage.test.js`, `voltite.js`, `rampes.js`, `structures/index.js`, `items/icons.js`, `blockReader.js`, `ai-merveilles.js`, `PlayerView.js`, `merveilles.js`, `models.js`, `blocks-behaviors.js`, `railing.js`, `Vehicle.js`, `iconURL`, `InventoryScreen.js`, `IoannaFX`, `mannequins.js`, `NetherGenerator.js`, `minimap.test.js`, `simulation-hooks.js`, `workbenchAnimations.js`, `mobilier.js`, `logWoods.js`, `citadelle.js`, `trees.js`, `asie.test.js`, `stations.js`, `voltite-machines.js`, `bannerPatterns.js`, `heldItem.js`, `withState`, `profondeurs.js`, `chestAnimations.js`, `AchievementsView.js`, `stationAnimations.js`, `passage.js`, `attelage.js`, `particles.js`, `hammerSmash.js`, `fire.js`, `biomes.test.js`, `PoleSlideFX`, `blockTextures.js`, `portal.js`, `ItemEntity.js`, `treeFall.js`, `illageois.js`, `explosifs.test.js`, `fonctionnels.js`, `blocs.js`, `shellBoxes.js`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.017055048969942588 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `Mob.js`, `morts-vivants.js`, `getItem`, `mesher.js`, `main.js`, `EntityManager.js`, `audio.test.js`, `Player.js`, `potions-lot10.test.js`, `events.js`, `ioanna.js`, `TerrainGenerator.js`, `portalOpening.js`, `blockAnimations.test.js`, `crafting.js`, `attelage.test.js`, `voltite.js`, `structures/index.js`, `blockReader.js`, `elise-ville.test.js`, `enchantTable.js`, `merveilles.js`, `NetherGenerator.js`, `blocks-behaviors.js`, `potionEffects.js`, `railing.js`, `minimap.test.js`, `simulation-hooks.js`, `citadelle.js`, `trees.js`, `asie.test.js`, `voltite-machines.js`, `asie.js`, `profondeurs.js`, `chestAnimations.js`, `passage.js`, `particles.js`, `bubble-columns.test.js`, `fire.js`, `biomes.test.js`, `EliseGenerator.js`, `portal.js`, `EliseCity.js`, `treeFall.js`, `illageois.js`, `explosifs.test.js`, `blocs.js`, `IoannaGenerator.js`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03410796853419804 - nodes in this community are weakly interconnected._
- **Why does `three` connect `getItem` to `Mob.js`, `blocks.js`, `armorModel.js`, `DayCycle.js`, `main.js`, `EntityManager.js`, `audio.test.js`, `Player.js`, `blockDecor.js`, `events.js`, `potions-lot10.test.js`, `portalOpening.js`, `blockAnimations.test.js`, `crafting.js`, `attelage.test.js`, `PlayerView.js`, `enchantTable.js`, `models.js`, `IoannaFX`, `InventoryScreen.js`, `explosionFX.js`, `mannequins.js`, `PostFX`, `workbenchAnimations.js`, `discFX.js`, `PotionFX`, `harness.js`, `beaconBeams.js`, `stations.js`, `AvatarPreview.js`, `bannerPatterns.js`, `heldItem.js`, `trident.js`, `chestAnimations.js`, `TerrainMaterial.js`, `stationAnimations.js`, `attelage.js`, `particles.js`, `hammerSmash.js`, `PoleSlideFX`, `frissons.js`, `ItemEntity.js`, `treeFall.js`, `explosifs.test.js`, `package.json`, `shellBoxes.js`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._