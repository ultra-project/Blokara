# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 303 files · ~651,614 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4735 nodes · 13512 edges · 160 communities (125 shown, 35 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 682 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `11342de4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EntityManager.js
- ai.js
- BLOCK
- withState
- synth.js
- survie.test.js
- main.js
- audio.test.js
- EntityManager
- blocks.js
- Player.js
- simulation-hooks.js
- Mob.js
- ParticleSystem
- TerrainGenerator.js
- mesher.js
- behaviors.js
- fonctionnels.test.js
- portalOpening.js
- ai-merveilles.js
- items/icons.js
- EliseGenerator.js
- blockReader.js
- blockIndex
- AchievementsView.js
- BlockReader
- chestAnimations.js
- trees.js
- BLOCK_DEFS
- models.js
- blocks-behaviors.js
- InventoryScreen
- citadelle.js
- Vehicle.js
- t
- vnoise
- introWater.js
- structures/index.js
- rgb
- findGround
- merveilles.js
- InventoryScreen.js
- Hud.js
- Menus.js
- NetherGenerator
- Simulation
- pages.yml
- FugitiveGoal
- keybinds.js
- EliseGenerator
- balise.js
- PlayerView
- PlayerView.js
- blocs.test.js
- ChunkWriter
- steps
- fire.js
- TreeFalls
- commerce.js
- AvatarPreview.js
- PoleSlideFX
- Blokara
- EnchantTables
- offline.js
- ItemEntity.js
- World.js
- LightEngine
- mul
- abattage.js
- illageois.js
- portal.js
- profondeurs.js
- Quality.js
- Player
- weaponAnim.js
- BeaconBeams
- BlockAnimations
- music.js
- sacs-livres.test.js
- flowerSprites.js
- Options.js
- Fireball
- Mob
- attelage.js
- enchantTable.js
- package.json
- three
- headPainter
- stations.js
- shellBoxes.js
- workbenchAnimations.js
- pyramid.js
- morts-vivants.js
- iconURL
- spritePixels
- DayCycle.js
- TerrainGenerator
- harness.js
- blockDecor.js
- WorkbenchAnimations
- asie.js
- faune.js
- commands.js
- Experience
- Vitals
- blockAnimations.test.js
- buildChunkMesh
- village.js
- mix
- Keybinds
- heldItem.js
- surroundings.js
- beaconBeams.js
- TradeScreen.js
- .damage
- WorldStorage
- particles.js
- steps
- Throwables
- WorldMap
- NetherGenerator.js
- glow
- isLiquid
- isSolid
- .constructor
- bowModel.js
- treeFall.js
- LucineGoal
- ItemPreview
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- Minimap
- water.test.js
- WorkerPool
- FollowPartnerGoal
- .simulate
- TemptGoal
- Atlas
- XpOrbs
- getTerrainMaterial
- .render
- enchantFX.test.js
- hexRgb
- ParticlePool
- Sheet
- .updateTarget
- Stats
- at
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `rnd()` - 111 edges
5. `withState()` - 110 edges
6. `BLOCK_DEFS` - 104 edges
7. `BLOCK` - 101 edges
8. `getItem()` - 100 edges
9. `noise()` - 95 edges
10. `bindSoundEvents()` - 94 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (160 total, 35 thin omitted)

### Community 0 - "EntityManager.js"
Cohesion: 0.03
Nodes (112): extraOf(), canMergeStacks(), mergeStacks(), BARTER, COUNSEL, rollCounsel(), rollLoot(), MODEL_TYPES (+104 more)

### Community 1 - "ai.js"
Cohesion: 0.02
Nodes (33): airBox(), BarterGoal, BreedGoal, CounselGoal, EatGrassGoal, floorBelow(), FollowParentGoal, FUGITIVE_REST (+25 more)

### Community 2 - "BLOCK"
Cohesion: 0.05
Nodes (82): canSaddle(), LOOT, VERDICT, animateModel(), buildModel(), disposeModel(), SPECIES, VARIANTS (+74 more)

### Community 3 - "withState"
Cohesion: 0.04
Nodes (98): fuelValue(), addToCampfire(), hydrateTick(), AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS (+90 more)

### Community 4 - "synth.js"
Cohesion: 0.10
Nodes (108): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, beaconActivateSound() (+100 more)

### Community 5 - "survie.test.js"
Cohesion: 0.04
Nodes (65): SEEDS, BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit() (+57 more)

### Community 6 - "main.js"
Cohesion: 0.02
Nodes (84): removeAchievements(), achievements, achToast, beaconBeams, BIOME_NAMES, blockAnims, blockDecor, blockEntities (+76 more)

### Community 7 - "audio.test.js"
Cohesion: 0.04
Nodes (38): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+30 more)

### Community 8 - "EntityManager"
Cohesion: 0.04
Nodes (20): carryItems(), setAbsorbed(), sulfurKind(), directionText(), EntityManager, rayBox(), rollBarter(), rollVerdict() (+12 more)

### Community 9 - "blocks.js"
Cohesion: 0.05
Nodes (53): runCommand(), MAX_BAMBOO_HEIGHT, doubleChest(), decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk() (+45 more)

### Community 10 - "Player.js"
Cohesion: 0.03
Nodes (35): blockDrops(), breakTime(), canHarvest(), harvestDrops(), loot, TIER_LEVEL, trim(), armorEnchantReduction() (+27 more)

### Community 11 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (62): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+54 more)

### Community 12 - "Mob.js"
Cohesion: 0.03
Nodes (34): ChaseGoal, ExplodeGoal, GoalSelector, ConjureGoal, VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN (+26 more)

### Community 14 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (66): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+58 more)

### Community 15 - "mesher.js"
Cohesion: 0.04
Nodes (68): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BEACON_CORE_VARIANT (+60 more)

### Community 16 - "behaviors.js"
Cohesion: 0.05
Nodes (49): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+41 more)

### Community 17 - "fonctionnels.test.js"
Cohesion: 0.05
Nodes (42): lookFacing(), smeltResult(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop() (+34 more)

### Community 18 - "portalOpening.js"
Cohesion: 0.09
Nodes (28): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+20 more)

### Community 19 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (25): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+17 more)

### Community 20 - "items/icons.js"
Cohesion: 0.07
Nodes (55): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+47 more)

### Community 21 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (52): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf(), DISTRICTS (+44 more)

### Community 22 - "blockReader.js"
Cohesion: 0.06
Nodes (35): aimArrow(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA (+27 more)

### Community 23 - "blockIndex"
Cohesion: 0.11
Nodes (18): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), World, makeWorld(), flatWorld() (+10 more)

### Community 24 - "AchievementsView.js"
Cohesion: 0.08
Nodes (21): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+13 more)

### Community 25 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 26 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 27 - "trees.js"
Cohesion: 0.10
Nodes (42): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), acacia(), acajou() (+34 more)

### Community 28 - "BLOCK_DEFS"
Cohesion: 0.08
Nodes (31): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), ARCHEO (+23 more)

### Community 29 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 30 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (37): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+29 more)

### Community 31 - "InventoryScreen"
Cohesion: 0.12
Nodes (7): fitsSlot(), InventoryScreen, keepContents(), loadList(), same(), saveList(), stackSig()

### Community 32 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 33 - "Vehicle.js"
Cohesion: 0.08
Nodes (15): IS_WATER, Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS (+7 more)

### Community 34 - "t"
Cohesion: 0.09
Nodes (14): NAME_CHARS, TITLE_CHARS, blockName(), lang, nav, t(), BookScreen, leatherTexture() (+6 more)

### Community 35 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 36 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 37 - "structures/index.js"
Cohesion: 0.12
Nodes (33): mulberry32(), int(), regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, planBastion() (+25 more)

### Community 38 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 39 - "findGround"
Cohesion: 0.08
Nodes (15): findGround(), FollowOwnerGoal, SeekShadeGoal, WanderGoal, canStandAt(), DIG_CHANCE, isMovable(), MOVABLE (+7 more)

### Community 40 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 41 - "InventoryScreen.js"
Cohesion: 0.13
Nodes (28): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+20 more)

### Community 42 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 43 - "Menus.js"
Cohesion: 0.12
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 44 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 45 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 46 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 47 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 48 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 49 - "EliseGenerator"
Cohesion: 0.12
Nodes (7): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), get(), topY()

### Community 50 - "balise.js"
Cohesion: 0.11
Nodes (28): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+20 more)

### Community 51 - "PlayerView"
Cohesion: 0.15
Nodes (7): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow(), stringVibration()

### Community 52 - "PlayerView.js"
Cohesion: 0.08
Nodes (27): BOW_FULL, CROSSBOW_LOAD, ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), _a (+19 more)

### Community 53 - "blocs.test.js"
Cohesion: 0.11
Nodes (22): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+14 more)

### Community 54 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 55 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 56 - "fire.js"
Cohesion: 0.15
Nodes (23): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+15 more)

### Community 57 - "TreeFalls"
Cohesion: 0.19
Nodes (4): octant(), octantGeometry(), rnd(), TreeFalls

### Community 58 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 59 - "AvatarPreview.js"
Cohesion: 0.17
Nodes (17): warmModelTypes(), buildHeldItem(), disposeHeldItem(), placeInHand(), glintWarmObject(), guardShaders(), ready(), keep (+9 more)

### Community 60 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 61 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 62 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 63 - "offline.js"
Cohesion: 0.19
Nodes (17): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+9 more)

### Community 64 - "ItemEntity.js"
Cohesion: 0.13
Nodes (13): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), tintHeldItem(), addGlint() (+5 more)

### Community 66 - "World.js"
Cohesion: 0.13
Nodes (17): createWaterMaterial(), createGenerator(), DIMENSIONS, getDimension(), DX, DY, DZ, EDGE_XM (+9 more)

### Community 67 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 68 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 69 - "abattage.js"
Cohesion: 0.14
Nodes (16): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+8 more)

### Community 70 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 71 - "portal.js"
Cohesion: 0.17
Nodes (19): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+11 more)

### Community 72 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 73 - "Quality.js"
Cohesion: 0.17
Nodes (14): applyQuality(), applyRenderDistance(), debugLines(), options, qualityLevel(), detectLevel(), levelById(), levelIndex() (+6 more)

### Community 75 - "weaponAnim.js"
Cohesion: 0.16
Nodes (17): CAM, COMBO_WINDOW, drawCurve(), FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack() (+9 more)

### Community 76 - "BeaconBeams"
Cohesion: 0.21
Nodes (5): BeaconBeams, beamMaterial(), easeIn(), frameMaterial(), rnd()

### Community 77 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 78 - "music.js"
Cohesion: 0.16
Nodes (20): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+12 more)

### Community 79 - "sacs-livres.test.js"
Cohesion: 0.22
Nodes (16): BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight() (+8 more)

### Community 80 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 81 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 82 - "Fireball"
Cohesion: 0.13
Nodes (3): Arrow, aimFireball(), Fireball

### Community 84 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 85 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 86 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 87 - "three"
Cohesion: 0.16
Nodes (10): three, Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+2 more)

### Community 88 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 89 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 90 - "shellBoxes.js"
Cohesion: 0.18
Nodes (10): shellPixel(), bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd() (+2 more)

### Community 91 - "workbenchAnimations.js"
Cohesion: 0.14
Nodes (15): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes() (+7 more)

### Community 92 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 93 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 94 - "iconURL"
Cohesion: 0.24
Nodes (10): bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL(), escapeHtml() (+2 more)

### Community 95 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 96 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 97 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 98 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 99 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 101 - "asie.js"
Cohesion: 0.17
Nodes (15): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+7 more)

### Community 102 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 103 - "commands.js"
Cohesion: 0.15
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+6 more)

### Community 104 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 105 - "Vitals"
Cohesion: 0.23
Nodes (3): Vitals, makePlayer(), player()

### Community 106 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 107 - "buildChunkMesh"
Cohesion: 0.26
Nodes (16): meshOne(), buildTreeMesh(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner() (+8 more)

### Community 108 - "village.js"
Cohesion: 0.17
Nodes (13): TILES, door(), farm(), lamp(), planVillage(), plaza(), road(), stairs() (+5 more)

### Community 109 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 111 - "heldItem.js"
Cohesion: 0.20
Nodes (14): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+6 more)

### Community 114 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 115 - "beaconBeams.js"
Cohesion: 0.15
Nodes (13): litBeacons(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT, CUBE, easeOut() (+5 more)

### Community 116 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 118 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 119 - "particles.js"
Cohesion: 0.23
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, rnd(), WaterfallFX

### Community 120 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 121 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 123 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 124 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 125 - "isLiquid"
Cohesion: 0.27
Nodes (4): pointInBoxes(), rayBox(), raycastVoxels(), isLiquid()

### Community 126 - "isSolid"
Cohesion: 0.21
Nodes (8): isSolid(), st(), st(), keyAt(), key(), st(), key(), st()

### Community 128 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 129 - "treeFall.js"
Cohesion: 0.18
Nodes (10): CREAK_TIME, FELL_DISTANCE, MAX_ANGLE, MAX_FALLS, MAX_FRAGMENTS, REST_TIME, SHATTER_SPREAD, SHRINK_TIME (+2 more)

### Community 134 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 137 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 143 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 148 - "enchantFX.test.js"
Cohesion: 0.40
Nodes (5): BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

### Community 152 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 154 - "at"
Cohesion: 0.50
Nodes (4): at(), census(), chunk(), key()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1413 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ParticleSystem` connect `ParticleSystem` to `.lightAt`, `audio.test.js`, `.emitAmbient`, `portalOpening.js`, `enchantFX.test.js`, `hexRgb`, `ParticlePool`, `particles.js`, `.itemArc`, `.jelly`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.028366000196986114 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `EntityManager.js`, `treeFall.js`, `BLOCK`, `withState`, `survie.test.js`, `audio.test.js`, `blocks.js`, `Player.js`, `simulation-hooks.js`, `TerrainGenerator.js`, `mesher.js`, `behaviors.js`, `fonctionnels.test.js`, `portalOpening.js`, `ai-merveilles.js`, `items/icons.js`, `blockReader.js`, `AchievementsView.js`, `chestAnimations.js`, `trees.js`, `models.js`, `blocks-behaviors.js`, `citadelle.js`, `Vehicle.js`, `t`, `merveilles.js`, `InventoryScreen.js`, `balise.js`, `PlayerView.js`, `blocs.test.js`, `fire.js`, `PoleSlideFX`, `ItemEntity.js`, `World.js`, `abattage.js`, `illageois.js`, `portal.js`, `profondeurs.js`, `attelage.js`, `stations.js`, `shellBoxes.js`, `workbenchAnimations.js`, `pyramid.js`, `morts-vivants.js`, `blockDecor.js`, `blockAnimations.test.js`, `heldItem.js`, `particles.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `ai.js` be split into smaller, more focused modules?**
  _Cohesion score 0.022112494632889654 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `EntityManager.js`, `ai.js`, `treeFall.js`, `withState`, `survie.test.js`, `main.js`, `audio.test.js`, `blocks.js`, `Player.js`, `simulation-hooks.js`, `Mob.js`, `water.test.js`, `TerrainGenerator.js`, `mesher.js`, `behaviors.js`, `fonctionnels.test.js`, `portalOpening.js`, `enchantFX.test.js`, `EliseGenerator.js`, `blockReader.js`, `trees.js`, `BLOCK_DEFS`, `blocks-behaviors.js`, `citadelle.js`, `structures/index.js`, `findGround`, `merveilles.js`, `InventoryScreen.js`, `blocs.test.js`, `fire.js`, `World.js`, `abattage.js`, `illageois.js`, `portal.js`, `profondeurs.js`, `enchantTable.js`, `pyramid.js`, `morts-vivants.js`, `asie.js`, `blockAnimations.test.js`, `village.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._