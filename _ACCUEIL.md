# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 261 files · ~508,916 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3748 nodes · 10562 edges · 146 communities (111 shown, 35 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 514 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `87698adb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- survie.test.js
- BLOCK
- crafting.js
- main.js
- ParticleSystem
- blocks.js
- EntityManager
- Keybinds
- mesher.js
- TerrainGenerator.js
- EntityManager.js
- portalOpening.js
- synth.js
- audio/index.js
- species.js
- voltite.js
- Mob.js
- mulberry32
- BlockReader
- elise-entities.test.js
- structures/index.js
- items/icons.js
- models.js
- minimap.test.js
- withState
- Menus.js
- trees.js
- specials.js
- blocks-behaviors.js
- nature.test.js
- obtention.test.js
- voltite-machines.js
- mobilier.js
- asie.test.js
- rgb
- Hud.js
- InventoryScreen
- World
- NetherGenerator
- pages.yml
- Simulation
- audio.test.js
- Inventory
- vnoise
- Player
- behaviors.js
- ChunkWriter
- steps
- WorldStorage.js
- PlayerView
- features/vegetation.js
- three
- HoverGoal
- entity.test.js
- Mob
- fire.js
- buildGoals
- Blokara
- Goal
- blocs.js
- EliseCity.js
- EliseGenerator
- offline.js
- EliseGenerator.js
- attelage.js
- InventoryScreen.js
- LightEngine
- ItemPreview.js
- PlayerView.js
- BlockAnimations
- music.js
- mul
- fonctionnels.js
- sacs-livres.test.js
- blockIndex
- Experience
- Quality.js
- weaponAnim.js
- stations.js
- t
- heldItem.js
- package.json
- Fireball
- getItem
- spritePixels
- TerrainMaterial.js
- useBlock
- DayCycle.js
- harness.js
- blockDecor.js
- commands.js
- Vitals
- ChaseGoal
- faune.js
- headPainter
- FugitiveGoal
- surroundings.js
- blockAnimations.test.js
- steps
- potions.js
- Throwables
- NetherGenerator.js
- .constructor
- bowModel.js
- elise-ville.test.js
- LucineGoal
- BlockEntities
- player.test.js
- ItemPreview
- WorkerPool
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- ItemEntity
- XpOrbs
- PostFX
- Chat
- SignEditor
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BreedGoal
- IdleLookGoal
- PanicGoal
- StriderGoal
- WanderGoal
- momie
- Preparation
- fuelValue
- NameTagEditor
- .updateTarget
- Stats
- .landmarkColumn
- CLAUDE.md
- graphify-hook.sh
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 113 edges
2. `withState()` - 100 edges
3. `rgb()` - 98 edges
4. `getItem()` - 89 edges
5. `BLOCK` - 86 edges
6. `BLOCK_DEFS` - 83 edges
7. `blockIndex()` - 74 edges
8. `vnoise()` - 66 edges
9. `Player` - 61 edges
10. `ParticleSystem` - 58 edges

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

## Communities (146 total, 35 thin omitted)

### Community 0 - "survie.test.js"
Cohesion: 0.04
Nodes (80): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), setFishing() (+72 more)

### Community 1 - "BLOCK"
Cohesion: 0.07
Nodes (48): CONTAINER_TYPES, nav, blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), MECHANISM_MODELS, MECHANISMS (+40 more)

### Community 2 - "crafting.js"
Cohesion: 0.04
Nodes (43): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, takeFurnaceXp(), tickFurnace(), blockDrops(), breakTime() (+35 more)

### Community 3 - "main.js"
Cohesion: 0.03
Nodes (70): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen (+62 more)

### Community 4 - "ParticleSystem"
Cohesion: 0.07
Nodes (11): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, hexRgb(), mobMid(), ParticlePool, ParticleSystem, rnd() (+3 more)

### Community 5 - "blocks.js"
Cohesion: 0.06
Nodes (46): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem(), ARCHEO, ARCHEO_ITEMS (+38 more)

### Community 6 - "EntityManager"
Cohesion: 0.07
Nodes (4): findGround(), EntityManager, herdSize(), makeManager()

### Community 7 - "Keybinds"
Cohesion: 0.05
Nodes (23): lang, ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES (+15 more)

### Community 8 - "mesher.js"
Cohesion: 0.05
Nodes (65): rot(), terrainGeometry(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B() (+57 more)

### Community 9 - "TerrainGenerator.js"
Cohesion: 0.06
Nodes (48): decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), AQUIFER_CELL, aquiferAt(), blockIndexOffset (+40 more)

### Community 10 - "EntityManager.js"
Cohesion: 0.06
Nodes (60): supports(), rayBox(), AMBIENT_CAP, BAT_MAX_Y, biomeSpawns(), canSpawnBatAt(), canSpawnEliseAt(), canSpawnHostileAt() (+52 more)

### Community 11 - "portalOpening.js"
Cohesion: 0.07
Nodes (34): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+26 more)

### Community 12 - "synth.js"
Cohesion: 0.15
Nodes (61): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+53 more)

### Community 13 - "audio/index.js"
Cohesion: 0.06
Nodes (18): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+10 more)

### Community 14 - "species.js"
Cohesion: 0.06
Nodes (45): disposeGear(), LOOT, animateModel(), buildModel(), disposeModel(), BIOME_SPAWNS, BREED_COOLDOWN, canMate() (+37 more)

### Community 15 - "voltite.js"
Cohesion: 0.08
Nodes (59): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+51 more)

### Community 16 - "Mob.js"
Cohesion: 0.06
Nodes (46): fleeFrom(), FUGITIVE_REST, FUGITIVE_RUN, GoalSelector, carryItems(), LOOK, MeleeGoal, MOVE (+38 more)

### Community 17 - "mulberry32"
Cohesion: 0.13
Nodes (43): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+35 more)

### Community 18 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 19 - "elise-entities.test.js"
Cohesion: 0.07
Nodes (30): directionText(), BARTER, COUNSEL, rollBarter(), rollCounsel(), rollLoot(), rollVerdict(), VERDICT (+22 more)

### Community 20 - "structures/index.js"
Cohesion: 0.07
Nodes (37): LOOSE, KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, crowded(), CRYPT, desertCandidates() (+29 more)

### Community 21 - "items/icons.js"
Cohesion: 0.08
Nodes (41): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+33 more)

### Community 22 - "models.js"
Cohesion: 0.07
Nodes (39): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+31 more)

### Community 23 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 24 - "withState"
Cohesion: 0.08
Nodes (35): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+27 more)

### Community 25 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 26 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 27 - "specials.js"
Cohesion: 0.07
Nodes (18): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+10 more)

### Community 28 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (31): boxesOf(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING, isAir() (+23 more)

### Community 29 - "nature.test.js"
Cohesion: 0.08
Nodes (26): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), sameBase() (+18 more)

### Community 30 - "obtention.test.js"
Cohesion: 0.08
Nodes (23): SHEEP_COLORS, isShearable(), ENCHANTMENTS, randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH (+15 more)

### Community 31 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 32 - "mobilier.js"
Cohesion: 0.08
Nodes (27): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+19 more)

### Community 33 - "asie.test.js"
Cohesion: 0.08
Nodes (23): runCommand(), MAX_BAMBOO_HEIGHT, BLOCK_STYLE, PATTERNS, at(), cache, census(), chunk() (+15 more)

### Community 34 - "rgb"
Cohesion: 0.10
Nodes (33): abeille(), ane(), araignee(), axolotl(), cerf(), chat(), chauve_souris(), cheval() (+25 more)

### Community 35 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 36 - "InventoryScreen"
Cohesion: 0.16
Nodes (4): InventoryScreen, loadList(), saveList(), stackSig()

### Community 37 - "World"
Cohesion: 0.11
Nodes (6): makeMesh(), equalBytes(), World, makeField(), place(), place()

### Community 38 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 39 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 40 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 41 - "audio.test.js"
Cohesion: 0.10
Nodes (20): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+12 more)

### Community 42 - "Inventory"
Cohesion: 0.12
Nodes (7): Inventory, makeManager(), makeWorld(), makeManager(), fakePlayer(), selectedStack(), archer()

### Community 43 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+20 more)

### Community 44 - "Player"
Cohesion: 0.12
Nodes (3): jumpFactor(), speedFactor(), Player

### Community 45 - "behaviors.js"
Cohesion: 0.09
Nodes (20): blockBroken(), breaks, collisionCache, lookup(), neighborChanged(), neighbors, NONE, placements (+12 more)

### Community 46 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 47 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 48 - "WorldStorage.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 49 - "PlayerView"
Cohesion: 0.14
Nodes (9): tintArmor(), tintHeldItem(), ease(), PlayerView, smooth(), drawCurve(), holdTremble(), releaseFollow() (+1 more)

### Community 50 - "features/vegetation.js"
Cohesion: 0.08
Nodes (24): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+16 more)

### Community 51 - "three"
Cohesion: 0.10
Nodes (11): three, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, makeWorld() (+3 more)

### Community 52 - "HoverGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, SwoopGoal, PaperGoal

### Community 53 - "entity.test.js"
Cohesion: 0.10
Nodes (13): Body, extraOf(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+5 more)

### Community 55 - "fire.js"
Cohesion: 0.16
Nodes (22): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+14 more)

### Community 56 - "buildGoals"
Cohesion: 0.09
Nodes (7): BarterGoal, FollowParentGoal, LurkGoal, offset(), StingGoal, SwimGoal, buildGoals()

### Community 57 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 58 - "Goal"
Cohesion: 0.09
Nodes (4): CounselGoal, Goal, SeekShadeGoal, SitGoal

### Community 59 - "blocs.js"
Cohesion: 0.13
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 60 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 61 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 62 - "offline.js"
Cohesion: 0.19
Nodes (17): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+9 more)

### Community 63 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 64 - "attelage.js"
Cohesion: 0.14
Nodes (17): canSaddle(), canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK (+9 more)

### Community 65 - "InventoryScreen.js"
Cohesion: 0.16
Nodes (20): applicableEnchants(), applyOffer(), compatible(), countBookshelves(), describeEnchants(), enchantLabel(), enchantOffers(), EXCLUSIVE (+12 more)

### Community 66 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 67 - "ItemPreview.js"
Cohesion: 0.19
Nodes (12): ALL_TYPES, buildHeldItem(), disposeHeldItem(), placeInHand(), guardShaders(), keep, lightStamp(), warmUp() (+4 more)

### Community 68 - "PlayerView.js"
Cohesion: 0.09
Nodes (21): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+13 more)

### Community 69 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 70 - "music.js"
Cohesion: 0.16
Nodes (20): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+12 more)

### Community 71 - "mul"
Cohesion: 0.13
Nodes (21): bateau(), boulette_papier(), calmar_luisant(), canard(), chevre(), hippocampe(), joueur(), mix() (+13 more)

### Community 72 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 73 - "sacs-livres.test.js"
Cohesion: 0.22
Nodes (15): BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+7 more)

### Community 74 - "blockIndex"
Cohesion: 0.27
Nodes (14): setMachineBlockEntities(), Chunk, blockIndex(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 75 - "Experience"
Cohesion: 0.15
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 76 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 77 - "weaponAnim.js"
Cohesion: 0.17
Nodes (15): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), Spring, SWING_KIND (+7 more)

### Community 78 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), applyBook(), bookCost(), anvilResult(), cutCache, directCuts(), durability() (+9 more)

### Community 79 - "t"
Cohesion: 0.20
Nodes (9): PAGE_CHARS, TITLE_CHARS, blockName(), t(), debugLines(), BookScreen, leatherTexture(), paperTexture() (+1 more)

### Community 80 - "heldItem.js"
Cohesion: 0.14
Nodes (18): iconBoxes(), iconCanvas(), iconMask(), isFlatBlockIcon(), MASK_PALETTE, prepareIcon(), blockGeometries(), blockGeos (+10 more)

### Community 81 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 82 - "Fireball"
Cohesion: 0.13
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 83 - "getItem"
Cohesion: 0.25
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 84 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 85 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 86 - "useBlock"
Cohesion: 0.15
Nodes (13): pointInBoxes(), useBlock(), isSolid(), st(), use(), st(), use(), key() (+5 more)

### Community 87 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 88 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 89 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 90 - "commands.js"
Cohesion: 0.15
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+6 more)

### Community 92 - "ChaseGoal"
Cohesion: 0.15
Nodes (3): ChaseGoal, ExplodeGoal, RangedGoal

### Community 93 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 94 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 95 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 96 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 97 - "blockAnimations.test.js"
Cohesion: 0.23
Nodes (11): bindBlockAnimations(), BREAK_TIME, easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, PLACE_TIME (+3 more)

### Community 98 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 99 - "potions.js"
Cohesion: 0.21
Nodes (11): BREW_SECONDS, BREWING, brewResult(), canBrew(), DRINK_TIME, EFFECT_INFO, FUEL_BREWS, INGREDIENTS (+3 more)

### Community 100 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 101 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 103 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 104 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 107 - "player.test.js"
Cohesion: 0.27
Nodes (6): ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, makePlayer(), platform()

### Community 113 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 115 - "XpOrbs"
Cohesion: 0.28
Nodes (3): orbTexture(), splitXp(), XpOrbs

### Community 116 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 118 - "SignEditor"
Cohesion: 0.28
Nodes (3): SIGN_CHARS, SIGN_LINES, SignEditor

### Community 126 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 132 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

### Community 136 - "fuelValue"
Cohesion: 0.40
Nodes (4): fuelValue(), insertSlots(), fitsSlot(), same()

### Community 138 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1148 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `BLOCK`, `main.js`, `blocks.js`, `EntityManager.js`, `.die`, `Inventory`, `species.js`, `BlockReader`, `three`, `Fireball`, `entity.test.js`, `elise-entities.test.js`, `specials.js`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `survie.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0367409099562155 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `survie.test.js`, `crafting.js`, `main.js`, `blocks.js`, `mesher.js`, `TerrainGenerator.js`, `EntityManager.js`, `portalOpening.js`, `species.js`, `voltite.js`, `Mob.js`, `mulberry32`, `elise-entities.test.js`, `structures/index.js`, `minimap.test.js`, `withState`, `trees.js`, `specials.js`, `blocks-behaviors.js`, `nature.test.js`, `voltite-machines.js`, `mobilier.js`, `asie.test.js`, `audio.test.js`, `behaviors.js`, `features/vegetation.js`, `three`, `entity.test.js`, `fire.js`, `blocs.js`, `EliseCity.js`, `EliseGenerator.js`, `InventoryScreen.js`, `blockAnimations.test.js`, `NetherGenerator.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.06941323345817728 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `blocks.js` to `survie.test.js`, `BLOCK`, `crafting.js`, `ParticleSystem`, `mesher.js`, `TerrainGenerator.js`, `EntityManager.js`, `portalOpening.js`, `audio/index.js`, `voltite.js`, `Mob.js`, `mulberry32`, `elise-entities.test.js`, `structures/index.js`, `items/icons.js`, `minimap.test.js`, `trees.js`, `blocks-behaviors.js`, `nature.test.js`, `obtention.test.js`, `voltite-machines.js`, `mobilier.js`, `asie.test.js`, `audio.test.js`, `behaviors.js`, `WorldStorage.js`, `features/vegetation.js`, `three`, `entity.test.js`, `fire.js`, `blocs.js`, `attelage.js`, `InventoryScreen.js`, `PlayerView.js`, `fonctionnels.js`, `stations.js`, `heldItem.js`, `blockDecor.js`, `blockAnimations.test.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._