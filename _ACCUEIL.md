# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 270 files · ~546,878 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3986 nodes · 11277 edges · 153 communities (117 shown, 36 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 559 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `37d3684f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ref_node_assert
- TerrainGenerator.js
- items/icons.js
- main.js
- synth.js
- EntityManager.js
- blocks.js
- Player.js
- items.js
- EntityManager
- voltite.js
- World
- blockIndex
- BLOCK_DEFS
- entity.test.js
- ParticleSystem
- constants.js
- portalOpening.js
- mesher.js
- initAudioAndParticles
- audio.test.js
- BlockReader
- trees.js
- Mob
- blocks-behaviors.js
- asie.test.js
- InventoryScreen
- models.js
- citadelle.js
- voltite-machines.js
- t
- simulation-hooks.js
- structures/index.js
- Menus.js
- minimap.test.js
- ai.js
- chestAnimations.js
- rgb
- mobilier.js
- Simulation
- pages.yml
- buildGoals
- keybinds.js
- findGround
- fire.test.js
- EliseGenerator
- music.js
- crafting.js
- vnoise
- AvatarPreview.js
- simulation.test.js
- enchantTable.js
- .tick
- PlayerView.js
- steps
- getItem
- ChaseGoal
- commerce.js
- survival.js
- PlayerView
- Hud.js
- Goal
- Mob.js
- Blokara
- obtention.test.js
- BlockAnimations
- offline.js
- EliseGenerator.js
- blocs.js
- EnchantTables
- EliseCity.js
- LightEngine
- Player
- weaponAnim.js
- Fireball
- mul
- InventoryScreen.js
- fonctionnels.js
- Quality.js
- Options.js
- attelage.js
- portal.js
- package.json
- Vehicle
- ChestAnimations
- TerrainMaterial.js
- particles.js
- biomes.test.js
- asie.js
- harness.js
- headPainter
- enchanting.js
- morts-vivants.js
- DayCycle.js
- AvoidPlayerGoal
- sleep.js
- Experience
- .damage
- village.js
- ChunkWriter
- WorldStorage
- pyramid.js
- faune.js
- Keybinds
- buildChunkMesh
- blockAnimations.test.js
- FugitiveGoal
- retintAll
- icon
- TradeScreen.js
- Vitals
- steps
- commands.js
- maxStack
- Throwables
- elise-ville.test.js
- specials.js
- bowModel.js
- heldItem.js
- LucineGoal
- .step
- ItemPreview
- SkyClock.js
- FlyGoal
- GoHomeGoal
- ItemEntity
- .constructor
- PostFX
- Minimap
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BlockEntities
- computeBoxes
- withState
- BreedGoal
- IdleLookGoal
- StriderGoal
- SignEditor
- momie
- SurvivalHud.js
- .updateTarget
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
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (153 total, 36 thin omitted)

### Community 0 - "ref_node_assert"
Cohesion: 0.05
Nodes (66): ARROW_GRAVITY, FORWARD, TIP_GEO, BARTER, COUNSEL, LOOT, rollLoot(), VERDICT (+58 more)

### Community 1 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (69): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+61 more)

### Community 2 - "items/icons.js"
Cohesion: 0.05
Nodes (73): MASKS_OBJETS, SHERD_MOTIFS, BARK, blades(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+65 more)

### Community 3 - "main.js"
Cohesion: 0.03
Nodes (74): findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera (+66 more)

### Community 4 - "synth.js"
Cohesion: 0.14
Nodes (72): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+64 more)

### Community 5 - "EntityManager.js"
Cohesion: 0.05
Nodes (66): ARROW_SPEED, IS_WATER, LIQUID, supports(), MERGE_RADIUS, PICKUP_DELAY_DEFAULT, AMBIENT_CAP, BAT_MAX_Y (+58 more)

### Community 6 - "blocks.js"
Cohesion: 0.06
Nodes (43): events, listeners, byKey, byKind, DEATH_SAVERS, useItem(), BOOK_PAGES, cleanPages() (+35 more)

### Community 7 - "Player.js"
Cohesion: 0.06
Nodes (46): CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace(), blockDrops() (+38 more)

### Community 8 - "items.js"
Cohesion: 0.06
Nodes (47): findRecipe(), matches(), shapedMatch(), trim(), campfireResult(), stepCampfire(), ANVIL_WEAR, anvilResult() (+39 more)

### Community 9 - "EntityManager"
Cohesion: 0.05
Nodes (15): directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), canMate(), hybridOf() (+7 more)

### Community 10 - "voltite.js"
Cohesion: 0.08
Nodes (56): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+48 more)

### Community 11 - "World"
Cohesion: 0.09
Nodes (24): setMachineBlockEntities(), isSolid(), Chunk, computeChunkLight(), World, makeWorld(), flatWorld(), makeWorld() (+16 more)

### Community 12 - "blockIndex"
Cohesion: 0.07
Nodes (18): blockIndex(), bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR (+10 more)

### Community 13 - "BLOCK_DEFS"
Cohesion: 0.06
Nodes (41): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), registerItemUse() (+33 more)

### Community 14 - "entity.test.js"
Cohesion: 0.06
Nodes (35): three, DIRS4, IS_LAVA, LAVA, WATER, Body, hit, TICK (+27 more)

### Community 15 - "ParticleSystem"
Cohesion: 0.11
Nodes (3): hexRgb(), ParticleSystem, rnd()

### Community 16 - "constants.js"
Cohesion: 0.08
Nodes (32): createWaterMaterial(), decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), blockFromStateKey() (+24 more)

### Community 17 - "portalOpening.js"
Cohesion: 0.10
Nodes (22): demonGrowlSound(), portalFlameSound(), portalOpenSound(), setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES (+14 more)

### Community 18 - "mesher.js"
Cohesion: 0.05
Nodes (50): PATTERN, AO_LEVELS, aoTmp, AXIS, BLOCK_BY_KEY_NUM, boxCache, chestStyle(), connectionMask() (+42 more)

### Community 19 - "initAudioAndParticles"
Cohesion: 0.07
Nodes (12): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+4 more)

### Community 20 - "audio.test.js"
Cohesion: 0.06
Nodes (32): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+24 more)

### Community 21 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 22 - "trees.js"
Cohesion: 0.11
Nodes (42): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), acacia(), acajou() (+34 more)

### Community 24 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING, isAir() (+28 more)

### Community 25 - "asie.test.js"
Cohesion: 0.07
Nodes (23): runCommand(), MAX_BAMBOO_HEIGHT, Chat, LOOT_TABLES, at(), cache, census(), chunk() (+15 more)

### Community 26 - "InventoryScreen"
Cohesion: 0.11
Nodes (10): takeFurnaceXp(), fuelValue(), countBookshelves(), fitsSlot(), InventoryScreen, isRummagedKey(), loadList(), same() (+2 more)

### Community 27 - "models.js"
Cohesion: 0.07
Nodes (36): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+28 more)

### Community 28 - "citadelle.js"
Cohesion: 0.16
Nodes (33): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+25 more)

### Community 29 - "voltite-machines.js"
Cohesion: 0.09
Nodes (32): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 30 - "t"
Cohesion: 0.10
Nodes (16): NAME_CHARS, PAGE_CHARS, TITLE_CHARS, blockName(), lang, LANGS, nav, t() (+8 more)

### Community 31 - "simulation-hooks.js"
Cohesion: 0.08
Nodes (30): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+22 more)

### Community 32 - "structures/index.js"
Cohesion: 0.13
Nodes (31): mulberry32(), int(), regionSeed(), KINDS, recorded, SURFACE_KINDS, planBastion(), nearVillage() (+23 more)

### Community 33 - "Menus.js"
Cohesion: 0.11
Nodes (18): showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml(), groups() (+10 more)

### Community 34 - "minimap.test.js"
Cohesion: 0.12
Nodes (17): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+9 more)

### Community 35 - "ai.js"
Cohesion: 0.09
Nodes (10): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, HoverGoal, SwoopGoal, LOOK, MOVE (+2 more)

### Community 36 - "chestAnimations.js"
Cohesion: 0.10
Nodes (26): getTerrainMaterial(), tintHeldItem(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+18 more)

### Community 37 - "rgb"
Cohesion: 0.11
Nodes (32): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+24 more)

### Community 38 - "mobilier.js"
Cohesion: 0.09
Nodes (23): boxesOf(), lookFacing(), boxes(), consume(), def(), drop(), face6(), held() (+15 more)

### Community 39 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 40 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 41 - "buildGoals"
Cohesion: 0.07
Nodes (8): BarterGoal, LurkGoal, offset(), StingGoal, SitGoal, SwimGoal, WanderGoal, buildGoals()

### Community 42 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 43 - "findGround"
Cohesion: 0.13
Nodes (7): findGround(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize(), herdSize(), shouldDespawnHostile()

### Community 44 - "fire.test.js"
Cohesion: 0.14
Nodes (24): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+16 more)

### Community 45 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 46 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 48 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 49 - "AvatarPreview.js"
Cohesion: 0.15
Nodes (17): ALL_TYPES, buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted() (+9 more)

### Community 50 - "simulation.test.js"
Cohesion: 0.09
Nodes (24): CROPS, isMoist(), trample(), BLOCKED, DEFAULT_SIM_DISTANCE, DX, DZ, FLUID (+16 more)

### Community 51 - "enchantTable.js"
Cohesion: 0.15
Nodes (27): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+19 more)

### Community 52 - ".tick"
Cohesion: 0.08
Nodes (12): carryItems(), extraOf(), PrimedDynamite, run(), run(), run(), ticks(), run() (+4 more)

### Community 53 - "PlayerView.js"
Cohesion: 0.08
Nodes (26): BOW_FULL, CROSSBOW_LOAD, ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), _a (+18 more)

### Community 54 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 55 - "getItem"
Cohesion: 0.16
Nodes (18): arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow(), isArrow() (+10 more)

### Community 56 - "ChaseGoal"
Cohesion: 0.09
Nodes (7): ChaseGoal, ExplodeGoal, heightOf(), MeleeGoal, RangedGoal, SlimeGoal, widthOf()

### Community 57 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 58 - "survival.js"
Cohesion: 0.12
Nodes (11): biteDelay(), Fishing, isWaterNum(), setFishing(), drinkMessage(), setSimulationContext(), initSurvival(), mobXp() (+3 more)

### Community 59 - "PlayerView"
Cohesion: 0.16
Nodes (8): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 60 - "Hud.js"
Cohesion: 0.10
Nodes (9): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+1 more)

### Community 61 - "Goal"
Cohesion: 0.08
Nodes (4): CounselGoal, FollowParentGoal, Goal, SeekShadeGoal

### Community 62 - "Mob.js"
Cohesion: 0.11
Nodes (18): GoalSelector, blockTop(), COLD_TINT, CURE_TINT, FIRE_TINT, FLAME_GEO, FLAME_MAT_A, FLAME_MAT_B (+10 more)

### Community 63 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 64 - "obtention.test.js"
Cohesion: 0.11
Nodes (19): isShearable(), ENCHANTMENTS, randomBook(), BITE_WINDOW, catchCategory(), FISH, JUNK, MAX_LINE (+11 more)

### Community 65 - "BlockAnimations"
Cohesion: 0.18
Nodes (5): isFlatBlockIcon(), animatable(), BlockAnimations, cubeLight(), key()

### Community 66 - "offline.js"
Cohesion: 0.19
Nodes (17): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+9 more)

### Community 67 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 68 - "blocs.js"
Cohesion: 0.13
Nodes (22): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+14 more)

### Community 69 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 70 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 71 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 73 - "weaponAnim.js"
Cohesion: 0.16
Nodes (16): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), Spring (+8 more)

### Community 74 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 75 - "mul"
Cohesion: 0.14
Nodes (21): bateau(), boulette_papier(), calmar_luisant(), canard(), hippocampe(), joueur(), mix(), mouton() (+13 more)

### Community 76 - "InventoryScreen.js"
Cohesion: 0.19
Nodes (17): LOOT_BLOCKS, FUEL_BREWS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor() (+9 more)

### Community 77 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 78 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 79 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 80 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 81 - "portal.js"
Cohesion: 0.18
Nodes (17): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), isAnyPortal(), isFillable(), lightByPlayer() (+9 more)

### Community 82 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 85 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, PATTERNS (+2 more)

### Community 86 - "particles.js"
Cohesion: 0.15
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), ParticlePool, rnd(), WaterfallFX

### Community 87 - "biomes.test.js"
Cohesion: 0.13
Nodes (14): BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), growTree() (+6 more)

### Community 88 - "asie.js"
Cohesion: 0.14
Nodes (16): GRAD3, bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine() (+8 more)

### Community 89 - "harness.js"
Cohesion: 0.15
Nodes (14): BOX, box(), buildLabel(), buildSaddle(), canSaddle(), IRON, LEATHER, LEATHER_DARK (+6 more)

### Community 90 - "headPainter"
Cohesion: 0.25
Nodes (18): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), earOf(), gendarme(), greffier() (+10 more)

### Community 91 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 92 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 93 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 94 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 95 - "sleep.js"
Cohesion: 0.18
Nodes (9): MONSTER_RANGE, bedRespawnSpot(), FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS, SleepController, standable() (+1 more)

### Community 96 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 98 - "village.js"
Cohesion: 0.17
Nodes (14): torii(), door(), farm(), house(), lamp(), planVillage(), plaza(), road() (+6 more)

### Community 100 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 101 - "pyramid.js"
Cohesion: 0.17
Nodes (13): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece(), planPyramid() (+5 more)

### Community 102 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 104 - "buildChunkMesh"
Cohesion: 0.28
Nodes (15): terrainGeometry(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner(), makeBuffer() (+7 more)

### Community 105 - "blockAnimations.test.js"
Cohesion: 0.21
Nodes (12): bindBlockAnimations(), BREAK_TIME, easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, NEIGHBORS (+4 more)

### Community 106 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 107 - "retintAll"
Cohesion: 0.23
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lum() (+6 more)

### Community 108 - "icon"
Cohesion: 0.31
Nodes (7): findItem(), itemsInCategory(), normalize(), iconURL(), icon(), escapeHtml(), itemName()

### Community 109 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 111 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 112 - "commands.js"
Cohesion: 0.17
Nodes (11): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+3 more)

### Community 113 - "maxStack"
Cohesion: 0.32
Nodes (10): BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut(), weightOf() (+2 more)

### Community 114 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 115 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 117 - "specials.js"
Cohesion: 0.24
Nodes (10): SOLID, DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), specialTick() (+2 more)

### Community 118 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 119 - "heldItem.js"
Cohesion: 0.25
Nodes (10): blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture(), faceTextures, flatGeos (+2 more)

### Community 123 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 128 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 136 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 138 - "computeBoxes"
Cohesion: 0.32
Nodes (8): rot(), B(), computeBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox(), wirePointing()

### Community 139 - "withState"
Cohesion: 0.32
Nodes (8): iconBoxes(), stateKeyOf(), withState(), mainPiece(), interior(), porch(), num(), num()

### Community 145 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 147 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1200 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `ref_node_assert`, `main.js`, `EntityManager.js`, `blocks.js`, `Fireball`, `findGround`, `entity.test.js`, `Vehicle`, `.tick`, `BlockReader`, `getItem`, `Mob`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ref_node_assert` be split into smaller, more focused modules?**
  _Cohesion score 0.04555761698618842 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `ref_node_assert`, `TerrainGenerator.js`, `main.js`, `EntityManager.js`, `Player.js`, `items.js`, `voltite.js`, `blockIndex`, `BLOCK_DEFS`, `entity.test.js`, `constants.js`, `portalOpening.js`, `mesher.js`, `audio.test.js`, `trees.js`, `blocks-behaviors.js`, `asie.test.js`, `citadelle.js`, `voltite-machines.js`, `simulation-hooks.js`, `structures/index.js`, `minimap.test.js`, `ai.js`, `chestAnimations.js`, `mobilier.js`, `fire.test.js`, `simulation.test.js`, `enchantTable.js`, `getItem`, `Mob.js`, `EliseGenerator.js`, `blocs.js`, `EliseCity.js`, `portal.js`, `biomes.test.js`, `asie.js`, `enchanting.js`, `morts-vivants.js`, `village.js`, `pyramid.js`, `blockAnimations.test.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `TerrainGenerator.js` be split into smaller, more focused modules?**
  _Cohesion score 0.037606837606837605 - nodes in this community are weakly interconnected._
- **Why does `three` connect `entity.test.js` to `ref_node_assert`, `PostFX`, `items/icons.js`, `main.js`, `EntityManager.js`, `blocks.js`, `Player.js`, `constants.js`, `portalOpening.js`, `audio.test.js`, `BlockReader`, `models.js`, `chestAnimations.js`, `AvatarPreview.js`, `enchantTable.js`, `PlayerView.js`, `getItem`, `Mob.js`, `obtention.test.js`, `attelage.js`, `package.json`, `TerrainMaterial.js`, `particles.js`, `harness.js`, `DayCycle.js`, `blockAnimations.test.js`, `bowModel.js`, `heldItem.js`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._