# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 287 files · ~602,400 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4354 nodes · 12399 edges · 141 communities (116 shown, 25 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 628 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `39893cf9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EntityManager
- entity.test.js
- ParticleSystem
- blocks.js
- Mob.js
- main.js
- synth.js
- audio.test.js
- EntityManager.js
- InventoryScreen
- portal.js
- Player.js
- TerrainGenerator.js
- ai.js
- mesher.js
- voltite.js
- chestAnimations.js
- crafting.js
- Goal
- structures/index.js
- Mob
- Vehicle.js
- blockIndex
- items/icons.js
- enchantTable.js
- events.js
- survie.test.js
- BlockReader
- trees.js
- simulation-hooks.js
- getItem
- models.js
- blocks-behaviors.js
- enchanting.js
- behaviors.js
- citadelle.js
- rand
- t
- Menus.js
- workbenchAnimations.js
- introWater.js
- mobilier.js
- voltite-machines.js
- treeFall.js
- constants.js
- asie.test.js
- Hud.js
- Simulation
- asie.js
- pages.yml
- FugitiveGoal
- keybinds.js
- minimap.test.js
- music.js
- blockReader.js
- rgb
- AvatarPreview.js
- EliseGenerator
- mul
- PlayerView
- steps
- vnoise
- fire.js
- simulation.test.js
- hash2D
- commerce.js
- creatures-lot6d.test.js
- TreeFalls
- features/vegetation.js
- obtention.test.js
- fonctionnels.js
- Blokara
- EliseGenerator.js
- attelage.test.js
- PlayerView.js
- EliseCity.js
- LightEngine
- illageois.js
- weaponAnim.js
- BlockAnimations
- flowerSprites.js
- Quality.js
- Options.js
- NetherGenerator.js
- blocs.js
- Player
- package.json
- headPainter
- TerrainMaterial.js
- morts-vivants.js
- spritePixels
- DayCycle.js
- biomes.test.js
- harness.js
- faune.js
- buildChunkMesh
- blockDecor.js
- ChunkWriter
- BookScreen
- Experience
- WorldStorage
- Vitals
- blockAnimations.test.js
- retintAll
- Keybinds
- heldItem.js
- surroundings.js
- world.test.js
- leashes.js
- steps
- glow
- Throwables
- elise-ville.test.js
- isSolid
- Fireball
- bowModel.js
- NetherStructures
- portalOpening.js
- .step
- ItemPreview
- FlyGoal
- GoHomeGoal
- ItemEntity
- .constructor
- PostFX
- Minimap
- WorkerPool
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- enchantFX.js
- withState
- .updateTarget
- Stats
- .get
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

## Communities (141 total, 25 thin omitted)

### Community 0 - "EntityManager"
Cohesion: 0.03
Nodes (31): findGround(), carryItems(), SeekShadeGoal, WanderGoal, directionText(), EntityManager, extraOf(), rollBarter() (+23 more)

### Community 1 - "entity.test.js"
Cohesion: 0.04
Nodes (77): three, hit, TICK, LARGE_FIREBALL, PAPER_BALL, SMALL_FIREBALL, ITEM_LIFETIME, PICKUP_DELAY_PLAYER (+69 more)

### Community 2 - "ParticleSystem"
Cohesion: 0.06
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 3 - "blocks.js"
Cohesion: 0.06
Nodes (47): CONTAINER_TYPES, absorbWater(), findRecipe(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory() (+39 more)

### Community 4 - "Mob.js"
Cohesion: 0.03
Nodes (35): ChaseGoal, ExplodeGoal, ConjureGoal, LaserGoal, VexGoal, LurkGoal, offset(), StingGoal (+27 more)

### Community 5 - "main.js"
Cohesion: 0.03
Nodes (75): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, chestAnims (+67 more)

### Community 6 - "synth.js"
Cohesion: 0.11
Nodes (87): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+79 more)

### Community 7 - "audio.test.js"
Cohesion: 0.04
Nodes (32): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+24 more)

### Community 8 - "EntityManager.js"
Cohesion: 0.04
Nodes (71): supports(), rayBox(), MERGE_RADIUS, PICKUP_DELAY_DEFAULT, AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns() (+63 more)

### Community 9 - "InventoryScreen"
Cohesion: 0.06
Nodes (24): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+16 more)

### Community 10 - "portal.js"
Cohesion: 0.07
Nodes (37): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+29 more)

### Community 11 - "Player.js"
Cohesion: 0.06
Nodes (43): fellTree(), harvestDrops(), armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), ignoresWear(), miningMultiplier() (+35 more)

### Community 12 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (45): B, BIOME_NAMES_FR, BIOMES, decorateDeep(), decorateSulfur(), AQUIFER_CELL, aquiferAt(), blockIndexOffset (+37 more)

### Community 13 - "ai.js"
Cohesion: 0.05
Nodes (18): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, GhastGoal, heightOf(), HoverGoal, CAST_TICKS (+10 more)

### Community 14 - "mesher.js"
Cohesion: 0.04
Nodes (61): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BLOCK_BY_KEY_NUM (+53 more)

### Community 15 - "voltite.js"
Cohesion: 0.08
Nodes (57): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+49 more)

### Community 16 - "chestAnimations.js"
Cohesion: 0.06
Nodes (31): tintHeldItem(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+23 more)

### Community 17 - "crafting.js"
Cohesion: 0.05
Nodes (20): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace(), blockDrops() (+12 more)

### Community 18 - "Goal"
Cohesion: 0.04
Nodes (8): BarterGoal, BreedGoal, CounselGoal, EatGrassGoal, FollowParentGoal, Goal, IdleLookGoal, StriderGoal

### Community 19 - "structures/index.js"
Cohesion: 0.09
Nodes (46): mulberry32(), TEMPLE_EXTENT, TEMPLE_REGION, int(), LOOSE, regionSeed(), KINDS, recorded (+38 more)

### Community 20 - "Mob"
Cohesion: 0.06
Nodes (6): GoalSelector, disposeGear(), Mob, sizesOf(), validVariant(), wearsGold()

### Community 21 - "Vehicle.js"
Cohesion: 0.06
Nodes (17): IS_WATER, Body, fuseLook(), PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH (+9 more)

### Community 22 - "blockIndex"
Cohesion: 0.11
Nodes (18): BlockEntities, setMachineBlockEntities(), Chunk, blockIndex(), computeChunkLight(), World, makeWorld(), flatWorld() (+10 more)

### Community 23 - "items/icons.js"
Cohesion: 0.07
Nodes (49): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+41 more)

### Community 24 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+24 more)

### Community 25 - "events.js"
Cohesion: 0.07
Nodes (33): events, listeners, CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, WATER_GROW_CHANCE, byKey, byKind (+25 more)

### Community 26 - "survie.test.js"
Cohesion: 0.07
Nodes (29): randomBook(), addCompost(), compostChance(), BITE_WINDOW, biteDelay(), catchCategory(), Fishing, isWaterNum() (+21 more)

### Community 27 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 28 - "trees.js"
Cohesion: 0.10
Nodes (43): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), acacia(), acajou() (+35 more)

### Community 29 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (33): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+25 more)

### Community 30 - "getItem"
Cohesion: 0.11
Nodes (34): canMergeStacks(), mergeStacks(), BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), bookItems() (+26 more)

### Community 31 - "models.js"
Cohesion: 0.06
Nodes (40): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+32 more)

### Community 32 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING, isAir() (+26 more)

### Community 33 - "enchanting.js"
Cohesion: 0.10
Nodes (34): matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves() (+26 more)

### Community 34 - "behaviors.js"
Cohesion: 0.08
Nodes (33): waterArea(), berryHarvest(), igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), growCrop(), blockBroken() (+25 more)

### Community 35 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 36 - "rand"
Cohesion: 0.13
Nodes (31): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+23 more)

### Community 37 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 38 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 39 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (18): getTerrainMaterial(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle() (+10 more)

### Community 40 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 41 - "mobilier.js"
Cohesion: 0.08
Nodes (28): boxesOf(), chestBox(), lookFacing(), boxes(), consume(), def(), drop(), face6() (+20 more)

### Community 42 - "voltite-machines.js"
Cohesion: 0.09
Nodes (30): addToCampfire(), axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt(), def(), dispense() (+22 more)

### Community 43 - "treeFall.js"
Cohesion: 0.08
Nodes (27): findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH (+19 more)

### Community 44 - "constants.js"
Cohesion: 0.13
Nodes (23): createWaterMaterial(), makeMesh(), CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y, MIN_Y, createGenerator(), getDimension() (+15 more)

### Community 45 - "asie.test.js"
Cohesion: 0.08
Nodes (23): dropsOf(), setSimulationContext(), SEA_LEVEL, LOOT_TABLES, at(), cache, census(), chunk() (+15 more)

### Community 46 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 47 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 48 - "asie.js"
Cohesion: 0.09
Nodes (27): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+19 more)

### Community 49 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 50 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 51 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 52 - "minimap.test.js"
Cohesion: 0.13
Nodes (15): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+7 more)

### Community 53 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 54 - "blockReader.js"
Cohesion: 0.10
Nodes (18): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4 (+10 more)

### Community 55 - "rgb"
Cohesion: 0.12
Nodes (30): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+22 more)

### Community 56 - "AvatarPreview.js"
Cohesion: 0.15
Nodes (19): ALL_TYPES, applyArmor(), grainTexture(), buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial() (+11 more)

### Community 57 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 58 - "mul"
Cohesion: 0.10
Nodes (29): bateau(), boulette_papier(), calmar_luisant(), canard(), clapet(), earOf(), guetteur(), hippocampe() (+21 more)

### Community 59 - "PlayerView"
Cohesion: 0.15
Nodes (9): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow() (+1 more)

### Community 60 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 61 - "vnoise"
Cohesion: 0.09
Nodes (27): arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cochon(), cochonGarrigue(), cochonLaineux() (+19 more)

### Community 62 - "fire.js"
Cohesion: 0.15
Nodes (23): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+15 more)

### Community 63 - "simulation.test.js"
Cohesion: 0.09
Nodes (22): isMoist(), BLOCKED, DEFAULT_SIM_DISTANCE, DX, DZ, FLUID, GRAVITY_DELAY, HARDENS (+14 more)

### Community 64 - "hash2D"
Cohesion: 0.18
Nodes (4): bilerp(), NetherGenerator, hash2D(), chunk()

### Community 65 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 66 - "creatures-lot6d.test.js"
Cohesion: 0.13
Nodes (24): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, clearShots(), crumble(), LEVITATION_SECONDS, MITE_CHANCE (+16 more)

### Community 68 - "features/vegetation.js"
Cohesion: 0.08
Nodes (24): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), FANS (+16 more)

### Community 69 - "obtention.test.js"
Cohesion: 0.09
Nodes (20): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, isShearable() (+12 more)

### Community 70 - "fonctionnels.js"
Cohesion: 0.10
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 71 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 72 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 73 - "attelage.test.js"
Cohesion: 0.15
Nodes (19): canSaddle(), canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, arrowPayload(), arrowSlot() (+11 more)

### Community 74 - "PlayerView.js"
Cohesion: 0.09
Nodes (22): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+14 more)

### Community 75 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 76 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 77 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 78 - "weaponAnim.js"
Cohesion: 0.16
Nodes (16): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), Spring (+8 more)

### Community 79 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 80 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 81 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 82 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 83 - "NetherGenerator.js"
Cohesion: 0.10
Nodes (14): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+6 more)

### Community 84 - "blocs.js"
Cohesion: 0.15
Nodes (19): currentWorld(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+11 more)

### Community 86 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 87 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 88 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, PATTERNS (+2 more)

### Community 89 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 90 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 91 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 92 - "biomes.test.js"
Cohesion: 0.14
Nodes (13): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), LEAVES, LOGS (+5 more)

### Community 93 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 94 - "faune.js"
Cohesion: 0.17
Nodes (15): ENTITY_TICKERS, MOB_INTERACTIONS, climateOf(), pickVariant(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE (+7 more)

### Community 95 - "buildChunkMesh"
Cohesion: 0.24
Nodes (17): terrainGeometry(), meshOne(), buildTreeMesh(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt() (+9 more)

### Community 96 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 98 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 99 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 100 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 102 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 103 - "retintAll"
Cohesion: 0.21
Nodes (15): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard(), groinard_barbare(), lepisme(), lum() (+7 more)

### Community 105 - "heldItem.js"
Cohesion: 0.19
Nodes (14): iconCanvas(), isFlatBlockIcon(), prepareIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock() (+6 more)

### Community 106 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 107 - "world.test.js"
Cohesion: 0.31
Nodes (9): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), blockFromStateKey(), DATA_VERSION (+1 more)

### Community 108 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 109 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 110 - "glow"
Cohesion: 0.18
Nodes (13): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+5 more)

### Community 111 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 112 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 113 - "isSolid"
Cohesion: 0.21
Nodes (8): isSolid(), st(), st(), keyAt(), key(), st(), key(), st()

### Community 115 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 117 - "portalOpening.js"
Cohesion: 0.24
Nodes (9): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), portalBlastSound(), portalDroneSound(), portalOpenSound(), HIT_STOP (+1 more)

### Community 124 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 131 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 133 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 134 - "withState"
Cohesion: 0.38
Nodes (7): stateKeyOf(), withState(), mainPiece(), interior(), porch(), num(), num()

### Community 135 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1305 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `entity.test.js`, `Mob.js`, `main.js`, `audio.test.js`, `EntityManager.js`, `portal.js`, `Player.js`, `TerrainGenerator.js`, `ai.js`, `mesher.js`, `voltite.js`, `chestAnimations.js`, `crafting.js`, `structures/index.js`, `enchantTable.js`, `events.js`, `survie.test.js`, `trees.js`, `simulation-hooks.js`, `blocks-behaviors.js`, `enchanting.js`, `behaviors.js`, `citadelle.js`, `voltite-machines.js`, `treeFall.js`, `constants.js`, `asie.test.js`, `asie.js`, `minimap.test.js`, `blockReader.js`, `fire.js`, `simulation.test.js`, `creatures-lot6d.test.js`, `features/vegetation.js`, `obtention.test.js`, `EliseGenerator.js`, `attelage.test.js`, `EliseCity.js`, `illageois.js`, `NetherGenerator.js`, `blocs.js`, `morts-vivants.js`, `biomes.test.js`, `blockAnimations.test.js`, `world.test.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `EntityManager` be split into smaller, more focused modules?**
  _Cohesion score 0.03212496315944592 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `blocks.js` to `entity.test.js`, `audio.test.js`, `EntityManager.js`, `portal.js`, `Player.js`, `TerrainGenerator.js`, `mesher.js`, `voltite.js`, `chestAnimations.js`, `crafting.js`, `structures/index.js`, `Vehicle.js`, `items/icons.js`, `events.js`, `survie.test.js`, `trees.js`, `simulation-hooks.js`, `blocks-behaviors.js`, `enchanting.js`, `behaviors.js`, `citadelle.js`, `t`, `workbenchAnimations.js`, `mobilier.js`, `voltite-machines.js`, `treeFall.js`, `constants.js`, `asie.test.js`, `minimap.test.js`, `blockReader.js`, `fire.js`, `simulation.test.js`, `creatures-lot6d.test.js`, `features/vegetation.js`, `obtention.test.js`, `fonctionnels.js`, `attelage.test.js`, `PlayerView.js`, `illageois.js`, `NetherGenerator.js`, `blocs.js`, `morts-vivants.js`, `biomes.test.js`, `blockDecor.js`, `blockAnimations.test.js`, `heldItem.js`, `world.test.js`, `portalOpening.js`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `entity.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04032983508245877 - nodes in this community are weakly interconnected._
- **Why does `events` connect `events.js` to `entity.test.js`, `blocks.js`, `Mob.js`, `main.js`, `EntityManager.js`, `Player.js`, `ai.js`, `voltite.js`, `Vehicle.js`, `survie.test.js`, `simulation-hooks.js`, `getItem`, `blocks-behaviors.js`, `behaviors.js`, `mobilier.js`, `voltite-machines.js`, `treeFall.js`, `constants.js`, `keybinds.js`, `blockReader.js`, `fire.js`, `simulation.test.js`, `commerce.js`, `creatures-lot6d.test.js`, `obtention.test.js`, `fonctionnels.js`, `attelage.test.js`, `PlayerView.js`, `illageois.js`, `blocs.js`, `morts-vivants.js`, `faune.js`, `BookScreen`, `blockAnimations.test.js`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._