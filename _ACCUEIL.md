# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 243 files · ~468,297 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3482 nodes · 9636 edges · 137 communities (104 shown, 33 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 455 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `83c13fcf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blockIndex
- EntityManager
- items.js
- elise-entities.test.js
- behaviors.js
- EntityManager.js
- main.js
- Keybinds
- synth.js
- voltite.js
- structures/index.js
- Mob.js
- mesher.js
- audio/index.js
- blocks.js
- portalOpening.js
- BlockReader
- crafting.js
- rgb
- Mob
- blocks-behaviors.js
- withState
- items/icons.js
- InventoryScreen
- minimap.test.js
- citadelle.js
- voltite-machines.js
- trees.js
- audio.test.js
- LucineGoal
- Menus.js
- blockAnimations.test.js
- ParticleSystem
- simulation-hooks.js
- models.js
- survie.test.js
- pages.yml
- heldItem.js
- Player
- Simulation
- dynamite.test.js
- NetherGenerator.js
- music.js
- vnoise
- mobilier.js
- Hud.js
- steps
- ItemPreview.js
- hash2D
- Vehicle.js
- Player.js
- WorldStorage.js
- buildGoals
- InventoryScreen.js
- commands.js
- nature.test.js
- EliseCity.js
- EliseGenerator
- Blokara
- EliseGenerator.js
- getItem
- fonctionnels.js
- Vitals
- spritePixels
- PlayerView.js
- LightEngine
- portal.js
- World
- Fireball
- fishing.js
- Chunk
- Quality.js
- PlayerView
- Goal
- blocs.js
- icon
- package.json
- stations.js
- enchanting.js
- TerrainMaterial.js
- Inventory
- DayCycle.js
- survival.js
- Experience
- weaponAnim.js
- blockDecor.js
- ChunkWriter
- ChaseGoal
- headPainter
- FugitiveGoal
- .updateActions
- frame
- steps
- sleep.js
- Throwables
- asie.test.js
- t
- bowModel.js
- elise-ville.test.js
- specials.js
- tir.js
- .constructor
- SkyClock.js
- WorkerPool
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- BlockEntities
- PostFX
- Surroundings
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- computeBoxes
- SleepController
- BreedGoal
- PanicGoal
- StriderGoal
- WanderGoal
- momie
- .invalidateChunkCache
- Ambience
- CounselGoal
- FollowParentGoal
- Stats
- .landmarkColumn
- player.test.js
- Spring
- CLAUDE.md
- graphify-hook.sh
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 107 edges
2. `withState()` - 95 edges
3. `rgb()` - 87 edges
4. `BLOCK` - 80 edges
5. `getItem()` - 79 edges
6. `BLOCK_DEFS` - 78 edges
7. `blockIndex()` - 66 edges
8. `Player` - 61 edges
9. `vnoise()` - 57 edges
10. `World` - 50 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (137 total, 33 thin omitted)

### Community 0 - "blockIndex"
Cohesion: 0.04
Nodes (62): blockIndex(), BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt() (+54 more)

### Community 1 - "EntityManager"
Cohesion: 0.04
Nodes (21): findGround(), fleeFrom(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), canSpawnBatAt() (+13 more)

### Community 2 - "items.js"
Cohesion: 0.06
Nodes (47): CONTAINER_TYPES, findRecipe(), smeltResult(), trim(), nav, blockDef(), CATEGORIES, FUNCTIONAL (+39 more)

### Community 3 - "elise-entities.test.js"
Cohesion: 0.05
Nodes (61): FUGITIVE_RUN, BARTER, COUNSEL, LOOT, rollLoot(), rollVerdict(), VERDICT, animateModel() (+53 more)

### Community 4 - "behaviors.js"
Cohesion: 0.04
Nodes (61): blockDrops(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+53 more)

### Community 5 - "EntityManager.js"
Cohesion: 0.05
Nodes (62): ARROW_SPEED, canMergeStacks(), mergeStacks(), MODEL_TYPES, AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns() (+54 more)

### Community 6 - "main.js"
Cohesion: 0.03
Nodes (63): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, camera (+55 more)

### Community 7 - "Keybinds"
Cohesion: 0.05
Nodes (23): lang, ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES (+15 more)

### Community 8 - "synth.js"
Cohesion: 0.15
Nodes (57): birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), lavaSound(), rumbleSound(), smooth() (+49 more)

### Community 9 - "voltite.js"
Cohesion: 0.08
Nodes (58): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+50 more)

### Community 10 - "structures/index.js"
Cohesion: 0.08
Nodes (48): GRAD3, mulberry32(), TEMPLE_EXTENT, TEMPLE_REGION, int(), LOOSE, regionSeed(), KINDS (+40 more)

### Community 11 - "Mob.js"
Cohesion: 0.07
Nodes (40): three, FUGITIVE_REST, GoalSelector, carryItems(), LOOK, MeleeGoal, MOVE, ARROW_GRAVITY (+32 more)

### Community 12 - "mesher.js"
Cohesion: 0.06
Nodes (53): terrainGeometry(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, BLOCK_BY_KEY_NUM, boxCache (+45 more)

### Community 13 - "audio/index.js"
Cohesion: 0.06
Nodes (15): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+7 more)

### Community 14 - "blocks.js"
Cohesion: 0.08
Nodes (33): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem(), ARCHEO, ARCHEO_ITEMS (+25 more)

### Community 15 - "portalOpening.js"
Cohesion: 0.10
Nodes (20): openFrame(), setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing() (+12 more)

### Community 16 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 17 - "crafting.js"
Cohesion: 0.05
Nodes (13): SHEEP_COLORS, isShearable(), loot, TIER_LEVEL, ENCHANTMENTS, BREWING, CREATIVE_ONLY, HAVE (+5 more)

### Community 18 - "rgb"
Cohesion: 0.09
Nodes (45): abeille(), ane(), araignee(), axolotl(), bateau(), boulette_papier(), canard(), cerf() (+37 more)

### Community 20 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (35): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 21 - "withState"
Cohesion: 0.09
Nodes (35): stateKeyOf(), withState(), B, bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform() (+27 more)

### Community 22 - "items/icons.js"
Cohesion: 0.09
Nodes (38): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+30 more)

### Community 23 - "InventoryScreen"
Cohesion: 0.14
Nodes (6): maxStack(), InventoryScreen, loadList(), same(), saveList(), stackSig()

### Community 24 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 25 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 26 - "voltite-machines.js"
Cohesion: 0.09
Nodes (32): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 27 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 28 - "audio.test.js"
Cohesion: 0.08
Nodes (26): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+18 more)

### Community 29 - "LucineGoal"
Cohesion: 0.07
Nodes (6): airBox(), floorBelow(), HoverGoal, LucineGoal, SwoopGoal, PaperGoal

### Community 30 - "Menus.js"
Cohesion: 0.10
Nodes (19): quitToTitle(), showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml() (+11 more)

### Community 31 - "blockAnimations.test.js"
Cohesion: 0.12
Nodes (14): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, easeOutBack(), FALL_STEP, key(), LAND_TIME (+6 more)

### Community 32 - "ParticleSystem"
Cohesion: 0.15
Nodes (3): ParticlePool, ParticleSystem, rnd()

### Community 33 - "simulation-hooks.js"
Cohesion: 0.08
Nodes (28): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+20 more)

### Community 34 - "models.js"
Cohesion: 0.08
Nodes (30): Dragons, AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, DEFS (+22 more)

### Community 35 - "survie.test.js"
Cohesion: 0.15
Nodes (20): CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y, MIN_Y, SEA_LEVEL, createGenerator(), getDimension(), DX (+12 more)

### Community 36 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 37 - "heldItem.js"
Cohesion: 0.10
Nodes (21): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), iconBoxes(), isFlatBlockIcon() (+13 more)

### Community 38 - "Player"
Cohesion: 0.11
Nodes (3): jumpFactor(), speedFactor(), Player

### Community 39 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 40 - "dynamite.test.js"
Cohesion: 0.09
Nodes (11): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, makeWorld() (+3 more)

### Community 41 - "NetherGenerator.js"
Cohesion: 0.09
Nodes (14): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+6 more)

### Community 42 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 43 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 44 - "mobilier.js"
Cohesion: 0.10
Nodes (21): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+13 more)

### Community 45 - "Hud.js"
Cohesion: 0.10
Nodes (10): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+2 more)

### Community 46 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 47 - "ItemPreview.js"
Cohesion: 0.15
Nodes (9): disposeHeldItem(), placeInHand(), guardShaders(), keep, lightStamp(), warmUp(), AvatarPreview, previewWarmObjects() (+1 more)

### Community 48 - "hash2D"
Cohesion: 0.18
Nodes (4): bilerp(), NetherGenerator, hash2D(), chunk()

### Community 49 - "Vehicle.js"
Cohesion: 0.10
Nodes (8): BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, RAIL_DIRS, railExits(), SPECS, Vehicle

### Community 50 - "Player.js"
Cohesion: 0.12
Nodes (21): armorEnchantReduction(), bonusDamage(), enchantLevel(), miningMultiplier(), DRINK_TIME, strengthBonus(), ARMORED_SOURCES, createHighlight() (+13 more)

### Community 51 - "WorldStorage.js"
Cohesion: 0.15
Nodes (13): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+5 more)

### Community 52 - "buildGoals"
Cohesion: 0.10
Nodes (7): BarterGoal, LurkGoal, offset(), StingGoal, SitGoal, SwimGoal, buildGoals()

### Community 53 - "InventoryScreen.js"
Cohesion: 0.14
Nodes (19): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, takeFurnaceXp(), tickFurnace(), fuelValue(), SMELT_SECONDS (+11 more)

### Community 54 - "commands.js"
Cohesion: 0.11
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+6 more)

### Community 55 - "nature.test.js"
Cohesion: 0.11
Nodes (18): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), registerUse() (+10 more)

### Community 56 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 57 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 58 - "Blokara"
Cohesion: 0.09
Nodes (22): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+14 more)

### Community 59 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 60 - "getItem"
Cohesion: 0.14
Nodes (16): breakTime(), canHarvest(), harvestDrops(), drinkPotion(), isBottle(), iconCanvas(), iconMask(), getItem() (+8 more)

### Community 61 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held(), heldItem() (+6 more)

### Community 63 - "spritePixels"
Cohesion: 0.24
Nodes (16): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), mixc() (+8 more)

### Community 64 - "PlayerView.js"
Cohesion: 0.09
Nodes (21): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+13 more)

### Community 65 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 66 - "portal.js"
Cohesion: 0.14
Nodes (20): ETERNAL, igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildPortal(), buildPortalInner(), fillFrame() (+12 more)

### Community 68 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 69 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 70 - "Chunk"
Cohesion: 0.17
Nodes (14): setMachineBlockEntities(), Chunk, computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld(), makeWorld() (+6 more)

### Community 71 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 72 - "PlayerView"
Cohesion: 0.18
Nodes (5): ease(), PlayerView, drawCurve(), holdTremble(), releaseFollow()

### Community 73 - "Goal"
Cohesion: 0.11
Nodes (3): Goal, IdleLookGoal, SeekShadeGoal

### Community 74 - "blocs.js"
Cohesion: 0.16
Nodes (19): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+11 more)

### Community 75 - "icon"
Cohesion: 0.21
Nodes (13): findItem(), LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor() (+5 more)

### Community 76 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 77 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 78 - "enchanting.js"
Cohesion: 0.21
Nodes (16): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+8 more)

### Community 79 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 80 - "Inventory"
Cohesion: 0.19
Nodes (5): ignoresWear(), Inventory, shieldBlocks(), fakePlayer(), archer()

### Community 81 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 82 - "survival.js"
Cohesion: 0.20
Nodes (9): setFishing(), drinkMessage(), initSurvival(), mobXp(), oreXp(), orbTexture(), SIZES, splitXp() (+1 more)

### Community 83 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 84 - "weaponAnim.js"
Cohesion: 0.23
Nodes (14): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), SWING_KIND, SWING_TIMES (+6 more)

### Community 85 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 87 - "ChaseGoal"
Cohesion: 0.15
Nodes (3): ChaseGoal, ExplodeGoal, RangedGoal

### Community 88 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 89 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 91 - "frame"
Cohesion: 0.14
Nodes (7): frame(), openWorld(), save(), travel(), updateFog(), updateNightVision(), Preparation

### Community 92 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 93 - "sleep.js"
Cohesion: 0.21
Nodes (9): MONSTER_RANGE, bedRespawnSpot(), FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS, standable(), WAKE_FADE (+1 more)

### Community 94 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 95 - "asie.test.js"
Cohesion: 0.19
Nodes (10): BLOCK_STYLE, PATTERNS, at(), cache, census(), chunk(), g, key() (+2 more)

### Community 96 - "t"
Cohesion: 0.23
Nodes (6): blockName(), t(), debugLines(), SIGN_CHARS, SIGN_LINES, SignEditor

### Community 97 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 98 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 99 - "specials.js"
Cohesion: 0.27
Nodes (9): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+1 more)

### Community 100 - "tir.js"
Cohesion: 0.27
Nodes (8): BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, CROSSBOW_LOAD, fire(), takeArrow(), updateDrawing()

### Community 102 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 107 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 109 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 110 - "Surroundings"
Cohesion: 0.36
Nodes (3): buildKindTable(), MAX_TORCHES, Surroundings

### Community 117 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 118 - "computeBoxes"
Cohesion: 0.32
Nodes (8): rot(), B(), computeBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox(), wirePointing()

### Community 124 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

### Community 126 - "Ambience"
Cohesion: 0.40
Nodes (3): Ambience, noiseBuffer(), shared()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1088 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `blockIndex`, `items.js`, `elise-entities.test.js`, `behaviors.js`, `EntityManager.js`, `main.js`, `voltite.js`, `structures/index.js`, `Mob.js`, `mesher.js`, `portalOpening.js`, `blocks-behaviors.js`, `withState`, `minimap.test.js`, `citadelle.js`, `voltite-machines.js`, `trees.js`, `audio.test.js`, `blockAnimations.test.js`, `simulation-hooks.js`, `survie.test.js`, `dynamite.test.js`, `NetherGenerator.js`, `Player.js`, `nature.test.js`, `EliseCity.js`, `EliseGenerator.js`, `getItem`, `portal.js`, `blocs.js`, `enchanting.js`, `asie.test.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blockIndex` be split into smaller, more focused modules?**
  _Cohesion score 0.03693314633006078 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `items.js`, `elise-entities.test.js`, `Fireball`, `EntityManager.js`, `main.js`, `dynamite.test.js`, `BlockReader`, `Vehicle.js`, `Mob`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `EntityManager` be split into smaller, more focused modules?**
  _Cohesion score 0.042776998597475455 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `blocks.js` to `blockIndex`, `items.js`, `elise-entities.test.js`, `behaviors.js`, `EntityManager.js`, `voltite.js`, `structures/index.js`, `Mob.js`, `mesher.js`, `audio/index.js`, `portalOpening.js`, `crafting.js`, `blocks-behaviors.js`, `items/icons.js`, `minimap.test.js`, `citadelle.js`, `voltite-machines.js`, `trees.js`, `audio.test.js`, `blockAnimations.test.js`, `simulation-hooks.js`, `survie.test.js`, `heldItem.js`, `dynamite.test.js`, `NetherGenerator.js`, `mobilier.js`, `Vehicle.js`, `Player.js`, `WorldStorage.js`, `InventoryScreen.js`, `nature.test.js`, `fonctionnels.js`, `PlayerView.js`, `portal.js`, `fishing.js`, `blocs.js`, `stations.js`, `enchanting.js`, `blockDecor.js`, `sleep.js`, `asie.test.js`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._