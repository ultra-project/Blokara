# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 297 files · ~641,875 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4654 nodes · 13290 edges · 153 communities (115 shown, 38 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 680 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0a274254`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- withState
- Player.js
- synth.js
- blocks.js
- Mob.js
- three
- getItem
- main.js
- audio.test.js
- EntityManager
- TerrainGenerator.js
- blockIndex
- mesher.js
- EntityManager.js
- ParticleSystem
- crafting.js
- Vehicle.js
- portalOpening.js
- voltite.js
- Goal
- items/icons.js
- PlayerView.js
- hash2D
- events.js
- LucineGoal
- enchantTable.js
- mulberry32
- Keybinds
- mobilier.js
- AvatarPreview.js
- models.js
- InventoryScreen
- chestAnimations.js
- blocks-behaviors.js
- voltite-machines.js
- Menus.js
- trees.js
- ai.js
- vnoise
- t
- workbenchAnimations.js
- introWater.js
- rgb
- beaconBeams.js
- findGround
- blockAnimations.js
- TreeFalls
- NetherGenerator
- merveilles.js
- treeFall.js
- Hud.js
- asie.js
- structures/index.js
- Simulation
- pages.yml
- Blokara
- explosionFX.js
- PlayerView
- Player
- steps
- balise.js
- fire.js
- blocs.test.js
- commerce.js
- PoleSlideFX
- offline.js
- Mob
- LightEngine
- EliseGenerator.js
- mul
- InventoryScreen.js
- illageois.js
- profondeurs.js
- Options.js
- ChestAnimations
- music.js
- fonctionnels.js
- flowerSprites.js
- Quality.js
- attelage.js
- package.json
- CopperGolemGoal
- headPainter
- blockDecor.js
- EliseCity.js
- EliseGenerator
- harness.js
- itemName
- enchanting.js
- stations.js
- morts-vivants.js
- portal.js
- spritePixels
- TerrainMaterial.js
- DayCycle.js
- AvoidPlayerGoal
- ai-merveilles.js
- BlockReader
- BookScreen
- pyramid.js
- ChunkWriter
- faune.js
- Experience
- WorldStorage
- mix
- commands.js
- surroundings.js
- ItemEntity.js
- particles.js
- steps
- Throwables
- heldItem.js
- WorldMap
- NetherGenerator.js
- .simulate
- glow
- .damage
- .updateActions
- .constructor
- elise-ville.test.js
- NetherStructures
- FletriGoal
- Arrow
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- Minimap
- WorkerPool
- EatGrassGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- .sample
- StriderGoal
- Atlas
- enchantFX.js
- .cityColumn
- .landmarkColumn
- hexRgb
- ParticlePool
- .updateTarget
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `rnd()` - 111 edges
5. `withState()` - 106 edges
6. `getItem()` - 100 edges
7. `BLOCK` - 100 edges
8. `BLOCK_DEFS` - 100 edges
9. `noise()` - 93 edges
10. `vnoise()` - 93 edges

## Surprising Connections (you probably didn't know these)
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (153 total, 38 thin omitted)

### Community 0 - "withState"
Cohesion: 0.03
Nodes (105): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), cauldronUse() (+97 more)

### Community 1 - "Player.js"
Cohesion: 0.04
Nodes (77): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace(), fuelValue() (+69 more)

### Community 2 - "synth.js"
Cohesion: 0.11
Nodes (106): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, beaconActivateSound() (+98 more)

### Community 3 - "blocks.js"
Cohesion: 0.05
Nodes (65): bindBlockAnimations(), createWaterMaterial(), decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk() (+57 more)

### Community 4 - "Mob.js"
Cohesion: 0.03
Nodes (45): Faune marine, Faune réelle, ChaseGoal, ExplodeGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE (+37 more)

### Community 5 - "three"
Cohesion: 0.03
Nodes (67): three, GoalSelector, aimFireball(), Fireball, LARGE_FIREBALL, PAPER_BALL, SMALL_FIREBALL, BARTER (+59 more)

### Community 6 - "getItem"
Cohesion: 0.06
Nodes (57): canSaddle(), SPECIES, VARIANTS, useItem(), clearSkulls(), clearShots(), arrowPayload(), arrowSlot() (+49 more)

### Community 7 - "main.js"
Cohesion: 0.02
Nodes (81): beaconBeams, BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat (+73 more)

### Community 8 - "audio.test.js"
Cohesion: 0.04
Nodes (38): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+30 more)

### Community 9 - "EntityManager"
Cohesion: 0.05
Nodes (17): directionText(), EntityManager, rollBarter(), rollCounsel(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize() (+9 more)

### Community 10 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (65): runCommand(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, MAX_BAMBOO_HEIGHT, BLOCK_STYLE (+57 more)

### Community 11 - "blockIndex"
Cohesion: 0.06
Nodes (39): BlockEntities, CONTAINER_TYPES, setMachineBlockEntities(), pointInBoxes(), collisionBoxes(), useBlock(), BASES, isSolid() (+31 more)

### Community 12 - "mesher.js"
Cohesion: 0.04
Nodes (80): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BARREL_AXIS (+72 more)

### Community 13 - "EntityManager.js"
Cohesion: 0.05
Nodes (65): extraOf(), rayBox(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns() (+57 more)

### Community 15 - "crafting.js"
Cohesion: 0.04
Nodes (27): VERDICT, blockDrops(), breakTime(), canHarvest(), findRecipe(), harvestDrops(), isShearable(), loot (+19 more)

### Community 16 - "Vehicle.js"
Cohesion: 0.05
Nodes (25): Body, TICK, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite (+17 more)

### Community 17 - "portalOpening.js"
Cohesion: 0.08
Nodes (29): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+21 more)

### Community 18 - "voltite.js"
Cohesion: 0.08
Nodes (56): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+48 more)

### Community 19 - "Goal"
Cohesion: 0.04
Nodes (10): Élise : des raisons d'y aller, BarterGoal, BossGoal, BreedGoal, CounselGoal, FollowParentGoal, Goal, IdleLookGoal (+2 more)

### Community 20 - "items/icons.js"
Cohesion: 0.07
Nodes (53): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+45 more)

### Community 21 - "PlayerView.js"
Cohesion: 0.07
Nodes (47): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+39 more)

### Community 22 - "hash2D"
Cohesion: 0.05
Nodes (47): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+39 more)

### Community 23 - "events.js"
Cohesion: 0.07
Nodes (36): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), BOOK_PAGES (+28 more)

### Community 24 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 25 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+24 more)

### Community 26 - "mulberry32"
Cohesion: 0.14
Nodes (41): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+33 more)

### Community 27 - "Keybinds"
Cohesion: 0.08
Nodes (13): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+5 more)

### Community 28 - "mobilier.js"
Cohesion: 0.06
Nodes (32): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+24 more)

### Community 29 - "AvatarPreview.js"
Cohesion: 0.09
Nodes (25): warmModelTypes(), ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), placeInHand(), addGlint() (+17 more)

### Community 30 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 31 - "InventoryScreen"
Cohesion: 0.12
Nodes (8): countBookshelves(), fitsSlot(), beaconPyramid(), InventoryScreen, loadList(), same(), saveList(), stackSig()

### Community 32 - "chestAnimations.js"
Cohesion: 0.09
Nodes (33): terrainGeometry(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING (+25 more)

### Community 33 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (33): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+25 more)

### Community 34 - "voltite-machines.js"
Cohesion: 0.08
Nodes (33): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+25 more)

### Community 35 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 36 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 37 - "ai.js"
Cohesion: 0.09
Nodes (25): FUGITIVE_REST, FUGITIVE_RUN, heightOf(), SlimeGoal, widthOf(), ARROW_GRAVITY, ARROW_SPEED, FORWARD (+17 more)

### Community 38 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 39 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), LANGS, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 40 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (18): buildHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle() (+10 more)

### Community 41 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 42 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 43 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 44 - "findGround"
Cohesion: 0.07
Nodes (16): findGround(), FollowOwnerGoal, SeekShadeGoal, WanderGoal, canStandAt(), DIG_CHANCE, isMovable(), MOVABLE (+8 more)

### Community 45 - "blockAnimations.js"
Cohesion: 0.11
Nodes (15): animatable(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key(), LAND_TIME (+7 more)

### Community 46 - "TreeFalls"
Cohesion: 0.15
Nodes (6): getTerrainMaterial(), octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 47 - "NetherGenerator"
Cohesion: 0.12
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 48 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 49 - "treeFall.js"
Cohesion: 0.09
Nodes (26): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+18 more)

### Community 50 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 51 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 52 - "structures/index.js"
Cohesion: 0.10
Nodes (29): KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, PYRAMID_EXTENT, PYRAMID_REGION, nearVillage(), planQuarry() (+21 more)

### Community 53 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 54 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 55 - "Blokara"
Cohesion: 0.07
Nodes (22): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+14 more)

### Community 56 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 57 - "PlayerView"
Cohesion: 0.15
Nodes (8): tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow(), stringVibration()

### Community 58 - "Player"
Cohesion: 0.12
Nodes (3): hugPoint(), slideVelocity(), Player

### Community 59 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 60 - "balise.js"
Cohesion: 0.13
Nodes (24): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+16 more)

### Community 61 - "fire.js"
Cohesion: 0.15
Nodes (23): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 62 - "blocs.test.js"
Cohesion: 0.12
Nodes (20): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+12 more)

### Community 63 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 64 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 65 - "offline.js"
Cohesion: 0.19
Nodes (17): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+9 more)

### Community 68 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 69 - "EliseGenerator.js"
Cohesion: 0.10
Nodes (20): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+12 more)

### Community 70 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 71 - "InventoryScreen.js"
Cohesion: 0.18
Nodes (19): PAYMENTS, SECONDARY, FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle() (+11 more)

### Community 72 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 73 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 74 - "Options.js"
Cohesion: 0.15
Nodes (10): lang, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 75 - "ChestAnimations"
Cohesion: 0.16
Nodes (4): disposeHeldItem(), animatedContainer(), ChestAnimations, chestStyle()

### Community 76 - "music.js"
Cohesion: 0.16
Nodes (20): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+12 more)

### Community 77 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 78 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 79 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 80 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 81 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 82 - "CopperGolemGoal"
Cohesion: 0.16
Nodes (6): chestsAround(), CopperGolemGoal, insertInto(), isCopperChest(), isTargetChest(), roomFor()

### Community 83 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 84 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 85 - "EliseCity.js"
Cohesion: 0.19
Nodes (18): AWNINGS, blockColumn(), boxColumn(), courtyard(), FACADES, FLOWERS, GLASS, haussBuilding() (+10 more)

### Community 87 - "harness.js"
Cohesion: 0.15
Nodes (14): BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER, LEATHER_DARK (+6 more)

### Community 88 - "itemName"
Cohesion: 0.24
Nodes (10): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+2 more)

### Community 89 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 90 - "stations.js"
Cohesion: 0.19
Nodes (16): ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult(), isStone() (+8 more)

### Community 91 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 92 - "portal.js"
Cohesion: 0.20
Nodes (17): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+9 more)

### Community 93 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 94 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 95 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 96 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 97 - "ai-merveilles.js"
Cohesion: 0.12
Nodes (16): BLUE_SKULL_CHANCE, canAbsorb(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY, FLETRI_DASH_TICKS, FLETRI_REGEN_EVERY (+8 more)

### Community 99 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 100 - "pyramid.js"
Cohesion: 0.17
Nodes (14): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+6 more)

### Community 102 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 103 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 104 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 105 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 106 - "commands.js"
Cohesion: 0.16
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+5 more)

### Community 108 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 109 - "ItemEntity.js"
Cohesion: 0.20
Nodes (6): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2()

### Community 110 - "particles.js"
Cohesion: 0.23
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, rnd(), WaterfallFX

### Community 111 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 112 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 113 - "heldItem.js"
Cohesion: 0.23
Nodes (12): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+4 more)

### Community 116 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 118 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 122 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 128 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 137 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 139 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 140 - ".cityColumn"
Cohesion: 0.33
Nodes (5): districtOf(), floorDiv(), isBoulevard(), streetColumn(), plotsOf()

### Community 145 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1392 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `withState`, `Player.js`, `Mob.js`, `three`, `getItem`, `main.js`, `audio.test.js`, `TerrainGenerator.js`, `blockIndex`, `mesher.js`, `EntityManager.js`, `crafting.js`, `Vehicle.js`, `portalOpening.js`, `voltite.js`, `hash2D`, `events.js`, `enchantTable.js`, `mulberry32`, `chestAnimations.js`, `blocks-behaviors.js`, `voltite-machines.js`, `trees.js`, `ai.js`, `findGround`, `merveilles.js`, `treeFall.js`, `asie.js`, `structures/index.js`, `fire.js`, `blocs.test.js`, `EliseGenerator.js`, `illageois.js`, `profondeurs.js`, `EliseCity.js`, `enchanting.js`, `morts-vivants.js`, `portal.js`, `pyramid.js`, `NetherGenerator.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `withState` be split into smaller, more focused modules?**
  _Cohesion score 0.02724603640634175 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `.lightAt`, `audio.test.js`, `.emitAmbient`, `particles.js`, `hexRgb`, `ParticlePool`, `portalOpening.js`, `.itemArc`, `.jelly`, `enchantTable.js`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `Player.js` be split into smaller, more focused modules?**
  _Cohesion score 0.035507985049269455 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `blocks.js` to `withState`, `Player.js`, `getItem`, `audio.test.js`, `TerrainGenerator.js`, `blockIndex`, `mesher.js`, `EntityManager.js`, `crafting.js`, `Vehicle.js`, `portalOpening.js`, `voltite.js`, `items/icons.js`, `PlayerView.js`, `hash2D`, `events.js`, `mulberry32`, `mobilier.js`, `models.js`, `chestAnimations.js`, `blocks-behaviors.js`, `voltite-machines.js`, `trees.js`, `ai.js`, `t`, `workbenchAnimations.js`, `blockAnimations.js`, `merveilles.js`, `treeFall.js`, `balise.js`, `fire.js`, `blocs.test.js`, `PoleSlideFX`, `illageois.js`, `profondeurs.js`, `fonctionnels.js`, `attelage.js`, `blockDecor.js`, `enchanting.js`, `stations.js`, `morts-vivants.js`, `portal.js`, `ai-merveilles.js`, `pyramid.js`, `ItemEntity.js`, `particles.js`, `heldItem.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._