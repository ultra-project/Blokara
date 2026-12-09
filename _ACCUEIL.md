# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 290 files · ~610,208 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4409 nodes · 12553 edges · 137 communities (114 shown, 23 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 632 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e4ce3657`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- behaviors.js
- EntityManager.js
- BLOCK
- Player.js
- ParticleSystem
- withState
- synth.js
- three
- main.js
- mesher.js
- InventoryScreen
- EntityManager
- Vehicle.js
- Mob
- hash2D
- portal.js
- crafting.js
- audio/index.js
- ItemEntity.js
- blocks.js
- voltite.js
- items/icons.js
- blocks-behaviors.js
- blockReader.js
- BlockReader
- getItem
- World
- obtention.test.js
- creatures-lot6d.test.js
- citadelle.js
- models.js
- asie.test.js
- voltite-machines.js
- minimap.test.js
- trees.js
- Menus.js
- introWater.js
- offline.js
- t
- Hud.js
- asie.js
- nature.test.js
- structures/index.js
- Keybinds
- Simulation
- pages.yml
- audio.test.js
- treeFall.js
- Player
- TreeFalls
- NetherGenerator
- rgb
- mul
- EliseGenerator
- mobilier.js
- LightEngine
- ChunkWriter
- steps
- vnoise
- chestAnimations.js
- commerce.js
- fire.js
- PoleSlideFX
- Blokara
- BlockAnimations
- EnchantTables
- ambience.js
- attelage.js
- PlayerView.js
- illageois.js
- Options.js
- blocs.js
- fonctionnels.js
- flowerSprites.js
- Quality.js
- ChestAnimations
- heldItem.js
- enchantTable.js
- package.json
- headPainter
- workbenchAnimations.js
- morts-vivants.js
- spritePixels
- Vitals
- TerrainMaterial.js
- DayCycle.js
- pyramid.js
- FugitiveGoal
- Experience
- buildChunkMesh
- weaponAnim.js
- blockDecor.js
- WorkbenchAnimations
- BookScreen
- WorldStorage
- .updateHand
- PlayerView
- world.test.js
- faune.js
- retintAll
- rampes.js
- isLiquid
- surroundings.js
- blockAnimations.test.js
- particles.js
- steps
- glow
- Throwables
- .damage
- Tutorial
- NetherGenerator.js
- .constructor
- bowModel.js
- AvoidPlayerGoal
- GoHomeGoal
- XpOrbs
- PostFX
- Chat
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BlockEntities
- enchantFX.test.js
- Preparation
- .updateTarget
- Stats
- Spring
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh
- equalBytes

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 124 edges
2. `EntityManager` - 118 edges
3. `ParticleSystem` - 104 edges
4. `withState()` - 103 edges
5. `BLOCK` - 97 edges
6. `BLOCK_DEFS` - 94 edges
7. `getItem()` - 93 edges
8. `vnoise()` - 88 edges
9. `rnd()` - 88 edges
10. `noise()` - 82 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (137 total, 23 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.01
Nodes (59): Élise : des raisons d'y aller, airBox(), BarterGoal, BossGoal, BreedGoal, ChaseGoal, CounselGoal, ExplodeGoal (+51 more)

### Community 1 - "behaviors.js"
Cohesion: 0.03
Nodes (93): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), BAMBOO_SOILS (+85 more)

### Community 2 - "EntityManager.js"
Cohesion: 0.04
Nodes (84): findGround(), IS_WATER, extraOf(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS (+76 more)

### Community 3 - "BLOCK"
Cohesion: 0.05
Nodes (68): CONTAINER_TYPES, campfireResult(), stepCampfire(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory() (+60 more)

### Community 4 - "Player.js"
Cohesion: 0.04
Nodes (89): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), SMELT_SECONDS, applicableEnchants() (+81 more)

### Community 5 - "ParticleSystem"
Cohesion: 0.06
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 6 - "withState"
Cohesion: 0.03
Nodes (76): cauldronUse(), stateKeyOf(), withState(), SEA_LEVEL, B, BIOME_NAMES_FR, BIOMES, AMETHYST (+68 more)

### Community 7 - "synth.js"
Cohesion: 0.12
Nodes (93): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+85 more)

### Community 8 - "three"
Cohesion: 0.05
Nodes (65): three, canSaddle(), BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel() (+57 more)

### Community 9 - "main.js"
Cohesion: 0.03
Nodes (79): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen (+71 more)

### Community 10 - "mesher.js"
Cohesion: 0.04
Nodes (68): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BLOCK_BY_KEY_NUM (+60 more)

### Community 11 - "InventoryScreen"
Cohesion: 0.08
Nodes (25): BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight() (+17 more)

### Community 12 - "EntityManager"
Cohesion: 0.05
Nodes (17): carryItems(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), run() (+9 more)

### Community 13 - "Vehicle.js"
Cohesion: 0.05
Nodes (24): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, BOAT_SPEED (+16 more)

### Community 14 - "Mob"
Cohesion: 0.05
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 15 - "hash2D"
Cohesion: 0.06
Nodes (55): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf(), DISTRICTS (+47 more)

### Community 16 - "portal.js"
Cohesion: 0.08
Nodes (30): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+22 more)

### Community 17 - "crafting.js"
Cohesion: 0.05
Nodes (18): tickFurnace(), blockDrops(), breakTime(), canHarvest(), findRecipe(), fuelValue(), harvestDrops(), loot (+10 more)

### Community 18 - "audio/index.js"
Cohesion: 0.06
Nodes (14): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+6 more)

### Community 19 - "ItemEntity.js"
Cohesion: 0.07
Nodes (27): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), ALL_TYPES, applyArmor() (+19 more)

### Community 20 - "blocks.js"
Cohesion: 0.06
Nodes (30): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), ARCHEO, ARCHEO_ITEMS, archeoPick() (+22 more)

### Community 21 - "voltite.js"
Cohesion: 0.07
Nodes (51): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+43 more)

### Community 22 - "items/icons.js"
Cohesion: 0.07
Nodes (49): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+41 more)

### Community 23 - "blocks-behaviors.js"
Cohesion: 0.07
Nodes (42): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+34 more)

### Community 24 - "blockReader.js"
Cohesion: 0.06
Nodes (25): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4 (+17 more)

### Community 25 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 26 - "getItem"
Cohesion: 0.08
Nodes (32): FUGITIVE_RUN, TICK, VERDICT, events, listeners, RECIPES, useItem(), isBottle() (+24 more)

### Community 27 - "World"
Cohesion: 0.11
Nodes (15): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), World, makeWorld(), flatWorld() (+7 more)

### Community 28 - "obtention.test.js"
Cohesion: 0.07
Nodes (31): SHEEP_COLORS, isShearable(), LOOT_BLOCKS, ENCHANTMENTS, randomBook(), BITE_WINDOW, biteDelay(), catchCategory() (+23 more)

### Community 29 - "creatures-lot6d.test.js"
Cohesion: 0.07
Nodes (36): MeleeGoal, GuetteurGoal, GUST_COOLDOWN, HOP_COOLDOWN, isWatched(), lookDir(), SONIC_CHARGE, SONIC_COOLDOWN (+28 more)

### Community 30 - "citadelle.js"
Cohesion: 0.14
Nodes (37): GRAD3, regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony() (+29 more)

### Community 31 - "models.js"
Cohesion: 0.06
Nodes (40): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+32 more)

### Community 32 - "asie.test.js"
Cohesion: 0.06
Nodes (32): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+24 more)

### Community 33 - "voltite-machines.js"
Cohesion: 0.10
Nodes (36): conductorPower(), emitPower(), inputPower(), isConductor(), axisOf(), blockEntities(), bulbTick(), comparatorOutput() (+28 more)

### Community 34 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 35 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 36 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 37 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 38 - "offline.js"
Cohesion: 0.10
Nodes (33): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+25 more)

### Community 39 - "t"
Cohesion: 0.09
Nodes (15): LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), NameTagEditor, SIGN_CHARS (+7 more)

### Community 40 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 41 - "asie.js"
Cohesion: 0.09
Nodes (30): mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine() (+22 more)

### Community 42 - "nature.test.js"
Cohesion: 0.09
Nodes (25): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), sameBase() (+17 more)

### Community 43 - "structures/index.js"
Cohesion: 0.12
Nodes (29): int(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, nearVillage(), planQuarry(), planShaft() (+21 more)

### Community 44 - "Keybinds"
Cohesion: 0.11
Nodes (11): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, createRoot() (+3 more)

### Community 45 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 46 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 47 - "audio.test.js"
Cohesion: 0.09
Nodes (21): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+13 more)

### Community 48 - "treeFall.js"
Cohesion: 0.09
Nodes (25): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+17 more)

### Community 50 - "TreeFalls"
Cohesion: 0.16
Nodes (5): octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 51 - "NetherGenerator"
Cohesion: 0.14
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 52 - "rgb"
Cohesion: 0.12
Nodes (30): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+22 more)

### Community 53 - "mul"
Cohesion: 0.10
Nodes (29): bateau(), boulette_papier(), calmar_luisant(), canard(), clapet(), earOf(), guetteur(), hippocampe() (+21 more)

### Community 54 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 55 - "mobilier.js"
Cohesion: 0.10
Nodes (21): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+13 more)

### Community 56 - "LightEngine"
Cohesion: 0.12
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 57 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 58 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 59 - "vnoise"
Cohesion: 0.09
Nodes (27): arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cochon(), cochonGarrigue(), cochonLaineux() (+19 more)

### Community 60 - "chestAnimations.js"
Cohesion: 0.11
Nodes (23): getTerrainMaterial(), _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 61 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 62 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 63 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 64 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 65 - "BlockAnimations"
Cohesion: 0.18
Nodes (5): animatable(), BlockAnimations, cubeLight(), easeOutBack(), key()

### Community 66 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 67 - "ambience.js"
Cohesion: 0.16
Nodes (18): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+10 more)

### Community 68 - "attelage.js"
Cohesion: 0.14
Nodes (17): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+9 more)

### Community 69 - "PlayerView.js"
Cohesion: 0.09
Nodes (22): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+14 more)

### Community 70 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 71 - "Options.js"
Cohesion: 0.15
Nodes (10): RESERVED, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 72 - "blocs.js"
Cohesion: 0.15
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 73 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 74 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 75 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 76 - "ChestAnimations"
Cohesion: 0.17
Nodes (3): animatedContainer(), barrelFrame(), ChestAnimations

### Community 77 - "heldItem.js"
Cohesion: 0.14
Nodes (18): iconBoxes(), iconCanvas(), iconMask(), isFlatBlockIcon(), MASK_PALETTE, prepareIcon(), blockGeometries(), blockGeos (+10 more)

### Community 78 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 79 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 80 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 81 - "workbenchAnimations.js"
Cohesion: 0.14
Nodes (15): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes() (+7 more)

### Community 82 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 83 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 84 - "Vitals"
Cohesion: 0.18
Nodes (3): Vitals, fakePlayer(), player()

### Community 85 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 86 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 87 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 88 - "FugitiveGoal"
Cohesion: 0.16
Nodes (3): fleeFrom(), FugitiveGoal, PanicGoal

### Community 89 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 90 - "buildChunkMesh"
Cohesion: 0.24
Nodes (17): terrainGeometry(), meshOne(), buildTreeMesh(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt() (+9 more)

### Community 91 - "weaponAnim.js"
Cohesion: 0.23
Nodes (14): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), SWING_KIND, SWING_TIMES (+6 more)

### Community 92 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 94 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 95 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 96 - ".updateHand"
Cohesion: 0.22
Nodes (7): tintArmor(), tintHeldItem(), rummageGrab(), smooth(), holdTremble(), releaseFollow(), stringVibration()

### Community 97 - "PlayerView"
Cohesion: 0.21
Nodes (4): ease(), isRummaged(), PlayerView, drawCurve()

### Community 98 - "world.test.js"
Cohesion: 0.29
Nodes (10): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BLOCK_BY_KEY, blockFromStateKey() (+2 more)

### Community 99 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 100 - "retintAll"
Cohesion: 0.21
Nodes (15): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard(), groinard_barbare(), lepisme(), lum() (+7 more)

### Community 101 - "rampes.js"
Cohesion: 0.16
Nodes (12): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+4 more)

### Community 102 - "isLiquid"
Cohesion: 0.22
Nodes (3): rayBox(), raycastVoxels(), isLiquid()

### Community 103 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 104 - "blockAnimations.test.js"
Cohesion: 0.22
Nodes (11): bindBlockAnimations(), BREAK_TIME, FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, NEIGHBORS, PLACE_TIME (+3 more)

### Community 105 - "particles.js"
Cohesion: 0.23
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, rnd(), WaterfallFX

### Community 106 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 107 - "glow"
Cohesion: 0.18
Nodes (13): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+5 more)

### Community 108 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 111 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 113 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 116 - "XpOrbs"
Cohesion: 0.28
Nodes (3): orbTexture(), splitXp(), XpOrbs

### Community 117 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 125 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 127 - "enchantFX.test.js"
Cohesion: 0.33
Nodes (6): removeGlint(), BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

### Community 129 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1323 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `behaviors.js`, `EntityManager.js`, `Player.js`, `withState`, `three`, `main.js`, `mesher.js`, `Vehicle.js`, `hash2D`, `portal.js`, `crafting.js`, `blocks.js`, `voltite.js`, `blocks-behaviors.js`, `blockReader.js`, `getItem`, `creatures-lot6d.test.js`, `citadelle.js`, `asie.test.js`, `voltite-machines.js`, `minimap.test.js`, `trees.js`, `asie.js`, `nature.test.js`, `structures/index.js`, `audio.test.js`, `treeFall.js`, `fire.js`, `illageois.js`, `blocs.js`, `enchantTable.js`, `morts-vivants.js`, `pyramid.js`, `world.test.js`, `blockAnimations.test.js`, `NetherGenerator.js`, `enchantFX.test.js`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.01479727730097662 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK` to `behaviors.js`, `EntityManager.js`, `Player.js`, `withState`, `mesher.js`, `Vehicle.js`, `portal.js`, `crafting.js`, `audio/index.js`, `ItemEntity.js`, `blocks.js`, `voltite.js`, `items/icons.js`, `blocks-behaviors.js`, `blockReader.js`, `getItem`, `obtention.test.js`, `creatures-lot6d.test.js`, `citadelle.js`, `asie.test.js`, `voltite-machines.js`, `minimap.test.js`, `trees.js`, `offline.js`, `t`, `nature.test.js`, `audio.test.js`, `treeFall.js`, `mobilier.js`, `chestAnimations.js`, `fire.js`, `PoleSlideFX`, `attelage.js`, `PlayerView.js`, `illageois.js`, `blocs.js`, `fonctionnels.js`, `heldItem.js`, `workbenchAnimations.js`, `morts-vivants.js`, `blockDecor.js`, `world.test.js`, `rampes.js`, `blockAnimations.test.js`, `particles.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `behaviors.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02865013774104683 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `Mob.js`, `EntityManager.js`, `BLOCK`, `Player.js`, `main.js`, `InventoryScreen`, `Vehicle.js`, `Mob`, `portal.js`, `audio/index.js`, `ItemEntity.js`, `blocks.js`, `blockReader.js`, `BlockReader`, `getItem`, `obtention.test.js`, `creatures-lot6d.test.js`, `models.js`, `offline.js`, `treeFall.js`, `chestAnimations.js`, `PoleSlideFX`, `attelage.js`, `PlayerView.js`, `heldItem.js`, `enchantTable.js`, `package.json`, `workbenchAnimations.js`, `TerrainMaterial.js`, `DayCycle.js`, `blockDecor.js`, `blockAnimations.test.js`, `particles.js`, `bowModel.js`, `PostFX`, `enchantFX.test.js`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._