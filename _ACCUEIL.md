# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 257 files · ~493,658 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3663 nodes · 10251 edges · 141 communities (105 shown, 36 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 487 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1b5eab7d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getItem
- simulation-hooks.js
- main.js
- survie.test.js
- EntityManager.js
- Player.js
- blockIndex
- blocks.js
- synth.js
- InventoryScreen
- EntityManager
- BLOCK_DEFS
- elise-entities.test.js
- portalOpening.js
- mesher.js
- ParticleSystem
- mulberry32
- initAudioAndParticles
- voltite.js
- audio.test.js
- structures/index.js
- Mob
- blocks-behaviors.js
- behaviors.js
- crafting.js
- items/icons.js
- minimap.test.js
- voltite-machines.js
- withState
- ai.js
- fonctionnels.test.js
- trees.js
- blockReader.js
- models.js
- Menus.js
- Mob.js
- dynamite.test.js
- i18n.js
- Hud.js
- attelage.js
- NetherGenerator
- pages.yml
- offline.js
- explosionFX.js
- keybinds.js
- Simulation
- findGround
- rgb
- mobilier.js
- PlayerView
- music.js
- LucineGoal
- .tick
- Player
- ChunkWriter
- steps
- buildModel
- vnoise
- weaponAnim.js
- LightEngine
- World
- Blokara
- Goal
- buildGoals
- Chunk
- World.js
- EliseCity.js
- EliseGenerator
- EliseGenerator.js
- nature.test.js
- spritePixels
- features/vegetation.js
- FugitiveGoal
- blocs.js
- BlockAnimations
- Fireball
- mul
- fonctionnels.js
- Options.js
- Quality.js
- PlayerView.js
- portal.js
- TerrainMaterial.js
- DayCycle.js
- package.json
- blockDecor.js
- BlockReader
- Experience
- heldItem.js
- WorldStorage
- TerrainGenerator
- headPainter
- Keybinds
- world.test.js
- blockAnimations.test.js
- steps
- Throwables
- tir.js
- .damage
- NetherGenerator.js
- three
- buildChunkMesh
- elise-ville.test.js
- emitPower
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- ItemEntity
- specials.js
- .constructor
- PostFX
- Chat
- ItemPreview
- water.test.js
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BreedGoal
- IdleLookGoal
- StriderGoal
- momie
- XpOrbs
- raycastVoxels
- .invalidateChunkCache
- BarterGoal
- FollowParentGoal
- Sheet
- Stats
- .landmarkColumn
- Spring
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 112 edges
2. `withState()` - 96 edges
3. `rgb()` - 92 edges
4. `getItem()` - 89 edges
5. `BLOCK` - 84 edges
6. `BLOCK_DEFS` - 80 edges
7. `blockIndex()` - 72 edges
8. `vnoise()` - 62 edges
9. `Player` - 61 edges
10. `hash2D()` - 52 edges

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

## Communities (141 total, 36 thin omitted)

### Community 0 - "getItem"
Cohesion: 0.06
Nodes (48): SPECIES, VARIANTS, useItem(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory() (+40 more)

### Community 1 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (74): blockDrops(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+66 more)

### Community 2 - "main.js"
Cohesion: 0.03
Nodes (64): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, clock (+56 more)

### Community 3 - "survie.test.js"
Cohesion: 0.05
Nodes (54): VERDICT, SEEDS, applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), bookCost() (+46 more)

### Community 4 - "EntityManager.js"
Cohesion: 0.05
Nodes (63): extraOf(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, AMBIENT_CAP (+55 more)

### Community 5 - "Player.js"
Cohesion: 0.05
Nodes (51): CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, takeFurnaceXp(), tickFurnace(), fuelValue() (+43 more)

### Community 6 - "blockIndex"
Cohesion: 0.06
Nodes (59): blockIndex(), SEA_LEVEL, B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH (+51 more)

### Community 7 - "blocks.js"
Cohesion: 0.05
Nodes (37): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+29 more)

### Community 8 - "synth.js"
Cohesion: 0.16
Nodes (56): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+48 more)

### Community 9 - "InventoryScreen"
Cohesion: 0.09
Nodes (18): bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut(), weightOf(), iconURL() (+10 more)

### Community 10 - "EntityManager"
Cohesion: 0.06
Nodes (8): directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), makeManager(), makeManager()

### Community 11 - "BLOCK_DEFS"
Cohesion: 0.06
Nodes (38): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), BOOK_PAGES (+30 more)

### Community 12 - "elise-entities.test.js"
Cohesion: 0.06
Nodes (43): BARTER, COUNSEL, LOOT, rollLoot(), MODEL_TYPES, BIOME_SPAWNS, ELISE_BIOME_IDS, ELISE_CIVIL_CAP (+35 more)

### Community 13 - "portalOpening.js"
Cohesion: 0.10
Nodes (22): portalFlameSound(), portalOpenSound(), openFrame(), setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES (+14 more)

### Community 14 - "mesher.js"
Cohesion: 0.05
Nodes (48): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BLOCK_BY_KEY_NUM, boxCache (+40 more)

### Community 15 - "ParticleSystem"
Cohesion: 0.11
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 16 - "mulberry32"
Cohesion: 0.13
Nodes (43): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+35 more)

### Community 17 - "initAudioAndParticles"
Cohesion: 0.07
Nodes (12): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+4 more)

### Community 18 - "voltite.js"
Cohesion: 0.09
Nodes (45): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+37 more)

### Community 19 - "audio.test.js"
Cohesion: 0.07
Nodes (25): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), KNOWN_VOICES (+17 more)

### Community 20 - "structures/index.js"
Cohesion: 0.07
Nodes (39): TEMPLE_EXTENT, LOOSE, KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, crowded(), CRYPT (+31 more)

### Community 22 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (35): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 23 - "behaviors.js"
Cohesion: 0.07
Nodes (30): berryHarvest(), ETERNAL, igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), blockBroken(), breaks (+22 more)

### Community 24 - "crafting.js"
Cohesion: 0.06
Nodes (11): breakTime(), canHarvest(), findRecipe(), harvestDrops(), isShearable(), loot, matches(), shapedMatch() (+3 more)

### Community 25 - "items/icons.js"
Cohesion: 0.09
Nodes (38): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+30 more)

### Community 26 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 27 - "voltite-machines.js"
Cohesion: 0.08
Nodes (34): addToCampfire(), doorTick(), inputPower(), axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt() (+26 more)

### Community 28 - "withState"
Cohesion: 0.09
Nodes (34): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+26 more)

### Community 29 - "ai.js"
Cohesion: 0.07
Nodes (11): ChaseGoal, ExplodeGoal, FUGITIVE_REST, FUGITIVE_RUN, heightOf(), MeleeGoal, RangedGoal, SlimeGoal (+3 more)

### Community 30 - "fonctionnels.test.js"
Cohesion: 0.09
Nodes (31): campfireResult(), stepCampfire(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+23 more)

### Community 31 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 32 - "blockReader.js"
Cohesion: 0.09
Nodes (29): ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA, IS_WATER (+21 more)

### Community 33 - "models.js"
Cohesion: 0.07
Nodes (33): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+25 more)

### Community 34 - "Menus.js"
Cohesion: 0.11
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+12 more)

### Community 35 - "Mob.js"
Cohesion: 0.08
Nodes (24): GoalSelector, BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER (+16 more)

### Community 36 - "dynamite.test.js"
Cohesion: 0.08
Nodes (11): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, makeWorld() (+3 more)

### Community 37 - "i18n.js"
Cohesion: 0.11
Nodes (15): PAGE_CHARS, TITLE_CHARS, blockName(), lang, LANGS, nav, t(), debugLines() (+7 more)

### Community 38 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 39 - "attelage.js"
Cohesion: 0.10
Nodes (20): canSaddle(), ENTITY_TICKERS, MOB_INTERACTIONS, canLeash(), collarPoint(), consume(), creative(), drop() (+12 more)

### Community 40 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 41 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 42 - "offline.js"
Cohesion: 0.14
Nodes (24): Ambience, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), lavaSound(), rumbleSound() (+16 more)

### Community 43 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 44 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 45 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 46 - "findGround"
Cohesion: 0.14
Nodes (8): findGround(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize(), herdSize(), lavaSurfaceY(), netherGroupSize()

### Community 47 - "rgb"
Cohesion: 0.11
Nodes (30): abeille(), ane(), araignee(), axolotl(), chat(), chauve_souris(), cheval(), dauphin() (+22 more)

### Community 48 - "mobilier.js"
Cohesion: 0.10
Nodes (22): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+14 more)

### Community 49 - "PlayerView"
Cohesion: 0.13
Nodes (10): tintArmor(), tintHeldItem(), ease(), PlayerView, smooth(), drawCurve(), holdTremble(), impactTime() (+2 more)

### Community 50 - "music.js"
Cohesion: 0.13
Nodes (21): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MusicDirector (+13 more)

### Community 51 - "LucineGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, LucineGoal, PaperGoal

### Community 52 - ".tick"
Cohesion: 0.09
Nodes (11): carryItems(), railExits(), Vehicle, run(), run(), run(), run(), run() (+3 more)

### Community 54 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 55 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 56 - "buildModel"
Cohesion: 0.17
Nodes (16): animateModel(), buildModel(), disposeModel(), ALL_TYPES, buildHeldItem(), disposeHeldItem(), placeInHand(), guardShaders() (+8 more)

### Community 57 - "vnoise"
Cohesion: 0.11
Nodes (27): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+19 more)

### Community 58 - "weaponAnim.js"
Cohesion: 0.15
Nodes (23): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+15 more)

### Community 59 - "LightEngine"
Cohesion: 0.13
Nodes (6): LightEngine, MiniWorld, stone(), tunnelWorld(), place(), place()

### Community 60 - "World"
Cohesion: 0.17
Nodes (3): isSolid(), equalBytes(), World

### Community 61 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 62 - "Goal"
Cohesion: 0.09
Nodes (4): CounselGoal, Goal, SeekShadeGoal, SitGoal

### Community 63 - "buildGoals"
Cohesion: 0.12
Nodes (8): LurkGoal, offset(), StingGoal, SwoopGoal, LOOK, MOVE, SwimGoal, buildGoals()

### Community 64 - "Chunk"
Cohesion: 0.17
Nodes (13): BlockEntities, setMachineBlockEntities(), Chunk, computeChunkLight(), makeWorld(), flatWorld(), makeWorld(), makeWorld() (+5 more)

### Community 65 - "World.js"
Cohesion: 0.14
Nodes (18): MAX_Y, MIN_Y, createGenerator(), DIMENSIONS, getDimension(), DX, DY, DZ (+10 more)

### Community 66 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 67 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 68 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 69 - "nature.test.js"
Cohesion: 0.13
Nodes (16): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree(), LEAVES (+8 more)

### Community 70 - "spritePixels"
Cohesion: 0.24
Nodes (16): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), mixc() (+8 more)

### Community 71 - "features/vegetation.js"
Cohesion: 0.09
Nodes (21): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, FANS, FLOWERS (+13 more)

### Community 72 - "FugitiveGoal"
Cohesion: 0.12
Nodes (5): Élise : des raisons d'y aller, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 73 - "blocs.js"
Cohesion: 0.14
Nodes (21): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+13 more)

### Community 74 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 75 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 76 - "mul"
Cohesion: 0.14
Nodes (21): bateau(), boulette_papier(), canard(), cerf(), chevre(), hippocampe(), joueur(), mix() (+13 more)

### Community 77 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 78 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 79 - "Quality.js"
Cohesion: 0.19
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 80 - "PlayerView.js"
Cohesion: 0.10
Nodes (19): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+11 more)

### Community 81 - "portal.js"
Cohesion: 0.17
Nodes (18): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+10 more)

### Community 82 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 83 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 84 - "package.json"
Cohesion: 0.12
Nodes (14): devDependencies, vite@^6.0.0, name, private, scripts, build, dev, graph (+6 more)

### Community 85 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 87 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 88 - "heldItem.js"
Cohesion: 0.18
Nodes (15): iconBoxes(), iconCanvas(), isFlatBlockIcon(), prepareIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh() (+7 more)

### Community 89 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 90 - "TerrainGenerator"
Cohesion: 0.19
Nodes (3): TerrainGenerator, generator(), chunk()

### Community 91 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 93 - "world.test.js"
Cohesion: 0.31
Nodes (9): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), blockFromStateKey(), DATA_VERSION (+1 more)

### Community 94 - "blockAnimations.test.js"
Cohesion: 0.23
Nodes (11): bindBlockAnimations(), BREAK_TIME, easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, PLACE_TIME (+3 more)

### Community 95 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 96 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 97 - "tir.js"
Cohesion: 0.24
Nodes (12): arrowPayload(), arrowSlot(), BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, CROSSBOW_LOAD, fire() (+4 more)

### Community 99 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 100 - "three"
Cohesion: 0.23
Nodes (8): dependencies, three@^0.170.0, three, applyArmor(), grainTexture(), PIECES, makePlayer(), platform()

### Community 101 - "buildChunkMesh"
Cohesion: 0.35
Nodes (12): terrainGeometry(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner(), makeBuffer(), paddedIndex() (+4 more)

### Community 103 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 104 - "emitPower"
Cohesion: 0.40
Nodes (10): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+2 more)

### Community 110 - "specials.js"
Cohesion: 0.31
Nodes (8): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), specialTick(), teleportAway()

### Community 112 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 115 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 123 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 128 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

### Community 130 - "raycastVoxels"
Cohesion: 0.33
Nodes (6): createHighlight(), outlineBoxes(), outlineGeometry(), rayBox(), raycastVoxels(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1126 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `getItem`, `main.js`, `EntityManager.js`, `dynamite.test.js`, `blocks.js`, `explosionFX.js`, `Fireball`, `elise-entities.test.js`, `findGround`, `.tick`, `Mob`, `BlockReader`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.06270996640537514 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `getItem` to `simulation-hooks.js`, `main.js`, `survie.test.js`, `EntityManager.js`, `Player.js`, `blockIndex`, `blocks.js`, `BLOCK_DEFS`, `elise-entities.test.js`, `portalOpening.js`, `mesher.js`, `mulberry32`, `voltite.js`, `audio.test.js`, `structures/index.js`, `blocks-behaviors.js`, `behaviors.js`, `minimap.test.js`, `voltite-machines.js`, `withState`, `ai.js`, `fonctionnels.test.js`, `trees.js`, `blockReader.js`, `Mob.js`, `dynamite.test.js`, `World.js`, `EliseCity.js`, `EliseGenerator.js`, `nature.test.js`, `features/vegetation.js`, `blocs.js`, `portal.js`, `world.test.js`, `blockAnimations.test.js`, `NetherGenerator.js`, `elise-ville.test.js`, `specials.js`, `water.test.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `simulation-hooks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.036604895904827274 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `getItem`, `simulation-hooks.js`, `survie.test.js`, `EntityManager.js`, `Player.js`, `blockIndex`, `blocks.js`, `portalOpening.js`, `mesher.js`, `mulberry32`, `voltite.js`, `audio.test.js`, `structures/index.js`, `blocks-behaviors.js`, `behaviors.js`, `crafting.js`, `items/icons.js`, `minimap.test.js`, `voltite-machines.js`, `fonctionnels.test.js`, `trees.js`, `blockReader.js`, `dynamite.test.js`, `i18n.js`, `attelage.js`, `mobilier.js`, `World.js`, `nature.test.js`, `features/vegetation.js`, `blocs.js`, `fonctionnels.js`, `PlayerView.js`, `portal.js`, `blockDecor.js`, `heldItem.js`, `world.test.js`, `blockAnimations.test.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._