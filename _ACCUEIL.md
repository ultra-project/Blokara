# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 270 files · ~546,612 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3984 nodes · 11274 edges · 115 communities (97 shown, 18 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 559 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1e151131`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- TerrainGenerator.js
- elise-entities.test.js
- items/icons.js
- EntityManager.js
- audio.test.js
- main.js
- EntityManager
- Player
- synth.js
- blocks-behaviors.js
- simulation-hooks.js
- ParticleSystem
- three
- BLOCK
- fishing.js
- mesher.js
- EliseGenerator.js
- commerce.js
- items.js
- ref_node_test
- InventoryScreen
- portalOpening.js
- .tick
- enchantTable.js
- fonctionnels.test.js
- structures/index.js
- behaviors.js
- crafting.js
- BlockReader
- getItem
- mulberry32
- voltite.js
- trees.js
- PlayerView.js
- NetherGenerator.js
- voltite-machines.js
- enchanting.js
- t
- minimap.test.js
- blocks.js
- models.js
- blockAnimations.test.js
- offline.js
- Menus.js
- asie.js
- Player.js
- Keybinds
- Mob
- rgb
- Simulation
- pages.yml
- BLOCK_DEFS
- music.js
- vnoise
- EliseGenerator
- AvatarPreview.js
- blocs.test.js
- ChunkWriter
- steps
- chestAnimations.js
- Hud.js
- World
- LightEngine
- FugitiveGoal
- attelage.test.js
- commands.js
- nature.test.js
- blockIndex
- Blokara
- WorldStorage.js
- PlayerView
- ChestAnimations
- mul
- Options.js
- Quality.js
- package.json
- TerrainMaterial.js
- headPainter
- Vitals
- harness.js
- ItemEntity.js
- DayCycle.js
- buildChunkMesh
- surroundings.js
- retintAll
- TradeScreen.js
- emitPower
- steps
- Throwables
- tir.js
- heldItem.js
- Tutorial
- bowModel.js
- player.test.js
- ItemPreview
- SkyClock.js
- WorkerPool
- GoalSelector
- GoHomeGoal
- PostFX
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- Preparation
- enchantFX.js
- momie
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 114 edges
2. `rgb()` - 109 edges
3. `withState()` - 101 edges
4. `BLOCK` - 90 edges
5. `getItem()` - 89 edges
6. `BLOCK_DEFS` - 86 edges
7. `vnoise()` - 76 edges
8. `blockIndex()` - 74 edges
9. `ParticleSystem` - 72 edges
10. `Player` - 61 edges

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

## Communities (115 total, 18 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (45): Élise : des raisons d'y aller, airBox(), BarterGoal, BossGoal, BreedGoal, ChaseGoal, CounselGoal, ExplodeGoal (+37 more)

### Community 1 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (73): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+65 more)

### Community 2 - "elise-entities.test.js"
Cohesion: 0.04
Nodes (66): disposeGear(), BARTER, LOOT, rollLoot(), animateModel(), disposeModel(), MODEL_TYPES, BIOME_SPAWNS (+58 more)

### Community 3 - "items/icons.js"
Cohesion: 0.05
Nodes (74): MASKS_OBJETS, SHERD_MOTIFS, BARK, blades(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+66 more)

### Community 4 - "EntityManager.js"
Cohesion: 0.04
Nodes (73): extraOf(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns(), canSpawnEliseAt() (+65 more)

### Community 5 - "audio.test.js"
Cohesion: 0.04
Nodes (31): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+23 more)

### Community 6 - "main.js"
Cohesion: 0.03
Nodes (75): findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera (+67 more)

### Community 7 - "EntityManager"
Cohesion: 0.05
Nodes (13): findGround(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt() (+5 more)

### Community 8 - "Player"
Cohesion: 0.06
Nodes (14): ignoresWear(), jumpFactor(), speedFactor(), strengthBonus(), stationOf(), Inventory, itemKeyForBlock(), Player (+6 more)

### Community 9 - "synth.js"
Cohesion: 0.13
Nodes (73): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+65 more)

### Community 10 - "blocks-behaviors.js"
Cohesion: 0.05
Nodes (58): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+50 more)

### Community 11 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (62): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+54 more)

### Community 12 - "ParticleSystem"
Cohesion: 0.08
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 13 - "three"
Cohesion: 0.05
Nodes (45): three, aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop() (+37 more)

### Community 14 - "BLOCK"
Cohesion: 0.06
Nodes (44): MAX_BAMBOO_HEIGHT, BLOCK, PATTERNS, CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y, SEA_LEVEL, createGenerator() (+36 more)

### Community 15 - "fishing.js"
Cohesion: 0.05
Nodes (28): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+20 more)

### Community 16 - "mesher.js"
Cohesion: 0.05
Nodes (58): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BLOCK_BY_KEY_NUM, boxCache (+50 more)

### Community 17 - "EliseGenerator.js"
Cohesion: 0.05
Nodes (55): ELISE_SPAWNS, AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf() (+47 more)

### Community 18 - "commerce.js"
Cohesion: 0.06
Nodes (52): ENTITY_TICKERS, MOB_INTERACTIONS, canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf() (+44 more)

### Community 19 - "items.js"
Cohesion: 0.07
Nodes (35): VERDICT, events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse() (+27 more)

### Community 20 - "ref_node_test"
Cohesion: 0.07
Nodes (29): CONTAINER_TYPES, findRecipe(), trim(), paintingMotif(), blockDef(), FUNCTIONAL, itemCategory(), MECHANISM_MODELS (+21 more)

### Community 21 - "InventoryScreen"
Cohesion: 0.11
Nodes (12): describeEnchants(), enchantLabel(), itemsInCategory(), iconURL(), maxStack(), icon(), escapeHtml(), InventoryScreen (+4 more)

### Community 22 - "portalOpening.js"
Cohesion: 0.10
Nodes (21): portalFlameSound(), portalOpenSound(), setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis() (+13 more)

### Community 23 - ".tick"
Cohesion: 0.05
Nodes (13): carryItems(), Body, PrimedDynamite, railExits(), Vehicle, run(), run(), ticks() (+5 more)

### Community 24 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+24 more)

### Community 25 - "fonctionnels.test.js"
Cohesion: 0.06
Nodes (30): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+22 more)

### Community 26 - "structures/index.js"
Cohesion: 0.07
Nodes (42): LOOSE, KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, crowded(), CRYPT, desertCandidates() (+34 more)

### Community 27 - "behaviors.js"
Cohesion: 0.07
Nodes (38): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), isAnyPortal(), isFillable(), lightByPlayer() (+30 more)

### Community 28 - "crafting.js"
Cohesion: 0.05
Nodes (15): COUNSEL, SEEDS, canHarvest(), harvestDrops(), isShearable(), loot, TIER_LEVEL, CREATIVE_ONLY (+7 more)

### Community 29 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 30 - "getItem"
Cohesion: 0.10
Nodes (37): LOOT_BLOCKS, BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BREW_SECONDS, BREWING, brewResult() (+29 more)

### Community 31 - "mulberry32"
Cohesion: 0.14
Nodes (41): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+33 more)

### Community 32 - "voltite.js"
Cohesion: 0.09
Nodes (43): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+35 more)

### Community 33 - "trees.js"
Cohesion: 0.10
Nodes (42): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), acacia(), acajou() (+34 more)

### Community 34 - "PlayerView.js"
Cohesion: 0.08
Nodes (38): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+30 more)

### Community 35 - "NetherGenerator.js"
Cohesion: 0.08
Nodes (16): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+8 more)

### Community 36 - "voltite-machines.js"
Cohesion: 0.08
Nodes (36): fuelValue(), lookFacing6(), axisOf(), blockEntities(), COMPARATOR_READERS, comparatorOutput(), containerAt(), def() (+28 more)

### Community 37 - "enchanting.js"
Cohesion: 0.09
Nodes (37): matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), bookCost() (+29 more)

### Community 38 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, PAGE_CHARS, TITLE_CHARS, blockName(), lang, nav, t(), debugLines() (+8 more)

### Community 39 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 40 - "blocks.js"
Cohesion: 0.10
Nodes (22): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), CROPS (+14 more)

### Community 41 - "models.js"
Cohesion: 0.07
Nodes (36): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+28 more)

### Community 42 - "blockAnimations.test.js"
Cohesion: 0.12
Nodes (14): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, easeOutBack(), FALL_STEP, key(), LAND_TIME (+6 more)

### Community 43 - "offline.js"
Cohesion: 0.12
Nodes (27): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+19 more)

### Community 44 - "Menus.js"
Cohesion: 0.11
Nodes (18): showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml(), groups() (+10 more)

### Community 45 - "asie.js"
Cohesion: 0.09
Nodes (29): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+21 more)

### Community 46 - "Player.js"
Cohesion: 0.09
Nodes (22): breakTime(), RECIPES, DRINK_TIME, ARMOR_SLOTS, ARMORED_SOURCES, armorStats(), fitsSlot(), reduceDamage() (+14 more)

### Community 47 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 49 - "rgb"
Cohesion: 0.11
Nodes (32): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+24 more)

### Community 50 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 51 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 52 - "BLOCK_DEFS"
Cohesion: 0.14
Nodes (25): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+17 more)

### Community 53 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 54 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 55 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 56 - "AvatarPreview.js"
Cohesion: 0.15
Nodes (16): ALL_TYPES, buildHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), uniforms (+8 more)

### Community 57 - "blocs.test.js"
Cohesion: 0.11
Nodes (22): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+14 more)

### Community 58 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 59 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 60 - "chestAnimations.js"
Cohesion: 0.11
Nodes (23): getTerrainMaterial(), _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 61 - "Hud.js"
Cohesion: 0.11
Nodes (9): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+1 more)

### Community 62 - "World"
Cohesion: 0.15
Nodes (3): isSolid(), equalBytes(), World

### Community 63 - "LightEngine"
Cohesion: 0.13
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 64 - "FugitiveGoal"
Cohesion: 0.11
Nodes (4): AvoidPlayerGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 65 - "attelage.test.js"
Cohesion: 0.14
Nodes (19): canSaddle(), canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK (+11 more)

### Community 66 - "commands.js"
Cohesion: 0.11
Nodes (16): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+8 more)

### Community 67 - "nature.test.js"
Cohesion: 0.12
Nodes (18): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), registerUse() (+10 more)

### Community 68 - "blockIndex"
Cohesion: 0.21
Nodes (15): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld() (+7 more)

### Community 69 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 70 - "WorldStorage.js"
Cohesion: 0.16
Nodes (12): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+4 more)

### Community 71 - "PlayerView"
Cohesion: 0.17
Nodes (5): ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 72 - "ChestAnimations"
Cohesion: 0.16
Nodes (3): animatedContainer(), barrelFrame(), ChestAnimations

### Community 73 - "mul"
Cohesion: 0.14
Nodes (21): bateau(), boulette_papier(), calmar_luisant(), canard(), hippocampe(), joueur(), mix(), mouton() (+13 more)

### Community 74 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 75 - "Quality.js"
Cohesion: 0.19
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 76 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 77 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 78 - "headPainter"
Cohesion: 0.25
Nodes (18): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), earOf(), gendarme(), greffier() (+10 more)

### Community 80 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 81 - "ItemEntity.js"
Cohesion: 0.17
Nodes (8): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), disposeHeldItem(), tintHeldItem()

### Community 82 - "DayCycle.js"
Cohesion: 0.12
Nodes (10): DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET, ZENITH_DAY (+2 more)

### Community 83 - "buildChunkMesh"
Cohesion: 0.28
Nodes (15): terrainGeometry(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner(), makeBuffer() (+7 more)

### Community 84 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 85 - "retintAll"
Cohesion: 0.23
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lum() (+6 more)

### Community 86 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 87 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 88 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 89 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 90 - "tir.js"
Cohesion: 0.24
Nodes (12): arrowPayload(), arrowSlot(), BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, CROSSBOW_LOAD, fire() (+4 more)

### Community 91 - "heldItem.js"
Cohesion: 0.23
Nodes (12): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+4 more)

### Community 93 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 94 - "player.test.js"
Cohesion: 0.27
Nodes (6): applyArmor(), grainTexture(), PIECES, tintArmor(), makePlayer(), platform()

### Community 96 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 100 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 106 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 108 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 109 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1199 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `attelage.test.js`, `GoalSelector`, `elise-entities.test.js`, `EntityManager.js`, `main.js`, `Player`, `blocks-behaviors.js`, `three`, `items.js`, `.tick`, `BlockReader`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.018425783256291732 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `TerrainGenerator.js`, `elise-entities.test.js`, `EntityManager.js`, `audio.test.js`, `main.js`, `blocks-behaviors.js`, `simulation-hooks.js`, `three`, `mesher.js`, `EliseGenerator.js`, `commerce.js`, `items.js`, `ref_node_test`, `portalOpening.js`, `enchantTable.js`, `fonctionnels.test.js`, `structures/index.js`, `behaviors.js`, `mulberry32`, `voltite.js`, `trees.js`, `NetherGenerator.js`, `voltite-machines.js`, `enchanting.js`, `minimap.test.js`, `blocks.js`, `blockAnimations.test.js`, `asie.js`, `Player.js`, `BLOCK_DEFS`, `blocs.test.js`, `attelage.test.js`, `nature.test.js`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `TerrainGenerator.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03628219484882419 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `TerrainGenerator.js`, `items/icons.js`, `EntityManager.js`, `audio.test.js`, `blocks-behaviors.js`, `simulation-hooks.js`, `three`, `BLOCK`, `fishing.js`, `mesher.js`, `commerce.js`, `items.js`, `ref_node_test`, `portalOpening.js`, `fonctionnels.test.js`, `structures/index.js`, `behaviors.js`, `crafting.js`, `mulberry32`, `voltite.js`, `trees.js`, `PlayerView.js`, `NetherGenerator.js`, `voltite-machines.js`, `enchanting.js`, `t`, `minimap.test.js`, `blocks.js`, `blockAnimations.test.js`, `Player.js`, `blocs.test.js`, `chestAnimations.js`, `attelage.test.js`, `nature.test.js`, `WorldStorage.js`, `ItemEntity.js`, `heldItem.js`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._