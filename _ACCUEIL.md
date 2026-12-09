# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 260 files · ~501,939 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3712 nodes · 10441 edges · 141 communities (106 shown, 35 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 497 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3b5e6879`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blocks.js
- elise-entities.test.js
- main.js
- EntityManager
- synth.js
- InventoryScreen
- NetherGenerator.js
- mesher.js
- events.js
- getItem
- EntityManager.js
- voltite.js
- blockIndex
- initAudioAndParticles
- audio.test.js
- survie.test.js
- Mob
- portalOpening.js
- ParticleSystem
- structures/index.js
- blocks-behaviors.js
- behaviors.js
- World
- simulation.test.js
- Player.js
- items/icons.js
- withState
- citadelle.js
- asie.test.js
- trees.js
- crafting.js
- ai.js
- dynamite.test.js
- Vehicle.js
- voltite-machines.js
- models.js
- Keybinds
- Hud.js
- i18n.js
- Simulation
- pages.yml
- explosionFX.js
- Menus.js
- minimap.test.js
- world.test.js
- Player
- constants.js
- EliseGenerator
- rgb
- simulation-hooks.js
- vnoise
- mobilier.js
- steps
- buildGoals
- PlayerView
- HoverGoal
- attelage.js
- fire.js
- water.js
- Mob.js
- Goal
- ItemPreview.js
- Blokara
- EliseGenerator.js
- EliseCity.js
- LightEngine
- PlayerView.js
- BlockAnimations
- music.js
- mul
- blocs.js
- fonctionnels.js
- weaponAnim.js
- Options.js
- entity.test.js
- Quality.js
- TerrainMaterial.js
- package.json
- spritePixels
- headPainter
- heldItem.js
- DayCycle.js
- sleep.js
- Vitals
- blockDecor.js
- TerrainGenerator
- ai-inventees.js
- BlockReader
- attelage.test.js
- Inventory
- Arrow.js
- Fireball.js
- portal.js
- .damage
- FugitiveGoal
- surroundings.js
- steps
- Throwables
- Experience
- .step
- Tutorial
- isSolid
- elise-ville.test.js
- ItemEntity
- Fishing
- survival.js
- bowModel.js
- LucineGoal
- ItemPreview
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- PostFX
- Minimap
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BlockEntities
- SleepController
- XpOrbs
- BreedGoal
- IdleLookGoal
- PanicGoal
- StriderGoal
- WanderGoal
- momie
- Ambience
- BarterGoal
- FollowParentGoal
- Sheet
- NameTagEditor
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 112 edges
2. `withState()` - 100 edges
3. `rgb()` - 92 edges
4. `getItem()` - 89 edges
5. `BLOCK` - 86 edges
6. `BLOCK_DEFS` - 83 edges
7. `blockIndex()` - 74 edges
8. `vnoise()` - 62 edges
9. `Player` - 61 edges
10. `events` - 53 edges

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

## Communities (141 total, 35 thin omitted)

### Community 0 - "blocks.js"
Cohesion: 0.06
Nodes (45): CONTAINER_TYPES, findRecipe(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory(), MECHANISM_MODELS (+37 more)

### Community 1 - "elise-entities.test.js"
Cohesion: 0.05
Nodes (59): three, BARTER, COUNSEL, LOOT, rollLoot(), VERDICT, animateModel(), buildModel() (+51 more)

### Community 2 - "main.js"
Cohesion: 0.03
Nodes (70): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen (+62 more)

### Community 3 - "EntityManager"
Cohesion: 0.05
Nodes (18): directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt() (+10 more)

### Community 4 - "synth.js"
Cohesion: 0.12
Nodes (73): BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound(), lavaSound() (+65 more)

### Community 5 - "InventoryScreen"
Cohesion: 0.06
Nodes (27): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+19 more)

### Community 6 - "NetherGenerator.js"
Cohesion: 0.05
Nodes (19): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+11 more)

### Community 7 - "mesher.js"
Cohesion: 0.05
Nodes (63): rot(), terrainGeometry(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B() (+55 more)

### Community 8 - "events.js"
Cohesion: 0.06
Nodes (46): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem() (+38 more)

### Community 9 - "getItem"
Cohesion: 0.07
Nodes (45): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace(), fuelValue() (+37 more)

### Community 10 - "EntityManager.js"
Cohesion: 0.06
Nodes (56): AMBIENT_CAP, BAT_MAX_Y, biomeSpawns(), canSpawnEliseAt(), canSpawnHostileAt(), canSpawnNetherAt(), canSpawnPassiveAt(), COLD_HOSTILES (+48 more)

### Community 11 - "voltite.js"
Cohesion: 0.08
Nodes (58): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+50 more)

### Community 12 - "blockIndex"
Cohesion: 0.06
Nodes (52): blockIndex(), B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2 (+44 more)

### Community 13 - "initAudioAndParticles"
Cohesion: 0.06
Nodes (14): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+6 more)

### Community 14 - "audio.test.js"
Cohesion: 0.06
Nodes (30): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+22 more)

### Community 15 - "survie.test.js"
Cohesion: 0.07
Nodes (42): SEEDS, isShearable(), applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), compatible() (+34 more)

### Community 16 - "Mob"
Cohesion: 0.07
Nodes (4): GoalSelector, disposeGear(), Mob, wearsGold()

### Community 17 - "portalOpening.js"
Cohesion: 0.10
Nodes (20): PORTAL_TYPES, setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing() (+12 more)

### Community 18 - "ParticleSystem"
Cohesion: 0.13
Nodes (3): hexRgb(), ParticleSystem, rnd()

### Community 19 - "structures/index.js"
Cohesion: 0.09
Nodes (44): mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, SURFACE_KINDS, planBastion() (+36 more)

### Community 20 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (41): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+33 more)

### Community 21 - "behaviors.js"
Cohesion: 0.06
Nodes (41): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+33 more)

### Community 22 - "World"
Cohesion: 0.12
Nodes (16): setMachineBlockEntities(), Chunk, computeChunkLight(), World, makeWorld(), flatWorld(), makeWorld(), makeWorld() (+8 more)

### Community 23 - "simulation.test.js"
Cohesion: 0.07
Nodes (35): isMoist(), trample(), bindBlockAnimations(), BREAK_TIME, easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING (+27 more)

### Community 24 - "Player.js"
Cohesion: 0.07
Nodes (36): matches(), shapedMatch(), bookCost(), DRINK_TIME, drinkPotion(), jumpFactor(), speedFactor(), strengthBonus() (+28 more)

### Community 25 - "items/icons.js"
Cohesion: 0.08
Nodes (40): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+32 more)

### Community 26 - "withState"
Cohesion: 0.08
Nodes (36): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+28 more)

### Community 27 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 28 - "asie.test.js"
Cohesion: 0.07
Nodes (27): MAX_BAMBOO_HEIGHT, SEA_LEVEL, LEAVES, LOGS, LOOT_TABLES, STRUCTURE_CHESTS, at(), cache (+19 more)

### Community 29 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 30 - "crafting.js"
Cohesion: 0.06
Nodes (7): blockDrops(), breakTime(), canHarvest(), harvestDrops(), loot, TIER_LEVEL, trim()

### Community 31 - "ai.js"
Cohesion: 0.10
Nodes (29): findGround(), fleeFrom(), FUGITIVE_REST, FUGITIVE_RUN, blockTop(), DIRS4, IS_LAVA, IS_WATER (+21 more)

### Community 32 - "dynamite.test.js"
Cohesion: 0.07
Nodes (19): TICK, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, run() (+11 more)

### Community 33 - "Vehicle.js"
Cohesion: 0.08
Nodes (9): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, RAIL_DIRS, railExits(), SPECS (+1 more)

### Community 34 - "voltite-machines.js"
Cohesion: 0.09
Nodes (29): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+21 more)

### Community 35 - "models.js"
Cohesion: 0.08
Nodes (31): Dragons, AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+23 more)

### Community 36 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 37 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 38 - "i18n.js"
Cohesion: 0.11
Nodes (14): TITLE_CHARS, blockName(), lang, LANGS, nav, t(), debugLines(), BookScreen (+6 more)

### Community 39 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 40 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 41 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 42 - "Menus.js"
Cohesion: 0.13
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 43 - "minimap.test.js"
Cohesion: 0.13
Nodes (15): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+7 more)

### Community 44 - "world.test.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 46 - "constants.js"
Cohesion: 0.16
Nodes (20): makeMesh(), CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y, MIN_Y, DX, DY, DZ (+12 more)

### Community 47 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 48 - "rgb"
Cohesion: 0.12
Nodes (29): abeille(), ane(), araignee(), axolotl(), chat(), chauve_souris(), cheval(), chevre() (+21 more)

### Community 49 - "simulation-hooks.js"
Cohesion: 0.09
Nodes (22): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), context, currentPlayer() (+14 more)

### Community 50 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+20 more)

### Community 51 - "mobilier.js"
Cohesion: 0.10
Nodes (21): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+13 more)

### Community 52 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 53 - "buildGoals"
Cohesion: 0.09
Nodes (8): ChaseGoal, ExplodeGoal, heightOf(), MeleeGoal, RangedGoal, SlimeGoal, widthOf(), buildGoals()

### Community 54 - "PlayerView"
Cohesion: 0.14
Nodes (8): tintArmor(), ease(), PlayerView, smooth(), drawCurve(), holdTremble(), releaseFollow(), stringVibration()

### Community 55 - "HoverGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, SwoopGoal, PaperGoal

### Community 56 - "attelage.js"
Cohesion: 0.12
Nodes (19): canSaddle(), ENTITY_TICKERS, MOB_INTERACTIONS, canLeash(), collarPoint(), consume(), creative(), drop() (+11 more)

### Community 57 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 58 - "water.js"
Cohesion: 0.10
Nodes (23): AQUIFER_CELL, aquiferAt(), blockIndexOffset, cavernBoost(), cellLevel(), DX, DZ, floodStructures() (+15 more)

### Community 59 - "Mob.js"
Cohesion: 0.11
Nodes (20): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+12 more)

### Community 60 - "Goal"
Cohesion: 0.09
Nodes (4): CounselGoal, Goal, SeekShadeGoal, SitGoal

### Community 61 - "ItemPreview.js"
Cohesion: 0.18
Nodes (14): ALL_TYPES, applyArmor(), grainTexture(), buildHeldItem(), disposeHeldItem(), placeInHand(), guardShaders(), keep (+6 more)

### Community 62 - "Blokara"
Cohesion: 0.09
Nodes (22): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+14 more)

### Community 63 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 64 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 65 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 66 - "PlayerView.js"
Cohesion: 0.09
Nodes (21): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+13 more)

### Community 67 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 68 - "music.js"
Cohesion: 0.16
Nodes (20): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+12 more)

### Community 69 - "mul"
Cohesion: 0.13
Nodes (21): bateau(), boulette_papier(), canard(), cerf(), hippocampe(), joueur(), lapin(), mix() (+13 more)

### Community 70 - "blocs.js"
Cohesion: 0.15
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 71 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 72 - "weaponAnim.js"
Cohesion: 0.17
Nodes (15): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), Spring, SWING_KIND (+7 more)

### Community 73 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 74 - "entity.test.js"
Cohesion: 0.13
Nodes (13): extraOf(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, BIOME_IDS (+5 more)

### Community 75 - "Quality.js"
Cohesion: 0.19
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 76 - "TerrainMaterial.js"
Cohesion: 0.14
Nodes (11): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+3 more)

### Community 77 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 78 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 79 - "headPainter"
Cohesion: 0.25
Nodes (18): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), earOf(), gendarme(), greffier() (+10 more)

### Community 80 - "heldItem.js"
Cohesion: 0.16
Nodes (17): drawMask(), iconBoxes(), iconCanvas(), isFlatBlockIcon(), prepareIcon(), shade(), blockGeometries(), blockGeos (+9 more)

### Community 81 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 82 - "sleep.js"
Cohesion: 0.15
Nodes (16): canSleepAt(), dayTicks(), MONSTER_RANGE, monsterNear(), nextMorning(), plantLight(), say(), useBed() (+8 more)

### Community 84 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 85 - "TerrainGenerator"
Cohesion: 0.18
Nodes (4): smooth(), spline(), TerrainGenerator, chunk()

### Community 86 - "ai-inventees.js"
Cohesion: 0.17
Nodes (7): carryItems(), LurkGoal, offset(), StingGoal, LOOK, MOVE, SwimGoal

### Community 88 - "attelage.test.js"
Cohesion: 0.23
Nodes (13): arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow(), isArrow() (+5 more)

### Community 89 - "Inventory"
Cohesion: 0.25
Nodes (3): Inventory, fakePlayer(), archer()

### Community 90 - "Arrow.js"
Cohesion: 0.17
Nodes (6): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO

### Community 91 - "Fireball.js"
Cohesion: 0.16
Nodes (5): aimFireball(), Fireball, LARGE_FIREBALL, PAPER_BALL, SMALL_FIREBALL

### Community 92 - "portal.js"
Cohesion: 0.23
Nodes (14): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+6 more)

### Community 94 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 95 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 96 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 97 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 98 - "Experience"
Cohesion: 0.26
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 99 - ".step"
Cohesion: 0.17
Nodes (6): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), pointInBoxes(), unionBox()

### Community 101 - "isSolid"
Cohesion: 0.19
Nodes (8): isSolid(), st(), st(), keyAt(), key(), st(), key(), st()

### Community 102 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 103 - "ItemEntity"
Cohesion: 0.25
Nodes (3): ItemEntity, round2(), tintHeldItem()

### Community 104 - "Fishing"
Cohesion: 0.24
Nodes (3): biteDelay(), Fishing, isWaterNum()

### Community 105 - "survival.js"
Cohesion: 0.31
Nodes (8): setFishing(), drinkMessage(), setSimulationContext(), initSurvival(), mobXp(), ORE_XP, oreXp(), SMELT_XP

### Community 106 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 112 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 121 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 130 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

### Community 132 - "Ambience"
Cohesion: 0.40
Nodes (3): Ambience, noiseBuffer(), shared()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1141 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `dynamite.test.js`, `Vehicle.js`, `main.js`, `elise-entities.test.js`, `blocks.js`, `explosionFX.js`, `EntityManager.js`, `entity.test.js`, `getItem`, `Mob`, `BlockReader`, `attelage.test.js`, `Arrow.js`, `Fireball.js`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.061211340206185565 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `elise-entities.test.js`, `main.js`, `NetherGenerator.js`, `mesher.js`, `events.js`, `getItem`, `EntityManager.js`, `voltite.js`, `blockIndex`, `audio.test.js`, `survie.test.js`, `portalOpening.js`, `structures/index.js`, `blocks-behaviors.js`, `behaviors.js`, `simulation.test.js`, `Player.js`, `withState`, `citadelle.js`, `asie.test.js`, `trees.js`, `ai.js`, `dynamite.test.js`, `voltite-machines.js`, `minimap.test.js`, `world.test.js`, `constants.js`, `simulation-hooks.js`, `fire.js`, `water.js`, `Mob.js`, `EliseGenerator.js`, `EliseCity.js`, `blocs.js`, `entity.test.js`, `attelage.test.js`, `portal.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `elise-entities.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.052125100240577385 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `blocks.js` to `elise-entities.test.js`, `NetherGenerator.js`, `mesher.js`, `events.js`, `getItem`, `EntityManager.js`, `voltite.js`, `blockIndex`, `audio.test.js`, `survie.test.js`, `portalOpening.js`, `blocks-behaviors.js`, `behaviors.js`, `simulation.test.js`, `Player.js`, `items/icons.js`, `citadelle.js`, `asie.test.js`, `trees.js`, `crafting.js`, `ai.js`, `dynamite.test.js`, `Vehicle.js`, `voltite-machines.js`, `i18n.js`, `minimap.test.js`, `world.test.js`, `constants.js`, `simulation-hooks.js`, `mobilier.js`, `attelage.js`, `fire.js`, `water.js`, `PlayerView.js`, `blocs.js`, `fonctionnels.js`, `entity.test.js`, `heldItem.js`, `sleep.js`, `blockDecor.js`, `portal.js`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._