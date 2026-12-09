# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 246 files · ~474,237 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3520 nodes · 9748 edges · 118 communities (95 shown, 23 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 456 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2d4af45c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- getItem
- EntityManager.js
- BLOCK_DEFS
- main.js
- EntityManager
- simulation-hooks.js
- survie.test.js
- crafting.js
- synth.js
- blocks.js
- mesher.js
- voltite.js
- TerrainGenerator.js
- EliseGenerator.js
- structures/index.js
- portalOpening.js
- initAudioAndParticles
- BlockReader
- Mob
- audio.test.js
- dynamite.test.js
- blockReader.js
- InventoryScreen
- nature.test.js
- items/icons.js
- citadelle.js
- blocks-behaviors.js
- withState
- minimap.test.js
- behaviors.js
- voltite-machines.js
- trees.js
- LucineGoal
- ParticleSystem
- Menus.js
- Keybinds
- World
- NetherGenerator
- pages.yml
- models.js
- Simulation
- music.js
- world.test.js
- vnoise
- mobilier.js
- EliseGenerator
- rgb
- light.test.js
- ChunkWriter
- steps
- Hud.js
- water.js
- FugitiveGoal
- PlayerView
- PlayerView.js
- Blokara
- isLiquid
- ItemPreview.js
- fonctionnels.js
- InventoryScreen.js
- Options.js
- BlockAnimations
- Fireball
- Quality.js
- Player
- weaponAnim.js
- package.json
- three
- Vehicle
- blocs.js
- spritePixels
- NetherGenerator.js
- enchanting.js
- stations.js
- blockIndex
- DayCycle.js
- TerrainGenerator
- mul
- .step
- blockDecor.js
- Experience
- heldItem.js
- headPainter
- commands.js
- portal.js
- i18n.js
- asie.test.js
- .constructor
- Vitals
- blockAnimations.test.js
- steps
- Throwables
- Tutorial
- mobVoices.js
- bowModel.js
- WorkerPool
- tir.js
- ItemPreview
- SkyClock.js
- FlyGoal
- GoHomeGoal
- ItemEntity
- PostFX
- Chat
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- Atlas
- BlockEntities
- momie
- .invalidateChunkCache
- Stats
- CLAUDE.md
- graphify-hook.sh
- .attackEntity
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 107 edges
2. `withState()` - 96 edges
3. `rgb()` - 87 edges
4. `BLOCK` - 82 edges
5. `getItem()` - 79 edges
6. `BLOCK_DEFS` - 79 edges
7. `blockIndex()` - 72 edges
8. `Player` - 61 edges
9. `vnoise()` - 57 edges
10. `hash2D()` - 52 edges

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

## Communities (118 total, 23 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (40): Élise : des raisons d'y aller, BarterGoal, BossGoal, BreedGoal, ChaseGoal, CounselGoal, ExplodeGoal, floorBelow() (+32 more)

### Community 1 - "getItem"
Cohesion: 0.05
Nodes (62): BARTER, COUNSEL, LOOT, rollLoot(), VERDICT, animateModel(), buildModel(), disposeModel() (+54 more)

### Community 2 - "EntityManager.js"
Cohesion: 0.04
Nodes (73): supports(), rayBox(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+65 more)

### Community 3 - "BLOCK_DEFS"
Cohesion: 0.07
Nodes (51): CONTAINER_TYPES, findRecipe(), matches(), shapedMatch(), smeltResult(), campfireResult(), stepCampfire(), blockDef() (+43 more)

### Community 4 - "main.js"
Cohesion: 0.03
Nodes (68): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, camera (+60 more)

### Community 5 - "EntityManager"
Cohesion: 0.05
Nodes (17): findGround(), directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt() (+9 more)

### Community 6 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (63): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+55 more)

### Community 7 - "survie.test.js"
Cohesion: 0.04
Nodes (54): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, tickFurnace(), SMELT_SECONDS, randomBook(), addCompost() (+46 more)

### Community 8 - "crafting.js"
Cohesion: 0.04
Nodes (29): runCommand(), blockDrops(), breakTime(), canHarvest(), harvestDrops(), isShearable(), loot, TIER_LEVEL (+21 more)

### Community 9 - "synth.js"
Cohesion: 0.13
Nodes (60): Ambience, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), lavaSound(), rumbleSound() (+52 more)

### Community 10 - "blocks.js"
Cohesion: 0.06
Nodes (39): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem() (+31 more)

### Community 11 - "mesher.js"
Cohesion: 0.05
Nodes (60): rot(), terrainGeometry(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B() (+52 more)

### Community 12 - "voltite.js"
Cohesion: 0.08
Nodes (58): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+50 more)

### Community 13 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (51): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+43 more)

### Community 14 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (54): ELISE_SPAWNS, AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf() (+46 more)

### Community 15 - "structures/index.js"
Cohesion: 0.09
Nodes (44): mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS (+36 more)

### Community 16 - "portalOpening.js"
Cohesion: 0.10
Nodes (20): PORTAL_TYPES, setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing() (+12 more)

### Community 17 - "initAudioAndParticles"
Cohesion: 0.07
Nodes (12): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+4 more)

### Community 18 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 20 - "audio.test.js"
Cohesion: 0.07
Nodes (23): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), KNOWN_VOICES (+15 more)

### Community 21 - "dynamite.test.js"
Cohesion: 0.06
Nodes (19): carryItems(), Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite (+11 more)

### Community 22 - "blockReader.js"
Cohesion: 0.07
Nodes (37): ARROW_GRAVITY, ARROW_SPEED, FORWARD, blockTop(), DIRS4, IS_LAVA, IS_WATER, LAVA (+29 more)

### Community 23 - "InventoryScreen"
Cohesion: 0.12
Nodes (10): takeFurnaceXp(), fuelValue(), maxStack(), fitsSlot(), icon(), InventoryScreen, loadList(), same() (+2 more)

### Community 24 - "nature.test.js"
Cohesion: 0.07
Nodes (29): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), SEA_LEVEL, growTree() (+21 more)

### Community 25 - "items/icons.js"
Cohesion: 0.08
Nodes (41): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+33 more)

### Community 26 - "citadelle.js"
Cohesion: 0.14
Nodes (36): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony(), blazeRoom() (+28 more)

### Community 27 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (35): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 28 - "withState"
Cohesion: 0.08
Nodes (36): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+28 more)

### Community 29 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 30 - "behaviors.js"
Cohesion: 0.07
Nodes (28): berryHarvest(), ETERNAL, igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), blockBroken(), breaks (+20 more)

### Community 31 - "voltite-machines.js"
Cohesion: 0.09
Nodes (32): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 32 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 33 - "LucineGoal"
Cohesion: 0.07
Nodes (5): airBox(), GhastGoal, HoverGoal, LucineGoal, PaperGoal

### Community 34 - "ParticleSystem"
Cohesion: 0.15
Nodes (3): ParticlePool, ParticleSystem, rnd()

### Community 35 - "Menus.js"
Cohesion: 0.11
Nodes (18): showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml(), groups() (+10 more)

### Community 36 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 37 - "World"
Cohesion: 0.12
Nodes (9): equalBytes(), World, st(), st(), keyAt(), key(), st(), key() (+1 more)

### Community 38 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 39 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 40 - "models.js"
Cohesion: 0.08
Nodes (29): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, DEFS, dragon_braise() (+21 more)

### Community 41 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 42 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 43 - "world.test.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 44 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 45 - "mobilier.js"
Cohesion: 0.10
Nodes (22): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+14 more)

### Community 46 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 47 - "rgb"
Cohesion: 0.12
Nodes (28): abeille(), ane(), araignee(), axolotl(), chat(), chauve_souris(), cheval(), chevre() (+20 more)

### Community 48 - "light.test.js"
Cohesion: 0.13
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 49 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 50 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 51 - "Hud.js"
Cohesion: 0.10
Nodes (10): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+2 more)

### Community 52 - "water.js"
Cohesion: 0.09
Nodes (24): AQUIFER_CELL, aquiferAt(), blockIndexOffset, cavernBoost(), cellLevel(), DX, DZ, floodStructures() (+16 more)

### Community 53 - "FugitiveGoal"
Cohesion: 0.11
Nodes (4): AvoidPlayerGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 54 - "PlayerView"
Cohesion: 0.15
Nodes (8): tintHeldItem(), ease(), PlayerView, smooth(), drawCurve(), holdTremble(), releaseFollow(), stringVibration()

### Community 55 - "PlayerView.js"
Cohesion: 0.08
Nodes (23): ARMOR_SLOTS, grainTexture(), PIECES, tintArmor(), _a, _b, BOW3_AIM_Q, BOW3_REST_Q (+15 more)

### Community 56 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 57 - "isLiquid"
Cohesion: 0.16
Nodes (4): ignoresWear(), rayBox(), raycastVoxels(), isLiquid()

### Community 58 - "ItemPreview.js"
Cohesion: 0.19
Nodes (13): ALL_TYPES, applyArmor(), buildHeldItem(), disposeHeldItem(), placeInHand(), guardShaders(), keep, lightStamp() (+5 more)

### Community 59 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem() (+6 more)

### Community 60 - "InventoryScreen.js"
Cohesion: 0.19
Nodes (15): LOOT_BLOCKS, countBookshelves(), bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor() (+7 more)

### Community 61 - "Options.js"
Cohesion: 0.15
Nodes (10): lang, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 62 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 63 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 64 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 66 - "weaponAnim.js"
Cohesion: 0.17
Nodes (15): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), Spring, SWING_KIND (+7 more)

### Community 67 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 68 - "three"
Cohesion: 0.16
Nodes (10): three, Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+2 more)

### Community 70 - "blocs.js"
Cohesion: 0.17
Nodes (18): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+10 more)

### Community 71 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 72 - "NetherGenerator.js"
Cohesion: 0.11
Nodes (16): createGenerator(), DIMENSIONS, transferList(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4 (+8 more)

### Community 73 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 74 - "stations.js"
Cohesion: 0.19
Nodes (16): ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult(), isStone() (+8 more)

### Community 75 - "blockIndex"
Cohesion: 0.28
Nodes (12): setMachineBlockEntities(), Chunk, blockIndex(), computeChunkLight(), makeWorld(), flatWorld(), makeWorld(), makeWorld() (+4 more)

### Community 76 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 77 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 78 - "mul"
Cohesion: 0.15
Nodes (17): bateau(), boulette_papier(), canard(), cerf(), hippocampe(), joueur(), lapin(), mix() (+9 more)

### Community 80 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 81 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 82 - "heldItem.js"
Cohesion: 0.18
Nodes (15): iconBoxes(), iconCanvas(), isFlatBlockIcon(), prepareIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh() (+7 more)

### Community 83 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 84 - "commands.js"
Cohesion: 0.16
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+5 more)

### Community 85 - "portal.js"
Cohesion: 0.23
Nodes (14): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+6 more)

### Community 86 - "i18n.js"
Cohesion: 0.19
Nodes (8): blockName(), LANGS, nav, t(), debugLines(), SIGN_CHARS, SIGN_LINES, SignEditor

### Community 87 - "asie.test.js"
Cohesion: 0.18
Nodes (11): MAX_BAMBOO_HEIGHT, BLOCK_STYLE, PATTERNS, at(), cache, census(), chunk(), g (+3 more)

### Community 88 - ".constructor"
Cohesion: 0.19
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 90 - "blockAnimations.test.js"
Cohesion: 0.23
Nodes (11): bindBlockAnimations(), BREAK_TIME, easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, PLACE_TIME (+3 more)

### Community 91 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 92 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 94 - "mobVoices.js"
Cohesion: 0.29
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), mobVoice(), shape(), vocal() (+3 more)

### Community 95 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 97 - "tir.js"
Cohesion: 0.27
Nodes (8): BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, CROSSBOW_LOAD, fire(), takeArrow(), updateDrawing()

### Community 99 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 103 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 109 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 111 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1101 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `Mob.js`, `getItem`, `EntityManager.js`, `BLOCK_DEFS`, `main.js`, `simulation-hooks.js`, `survie.test.js`, `crafting.js`, `mesher.js`, `voltite.js`, `TerrainGenerator.js`, `EliseGenerator.js`, `structures/index.js`, `portalOpening.js`, `audio.test.js`, `dynamite.test.js`, `blockReader.js`, `nature.test.js`, `citadelle.js`, `blocks-behaviors.js`, `withState`, `minimap.test.js`, `behaviors.js`, `voltite-machines.js`, `trees.js`, `world.test.js`, `light.test.js`, `water.js`, `blocs.js`, `NetherGenerator.js`, `enchanting.js`, `portal.js`, `asie.test.js`, `blockAnimations.test.js`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.022475277195085405 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `getItem`, `EntityManager.js`, `main.js`, `Vehicle`, `blocks.js`, `BlockReader`, `Mob`, `dynamite.test.js`, `Fireball`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.049474335188620905 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `getItem`, `EntityManager.js`, `simulation-hooks.js`, `survie.test.js`, `crafting.js`, `blocks.js`, `mesher.js`, `voltite.js`, `TerrainGenerator.js`, `structures/index.js`, `portalOpening.js`, `audio.test.js`, `dynamite.test.js`, `blockReader.js`, `nature.test.js`, `items/icons.js`, `citadelle.js`, `blocks-behaviors.js`, `minimap.test.js`, `behaviors.js`, `voltite-machines.js`, `trees.js`, `world.test.js`, `mobilier.js`, `water.js`, `PlayerView.js`, `fonctionnels.js`, `blocs.js`, `NetherGenerator.js`, `enchanting.js`, `stations.js`, `blockDecor.js`, `heldItem.js`, `portal.js`, `i18n.js`, `asie.test.js`, `blockAnimations.test.js`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._