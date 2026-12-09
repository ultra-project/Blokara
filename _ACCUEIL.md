# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 263 files · ~516,279 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3798 nodes · 10691 edges · 133 communities (104 shown, 29 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 524 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6b538624`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- withState
- getItem
- survie.test.js
- EntityManager.js
- main.js
- behaviors.js
- PlayerView.js
- EntityManager
- ParticleSystem
- audio.test.js
- portalOpening.js
- synth.js
- mesher.js
- BLOCK_DEFS
- commerce.js
- voltite.js
- .tick
- World
- TerrainMaterial.js
- ref_node_assert
- BLOCK
- blocks-behaviors.js
- BlockReader
- Mob
- Mob.js
- three
- crafting.js
- models.js
- InventoryScreen
- structures/index.js
- t
- items/icons.js
- trees.js
- citadelle.js
- ai.js
- voltite-machines.js
- Player
- Hud.js
- hash2D
- Simulation
- pages.yml
- Arrow.js
- rgb
- keybinds.js
- Menus.js
- asie.js
- Player.js
- EliseGenerator
- vnoise
- mobilier.js
- steps
- fonctionnels.test.js
- offline.js
- HoverGoal
- InventoryScreen.js
- fire.js
- sleep.js
- Blokara
- Goal
- rand
- blocks.js
- EliseGenerator.js
- transport.test.js
- spritePixels
- EliseCity.js
- events.js
- fonctionnels.js
- BlockAnimations
- mul
- Experience
- Quality.js
- Options.js
- Inventory
- fishing.js
- sacs-livres.test.js
- package.json
- blocs.js
- stations.js
- heldItem.js
- obtention.test.js
- headPainter
- enchanting.js
- objets-lot5.test.js
- throwables.test.js
- DayCycle.js
- pyramid.js
- AvoidPlayerGoal
- BookScreen
- blockDecor.js
- ChunkWriter
- buildGoals
- WorldStorage
- commands.js
- Keybinds
- NetherGenerator.js
- FugitiveGoal
- surroundings.js
- Vitals
- steps
- Throwables
- WorldMap
- mobVoices.js
- elise-ville.test.js
- .updateActions
- itemName
- .constructor
- NetherStructures
- LucineGoal
- FlyGoal
- GoHomeGoal
- ItemEntity
- PostFX
- Chat
- Minimap
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- specials.js
- BreedGoal
- IdleLookGoal
- StriderGoal
- momie
- CounselGoal
- SeekShadeGoal
- Sheet
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 113 edges
2. `withState()` - 100 edges
3. `rgb()` - 99 edges
4. `getItem()` - 89 edges
5. `BLOCK` - 86 edges
6. `BLOCK_DEFS` - 83 edges
7. `blockIndex()` - 74 edges
8. `vnoise()` - 66 edges
9. `ParticleSystem` - 62 edges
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

## Communities (133 total, 29 thin omitted)

### Community 0 - "withState"
Cohesion: 0.04
Nodes (78): withState(), blockIndex(), SEA_LEVEL, B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees() (+70 more)

### Community 1 - "getItem"
Cohesion: 0.05
Nodes (65): directionText(), BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot(), rollVerdict() (+57 more)

### Community 2 - "survie.test.js"
Cohesion: 0.04
Nodes (70): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), brewResult() (+62 more)

### Community 3 - "EntityManager.js"
Cohesion: 0.04
Nodes (74): IS_WATER, LIQUID, SOLID, extraOf(), rayBox(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS (+66 more)

### Community 4 - "main.js"
Cohesion: 0.03
Nodes (70): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen (+62 more)

### Community 5 - "behaviors.js"
Cohesion: 0.04
Nodes (52): blockDef(), FUNCTIONAL, itemCategory(), MECHANISM_MODELS, MECHANISMS, MINERAL, WOODS, blockBroken() (+44 more)

### Community 6 - "PlayerView.js"
Cohesion: 0.05
Nodes (55): BOW_FULL, CROSSBOW_LOAD, tintArmor(), box(), buildBow(), lookQuat(), placeStrand(), update() (+47 more)

### Community 7 - "EntityManager"
Cohesion: 0.06
Nodes (11): findGround(), EntityManager, canSpawnEliseAt(), canSpawnHostileAt(), canSpawnNetherAt(), canStandAt(), herdSize(), teleportAway() (+3 more)

### Community 8 - "ParticleSystem"
Cohesion: 0.07
Nodes (11): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, hexRgb(), mobMid(), ParticlePool, ParticleSystem, rnd() (+3 more)

### Community 9 - "audio.test.js"
Cohesion: 0.05
Nodes (25): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+17 more)

### Community 10 - "portalOpening.js"
Cohesion: 0.07
Nodes (34): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+26 more)

### Community 11 - "synth.js"
Cohesion: 0.14
Nodes (62): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+54 more)

### Community 12 - "mesher.js"
Cohesion: 0.05
Nodes (61): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BLOCK_BY_KEY_NUM (+53 more)

### Community 13 - "BLOCK_DEFS"
Cohesion: 0.08
Nodes (44): DIRS4, LAVA, WATER, CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR (+36 more)

### Community 14 - "commerce.js"
Cohesion: 0.05
Nodes (51): ENTITY_TICKERS, MOB_INTERACTIONS, canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint() (+43 more)

### Community 15 - "voltite.js"
Cohesion: 0.08
Nodes (57): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+49 more)

### Community 16 - ".tick"
Cohesion: 0.05
Nodes (17): carryItems(), Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, RAIL_DIRS (+9 more)

### Community 17 - "World"
Cohesion: 0.10
Nodes (17): setMachineBlockEntities(), Chunk, computeChunkLight(), equalBytes(), World, makeWorld(), flatWorld(), makeWorld() (+9 more)

### Community 18 - "TerrainMaterial.js"
Cohesion: 0.06
Nodes (13): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+5 more)

### Community 19 - "ref_node_assert"
Cohesion: 0.07
Nodes (27): runCommand(), MAX_BAMBOO_HEIGHT, iconMask(), ITEMS, PATTERNS, LOOT_TABLES, at(), cache (+19 more)

### Community 20 - "BLOCK"
Cohesion: 0.07
Nodes (31): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), lookedAtLiquid(), berryHarvest(), findSquare() (+23 more)

### Community 21 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (41): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+33 more)

### Community 22 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 24 - "Mob.js"
Cohesion: 0.07
Nodes (34): blockTop(), IS_LAVA, supports(), hit, BOX, box(), buildLabel(), buildSaddle() (+26 more)

### Community 25 - "three"
Cohesion: 0.11
Nodes (20): three, buildModel(), ALL_TYPES, applyArmor(), grainTexture(), PIECES, buildHeldItem(), disposeHeldItem() (+12 more)

### Community 26 - "crafting.js"
Cohesion: 0.06
Nodes (10): blockDrops(), breakTime(), canHarvest(), findRecipe(), loot, TIER_LEVEL, trim(), drinkPotion() (+2 more)

### Community 27 - "models.js"
Cohesion: 0.06
Nodes (39): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+31 more)

### Community 28 - "InventoryScreen"
Cohesion: 0.12
Nodes (9): takeFurnaceXp(), fuelValue(), countBookshelves(), fitsSlot(), InventoryScreen, loadList(), same(), saveList() (+1 more)

### Community 29 - "structures/index.js"
Cohesion: 0.11
Nodes (36): mulberry32(), TEMPLE_EXTENT, TEMPLE_REGION, int(), regionSeed(), KINDS, recorded, STRUCTURE_CHESTS (+28 more)

### Community 30 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 31 - "items/icons.js"
Cohesion: 0.10
Nodes (36): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+28 more)

### Community 32 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 33 - "citadelle.js"
Cohesion: 0.15
Nodes (33): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+25 more)

### Community 34 - "ai.js"
Cohesion: 0.07
Nodes (11): ChaseGoal, ExplodeGoal, FUGITIVE_REST, FUGITIVE_RUN, heightOf(), MeleeGoal, RangedGoal, SlimeGoal (+3 more)

### Community 35 - "voltite-machines.js"
Cohesion: 0.09
Nodes (32): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 36 - "Player"
Cohesion: 0.11
Nodes (3): jumpFactor(), speedFactor(), Player

### Community 37 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 38 - "hash2D"
Cohesion: 0.14
Nodes (5): bilerp(), NetherGenerator, hash2D(), SimplexNoise, chunk()

### Community 39 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 40 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 41 - "Arrow.js"
Cohesion: 0.08
Nodes (12): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, TICK, aimFireball() (+4 more)

### Community 42 - "rgb"
Cohesion: 0.11
Nodes (31): abeille(), ane(), araignee(), axolotl(), cerf(), chat(), chauve_souris(), cheval() (+23 more)

### Community 43 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 44 - "Menus.js"
Cohesion: 0.13
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 45 - "asie.js"
Cohesion: 0.10
Nodes (26): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+18 more)

### Community 46 - "Player.js"
Cohesion: 0.10
Nodes (24): armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), miningMultiplier(), strengthBonus(), ARMOR_SLOTS, ARMORED_SOURCES (+16 more)

### Community 47 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 48 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+20 more)

### Community 49 - "mobilier.js"
Cohesion: 0.10
Nodes (21): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+13 more)

### Community 50 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 51 - "fonctionnels.test.js"
Cohesion: 0.11
Nodes (16): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace() (+8 more)

### Community 52 - "offline.js"
Cohesion: 0.14
Nodes (24): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+16 more)

### Community 53 - "HoverGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, SwoopGoal, PaperGoal

### Community 54 - "InventoryScreen.js"
Cohesion: 0.13
Nodes (19): LOOT_BLOCKS, BREW_SECONDS, BREWING, canBrew(), DRINK_TIME, EFFECT_INFO, FUEL_BREWS, isBottle() (+11 more)

### Community 55 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 56 - "sleep.js"
Cohesion: 0.12
Nodes (18): canSleepAt(), dayTicks(), MONSTER_RANGE, monsterNear(), nextMorning(), plantLight(), say(), useBed() (+10 more)

### Community 57 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 58 - "Goal"
Cohesion: 0.09
Nodes (4): BarterGoal, FollowParentGoal, Goal, SitGoal

### Community 59 - "rand"
Cohesion: 0.22
Nodes (18): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+10 more)

### Community 60 - "blocks.js"
Cohesion: 0.17
Nodes (14): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS, BLOCK_BY_KEY (+6 more)

### Community 61 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 62 - "transport.test.js"
Cohesion: 0.15
Nodes (18): useItem(), arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow() (+10 more)

### Community 63 - "spritePixels"
Cohesion: 0.24
Nodes (16): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), mixc() (+8 more)

### Community 64 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 65 - "events.js"
Cohesion: 0.16
Nodes (11): events, listeners, setFishing(), drinkMessage(), initSurvival(), mobXp(), oreXp(), orbTexture() (+3 more)

### Community 66 - "fonctionnels.js"
Cohesion: 0.11
Nodes (13): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, def(), drop(), held(), heldItem(), isCampfire() (+5 more)

### Community 67 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 68 - "mul"
Cohesion: 0.13
Nodes (21): bateau(), boulette_papier(), calmar_luisant(), canard(), chevre(), hippocampe(), joueur(), mix() (+13 more)

### Community 69 - "Experience"
Cohesion: 0.15
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 70 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 71 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 72 - "Inventory"
Cohesion: 0.17
Nodes (6): ignoresWear(), Inventory, shieldBlocks(), fakePlayer(), selectedStack(), archer()

### Community 73 - "fishing.js"
Cohesion: 0.15
Nodes (11): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+3 more)

### Community 74 - "sacs-livres.test.js"
Cohesion: 0.24
Nodes (15): BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+7 more)

### Community 75 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 76 - "blocs.js"
Cohesion: 0.17
Nodes (18): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+10 more)

### Community 77 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 78 - "heldItem.js"
Cohesion: 0.15
Nodes (18): drawMask(), iconBoxes(), iconCanvas(), isFlatBlockIcon(), prepareIcon(), shade(), blockGeometries(), blockGeos (+10 more)

### Community 79 - "obtention.test.js"
Cohesion: 0.12
Nodes (14): SEEDS, SHEEP_COLORS, harvestDrops(), isShearable(), ENCHANTMENTS, TREASURE, CREATIVE_ONLY, generatedBlocks() (+6 more)

### Community 80 - "headPainter"
Cohesion: 0.25
Nodes (18): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), earOf(), gendarme(), greffier() (+10 more)

### Community 81 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 82 - "objets-lot5.test.js"
Cohesion: 0.17
Nodes (12): byKey, byKind, DEATH_SAVERS, ARCHEO, ARCHEO_ITEMS, archeoPick(), brush(), BRUSH_STROKES (+4 more)

### Community 83 - "throwables.test.js"
Cohesion: 0.15
Nodes (15): registerItemUse(), INGREDIENTS, BURST_SHAPES, CLOUD_RADIUS, CLOUD_SECONDS, FIREWORK_PALETTES, launchHeld(), POTION_GRAVITY (+7 more)

### Community 84 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 85 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 86 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 87 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 88 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 90 - "buildGoals"
Cohesion: 0.18
Nodes (7): LurkGoal, offset(), StingGoal, LOOK, MOVE, SwimGoal, buildGoals()

### Community 91 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 92 - "commands.js"
Cohesion: 0.16
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+5 more)

### Community 94 - "NetherGenerator.js"
Cohesion: 0.13
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 95 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 96 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 98 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 99 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 101 - "mobVoices.js"
Cohesion: 0.24
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+3 more)

### Community 102 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 104 - "itemName"
Cohesion: 0.30
Nodes (5): itemsInCategory(), iconURL(), escapeHtml(), itemName(), showTalismanFlash()

### Community 105 - ".constructor"
Cohesion: 0.24
Nodes (3): itemKeyForBlock(), createCrack(), createHighlight()

### Community 111 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 120 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 121 - "specials.js"
Cohesion: 0.32
Nodes (7): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), specialTick()

### Community 125 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1162 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `getItem`, `EntityManager.js`, `main.js`, `Arrow.js`, `.tick`, `BLOCK`, `BlockReader`, `Mob`, `transport.test.js`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `withState` be split into smaller, more focused modules?**
  _Cohesion score 0.03566094100074683 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `withState`, `getItem`, `survie.test.js`, `EntityManager.js`, `main.js`, `behaviors.js`, `audio.test.js`, `portalOpening.js`, `mesher.js`, `BLOCK_DEFS`, `voltite.js`, `ref_node_assert`, `blocks-behaviors.js`, `Mob.js`, `crafting.js`, `structures/index.js`, `trees.js`, `citadelle.js`, `ai.js`, `voltite-machines.js`, `asie.js`, `Player.js`, `fonctionnels.test.js`, `fire.js`, `blocks.js`, `EliseGenerator.js`, `transport.test.js`, `EliseCity.js`, `events.js`, `blocs.js`, `enchanting.js`, `objets-lot5.test.js`, `throwables.test.js`, `pyramid.js`, `NetherGenerator.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.051096491228070175 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `getItem`, `survie.test.js`, `EntityManager.js`, `main.js`, `PlayerView.js`, `ParticleSystem`, `audio.test.js`, `portalOpening.js`, `BLOCK_DEFS`, `commerce.js`, `TerrainMaterial.js`, `BLOCK`, `BlockReader`, `Mob.js`, `models.js`, `Arrow.js`, `Player.js`, `transport.test.js`, `events.js`, `fishing.js`, `sacs-livres.test.js`, `package.json`, `heldItem.js`, `DayCycle.js`, `blockDecor.js`, `PostFX`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._