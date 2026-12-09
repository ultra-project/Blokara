# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 278 files · ~566,548 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4116 nodes · 11660 edges · 145 communities (117 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 592 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `186dbd80`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EntityManager.js
- blocks.js
- main.js
- ParticleSystem
- synth.js
- entity.test.js
- elise-entities.test.js
- portalOpening.js
- InventoryScreen.js
- BLOCK_DEFS
- crafting.js
- mesher.js
- TerrainGenerator.js
- getItem
- enchantTable.js
- simulation-hooks.js
- behaviors.js
- withState
- structures/index.js
- survie.test.js
- audio/index.js
- blockIndex
- items/icons.js
- Mob
- trees.js
- voltite.js
- BlockReader
- models.js
- blocks-behaviors.js
- citadelle.js
- chestAnimations.js
- minimap.test.js
- voltite-machines.js
- t
- Vehicle
- Player
- introWater.js
- simulation.js
- InventoryScreen
- audio.test.js
- rgb
- Keybinds
- asie.js
- ai.js
- Simulation
- pages.yml
- ChaseGoal
- mul
- NetherGenerator
- music.js
- Menus.js
- buildGoals
- Mob.js
- vnoise
- ChunkWriter
- steps
- AvatarPreview.js
- fire.js
- fonctionnels.js
- blocs.test.js
- features/vegetation.js
- commerce.js
- PlayerView
- Goal
- Blokara
- PlayerView.js
- weaponAnim.js
- pyramides.test.js
- LightEngine
- offline.js
- EliseGenerator.js
- headPainter
- illageois.js
- BlockAnimations
- EliseGenerator
- stations.js
- .damage
- Experience
- Options.js
- attelage.js
- Quality.js
- ChestAnimations
- package.json
- enchanting.js
- spritePixels
- TerrainMaterial.js
- EliseCity.js
- morts-vivants.js
- DayCycle.js
- AvoidPlayerGoal
- commands.js
- Hud.js
- blockDecor.js
- Hud
- BookScreen
- WorldStorage
- faune.js
- objets-lot5.test.js
- heldItem.js
- FugitiveGoal
- surroundings.js
- IdleLookGoal
- .constructor
- Vitals
- steps
- Throwables
- isLiquid
- Tutorial
- NetherGenerator.js
- elise-ville.test.js
- asie.test.js
- icon
- bowModel.js
- LucineGoal
- Arrow
- emitPower
- ItemPreview
- FlyGoal
- GoHomeGoal
- ItemEntity
- PostFX
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- Chat
- StriderGoal
- nether-behaviors.js
- enchantFX.js
- .cityColumn
- BarterGoal
- CounselGoal
- FollowParentGoal
- Sheet
- momie
- vacheFroide
- Stats
- .landmarkColumn
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 120 edges
2. `EntityManager` - 116 edges
3. `withState()` - 101 edges
4. `BLOCK` - 92 edges
5. `getItem()` - 91 edges
6. `BLOCK_DEFS` - 87 edges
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

## Communities (145 total, 28 thin omitted)

### Community 0 - "EntityManager.js"
Cohesion: 0.03
Nodes (80): findGround(), IS_WATER, LIQUID, supports(), directionText(), EntityManager, rayBox(), rollBarter() (+72 more)

### Community 1 - "blocks.js"
Cohesion: 0.06
Nodes (53): canSaddle(), LOOT, rollLoot(), VERDICT, BIOME_SPAWNS, SPECIES, VARIANTS, findRecipe() (+45 more)

### Community 2 - "main.js"
Cohesion: 0.03
Nodes (73): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, chestAnims (+65 more)

### Community 3 - "ParticleSystem"
Cohesion: 0.07
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 4 - "synth.js"
Cohesion: 0.12
Nodes (83): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+75 more)

### Community 5 - "entity.test.js"
Cohesion: 0.04
Nodes (59): three, carryItems(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4 (+51 more)

### Community 6 - "elise-entities.test.js"
Cohesion: 0.04
Nodes (47): aimFireball(), Fireball, animateModel(), buildModel(), disposeModel(), MODEL_TYPES, ELISE_BIOME_IDS, NETHER_BIOME_IDS (+39 more)

### Community 7 - "portalOpening.js"
Cohesion: 0.07
Nodes (37): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+29 more)

### Community 8 - "InventoryScreen.js"
Cohesion: 0.07
Nodes (47): events, listeners, fuelValue(), LOOT_BLOCKS, byKey, byKind, lookedAtLiquid(), registerItemUse() (+39 more)

### Community 9 - "BLOCK_DEFS"
Cohesion: 0.07
Nodes (42): AMETHYST_STAGES, createWaterMaterial(), decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk() (+34 more)

### Community 10 - "crafting.js"
Cohesion: 0.04
Nodes (29): BARTER, COUNSEL, DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+21 more)

### Community 11 - "mesher.js"
Cohesion: 0.05
Nodes (63): PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BARREL_AXIS, BLOCK_BY_KEY_NUM (+55 more)

### Community 12 - "TerrainGenerator.js"
Cohesion: 0.06
Nodes (45): decorateDeep(), AQUIFER_CELL, aquiferAt(), blockIndexOffset, cavernBoost(), cellLevel(), decorateLakes(), DX (+37 more)

### Community 13 - "getItem"
Cohesion: 0.06
Nodes (51): useItem(), BREW_SECONDS, BREWING, brewResult(), canBrew(), DRINK_TIME, drinkPotion(), EFFECT_INFO (+43 more)

### Community 14 - "enchantTable.js"
Cohesion: 0.07
Nodes (37): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+29 more)

### Community 15 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (44): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+36 more)

### Community 16 - "behaviors.js"
Cohesion: 0.05
Nodes (44): boxes(), consume(), def(), drop(), face6(), held(), paintingMotif(), showcase() (+36 more)

### Community 17 - "withState"
Cohesion: 0.06
Nodes (33): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+25 more)

### Community 18 - "structures/index.js"
Cohesion: 0.08
Nodes (49): mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS (+41 more)

### Community 19 - "survie.test.js"
Cohesion: 0.07
Nodes (33): randomBook(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+25 more)

### Community 20 - "audio/index.js"
Cohesion: 0.06
Nodes (15): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+7 more)

### Community 21 - "blockIndex"
Cohesion: 0.11
Nodes (19): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), equalBytes(), World, makeWorld() (+11 more)

### Community 22 - "items/icons.js"
Cohesion: 0.07
Nodes (49): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+41 more)

### Community 23 - "Mob"
Cohesion: 0.07
Nodes (3): GoalSelector, Mob, sizesOf()

### Community 24 - "trees.js"
Cohesion: 0.10
Nodes (45): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), acacia(), acajou() (+37 more)

### Community 25 - "voltite.js"
Cohesion: 0.09
Nodes (45): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+37 more)

### Community 26 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 27 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+35 more)

### Community 28 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (35): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 29 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 30 - "chestAnimations.js"
Cohesion: 0.08
Nodes (32): getTerrainMaterial(), doubleChest(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+24 more)

### Community 31 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 32 - "voltite-machines.js"
Cohesion: 0.08
Nodes (34): addToCampfire(), doorTick(), inputPower(), axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt() (+26 more)

### Community 33 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 34 - "Vehicle"
Cohesion: 0.08
Nodes (3): Body, PrimedDynamite, Vehicle

### Community 36 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 37 - "simulation.js"
Cohesion: 0.07
Nodes (31): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+23 more)

### Community 38 - "InventoryScreen"
Cohesion: 0.15
Nodes (4): InventoryScreen, loadList(), saveList(), stackSig()

### Community 39 - "audio.test.js"
Cohesion: 0.09
Nodes (23): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+15 more)

### Community 40 - "rgb"
Cohesion: 0.11
Nodes (33): abeille(), ane(), axolotl(), chat(), chauve_souris(), cheval(), cheval_squelette(), chevre() (+25 more)

### Community 41 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 42 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 43 - "ai.js"
Cohesion: 0.09
Nodes (9): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, HoverGoal, SwoopGoal, LOOK, MOVE (+1 more)

### Community 44 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 45 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 46 - "ChaseGoal"
Cohesion: 0.08
Nodes (8): ChaseGoal, ExplodeGoal, heightOf(), ConjureGoal, MeleeGoal, RangedGoal, SlimeGoal, widthOf()

### Community 47 - "mul"
Cohesion: 0.12
Nodes (31): araignee(), araignee_venimeuse(), bateau(), boulette_papier(), calmar_luisant(), canard(), cerf(), cheval_zombie() (+23 more)

### Community 48 - "NetherGenerator"
Cohesion: 0.14
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 49 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 50 - "Menus.js"
Cohesion: 0.12
Nodes (18): showPause(), clockText(), decorate(), UI_ICONS, ago(), controlsHtml(), creditsHtml(), escapeHtml() (+10 more)

### Community 51 - "buildGoals"
Cohesion: 0.09
Nodes (11): CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN, VexGoal, LurkGoal, offset() (+3 more)

### Community 52 - "Mob.js"
Cohesion: 0.10
Nodes (23): BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER, LEATHER_DARK (+15 more)

### Community 53 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+20 more)

### Community 54 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 55 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 56 - "AvatarPreview.js"
Cohesion: 0.15
Nodes (16): applyArmor(), grainTexture(), buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject() (+8 more)

### Community 57 - "fire.js"
Cohesion: 0.15
Nodes (23): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 58 - "fonctionnels.js"
Cohesion: 0.09
Nodes (18): currentWorld(), lookFacing(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), def(), drop(), held() (+10 more)

### Community 59 - "blocs.test.js"
Cohesion: 0.11
Nodes (21): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+13 more)

### Community 60 - "features/vegetation.js"
Cohesion: 0.08
Nodes (25): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateSulfur() (+17 more)

### Community 61 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 62 - "PlayerView"
Cohesion: 0.16
Nodes (6): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 63 - "Goal"
Cohesion: 0.08
Nodes (4): BreedGoal, Goal, SeekShadeGoal, SitGoal

### Community 64 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 65 - "PlayerView.js"
Cohesion: 0.08
Nodes (23): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+15 more)

### Community 66 - "weaponAnim.js"
Cohesion: 0.17
Nodes (17): CAM, drawCurve(), FP, holdTremble(), IMPACT_T, impactTime(), releaseFollow(), sampleTrack() (+9 more)

### Community 67 - "pyramides.test.js"
Cohesion: 0.11
Nodes (17): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+9 more)

### Community 68 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 69 - "offline.js"
Cohesion: 0.20
Nodes (16): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+8 more)

### Community 70 - "EliseGenerator.js"
Cohesion: 0.10
Nodes (20): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+12 more)

### Community 71 - "headPainter"
Cohesion: 0.21
Nodes (22): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), earOf() (+14 more)

### Community 72 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 73 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 74 - "EliseGenerator"
Cohesion: 0.15
Nodes (3): EliseGenerator, hash3(), reader()

### Community 75 - "stations.js"
Cohesion: 0.16
Nodes (19): matches(), shapedMatch(), ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability() (+11 more)

### Community 76 - ".damage"
Cohesion: 0.15
Nodes (7): armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), ignoresWear(), miningMultiplier(), selectedStack()

### Community 77 - "Experience"
Cohesion: 0.15
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 78 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 79 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 80 - "Quality.js"
Cohesion: 0.19
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 82 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 83 - "enchanting.js"
Cohesion: 0.21
Nodes (16): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+8 more)

### Community 84 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 85 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, PATTERNS (+2 more)

### Community 86 - "EliseCity.js"
Cohesion: 0.19
Nodes (18): AWNINGS, blockColumn(), boxColumn(), courtyard(), FACADES, FLOWERS, GLASS, haussBuilding() (+10 more)

### Community 87 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 88 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 89 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 90 - "commands.js"
Cohesion: 0.15
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+6 more)

### Community 91 - "Hud.js"
Cohesion: 0.18
Nodes (13): MAX_AIR, MAX_HEALTH, MAX_HUNGER, CARDINALS, ICONS, applySky(), DAY, hex() (+5 more)

### Community 92 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 93 - "Hud"
Cohesion: 0.16
Nodes (3): bar(), headingOf(), Hud

### Community 94 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 95 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 96 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 97 - "objets-lot5.test.js"
Cohesion: 0.20
Nodes (10): DEATH_SAVERS, ARCHEO, ARCHEO_ITEMS, archeoPick(), brush(), BRUSH_STROKES, def(), HORN_COOLDOWN (+2 more)

### Community 98 - "heldItem.js"
Cohesion: 0.20
Nodes (14): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+6 more)

### Community 99 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 100 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 102 - ".constructor"
Cohesion: 0.19
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 104 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 105 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 106 - "isLiquid"
Cohesion: 0.26
Nodes (4): pointInBoxes(), rayBox(), raycastVoxels(), isLiquid()

### Community 108 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 109 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 110 - "asie.test.js"
Cohesion: 0.21
Nodes (9): MAX_BAMBOO_HEIGHT, at(), cache, census(), chunk(), g, key(), NEW_BLOCKS (+1 more)

### Community 111 - "icon"
Cohesion: 0.35
Nodes (5): iconURL(), icon(), escapeHtml(), itemName(), showTalismanFlash()

### Community 112 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 115 - "emitPower"
Cohesion: 0.40
Nodes (10): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+2 more)

### Community 119 - "ItemEntity"
Cohesion: 0.25
Nodes (3): ItemEntity, round2(), tintHeldItem()

### Community 120 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 128 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 131 - "nether-behaviors.js"
Cohesion: 0.38
Nodes (6): igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), PORTAL_TYPES, registerBreak()

### Community 132 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 133 - ".cityColumn"
Cohesion: 0.33
Nodes (5): districtOf(), floorDiv(), isBoulevard(), streetColumn(), plotsOf()

### Community 138 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 139 - "vacheFroide"
Cohesion: 0.40
Nodes (5): vache(), vache_champignon(), vacheChaude(), vacheFroide(), vacheTemperee()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1234 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `EntityManager.js`, `main.js`, `nether-behaviors.js`, `entity.test.js`, `elise-entities.test.js`, `portalOpening.js`, `InventoryScreen.js`, `BLOCK_DEFS`, `crafting.js`, `mesher.js`, `TerrainGenerator.js`, `getItem`, `enchantTable.js`, `simulation-hooks.js`, `behaviors.js`, `withState`, `structures/index.js`, `survie.test.js`, `trees.js`, `voltite.js`, `blocks-behaviors.js`, `citadelle.js`, `chestAnimations.js`, `minimap.test.js`, `voltite-machines.js`, `simulation.js`, `audio.test.js`, `asie.js`, `ai.js`, `Mob.js`, `fire.js`, `blocs.test.js`, `features/vegetation.js`, `pyramides.test.js`, `EliseGenerator.js`, `illageois.js`, `enchanting.js`, `EliseCity.js`, `morts-vivants.js`, `objets-lot5.test.js`, `NetherGenerator.js`, `elise-ville.test.js`, `asie.test.js`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02857142857142857 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager.js` to `blocks.js`, `Vehicle`, `main.js`, `entity.test.js`, `elise-entities.test.js`, `getItem`, `Arrow`, `Mob`, `BlockReader`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0581140350877193 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `EntityManager.js`, `blocks.js`, `nether-behaviors.js`, `entity.test.js`, `portalOpening.js`, `InventoryScreen.js`, `crafting.js`, `mesher.js`, `TerrainGenerator.js`, `getItem`, `enchantTable.js`, `simulation-hooks.js`, `behaviors.js`, `withState`, `survie.test.js`, `audio/index.js`, `items/icons.js`, `trees.js`, `voltite.js`, `blocks-behaviors.js`, `citadelle.js`, `chestAnimations.js`, `minimap.test.js`, `voltite-machines.js`, `t`, `simulation.js`, `audio.test.js`, `fire.js`, `fonctionnels.js`, `blocs.test.js`, `features/vegetation.js`, `PlayerView.js`, `pyramides.test.js`, `illageois.js`, `stations.js`, `attelage.js`, `enchanting.js`, `morts-vivants.js`, `blockDecor.js`, `objets-lot5.test.js`, `heldItem.js`, `NetherGenerator.js`, `asie.test.js`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._