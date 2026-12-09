# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 266 files · ~537,661 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3917 nodes · 11085 edges · 137 communities (109 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 552 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4d50b888`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- BLOCK
- EntityManager.js
- elise-entities.test.js
- ParticleSystem
- audio.test.js
- main.js
- EntityManager
- mesher.js
- constants.js
- synth.js
- crafting.js
- blockIndex
- voltite.js
- Player.js
- TerrainGenerator.js
- portalOpening.js
- entity.test.js
- Mob
- BlockReader
- items/icons.js
- Vehicle.js
- enchanting.js
- citadelle.js
- models.js
- t
- blocks-behaviors.js
- voltite-machines.js
- trees.js
- Blokara
- mobilier.js
- structures/index.js
- offline.js
- simulation-hooks.js
- Hud.js
- InventoryScreen
- hash2D
- asie.test.js
- EliseGenerator.js
- rgb
- getItem
- Simulation
- pages.yml
- keybinds.js
- Menus.js
- blocs.test.js
- EliseGenerator
- music.js
- vnoise
- blocks.js
- Player
- simulation.test.js
- steps
- fire.js
- chestAnimations.js
- commerce.js
- PlayerView
- NetherGenerator
- commands.js
- EliseCity.js
- ItemPreview.js
- fonctionnels.js
- PlayerView.js
- TerrainGenerator
- sacs-livres.test.js
- portal.js
- LightEngine
- ChestAnimations
- weaponAnim.js
- BlockAnimations
- mul
- fishing.js
- Quality.js
- Options.js
- attelage.test.js
- Inventory
- heldItem.js
- useBlock
- package.json
- Fireball
- itemName
- spritePixels
- headPainter
- attelage.js
- morts-vivants.js
- Vitals
- TerrainMaterial.js
- DayCycle.js
- pyramid.js
- AvoidPlayerGoal
- BookScreen
- Experience
- blockDecor.js
- asie.js
- village.js
- ChunkWriter
- harness.js
- ChaseGoal
- faune.js
- survival.js
- Keybinds
- retintAll
- WorldStorage
- steps
- Throwables
- WorldMap
- NetherGenerator.js
- .constructor
- bowModel.js
- blockAnimations.js
- NetherStructures
- ItemPreview
- FlyGoal
- GoHomeGoal
- ItemEntity
- sleep.js
- PostFX
- Minimap
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- SleepController
- Sheet
- momie
- .updateTarget
- Stats
- player.test.js
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh
- noise.js

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 114 edges
2. `rgb()` - 109 edges
3. `withState()` - 101 edges
4. `getItem()` - 89 edges
5. `BLOCK` - 88 edges
6. `BLOCK_DEFS` - 86 edges
7. `vnoise()` - 76 edges
8. `blockIndex()` - 74 edges
9. `ParticleSystem` - 70 edges
10. `Player` - 61 edges

## Surprising Connections (you probably didn't know these)
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (137 total, 28 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (57): Faune marine, Faune réelle, airBox(), BarterGoal, BreedGoal, CounselGoal, floorBelow(), FollowParentGoal (+49 more)

### Community 1 - "BLOCK"
Cohesion: 0.05
Nodes (61): events, listeners, CONTAINER_TYPES, findRecipe(), byKey, byKind, DEATH_SAVERS, registerItemUse() (+53 more)

### Community 2 - "EntityManager.js"
Cohesion: 0.04
Nodes (73): findGround(), AMBIENT_CAP, BAT_MAX_Y, biomeSpawns(), canSpawnBatAt(), canSpawnEliseAt(), canSpawnHostileAt(), canSpawnInWaterAt() (+65 more)

### Community 3 - "elise-entities.test.js"
Cohesion: 0.04
Nodes (70): BARTER, COUNSEL, LOOT, rollLoot(), VERDICT, animateModel(), buildModel(), disposeModel() (+62 more)

### Community 4 - "ParticleSystem"
Cohesion: 0.07
Nodes (11): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, hexRgb(), mobMid(), ParticlePool, ParticleSystem, rnd() (+3 more)

### Community 5 - "audio.test.js"
Cohesion: 0.04
Nodes (33): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+25 more)

### Community 6 - "main.js"
Cohesion: 0.03
Nodes (69): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, chestAnims (+61 more)

### Community 7 - "EntityManager"
Cohesion: 0.04
Nodes (17): directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), run(), makeManager() (+9 more)

### Community 8 - "mesher.js"
Cohesion: 0.04
Nodes (74): rot(), terrainGeometry(), meshOne(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS (+66 more)

### Community 9 - "constants.js"
Cohesion: 0.06
Nodes (56): createWaterMaterial(), CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor() (+48 more)

### Community 10 - "synth.js"
Cohesion: 0.14
Nodes (72): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+64 more)

### Community 11 - "crafting.js"
Cohesion: 0.04
Nodes (23): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace(), blockDrops(), breakTime() (+15 more)

### Community 12 - "blockIndex"
Cohesion: 0.09
Nodes (22): BlockEntities, setMachineBlockEntities(), bindBlockAnimations(), Chunk, blockIndex(), computeChunkLight(), equalBytes(), World (+14 more)

### Community 13 - "voltite.js"
Cohesion: 0.08
Nodes (56): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+48 more)

### Community 14 - "Player.js"
Cohesion: 0.06
Nodes (47): armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), miningMultiplier(), addCompost(), CAN_CAPACITY, COMPOST_FULL (+39 more)

### Community 15 - "TerrainGenerator.js"
Cohesion: 0.06
Nodes (40): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), sameBase() (+32 more)

### Community 16 - "portalOpening.js"
Cohesion: 0.10
Nodes (21): portalFlameSound(), portalOpenSound(), setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis() (+13 more)

### Community 17 - "entity.test.js"
Cohesion: 0.06
Nodes (34): three, aimArrow(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, hit, TICK (+26 more)

### Community 18 - "Mob"
Cohesion: 0.07
Nodes (3): GoalSelector, saddleTop(), Mob

### Community 19 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 20 - "items/icons.js"
Cohesion: 0.08
Nodes (45): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+37 more)

### Community 21 - "Vehicle.js"
Cohesion: 0.07
Nodes (10): Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, RAIL_DIRS, railExits() (+2 more)

### Community 22 - "enchanting.js"
Cohesion: 0.10
Nodes (34): matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves() (+26 more)

### Community 23 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 24 - "models.js"
Cohesion: 0.07
Nodes (36): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+28 more)

### Community 25 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 26 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (32): boxesOf(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING, isAir() (+24 more)

### Community 27 - "voltite-machines.js"
Cohesion: 0.08
Nodes (33): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+25 more)

### Community 28 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 29 - "Blokara"
Cohesion: 0.06
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 30 - "mobilier.js"
Cohesion: 0.08
Nodes (28): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+20 more)

### Community 31 - "structures/index.js"
Cohesion: 0.13
Nodes (32): mulberry32(), int(), regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, planBastion() (+24 more)

### Community 32 - "offline.js"
Cohesion: 0.12
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 33 - "simulation-hooks.js"
Cohesion: 0.08
Nodes (30): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+22 more)

### Community 34 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 35 - "InventoryScreen"
Cohesion: 0.15
Nodes (4): InventoryScreen, loadList(), saveList(), stackSig()

### Community 36 - "hash2D"
Cohesion: 0.09
Nodes (30): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+22 more)

### Community 37 - "asie.test.js"
Cohesion: 0.08
Nodes (22): BLOCK_STYLE, PATTERNS, LOOT_TABLES, at(), cache, census(), chunk(), g (+14 more)

### Community 38 - "EliseGenerator.js"
Cohesion: 0.08
Nodes (29): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR (+21 more)

### Community 39 - "rgb"
Cohesion: 0.11
Nodes (32): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+24 more)

### Community 40 - "getItem"
Cohesion: 0.10
Nodes (25): takeFurnaceXp(), BREW_SECONDS, BREWING, brewResult(), canBrew(), DRINK_TIME, EFFECT_INFO, FUEL_BREWS (+17 more)

### Community 41 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 42 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 43 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 44 - "Menus.js"
Cohesion: 0.13
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 45 - "blocs.test.js"
Cohesion: 0.10
Nodes (24): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+16 more)

### Community 46 - "EliseGenerator"
Cohesion: 0.12
Nodes (7): EliseGenerator, hash3(), textPixel(), textWidth(), get(), plotsOf(), topY()

### Community 47 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 48 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 49 - "blocks.js"
Cohesion: 0.14
Nodes (19): cauldronUse(), decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS (+11 more)

### Community 50 - "Player"
Cohesion: 0.11
Nodes (3): jumpFactor(), speedFactor(), Player

### Community 51 - "simulation.test.js"
Cohesion: 0.09
Nodes (23): CROPS, dropsOf(), isMature(), matureBonus(), setSimulationContext(), BLOCKED, DEFAULT_SIM_DISTANCE, DX (+15 more)

### Community 52 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 53 - "fire.js"
Cohesion: 0.15
Nodes (23): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 54 - "chestAnimations.js"
Cohesion: 0.11
Nodes (23): getTerrainMaterial(), _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 55 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 56 - "PlayerView"
Cohesion: 0.16
Nodes (8): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 57 - "NetherGenerator"
Cohesion: 0.17
Nodes (3): bilerp(), NetherGenerator, chunk()

### Community 58 - "commands.js"
Cohesion: 0.11
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 59 - "EliseCity.js"
Cohesion: 0.15
Nodes (23): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+15 more)

### Community 60 - "ItemPreview.js"
Cohesion: 0.18
Nodes (13): ALL_TYPES, applyArmor(), buildHeldItem(), disposeHeldItem(), placeInHand(), guardShaders(), keep, lightStamp() (+5 more)

### Community 61 - "fonctionnels.js"
Cohesion: 0.11
Nodes (11): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, def(), drop(), held(), heldItem(), isCampfire(), SOFT (+3 more)

### Community 62 - "PlayerView.js"
Cohesion: 0.09
Nodes (22): grainTexture(), PIECES, tintArmor(), _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c (+14 more)

### Community 63 - "TerrainGenerator"
Cohesion: 0.12
Nodes (6): SimplexNoise, smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 64 - "sacs-livres.test.js"
Cohesion: 0.20
Nodes (16): BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+8 more)

### Community 65 - "portal.js"
Cohesion: 0.16
Nodes (20): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+12 more)

### Community 66 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 67 - "ChestAnimations"
Cohesion: 0.16
Nodes (4): tintHeldItem(), animatedContainer(), barrelFrame(), ChestAnimations

### Community 68 - "weaponAnim.js"
Cohesion: 0.16
Nodes (16): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), Spring (+8 more)

### Community 69 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 70 - "mul"
Cohesion: 0.14
Nodes (21): bateau(), boulette_papier(), calmar_luisant(), canard(), hippocampe(), joueur(), mix(), mouton() (+13 more)

### Community 71 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 72 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 73 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 74 - "attelage.test.js"
Cohesion: 0.16
Nodes (17): canLeash(), LEASH_BREAK, arrowPayload(), arrowSlot(), BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE (+9 more)

### Community 75 - "Inventory"
Cohesion: 0.17
Nodes (6): ignoresWear(), Inventory, makeManager(), fakePlayer(), selectedStack(), archer()

### Community 76 - "heldItem.js"
Cohesion: 0.14
Nodes (18): iconBoxes(), iconCanvas(), iconMask(), isFlatBlockIcon(), MASK_PALETTE, prepareIcon(), blockGeometries(), blockGeos (+10 more)

### Community 77 - "useBlock"
Cohesion: 0.13
Nodes (15): pointInBoxes(), useBlock(), isSolid(), st(), use(), st(), use(), keyAt() (+7 more)

### Community 78 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 80 - "itemName"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 81 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 82 - "headPainter"
Cohesion: 0.25
Nodes (18): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), earOf(), gendarme(), greffier() (+10 more)

### Community 83 - "attelage.js"
Cohesion: 0.19
Nodes (13): collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_SLACK, snapLeash(), tickLeashes() (+5 more)

### Community 84 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 86 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 87 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 88 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 89 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 90 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 91 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 92 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 93 - "asie.js"
Cohesion: 0.16
Nodes (15): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+7 more)

### Community 94 - "village.js"
Cohesion: 0.17
Nodes (14): torii(), door(), farm(), house(), lamp(), planVillage(), plaza(), road() (+6 more)

### Community 96 - "harness.js"
Cohesion: 0.17
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), canSaddle(), IRON, LEATHER, LEATHER_DARK (+5 more)

### Community 97 - "ChaseGoal"
Cohesion: 0.15
Nodes (3): ChaseGoal, ExplodeGoal, RangedGoal

### Community 98 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 99 - "survival.js"
Cohesion: 0.21
Nodes (8): setFishing(), drinkMessage(), initSurvival(), mobXp(), oreXp(), orbTexture(), splitXp(), XpOrbs

### Community 101 - "retintAll"
Cohesion: 0.23
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lum() (+6 more)

### Community 102 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 103 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 104 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 106 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 109 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 110 - "blockAnimations.js"
Cohesion: 0.18
Nodes (10): BREAK_TIME, easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, PLACE_TIME, POP_DISTANCE (+2 more)

### Community 116 - "sleep.js"
Cohesion: 0.28
Nodes (8): MONSTER_RANGE, bedRespawnSpot(), FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS, standable(), WAKE_FADE

### Community 117 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 125 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 129 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 130 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1192 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `BLOCK`, `EntityManager.js`, `elise-entities.test.js`, `main.js`, `getItem`, `attelage.test.js`, `Inventory`, `Fireball`, `entity.test.js`, `Mob`, `BlockReader`, `Vehicle.js`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.01956143404107205 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `EntityManager.js`, `elise-entities.test.js`, `audio.test.js`, `main.js`, `mesher.js`, `constants.js`, `crafting.js`, `blockIndex`, `voltite.js`, `Player.js`, `TerrainGenerator.js`, `portalOpening.js`, `entity.test.js`, `enchanting.js`, `citadelle.js`, `blocks-behaviors.js`, `voltite-machines.js`, `trees.js`, `mobilier.js`, `structures/index.js`, `simulation-hooks.js`, `hash2D`, `asie.test.js`, `EliseGenerator.js`, `blocs.test.js`, `blocks.js`, `simulation.test.js`, `fire.js`, `EliseCity.js`, `portal.js`, `attelage.test.js`, `morts-vivants.js`, `pyramid.js`, `asie.js`, `village.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.052608311229000886 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK` to `Mob.js`, `EntityManager.js`, `elise-entities.test.js`, `ParticleSystem`, `audio.test.js`, `mesher.js`, `constants.js`, `crafting.js`, `voltite.js`, `Player.js`, `TerrainGenerator.js`, `portalOpening.js`, `entity.test.js`, `items/icons.js`, `Vehicle.js`, `enchanting.js`, `citadelle.js`, `t`, `blocks-behaviors.js`, `voltite-machines.js`, `trees.js`, `mobilier.js`, `simulation-hooks.js`, `hash2D`, `asie.test.js`, `blocs.test.js`, `blocks.js`, `simulation.test.js`, `fire.js`, `chestAnimations.js`, `fonctionnels.js`, `PlayerView.js`, `portal.js`, `fishing.js`, `heldItem.js`, `attelage.js`, `morts-vivants.js`, `blockDecor.js`, `NetherGenerator.js`, `blockAnimations.js`, `sleep.js`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._