# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 287 files · ~602,770 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4355 nodes · 12405 edges · 129 communities (109 shown, 20 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 628 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `63d3a32b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ParticleSystem
- EntityManager.js
- EntityManager
- BLOCK
- synth.js
- Player.js
- main.js
- buildGoals
- blocks.js
- audio.test.js
- InventoryScreen
- mesher.js
- behaviors.js
- BLOCK_DEFS
- events.js
- survie.test.js
- Mob.js
- Mob
- crafting.js
- voltite.js
- portalOpening.js
- chestAnimations.js
- simulation-hooks.js
- PlayerView.js
- TreeFalls
- items/icons.js
- enchantTable.js
- TerrainGenerator.js
- buildModel
- mulberry32
- structures/index.js
- Goal
- models.js
- workbenchAnimations.js
- blockIndex
- findGround
- blocks-behaviors.js
- minimap.test.js
- Vehicle.js
- voltite-machines.js
- withState
- Menus.js
- introWater.js
- LucineGoal
- t
- trees.js
- offline.js
- Hud.js
- TerrainGenerator
- Simulation
- pages.yml
- FugitiveGoal
- explosionFX.js
- keybinds.js
- Arrow.js
- rgb
- EliseGenerator
- heldItem.js
- mul
- mobilier.js
- Player
- PlayerView
- World
- ChunkWriter
- steps
- vnoise
- fire.js
- WorldStorage.js
- species.js
- commerce.js
- water.js
- Blokara
- EliseGenerator.js
- fonctionnels.js
- profondeurs.js
- Chunk
- EliseCity.js
- LightEngine
- illageois.js
- Options.js
- BlockAnimations
- music.js
- flowerSprites.js
- Quality.js
- attelage.js
- ChestAnimations
- package.json
- headPainter
- blockDecor.js
- TerrainMaterial.js
- blocs.js
- morts-vivants.js
- spritePixels
- DayCycle.js
- BlockReader
- BookScreen
- Experience
- blockAnimations.test.js
- faune.js
- retintAll
- portal.js
- Keybinds
- surroundings.js
- .damage
- Vitals
- steps
- glow
- Throwables
- NetherGenerator.js
- elise-ville.test.js
- saplings.js
- .step
- WorkerPool
- FlyGoal
- PostFX
- GhastGoal
- TemptGoal
- Atlas
- BlockEntities
- .constructor
- Preparation
- WaterfallFX
- enchantFX.js
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 124 edges
2. `EntityManager` - 118 edges
3. `ParticleSystem` - 104 edges
4. `withState()` - 103 edges
5. `BLOCK` - 97 edges
6. `getItem()` - 93 edges
7. `BLOCK_DEFS` - 92 edges
8. `vnoise()` - 88 edges
9. `rnd()` - 88 edges
10. `noise()` - 79 edges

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

## Communities (129 total, 20 thin omitted)

### Community 0 - "ParticleSystem"
Cohesion: 0.06
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, hexRgb(), mobMid(), ParticlePool, ParticleSystem, rnd()

### Community 1 - "EntityManager.js"
Cohesion: 0.03
Nodes (87): supports(), extraOf(), rayBox(), canMergeStacks(), mergeStacks(), BARTER, MODEL_TYPES, AMBIENT_CAP (+79 more)

### Community 2 - "EntityManager"
Cohesion: 0.04
Nodes (24): directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), PrimedDynamite, canSpawnBatAt(), canSpawnInWaterAt() (+16 more)

### Community 3 - "BLOCK"
Cohesion: 0.06
Nodes (63): three, hit, TICK, canSaddle(), LOOT, rollLoot(), VERDICT, disposeModel() (+55 more)

### Community 4 - "synth.js"
Cohesion: 0.12
Nodes (91): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+83 more)

### Community 5 - "Player.js"
Cohesion: 0.04
Nodes (72): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace(), fuelValue() (+64 more)

### Community 6 - "main.js"
Cohesion: 0.03
Nodes (80): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen (+72 more)

### Community 7 - "buildGoals"
Cohesion: 0.03
Nodes (32): ChaseGoal, ExplodeGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN (+24 more)

### Community 8 - "blocks.js"
Cohesion: 0.05
Nodes (46): MAX_BAMBOO_HEIGHT, iconMask(), BASE_PATTERNS, BLOCK_COUNT, BLOCK_STYLE, BY_STATE_KEY, CUBE_MODELS, PATTERNS (+38 more)

### Community 9 - "audio.test.js"
Cohesion: 0.05
Nodes (26): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+18 more)

### Community 10 - "InventoryScreen"
Cohesion: 0.06
Nodes (26): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+18 more)

### Community 11 - "mesher.js"
Cohesion: 0.04
Nodes (71): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BARREL_AXIS (+63 more)

### Community 12 - "behaviors.js"
Cohesion: 0.04
Nodes (59): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+51 more)

### Community 13 - "BLOCK_DEFS"
Cohesion: 0.07
Nodes (41): CONTAINER_TYPES, findRecipe(), campfireResult(), stepCampfire(), blockDef(), FUNCTIONAL, itemCategory(), itemsInCategory() (+33 more)

### Community 14 - "events.js"
Cohesion: 0.06
Nodes (50): events, listeners, absorbWater(), byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse() (+42 more)

### Community 15 - "survie.test.js"
Cohesion: 0.06
Nodes (44): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), bookCost(), compatible(), countBookshelves() (+36 more)

### Community 16 - "Mob.js"
Cohesion: 0.04
Nodes (32): BarterGoal, BreedGoal, FollowParentGoal, FUGITIVE_REST, FUGITIVE_RUN, GoalSelector, heightOf(), SitGoal (+24 more)

### Community 17 - "Mob"
Cohesion: 0.05
Nodes (15): BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER, LEATHER_DARK (+7 more)

### Community 18 - "crafting.js"
Cohesion: 0.04
Nodes (25): COUNSEL, DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS (+17 more)

### Community 19 - "voltite.js"
Cohesion: 0.08
Nodes (56): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+48 more)

### Community 20 - "portalOpening.js"
Cohesion: 0.09
Nodes (28): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), portalBlastSound(), portalDroneSound(), portalFlameSound(), portalOpenSound() (+20 more)

### Community 21 - "chestAnimations.js"
Cohesion: 0.06
Nodes (46): getTerrainMaterial(), terrainGeometry(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+38 more)

### Community 22 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (39): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+31 more)

### Community 23 - "PlayerView.js"
Cohesion: 0.06
Nodes (47): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+39 more)

### Community 24 - "TreeFalls"
Cohesion: 0.08
Nodes (20): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+12 more)

### Community 25 - "items/icons.js"
Cohesion: 0.07
Nodes (49): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+41 more)

### Community 26 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+24 more)

### Community 27 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (44): SEA_LEVEL, B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2 (+36 more)

### Community 28 - "buildModel"
Cohesion: 0.09
Nodes (26): animateModel(), buildModel(), ALL_TYPES, applyArmor(), grainTexture(), PIECES, tintArmor(), placeInHand() (+18 more)

### Community 29 - "mulberry32"
Cohesion: 0.13
Nodes (44): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+36 more)

### Community 30 - "structures/index.js"
Cohesion: 0.07
Nodes (39): TEMPLE_EXTENT, TEMPLE_REGION, LOOSE, KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, crowded() (+31 more)

### Community 31 - "Goal"
Cohesion: 0.05
Nodes (6): CounselGoal, EatGrassGoal, Goal, IdleLookGoal, LookAtPlayerGoal, StriderGoal

### Community 32 - "models.js"
Cohesion: 0.06
Nodes (40): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+32 more)

### Community 33 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (20): disposeHeldItem(), tintHeldItem(), _axis, buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle() (+12 more)

### Community 34 - "blockIndex"
Cohesion: 0.11
Nodes (14): blockIndex(), decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), decorateLakes(), placeCaveFalls() (+6 more)

### Community 35 - "findGround"
Cohesion: 0.06
Nodes (7): findGround(), FollowOwnerGoal, FollowPartnerGoal, GoHomeGoal, SeekShadeGoal, WanderGoal, heartTick()

### Community 36 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+26 more)

### Community 37 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 38 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 39 - "voltite-machines.js"
Cohesion: 0.08
Nodes (33): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+25 more)

### Community 40 - "withState"
Cohesion: 0.09
Nodes (33): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+25 more)

### Community 41 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 42 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 43 - "LucineGoal"
Cohesion: 0.07
Nodes (6): airBox(), floorBelow(), HoverGoal, LucineGoal, SwoopGoal, PaperGoal

### Community 44 - "t"
Cohesion: 0.09
Nodes (15): NAME_CHARS, LEVEL_KEYS, blockName(), nav, t(), debugLines(), NameTagEditor, SIGN_CHARS (+7 more)

### Community 45 - "trees.js"
Cohesion: 0.15
Nodes (34): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+26 more)

### Community 46 - "offline.js"
Cohesion: 0.12
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 47 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 48 - "TerrainGenerator"
Cohesion: 0.09
Nodes (15): smooth(), spline(), TerrainGenerator, at(), chunk(), generator(), at(), cache (+7 more)

### Community 49 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 50 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 51 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 52 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 53 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 54 - "Arrow.js"
Cohesion: 0.08
Nodes (11): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, aimFireball(), Fireball (+3 more)

### Community 55 - "rgb"
Cohesion: 0.12
Nodes (30): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+22 more)

### Community 56 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 57 - "heldItem.js"
Cohesion: 0.11
Nodes (20): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), blockFacePixels(), iconBoxes() (+12 more)

### Community 58 - "mul"
Cohesion: 0.10
Nodes (29): bateau(), boulette_papier(), calmar_luisant(), canard(), clapet(), earOf(), guetteur(), hippocampe() (+21 more)

### Community 59 - "mobilier.js"
Cohesion: 0.10
Nodes (22): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+14 more)

### Community 61 - "PlayerView"
Cohesion: 0.15
Nodes (9): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), holdTremble(), releaseFollow() (+1 more)

### Community 62 - "World"
Cohesion: 0.14
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 63 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 64 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 65 - "vnoise"
Cohesion: 0.09
Nodes (27): arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cochon(), cochonGarrigue(), cochonLaineux() (+19 more)

### Community 66 - "fire.js"
Cohesion: 0.15
Nodes (23): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 67 - "WorldStorage.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 68 - "species.js"
Cohesion: 0.09
Nodes (22): canMate(), CLIMATE, CLIMATE_TYPES, climateOf(), DRAGON_TYPES, ELISE_TYPES, FOLLOW_RANGE, GOLD_ARMOR (+14 more)

### Community 69 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 70 - "water.js"
Cohesion: 0.10
Nodes (23): AQUIFER_CELL, aquiferAt(), blockIndexOffset, cavernBoost(), cellLevel(), DX, DZ, floodStructures() (+15 more)

### Community 71 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 72 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 73 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem() (+6 more)

### Community 74 - "profondeurs.js"
Cohesion: 0.12
Nodes (22): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, clearShots(), crumble(), LEVITATION_SECONDS, MITE_CHANCE (+14 more)

### Community 75 - "Chunk"
Cohesion: 0.20
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 76 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 77 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 78 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 79 - "Options.js"
Cohesion: 0.15
Nodes (10): lang, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 80 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 81 - "music.js"
Cohesion: 0.16
Nodes (20): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+12 more)

### Community 82 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 83 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 84 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 86 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 87 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 88 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), prepareIcon(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 89 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 90 - "blocs.js"
Cohesion: 0.18
Nodes (17): axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE, PHARE_PERIOD (+9 more)

### Community 91 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 92 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 93 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 95 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 96 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 97 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 98 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 99 - "retintAll"
Cohesion: 0.21
Nodes (15): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard(), groinard_barbare(), lepisme(), lum() (+7 more)

### Community 100 - "portal.js"
Cohesion: 0.23
Nodes (14): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+6 more)

### Community 102 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 105 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 106 - "glow"
Cohesion: 0.18
Nodes (13): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+5 more)

### Community 107 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 108 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 109 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 110 - "saplings.js"
Cohesion: 0.27
Nodes (9): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree(), SOFT (+1 more)

### Community 115 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 118 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 120 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 123 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1306 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `BLOCK` to `EntityManager.js`, `Player.js`, `main.js`, `blocks.js`, `audio.test.js`, `mesher.js`, `behaviors.js`, `BLOCK_DEFS`, `events.js`, `survie.test.js`, `Mob.js`, `crafting.js`, `voltite.js`, `portalOpening.js`, `chestAnimations.js`, `simulation-hooks.js`, `TreeFalls`, `enchantTable.js`, `TerrainGenerator.js`, `mulberry32`, `structures/index.js`, `workbenchAnimations.js`, `blocks-behaviors.js`, `minimap.test.js`, `voltite-machines.js`, `withState`, `trees.js`, `TerrainGenerator`, `fire.js`, `water.js`, `EliseGenerator.js`, `profondeurs.js`, `EliseCity.js`, `illageois.js`, `blocs.js`, `morts-vivants.js`, `blockAnimations.test.js`, `portal.js`, `NetherGenerator.js`, `elise-ville.test.js`, `saplings.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ParticleSystem` be split into smaller, more focused modules?**
  _Cohesion score 0.055895344886170574 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `ParticleSystem`, `EntityManager.js`, `BLOCK`, `Player.js`, `blocks.js`, `audio.test.js`, `mesher.js`, `behaviors.js`, `events.js`, `survie.test.js`, `Mob.js`, `crafting.js`, `voltite.js`, `portalOpening.js`, `chestAnimations.js`, `simulation-hooks.js`, `PlayerView.js`, `TreeFalls`, `items/icons.js`, `TerrainGenerator.js`, `mulberry32`, `structures/index.js`, `workbenchAnimations.js`, `blocks-behaviors.js`, `minimap.test.js`, `Vehicle.js`, `voltite-machines.js`, `t`, `trees.js`, `TerrainGenerator`, `heldItem.js`, `mobilier.js`, `fire.js`, `WorldStorage.js`, `water.js`, `fonctionnels.js`, `profondeurs.js`, `illageois.js`, `attelage.js`, `blockDecor.js`, `blocs.js`, `morts-vivants.js`, `blockAnimations.test.js`, `portal.js`, `NetherGenerator.js`, `saplings.js`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0347871235721703 - nodes in this community are weakly interconnected._
- **Why does `three` connect `BLOCK` to `ParticleSystem`, `EntityManager.js`, `Player.js`, `main.js`, `blocks.js`, `audio.test.js`, `events.js`, `survie.test.js`, `Mob.js`, `Mob`, `portalOpening.js`, `chestAnimations.js`, `PlayerView.js`, `enchantTable.js`, `buildModel`, `models.js`, `workbenchAnimations.js`, `explosionFX.js`, `Arrow.js`, `heldItem.js`, `attelage.js`, `package.json`, `blockDecor.js`, `TerrainMaterial.js`, `DayCycle.js`, `blockAnimations.test.js`, `PostFX`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._