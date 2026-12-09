# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 282 files · ~577,156 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4202 nodes · 11901 edges · 134 communities (105 shown, 29 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 589 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `eaa79482`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ai.js
- elise-entities.test.js
- main.js
- structures/index.js
- EntityManager.js
- ParticleSystem
- EntityManager
- synth.js
- simulation-hooks.js
- getItem
- items.js
- TerrainGenerator.js
- withState
- audio.test.js
- mesher.js
- survie.test.js
- constants.js
- events.js
- enchantTable.js
- voltite.js
- treeFall.js
- blocks.js
- EliseGenerator.js
- portalOpening.js
- Mob.js
- PlayerView.js
- items/icons.js
- BlockReader
- dynamite.test.js
- models.js
- voltite-machines.js
- citadelle.js
- blocks-behaviors.js
- minimap.test.js
- t
- Menus.js
- introWater.js
- trees.js
- features/vegetation.js
- offline.js
- crafting.js
- blockIndex
- InventoryScreen
- rgb
- Hud.js
- Player
- Simulation
- pages.yml
- FugitiveGoal
- mul
- keybinds.js
- AvatarPreview.js
- music.js
- chestAnimations.js
- EliseGenerator
- three
- vnoise
- blocs.test.js
- PlayerView
- LightEngine
- ChunkWriter
- steps
- World
- commerce.js
- InventoryScreen.js
- fire.js
- WorldStorage.js
- Blokara
- enchanting.js
- Chunk
- headPainter
- illageois.js
- BlockAnimations
- ItemEntity.js
- flowerSprites.js
- Quality.js
- ChestAnimations
- Options.js
- Fireball
- Mob
- attelage.js
- blockDecor.js
- package.json
- itemName
- morts-vivants.js
- spritePixels
- DayCycle.js
- harness.js
- BookScreen
- stations.js
- Experience
- blockAnimations.test.js
- faune.js
- commands.js
- portal.js
- Keybinds
- surroundings.js
- .damage
- Vitals
- steps
- Throwables
- heldItem.js
- NetherGenerator.js
- .think
- LucineGoal
- specials.js
- ItemPreview
- FlyGoal
- GoHomeGoal
- .constructor
- Chat
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- GoalSelector
- TemptGoal
- Atlas
- computeBoxes
- StriderGoal
- enchantFX.js
- momie
- vacheFroide
- EFFECT_INFO
- .updateTarget
- Stats
- player.test.js
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 120 edges
2. `EntityManager` - 116 edges
3. `withState()` - 101 edges
4. `BLOCK` - 94 edges
5. `getItem()` - 91 edges
6. `BLOCK_DEFS` - 89 edges
7. `ParticleSystem` - 85 edges
8. `vnoise()` - 83 edges
9. `blockIndex()` - 74 edges
10. `rnd()` - 72 edges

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

## Communities (134 total, 29 thin omitted)

### Community 0 - "ai.js"
Cohesion: 0.02
Nodes (39): airBox(), BarterGoal, BreedGoal, ChaseGoal, CounselGoal, ExplodeGoal, floorBelow(), FollowParentGoal (+31 more)

### Community 1 - "elise-entities.test.js"
Cohesion: 0.04
Nodes (75): BARTER, COUNSEL, LOOT, rollLoot(), VERDICT, animateModel(), buildModel(), disposeModel() (+67 more)

### Community 2 - "main.js"
Cohesion: 0.03
Nodes (77): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen (+69 more)

### Community 3 - "structures/index.js"
Cohesion: 0.05
Nodes (77): mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine() (+69 more)

### Community 4 - "EntityManager.js"
Cohesion: 0.05
Nodes (67): extraOf(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns(), canSpawnEliseAt() (+59 more)

### Community 5 - "ParticleSystem"
Cohesion: 0.07
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 6 - "EntityManager"
Cohesion: 0.04
Nodes (18): findGround(), carryItems(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict() (+10 more)

### Community 7 - "synth.js"
Cohesion: 0.13
Nodes (78): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+70 more)

### Community 8 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (61): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+53 more)

### Community 9 - "getItem"
Cohesion: 0.05
Nodes (57): canSaddle(), blockDrops(), breakTime(), canHarvest(), harvestDrops(), BOOK_PAGES, cleanPages(), saveDraft() (+49 more)

### Community 10 - "items.js"
Cohesion: 0.08
Nodes (41): CONTAINER_TYPES, findRecipe(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory(), MECHANISM_MODELS (+33 more)

### Community 11 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (50): decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), AQUIFER_CELL, aquiferAt(), blockIndexOffset (+42 more)

### Community 12 - "withState"
Cohesion: 0.04
Nodes (55): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+47 more)

### Community 13 - "audio.test.js"
Cohesion: 0.05
Nodes (24): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+16 more)

### Community 14 - "mesher.js"
Cohesion: 0.05
Nodes (67): terrainGeometry(), meshOne(), buildTreeMesh(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS (+59 more)

### Community 15 - "survie.test.js"
Cohesion: 0.05
Nodes (38): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+30 more)

### Community 16 - "constants.js"
Cohesion: 0.06
Nodes (39): runCommand(), MAX_BAMBOO_HEIGHT, iconMask(), BLOCK_STYLE, PATTERNS, CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y (+31 more)

### Community 17 - "events.js"
Cohesion: 0.05
Nodes (44): events, listeners, canSurvive(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse() (+36 more)

### Community 18 - "enchantTable.js"
Cohesion: 0.07
Nodes (38): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+30 more)

### Community 19 - "voltite.js"
Cohesion: 0.07
Nodes (59): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+51 more)

### Community 20 - "treeFall.js"
Cohesion: 0.07
Nodes (30): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+22 more)

### Community 21 - "blocks.js"
Cohesion: 0.06
Nodes (37): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem(), ARCHEO, ARCHEO_ITEMS (+29 more)

### Community 22 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (54): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf(), DISTRICTS (+46 more)

### Community 23 - "portalOpening.js"
Cohesion: 0.09
Nodes (27): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), portalBlastSound(), portalDroneSound(), portalFlameSound(), portalOpenSound() (+19 more)

### Community 24 - "Mob.js"
Cohesion: 0.06
Nodes (44): aimArrow(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA (+36 more)

### Community 25 - "PlayerView.js"
Cohesion: 0.07
Nodes (45): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+37 more)

### Community 26 - "items/icons.js"
Cohesion: 0.08
Nodes (46): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+38 more)

### Community 27 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 28 - "dynamite.test.js"
Cohesion: 0.06
Nodes (13): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, railExits() (+5 more)

### Community 29 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+35 more)

### Community 30 - "voltite-machines.js"
Cohesion: 0.09
Nodes (36): lookFacing(), fuelValue(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), bulbTick() (+28 more)

### Community 31 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 32 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+26 more)

### Community 33 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 34 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 35 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 36 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 37 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 38 - "features/vegetation.js"
Cohesion: 0.06
Nodes (31): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+23 more)

### Community 39 - "offline.js"
Cohesion: 0.12
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 40 - "crafting.js"
Cohesion: 0.06
Nodes (6): loot, matches(), shapedMatch(), smeltResult(), TIER_LEVEL, trim()

### Community 41 - "blockIndex"
Cohesion: 0.12
Nodes (12): blockIndex(), bilerp(), NetherGenerator, at(), chunk(), at(), chunk(), key() (+4 more)

### Community 42 - "InventoryScreen"
Cohesion: 0.15
Nodes (4): InventoryScreen, loadList(), saveList(), stackSig()

### Community 43 - "rgb"
Cohesion: 0.11
Nodes (33): abeille(), ane(), axolotl(), chat(), chauve_souris(), cheval(), cheval_squelette(), chevre() (+25 more)

### Community 44 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 46 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 47 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 48 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 49 - "mul"
Cohesion: 0.12
Nodes (31): araignee(), araignee_venimeuse(), bateau(), boulette_papier(), calmar_luisant(), canard(), cerf(), cheval_zombie() (+23 more)

### Community 50 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 51 - "AvatarPreview.js"
Cohesion: 0.13
Nodes (17): ALL_TYPES, ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), buildHeldItem(), disposeHeldItem() (+9 more)

### Community 52 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 53 - "chestAnimations.js"
Cohesion: 0.10
Nodes (24): getTerrainMaterial(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING (+16 more)

### Community 54 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 55 - "three"
Cohesion: 0.10
Nodes (13): three, Clouds, GradeShader, PostFX, SanitizeShader, GLSL_LIGHT, GLSL_NOISE, Sky (+5 more)

### Community 56 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+20 more)

### Community 57 - "blocs.test.js"
Cohesion: 0.11
Nodes (22): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+14 more)

### Community 58 - "PlayerView"
Cohesion: 0.15
Nodes (8): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 59 - "LightEngine"
Cohesion: 0.12
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 60 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 61 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 62 - "World"
Cohesion: 0.15
Nodes (3): createWaterMaterial(), equalBytes(), World

### Community 63 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 64 - "InventoryScreen.js"
Cohesion: 0.16
Nodes (19): countBookshelves(), FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+11 more)

### Community 65 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 66 - "WorldStorage.js"
Cohesion: 0.14
Nodes (14): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+6 more)

### Community 67 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 68 - "enchanting.js"
Cohesion: 0.17
Nodes (20): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), bookCost(), compatible(), describeEnchants() (+12 more)

### Community 69 - "Chunk"
Cohesion: 0.20
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 70 - "headPainter"
Cohesion: 0.21
Nodes (22): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), earOf() (+14 more)

### Community 71 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 72 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 73 - "ItemEntity.js"
Cohesion: 0.15
Nodes (12): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), addGlint(), glintMaterial() (+4 more)

### Community 74 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 75 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 76 - "ChestAnimations"
Cohesion: 0.17
Nodes (3): tintHeldItem(), animatedContainer(), ChestAnimations

### Community 77 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 78 - "Fireball"
Cohesion: 0.13
Nodes (3): Arrow, aimFireball(), Fireball

### Community 80 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 81 - "blockDecor.js"
Cohesion: 0.15
Nodes (14): iconCanvas(), prepareIcon(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas() (+6 more)

### Community 82 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 83 - "itemName"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 84 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 85 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 86 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 87 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 88 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 89 - "stations.js"
Cohesion: 0.23
Nodes (14): ENCHANTMENTS, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult(), isStone(), MATERIALS (+6 more)

### Community 90 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 91 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 92 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 93 - "commands.js"
Cohesion: 0.16
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+5 more)

### Community 94 - "portal.js"
Cohesion: 0.23
Nodes (14): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+6 more)

### Community 96 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 99 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 100 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 101 - "heldItem.js"
Cohesion: 0.23
Nodes (12): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+4 more)

### Community 102 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 106 - "specials.js"
Cohesion: 0.27
Nodes (9): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+1 more)

### Community 120 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 121 - "computeBoxes"
Cohesion: 0.32
Nodes (8): rot(), B(), computeBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox(), wirePointing()

### Community 123 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 125 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 126 - "vacheFroide"
Cohesion: 0.40
Nodes (5): vache(), vache_champignon(), vacheChaude(), vacheFroide(), vacheTemperee()

### Community 128 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1263 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `ai.js`, `elise-entities.test.js`, `main.js`, `structures/index.js`, `EntityManager.js`, `simulation-hooks.js`, `getItem`, `items.js`, `TerrainGenerator.js`, `withState`, `audio.test.js`, `mesher.js`, `survie.test.js`, `constants.js`, `events.js`, `enchantTable.js`, `voltite.js`, `treeFall.js`, `EliseGenerator.js`, `portalOpening.js`, `Mob.js`, `dynamite.test.js`, `voltite-machines.js`, `citadelle.js`, `blocks-behaviors.js`, `minimap.test.js`, `trees.js`, `features/vegetation.js`, `blocs.test.js`, `fire.js`, `enchanting.js`, `illageois.js`, `morts-vivants.js`, `blockAnimations.test.js`, `portal.js`, `NetherGenerator.js`, `specials.js`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ai.js` be split into smaller, more focused modules?**
  _Cohesion score 0.01935325820676139 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `elise-entities.test.js`, `main.js`, `EntityManager.js`, `getItem`, `items.js`, `Fireball`, `blocks.js`, `GoalSelector`, `BlockReader`, `dynamite.test.js`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `elise-entities.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.039021549213744906 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `blocks.js` to `elise-entities.test.js`, `structures/index.js`, `EntityManager.js`, `simulation-hooks.js`, `getItem`, `items.js`, `TerrainGenerator.js`, `withState`, `audio.test.js`, `mesher.js`, `survie.test.js`, `constants.js`, `events.js`, `enchantTable.js`, `voltite.js`, `treeFall.js`, `portalOpening.js`, `Mob.js`, `PlayerView.js`, `items/icons.js`, `dynamite.test.js`, `voltite-machines.js`, `citadelle.js`, `blocks-behaviors.js`, `minimap.test.js`, `t`, `trees.js`, `features/vegetation.js`, `crafting.js`, `chestAnimations.js`, `blocs.test.js`, `fire.js`, `WorldStorage.js`, `enchanting.js`, `illageois.js`, `ItemEntity.js`, `attelage.js`, `blockDecor.js`, `morts-vivants.js`, `stations.js`, `blockAnimations.test.js`, `portal.js`, `heldItem.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._