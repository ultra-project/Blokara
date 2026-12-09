# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 264 files · ~525,747 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3847 nodes · 10876 edges · 154 communities (114 shown, 40 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 548 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7ee1f000`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- elise-entities.test.js
- blockIndex
- ParticleSystem
- EntityManager
- items/icons.js
- withState
- simulation-hooks.js
- synth.js
- audio.test.js
- Keybinds
- EntityManager.js
- mesher.js
- main.js
- voltite.js
- Mob.js
- NetherGenerator
- crafting.js
- portalOpening.js
- BLOCK_DEFS
- BlockReader
- Player.js
- Mob
- InventoryScreen
- models.js
- blocks-behaviors.js
- voltite-machines.js
- trees.js
- mobilier.js
- Menus.js
- dynamite.test.js
- nature.test.js
- blockAnimations.test.js
- offline.js
- entity.test.js
- behaviors.js
- structures/index.js
- rgb
- Simulation
- pages.yml
- music.js
- Vehicle.js
- vnoise
- throwables.test.js
- EliseGenerator
- PlayerView.js
- LightEngine
- steps
- PlayerView
- Hud.js
- World
- attelage.test.js
- fire.js
- commerce.js
- t
- nether/index.js
- mulberry32
- Blokara
- objets-lot5.test.js
- blocks.js
- EliseGenerator.js
- Player
- Chunk
- EliseCity.js
- fonctionnels.js
- Fireball
- mul
- ItemPreview.js
- fishing.js
- weaponAnim.js
- Quality.js
- package.json
- Goal
- InventoryScreen.js
- blocs.js
- getItem
- stations.js
- portal.js
- transport.test.js
- Vitals
- TerrainMaterial.js
- buildGoals
- headPainter
- events.js
- enchanting.js
- morts-vivants.js
- DayCycle.js
- BLOCK
- pyramid.js
- HoverGoal
- harness.js
- sleep.js
- village.js
- commands.js
- WorldStorage
- asie.js
- citadelle.js
- FugitiveGoal
- faune.js
- heldItem.js
- surroundings.js
- retintAll
- .damage
- steps
- Experience
- isLiquid
- WorldMap
- potions.js
- bowModel.js
- BookScreen
- elise-ville.test.js
- LucineGoal
- specials.js
- survival.js
- .step
- ItemPreview
- SkyClock.js
- WorkerPool
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- ItemEntity
- XpOrbs
- PostFX
- Chat
- Minimap
- SignEditor
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- SwoopGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BlockEntities
- SleepController
- .constructor
- BreedGoal
- IdleLookGoal
- PanicGoal
- StriderGoal
- WanderGoal
- Preparation
- FollowParentGoal
- SeekShadeGoal
- Sheet
- momie
- Stats
- CLAUDE.md
- graphify-hook.sh
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 114 edges
2. `rgb()` - 109 edges
3. `withState()` - 100 edges
4. `getItem()` - 89 edges
5. `BLOCK` - 87 edges
6. `BLOCK_DEFS` - 84 edges
7. `vnoise()` - 76 edges
8. `blockIndex()` - 74 edges
9. `ParticleSystem` - 70 edges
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

## Communities (154 total, 40 thin omitted)

### Community 0 - "elise-entities.test.js"
Cohesion: 0.04
Nodes (69): disposeGear(), BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel(), disposeModel() (+61 more)

### Community 1 - "blockIndex"
Cohesion: 0.04
Nodes (72): blockIndex(), B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES (+64 more)

### Community 2 - "ParticleSystem"
Cohesion: 0.07
Nodes (11): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, hexRgb(), mobMid(), ParticlePool, ParticleSystem, rnd() (+3 more)

### Community 3 - "EntityManager"
Cohesion: 0.05
Nodes (14): findGround(), directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), chunkRoll() (+6 more)

### Community 4 - "items/icons.js"
Cohesion: 0.05
Nodes (70): MASKS_OBJETS, SHERD_MOTIFS, BARK, blades(), blockFacePixels(), blockPixel(), cache, cropSprite() (+62 more)

### Community 5 - "withState"
Cohesion: 0.06
Nodes (44): CONTAINER_TYPES, findRecipe(), trim(), cauldronUse(), nav, blockDef(), CATEGORIES, FUNCTIONAL (+36 more)

### Community 6 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (65): blockDrops(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, BAMBOO_SOILS (+57 more)

### Community 7 - "synth.js"
Cohesion: 0.14
Nodes (70): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+62 more)

### Community 8 - "audio.test.js"
Cohesion: 0.05
Nodes (25): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+17 more)

### Community 9 - "Keybinds"
Cohesion: 0.05
Nodes (23): lang, ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES (+15 more)

### Community 10 - "EntityManager.js"
Cohesion: 0.06
Nodes (57): rayBox(), AMBIENT_CAP, BAT_MAX_Y, biomeSpawns(), canSpawnEliseAt(), canSpawnHostileAt(), canSpawnInWaterAt(), canSpawnNetherAt() (+49 more)

### Community 11 - "mesher.js"
Cohesion: 0.05
Nodes (62): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BLOCK_BY_KEY_NUM (+54 more)

### Community 12 - "main.js"
Cohesion: 0.03
Nodes (59): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, clock (+51 more)

### Community 13 - "voltite.js"
Cohesion: 0.08
Nodes (58): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+50 more)

### Community 14 - "Mob.js"
Cohesion: 0.05
Nodes (35): ChaseGoal, ExplodeGoal, floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, heightOf(), LOOK, MeleeGoal (+27 more)

### Community 15 - "NetherGenerator"
Cohesion: 0.07
Nodes (7): bilerp(), NetherGenerator, SimplexNoise, ChunkWriter, Structures, NetherStructures, chunk()

### Community 16 - "crafting.js"
Cohesion: 0.04
Nodes (19): VERDICT, SHEEP_COLORS, harvestDrops(), isShearable(), loot, TIER_LEVEL, ENCHANTMENTS, useItem() (+11 more)

### Community 17 - "portalOpening.js"
Cohesion: 0.10
Nodes (21): portalOpenSound(), openFrame(), setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis() (+13 more)

### Community 18 - "BLOCK_DEFS"
Cohesion: 0.10
Nodes (35): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+27 more)

### Community 19 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 20 - "Player.js"
Cohesion: 0.07
Nodes (33): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace(), runCommand(), breakTime() (+25 more)

### Community 22 - "InventoryScreen"
Cohesion: 0.12
Nodes (9): fuelValue(), countBookshelves(), fitsSlot(), icon(), InventoryScreen, loadList(), same(), saveList() (+1 more)

### Community 23 - "models.js"
Cohesion: 0.07
Nodes (36): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+28 more)

### Community 24 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (32): connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING, isAir(), NEIGHBORS (+24 more)

### Community 25 - "voltite-machines.js"
Cohesion: 0.08
Nodes (33): addToCampfire(), axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt(), def(), dispense() (+25 more)

### Community 26 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 27 - "mobilier.js"
Cohesion: 0.08
Nodes (29): boxesOf(), lookFacing(), boxes(), consume(), def(), drop(), face6(), held() (+21 more)

### Community 28 - "Menus.js"
Cohesion: 0.09
Nodes (24): frame(), openWorld(), quitToTitle(), save(), showPause(), travel(), updateFog(), updateNightVision() (+16 more)

### Community 29 - "dynamite.test.js"
Cohesion: 0.07
Nodes (18): carryItems(), CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, run() (+10 more)

### Community 30 - "nature.test.js"
Cohesion: 0.09
Nodes (25): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), sameBase() (+17 more)

### Community 31 - "blockAnimations.test.js"
Cohesion: 0.12
Nodes (14): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, easeOutBack(), FALL_STEP, key(), LAND_TIME (+6 more)

### Community 32 - "offline.js"
Cohesion: 0.12
Nodes (27): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+19 more)

### Community 33 - "entity.test.js"
Cohesion: 0.09
Nodes (23): three, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, SOLID, hit, TICK (+15 more)

### Community 34 - "behaviors.js"
Cohesion: 0.09
Nodes (25): waterArea(), blockBroken(), breaks, collisionBoxes(), collisionCache, hasRandomTick(), lookup(), neighbors (+17 more)

### Community 35 - "structures/index.js"
Cohesion: 0.09
Nodes (23): SEA_LEVEL, KINDS, LOOT_TABLES, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, QUARRY_EXTENT, QUARRY_REGION (+15 more)

### Community 36 - "rgb"
Cohesion: 0.11
Nodes (32): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+24 more)

### Community 37 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 38 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 39 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 40 - "Vehicle.js"
Cohesion: 0.09
Nodes (10): IS_WATER, Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, RAIL_DIRS, railExits() (+2 more)

### Community 41 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 42 - "throwables.test.js"
Cohesion: 0.11
Nodes (16): INGREDIENTS, BURST_SHAPES, CLOUD_RADIUS, CLOUD_SECONDS, FIREWORK_PALETTES, launchHeld(), POTION_GRAVITY, POTION_SPEED (+8 more)

### Community 43 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), plotsOf()

### Community 44 - "PlayerView.js"
Cohesion: 0.08
Nodes (26): BOW_FULL, CROSSBOW_LOAD, ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), _a (+18 more)

### Community 45 - "LightEngine"
Cohesion: 0.12
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 46 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 47 - "PlayerView"
Cohesion: 0.14
Nodes (8): tintHeldItem(), ease(), PlayerView, smooth(), drawCurve(), holdTremble(), releaseFollow(), stringVibration()

### Community 48 - "Hud.js"
Cohesion: 0.11
Nodes (9): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+1 more)

### Community 49 - "World"
Cohesion: 0.15
Nodes (3): isSolid(), equalBytes(), World

### Community 50 - "attelage.test.js"
Cohesion: 0.14
Nodes (19): canSaddle(), canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK (+11 more)

### Community 51 - "fire.js"
Cohesion: 0.16
Nodes (22): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+14 more)

### Community 52 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 53 - "t"
Cohesion: 0.13
Nodes (11): NAME_CHARS, LEVEL_KEYS, blockName(), t(), debugLines(), NameTagEditor, LEVEL_NAMES, parchmentTexture() (+3 more)

### Community 54 - "nether/index.js"
Cohesion: 0.16
Nodes (20): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), CITADELLE_EXTENT, CITADELLE_REGION, cellHash() (+12 more)

### Community 55 - "mulberry32"
Cohesion: 0.16
Nodes (23): mulberry32(), int(), regionSeed(), planBastion(), nearVillage(), planQuarry(), planShaft(), siteOk() (+15 more)

### Community 56 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 57 - "objets-lot5.test.js"
Cohesion: 0.13
Nodes (14): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), ARCHEO, ARCHEO_ITEMS, archeoPick() (+6 more)

### Community 58 - "blocks.js"
Cohesion: 0.17
Nodes (14): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS, BLOCK_BY_KEY (+6 more)

### Community 59 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 61 - "Chunk"
Cohesion: 0.20
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 62 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 63 - "fonctionnels.js"
Cohesion: 0.11
Nodes (13): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, def(), drop(), held(), heldItem(), isCampfire() (+5 more)

### Community 64 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 65 - "mul"
Cohesion: 0.14
Nodes (21): bateau(), boulette_papier(), calmar_luisant(), canard(), hippocampe(), joueur(), mix(), mouton() (+13 more)

### Community 66 - "ItemPreview.js"
Cohesion: 0.19
Nodes (11): ALL_TYPES, disposeHeldItem(), placeInHand(), guardShaders(), keep, lightStamp(), warmUp(), pixelTexture() (+3 more)

### Community 67 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 68 - "weaponAnim.js"
Cohesion: 0.17
Nodes (15): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), Spring, SWING_KIND (+7 more)

### Community 69 - "Quality.js"
Cohesion: 0.19
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 70 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 71 - "Goal"
Cohesion: 0.11
Nodes (3): BarterGoal, CounselGoal, Goal

### Community 72 - "InventoryScreen.js"
Cohesion: 0.23
Nodes (15): takeFurnaceXp(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut() (+7 more)

### Community 73 - "blocs.js"
Cohesion: 0.17
Nodes (18): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+10 more)

### Community 74 - "getItem"
Cohesion: 0.25
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 75 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 76 - "portal.js"
Cohesion: 0.17
Nodes (18): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+10 more)

### Community 77 - "transport.test.js"
Cohesion: 0.18
Nodes (13): arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow(), isArrow() (+5 more)

### Community 78 - "Vitals"
Cohesion: 0.16
Nodes (3): Vitals, fakePlayer(), player()

### Community 79 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 80 - "buildGoals"
Cohesion: 0.14
Nodes (6): LurkGoal, offset(), StingGoal, SitGoal, SwimGoal, buildGoals()

### Community 81 - "headPainter"
Cohesion: 0.25
Nodes (18): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), earOf(), gendarme(), greffier() (+10 more)

### Community 82 - "events.js"
Cohesion: 0.22
Nodes (13): events, listeners, BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), TITLE_CHARS (+5 more)

### Community 83 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 84 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 85 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 86 - "BLOCK"
Cohesion: 0.14
Nodes (14): BLOCK, BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+6 more)

### Community 87 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 88 - "HoverGoal"
Cohesion: 0.15
Nodes (3): airBox(), HoverGoal, PaperGoal

### Community 89 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 90 - "sleep.js"
Cohesion: 0.15
Nodes (16): canSleepAt(), dayTicks(), MONSTER_RANGE, monsterNear(), nextMorning(), plantLight(), say(), useBed() (+8 more)

### Community 91 - "village.js"
Cohesion: 0.16
Nodes (14): TILES, torii(), door(), farm(), lamp(), planVillage(), plaza(), road() (+6 more)

### Community 92 - "commands.js"
Cohesion: 0.15
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+6 more)

### Community 93 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 94 - "asie.js"
Cohesion: 0.17
Nodes (14): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+6 more)

### Community 95 - "citadelle.js"
Cohesion: 0.37
Nodes (15): balcony(), blazeRoom(), boxOf(), bridge(), covered(), crossing(), DIRS, fenceAlong() (+7 more)

### Community 96 - "FugitiveGoal"
Cohesion: 0.17
Nodes (4): Élise : des raisons d'y aller, BossGoal, fleeFrom(), FugitiveGoal

### Community 97 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 98 - "heldItem.js"
Cohesion: 0.21
Nodes (14): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+6 more)

### Community 99 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 100 - "retintAll"
Cohesion: 0.23
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lum() (+6 more)

### Community 102 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 103 - "Experience"
Cohesion: 0.26
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 104 - "isLiquid"
Cohesion: 0.26
Nodes (4): pointInBoxes(), rayBox(), raycastVoxels(), isLiquid()

### Community 106 - "potions.js"
Cohesion: 0.23
Nodes (10): BREW_SECONDS, BREWING, brewResult(), canBrew(), DRINK_TIME, EFFECT_INFO, FUEL_BREWS, isBottle() (+2 more)

### Community 107 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 109 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 111 - "specials.js"
Cohesion: 0.27
Nodes (9): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+1 more)

### Community 112 - "survival.js"
Cohesion: 0.33
Nodes (7): setFishing(), drinkMessage(), initSurvival(), mobXp(), ORE_XP, oreXp(), SMELT_XP

### Community 115 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 121 - "XpOrbs"
Cohesion: 0.28
Nodes (3): orbTexture(), splitXp(), XpOrbs

### Community 122 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 125 - "SignEditor"
Cohesion: 0.28
Nodes (3): SIGN_CHARS, SIGN_LINES, SignEditor

### Community 133 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 136 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 148 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1174 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **40 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `Fireball`, `elise-entities.test.js`, `entity.test.js`, `withState`, `Vehicle.js`, `EntityManager.js`, `main.js`, `transport.test.js`, `crafting.js`, `attelage.test.js`, `BlockReader`, `Mob`, `dynamite.test.js`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `elise-entities.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `elise-entities.test.js`, `blockIndex`, `withState`, `simulation-hooks.js`, `audio.test.js`, `EntityManager.js`, `mesher.js`, `main.js`, `voltite.js`, `Mob.js`, `crafting.js`, `portalOpening.js`, `BLOCK_DEFS`, `Player.js`, `blocks-behaviors.js`, `voltite-machines.js`, `trees.js`, `mobilier.js`, `dynamite.test.js`, `nature.test.js`, `blockAnimations.test.js`, `entity.test.js`, `behaviors.js`, `structures/index.js`, `throwables.test.js`, `attelage.test.js`, `fire.js`, `nether/index.js`, `mulberry32`, `objets-lot5.test.js`, `blocks.js`, `EliseGenerator.js`, `EliseCity.js`, `blocs.js`, `portal.js`, `transport.test.js`, `enchanting.js`, `morts-vivants.js`, `pyramid.js`, `village.js`, `asie.js`, `citadelle.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `blockIndex` be split into smaller, more focused modules?**
  _Cohesion score 0.040036604895904826 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `blockIndex`, `ParticleSystem`, `items/icons.js`, `withState`, `simulation-hooks.js`, `audio.test.js`, `EntityManager.js`, `mesher.js`, `voltite.js`, `Mob.js`, `crafting.js`, `portalOpening.js`, `Player.js`, `blocks-behaviors.js`, `voltite-machines.js`, `trees.js`, `mobilier.js`, `dynamite.test.js`, `nature.test.js`, `blockAnimations.test.js`, `entity.test.js`, `behaviors.js`, `structures/index.js`, `Vehicle.js`, `throwables.test.js`, `PlayerView.js`, `attelage.test.js`, `fire.js`, `nether/index.js`, `objets-lot5.test.js`, `blocks.js`, `fonctionnels.js`, `fishing.js`, `blocs.js`, `stations.js`, `portal.js`, `transport.test.js`, `enchanting.js`, `morts-vivants.js`, `BLOCK`, `sleep.js`, `heldItem.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._