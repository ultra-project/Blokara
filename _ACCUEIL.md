# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 270 files · ~550,029 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3994 nodes · 11303 edges · 143 communities (109 shown, 34 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 560 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0906c43e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- constants.js
- blocks.js
- items.js
- PlayerView.js
- EntityManager.js
- survie.test.js
- EntityManager
- main.js
- crafting.js
- ParticleSystem
- portal.js
- synth.js
- Keybinds
- audio/index.js
- voltite.js
- fishing.js
- commerce.js
- getItem
- blockIndex
- enchantTable.js
- Player
- BlockReader
- items/icons.js
- mesher.js
- mulberry32
- InventoryScreen
- withState
- dynamite.test.js
- voltite-machines.test.js
- Mob
- models.js
- trees.js
- hash2D
- NetherGenerator
- ai.js
- Mob.js
- offline.js
- voltite-machines.js
- chestAnimations.js
- Player.js
- structures/index.js
- Simulation
- rgb
- t
- pages.yml
- behaviors.js
- asie.js
- audio.test.js
- Vehicle.js
- music.js
- vnoise
- mobilier.js
- throwables.test.js
- steps
- WorldStorage.js
- Menus.js
- obtention.test.js
- HoverGoal
- attelage.test.js
- InventoryScreen.js
- fire.js
- nature.test.js
- Hud.js
- EliseGenerator
- Blokara
- Goal
- blockDecor.js
- heldItem.js
- BlockAnimations
- EliseGenerator.js
- EliseCity.js
- BookScreen
- Fireball
- sacs-livres.test.js
- mul
- blocs.js
- fonctionnels.js
- Experience
- Quality.js
- BLOCK_DEFS
- ChestAnimations
- LightEngine
- package.json
- spritePixels
- headPainter
- enchanting.js
- stations.js
- TerrainMaterial.js
- DayCycle.js
- AvoidPlayerGoal
- harness.js
- pyramid.js
- ChunkWriter
- buildGoals
- buildChunkMesh
- Inventory
- FugitiveGoal
- surroundings.js
- retintAll
- commands.js
- potions.js
- Vitals
- steps
- WorldMap
- NetherGenerator.js
- elise-ville.test.js
- GoalSelector
- tir.js
- NetherStructures
- LucineGoal
- SkyClock.js
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- Minimap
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
- computeBoxes
- .onRightPress
- Preparation
- enchantFX.js
- CounselGoal
- SeekShadeGoal
- Sheet
- NameTagEditor
- momie
- SurvivalHud.js
- Stats
- .institutionTower
- CLAUDE.md
- graphify-hook.sh
- pushChest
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
10. `Player` - 62 edges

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

## Communities (143 total, 34 thin omitted)

### Community 0 - "constants.js"
Cohesion: 0.04
Nodes (76): runCommand(), CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor() (+68 more)

### Community 1 - "blocks.js"
Cohesion: 0.05
Nodes (48): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem(), ARCHEO, ARCHEO_ITEMS (+40 more)

### Community 2 - "items.js"
Cohesion: 0.05
Nodes (60): TICK, BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot(), animateModel() (+52 more)

### Community 3 - "PlayerView.js"
Cohesion: 0.05
Nodes (57): BOW_FULL, CROSSBOW_LOAD, tintArmor(), box(), buildBow(), lookQuat(), placeStrand(), update() (+49 more)

### Community 4 - "EntityManager.js"
Cohesion: 0.04
Nodes (74): IS_WATER, extraOf(), canMergeStacks(), ITEM_LIFETIME, mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS (+66 more)

### Community 5 - "survie.test.js"
Cohesion: 0.04
Nodes (66): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), BAMBOO_SOILS (+58 more)

### Community 6 - "EntityManager"
Cohesion: 0.06
Nodes (11): findGround(), directionText(), EntityManager, rayBox(), rollVerdict(), herdSize(), makeManager(), makeManager() (+3 more)

### Community 7 - "main.js"
Cohesion: 0.03
Nodes (69): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, chestAnims (+61 more)

### Community 8 - "crafting.js"
Cohesion: 0.04
Nodes (26): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace() (+18 more)

### Community 9 - "ParticleSystem"
Cohesion: 0.08
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 10 - "portal.js"
Cohesion: 0.07
Nodes (36): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+28 more)

### Community 11 - "synth.js"
Cohesion: 0.15
Nodes (65): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+57 more)

### Community 12 - "Keybinds"
Cohesion: 0.06
Nodes (22): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+14 more)

### Community 13 - "audio/index.js"
Cohesion: 0.05
Nodes (21): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+13 more)

### Community 14 - "voltite.js"
Cohesion: 0.07
Nodes (59): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+51 more)

### Community 15 - "fishing.js"
Cohesion: 0.05
Nodes (37): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+29 more)

### Community 16 - "commerce.js"
Cohesion: 0.06
Nodes (52): ENTITY_TICKERS, MOB_INTERACTIONS, canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf() (+44 more)

### Community 17 - "getItem"
Cohesion: 0.09
Nodes (29): three, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, buildModel(), ALL_TYPES, getItem(), applyArmor() (+21 more)

### Community 18 - "blockIndex"
Cohesion: 0.11
Nodes (19): setMachineBlockEntities(), bindBlockAnimations(), Chunk, blockIndex(), computeChunkLight(), World, makeWorld(), setup() (+11 more)

### Community 19 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+24 more)

### Community 20 - "Player"
Cohesion: 0.07
Nodes (4): itemKeyForBlock(), Player, pointInBoxes(), selectedStack()

### Community 21 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 22 - "items/icons.js"
Cohesion: 0.08
Nodes (45): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+37 more)

### Community 23 - "mesher.js"
Cohesion: 0.04
Nodes (45): PATTERN, AO_LEVELS, aoTmp, AXIS, BARREL_AXIS, BLOCK_BY_KEY_NUM, boxCache, connectionMask() (+37 more)

### Community 24 - "mulberry32"
Cohesion: 0.14
Nodes (41): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+33 more)

### Community 25 - "InventoryScreen"
Cohesion: 0.12
Nodes (11): fuelValue(), countBookshelves(), maxStack(), fitsSlot(), InventoryScreen, isRummagedKey(), itemName(), loadList() (+3 more)

### Community 26 - "withState"
Cohesion: 0.08
Nodes (37): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+29 more)

### Community 27 - "dynamite.test.js"
Cohesion: 0.06
Nodes (19): carryItems(), CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, run() (+11 more)

### Community 28 - "voltite-machines.test.js"
Cohesion: 0.08
Nodes (24): blockBroken(), collisionBoxes(), lookup(), placementFor(), scheduledTick(), selectionBoxes(), tickOnSet(), useBlock() (+16 more)

### Community 30 - "models.js"
Cohesion: 0.07
Nodes (36): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+28 more)

### Community 31 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 32 - "hash2D"
Cohesion: 0.07
Nodes (30): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+22 more)

### Community 33 - "NetherGenerator"
Cohesion: 0.10
Nodes (6): bilerp(), NetherGenerator, SimplexNoise, smooth(), spline(), chunk()

### Community 34 - "ai.js"
Cohesion: 0.07
Nodes (11): ChaseGoal, ExplodeGoal, FUGITIVE_REST, FUGITIVE_RUN, heightOf(), MeleeGoal, RangedGoal, SlimeGoal (+3 more)

### Community 35 - "Mob.js"
Cohesion: 0.09
Nodes (31): ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA, LAVA (+23 more)

### Community 36 - "offline.js"
Cohesion: 0.12
Nodes (29): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+21 more)

### Community 37 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 38 - "chestAnimations.js"
Cohesion: 0.09
Nodes (29): getTerrainMaterial(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+21 more)

### Community 39 - "Player.js"
Cohesion: 0.09
Nodes (26): armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), ignoresWear(), miningMultiplier(), strengthBonus(), ARMOR_SLOTS (+18 more)

### Community 40 - "structures/index.js"
Cohesion: 0.09
Nodes (31): TEMPLE_EXTENT, TEMPLE_REGION, KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, PYRAMID_EXTENT, PYRAMID_REGION (+23 more)

### Community 41 - "Simulation"
Cohesion: 0.13
Nodes (4): hasRandomTick(), blocked(), posKey(), Simulation

### Community 42 - "rgb"
Cohesion: 0.11
Nodes (32): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+24 more)

### Community 43 - "t"
Cohesion: 0.10
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+8 more)

### Community 44 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 45 - "behaviors.js"
Cohesion: 0.09
Nodes (25): events, listeners, berryHarvest(), igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), SIZES (+17 more)

### Community 46 - "asie.js"
Cohesion: 0.10
Nodes (26): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+18 more)

### Community 47 - "audio.test.js"
Cohesion: 0.09
Nodes (21): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+13 more)

### Community 48 - "Vehicle.js"
Cohesion: 0.09
Nodes (9): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, RAIL_DIRS, railExits(), SPECS (+1 more)

### Community 49 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 50 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 51 - "mobilier.js"
Cohesion: 0.10
Nodes (22): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+14 more)

### Community 52 - "throwables.test.js"
Cohesion: 0.12
Nodes (15): BURST_SHAPES, CLOUD_RADIUS, CLOUD_SECONDS, FIREWORK_PALETTES, launchHeld(), POTION_GRAVITY, POTION_SPEED, registerThrowableItems() (+7 more)

### Community 53 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 54 - "WorldStorage.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 55 - "Menus.js"
Cohesion: 0.14
Nodes (17): showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml(), groups() (+9 more)

### Community 56 - "obtention.test.js"
Cohesion: 0.10
Nodes (21): VERDICT, DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS (+13 more)

### Community 57 - "HoverGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, SwoopGoal, PaperGoal

### Community 58 - "attelage.test.js"
Cohesion: 0.14
Nodes (19): canSaddle(), canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK (+11 more)

### Community 59 - "InventoryScreen.js"
Cohesion: 0.16
Nodes (17): takeFurnaceXp(), LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor() (+9 more)

### Community 60 - "fire.js"
Cohesion: 0.16
Nodes (22): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+14 more)

### Community 61 - "nature.test.js"
Cohesion: 0.11
Nodes (20): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), isSoil(), placeTrees() (+12 more)

### Community 62 - "Hud.js"
Cohesion: 0.11
Nodes (9): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+1 more)

### Community 63 - "EliseGenerator"
Cohesion: 0.15
Nodes (3): EliseGenerator, hash3(), plotsOf()

### Community 64 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 65 - "Goal"
Cohesion: 0.09
Nodes (4): BarterGoal, FollowParentGoal, Goal, SitGoal

### Community 66 - "blockDecor.js"
Cohesion: 0.12
Nodes (17): iconCanvas(), iconMask(), MASK_PALETTE, prepareIcon(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf() (+9 more)

### Community 67 - "heldItem.js"
Cohesion: 0.11
Nodes (22): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture(), faceTextures (+14 more)

### Community 68 - "BlockAnimations"
Cohesion: 0.18
Nodes (5): animatable(), BlockAnimations, cubeLight(), easeOutBack(), key()

### Community 69 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 70 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 71 - "BookScreen"
Cohesion: 0.17
Nodes (10): BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), TITLE_CHARS, BookScreen, leatherTexture() (+2 more)

### Community 72 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 73 - "sacs-livres.test.js"
Cohesion: 0.19
Nodes (11): ItemEntity, round2(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+3 more)

### Community 74 - "mul"
Cohesion: 0.14
Nodes (21): bateau(), boulette_papier(), calmar_luisant(), canard(), hippocampe(), joueur(), mix(), mouton() (+13 more)

### Community 75 - "blocs.js"
Cohesion: 0.15
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 76 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 77 - "Experience"
Cohesion: 0.15
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 78 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 79 - "BLOCK_DEFS"
Cohesion: 0.15
Nodes (16): createWaterMaterial(), BLOCK_DEFS, createGenerator(), getDimension(), DX, DY, DZ, EDGE_XM (+8 more)

### Community 82 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 83 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 84 - "headPainter"
Cohesion: 0.25
Nodes (18): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), earOf(), gendarme(), greffier() (+10 more)

### Community 85 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 86 - "stations.js"
Cohesion: 0.19
Nodes (16): ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult(), isStone() (+8 more)

### Community 87 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 88 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 89 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 90 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 91 - "pyramid.js"
Cohesion: 0.17
Nodes (14): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+6 more)

### Community 93 - "buildGoals"
Cohesion: 0.18
Nodes (7): LurkGoal, offset(), StingGoal, LOOK, MOVE, SwimGoal, buildGoals()

### Community 94 - "buildChunkMesh"
Cohesion: 0.23
Nodes (16): at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner(), makeBuffer(), pushBox(), pushFire() (+8 more)

### Community 95 - "Inventory"
Cohesion: 0.27
Nodes (3): Inventory, fakePlayer(), archer()

### Community 96 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 97 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 98 - "retintAll"
Cohesion: 0.23
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lum() (+6 more)

### Community 99 - "commands.js"
Cohesion: 0.16
Nodes (12): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+4 more)

### Community 100 - "potions.js"
Cohesion: 0.19
Nodes (12): BREW_SECONDS, BREWING, brewResult(), canBrew(), DRINK_TIME, FUEL_BREWS, INGREDIENTS, isBottle() (+4 more)

### Community 102 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 104 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 105 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 107 - "tir.js"
Cohesion: 0.31
Nodes (10): arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow(), isArrow() (+2 more)

### Community 110 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 113 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 123 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 127 - "computeBoxes"
Cohesion: 0.38
Nodes (7): rot(), B(), computeBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox()

### Community 128 - ".onRightPress"
Cohesion: 0.29
Nodes (3): stationOf(), doubleChest(), chestPartner()

### Community 130 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 135 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 141 - "pushChest"
Cohesion: 0.67
Nodes (3): chestStyle(), JOIN_CODE(), pushChest()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1202 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `blocks.js`, `items.js`, `EntityManager.js`, `main.js`, `Fireball`, `GoalSelector`, `Vehicle.js`, `BlockReader`, `attelage.test.js`, `dynamite.test.js`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `constants.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04062244062244062 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `constants.js`, `items.js`, `EntityManager.js`, `survie.test.js`, `main.js`, `crafting.js`, `portal.js`, `voltite.js`, `commerce.js`, `blockIndex`, `enchantTable.js`, `mesher.js`, `mulberry32`, `withState`, `dynamite.test.js`, `voltite-machines.test.js`, `trees.js`, `hash2D`, `ai.js`, `Mob.js`, `voltite-machines.js`, `chestAnimations.js`, `Player.js`, `structures/index.js`, `behaviors.js`, `asie.js`, `audio.test.js`, `throwables.test.js`, `obtention.test.js`, `attelage.test.js`, `fire.js`, `nature.test.js`, `EliseGenerator.js`, `EliseCity.js`, `blocs.js`, `BLOCK_DEFS`, `enchanting.js`, `pyramid.js`, `NetherGenerator.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04581580177653109 - nodes in this community are weakly interconnected._
- **Why does `three` connect `getItem` to `constants.js`, `blocks.js`, `items.js`, `PlayerView.js`, `EntityManager.js`, `main.js`, `portal.js`, `audio/index.js`, `fishing.js`, `blockIndex`, `enchantTable.js`, `BlockReader`, `dynamite.test.js`, `models.js`, `Mob.js`, `offline.js`, `chestAnimations.js`, `Player.js`, `behaviors.js`, `attelage.test.js`, `blockDecor.js`, `heldItem.js`, `sacs-livres.test.js`, `package.json`, `TerrainMaterial.js`, `DayCycle.js`, `harness.js`, `PostFX`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._