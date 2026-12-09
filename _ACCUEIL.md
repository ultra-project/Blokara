# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 238 files · ~461,170 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3416 nodes · 9432 edges · 142 communities (106 shown, 36 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 445 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dd8a646f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- behaviors.js
- EntityManager.js
- survie.test.js
- audio.test.js
- Player.js
- EntityManager
- main.js
- elise-entities.test.js
- synth.js
- blockIndex
- simulation.js
- obtention.test.js
- items.js
- portalOpening.js
- Mob.js
- blocks.js
- mesher.js
- voltite.js
- Mob
- BlockReader
- nature.test.js
- Vitals
- items/icons.js
- blocks-behaviors.js
- citadelle.js
- minimap.test.js
- trees.js
- structures/index.js
- EliseGenerator.js
- voltite-machines.js
- dynamite.test.js
- Keybinds
- pages.yml
- models.js
- InventoryScreen
- ParticleSystem
- Simulation
- music.js
- vnoise
- TerrainGenerator.js
- .tick
- rgb
- EliseGenerator
- steps
- blocs.test.js
- Menus.js
- PlayerView
- Hud.js
- World
- features/vegetation.js
- TerrainGenerator
- hash2D
- ai.js
- World.js
- EliseCity.js
- NetherGenerator.js
- LightEngine
- Blokara
- portal.js
- buildGoals
- Fireball
- Quality.js
- weaponAnim.js
- Options.js
- Player
- PlayerView.js
- package.json
- stations.js
- .build
- spritePixels
- pyramid.js
- Goal
- enchanting.js
- DayCycle.js
- HoverGoal
- mul
- blocks.test.js
- blockDecor.js
- asie.js
- ChunkWriter
- InventoryScreen.js
- emitPower
- Experience
- i18n.js
- WorldStorage
- village.js
- FugitiveGoal
- ChaseGoal
- headPainter
- creatures-inventees.test.js
- heldItem.js
- commands.js
- steps
- asie.test.js
- buildHeldItem
- TerrainMaterial.js
- Tutorial
- buildChunkMesh
- bowModel.js
- mobVoices.js
- LucineGoal
- tir.js
- .step
- SkyClock.js
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- ItemEntity
- BlockEntities
- .constructor
- PostFX
- Chat
- ItemPreview
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- SwoopGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BreedGoal
- IdleLookGoal
- PanicGoal
- StriderGoal
- momie
- .invalidateChunkCache
- Ambience
- FollowParentGoal
- Sheet
- SurvivalHud.js
- .updateTarget
- Stats
- lookFacing
- CLAUDE.md
- graphify-hook.sh
- .setBlock
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 107 edges
2. `withState()` - 95 edges
3. `rgb()` - 87 edges
4. `BLOCK` - 79 edges
5. `getItem()` - 77 edges
6. `BLOCK_DEFS` - 77 edges
7. `blockIndex()` - 66 edges
8. `Player` - 61 edges
9. `vnoise()` - 57 edges
10. `World` - 50 edges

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

## Communities (142 total, 36 thin omitted)

### Community 0 - "behaviors.js"
Cohesion: 0.05
Nodes (55): events, listeners, tickFurnace(), smeltResult(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult() (+47 more)

### Community 1 - "EntityManager.js"
Cohesion: 0.05
Nodes (70): ARROW_SPEED, directionText(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+62 more)

### Community 2 - "survie.test.js"
Cohesion: 0.05
Nodes (62): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), BAMBOO_SOILS (+54 more)

### Community 3 - "audio.test.js"
Cohesion: 0.04
Nodes (27): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+19 more)

### Community 4 - "Player.js"
Cohesion: 0.04
Nodes (37): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, runCommand(), blockDrops(), breakTime(), canHarvest() (+29 more)

### Community 5 - "EntityManager"
Cohesion: 0.06
Nodes (5): findGround(), EntityManager, rayBox(), herdSize(), makeManager()

### Community 6 - "main.js"
Cohesion: 0.03
Nodes (60): BIOME_NAMES, blockAnims, blockDecor, blockEntities, camera, chat, clock, clouds (+52 more)

### Community 7 - "elise-entities.test.js"
Cohesion: 0.06
Nodes (50): BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot(), rollVerdict(), MODEL_TYPES (+42 more)

### Community 8 - "synth.js"
Cohesion: 0.14
Nodes (57): birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), lavaSound(), rumbleSound(), smooth() (+49 more)

### Community 9 - "blockIndex"
Cohesion: 0.08
Nodes (35): CONTAINER_TYPES, paintingMotif(), setMachineBlockEntities(), useBlock(), Chunk, blockIndex(), CHUNK_HEIGHT, CHUNK_SIZE (+27 more)

### Community 10 - "simulation.js"
Cohesion: 0.06
Nodes (33): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, easeOutBack(), FALL_STEP, key(), LAND_TIME (+25 more)

### Community 11 - "obtention.test.js"
Cohesion: 0.05
Nodes (30): VERDICT, SHEEP_COLORS, isShearable(), ENCHANTMENTS, randomBook(), BITE_WINDOW, biteDelay(), catchCategory() (+22 more)

### Community 12 - "items.js"
Cohesion: 0.07
Nodes (27): AMETHYST_STAGES, blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), MECHANISM_MODELS, MECHANISMS, MINERAL (+19 more)

### Community 13 - "portalOpening.js"
Cohesion: 0.09
Nodes (25): PORTAL_TYPES, setPortalOpener(), bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, clamp01() (+17 more)

### Community 14 - "Mob.js"
Cohesion: 0.08
Nodes (40): three, ARROW_GRAVITY, FORWARD, blockTop(), DIRS4, IS_LAVA, IS_WATER, LAVA (+32 more)

### Community 15 - "blocks.js"
Cohesion: 0.08
Nodes (33): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), ARCHEO, ARCHEO_ITEMS, archeoPick() (+25 more)

### Community 16 - "mesher.js"
Cohesion: 0.05
Nodes (48): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BLOCK_BY_KEY_NUM, boxCache (+40 more)

### Community 17 - "voltite.js"
Cohesion: 0.08
Nodes (45): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+37 more)

### Community 18 - "Mob"
Cohesion: 0.07
Nodes (4): GoalSelector, Mob, animateModel(), wearsGold()

### Community 19 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 20 - "nature.test.js"
Cohesion: 0.06
Nodes (30): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), SEA_LEVEL (+22 more)

### Community 21 - "Vitals"
Cohesion: 0.09
Nodes (14): armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), ignoresWear(), miningMultiplier(), useItem(), strengthBonus() (+6 more)

### Community 22 - "items/icons.js"
Cohesion: 0.08
Nodes (41): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+33 more)

### Community 23 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (35): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 24 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 25 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 26 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 27 - "structures/index.js"
Cohesion: 0.12
Nodes (33): mulberry32(), int(), regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, planBastion() (+25 more)

### Community 28 - "EliseGenerator.js"
Cohesion: 0.07
Nodes (31): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid (+23 more)

### Community 29 - "voltite-machines.js"
Cohesion: 0.10
Nodes (29): INGREDIENTS, axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt(), def(), dispense() (+21 more)

### Community 30 - "dynamite.test.js"
Cohesion: 0.08
Nodes (11): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, makeWorld() (+3 more)

### Community 31 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 32 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 33 - "models.js"
Cohesion: 0.08
Nodes (29): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, DEFS, dragon_braise() (+21 more)

### Community 34 - "InventoryScreen"
Cohesion: 0.15
Nodes (8): takeFurnaceXp(), fuelValue(), maxStack(), fitsSlot(), InventoryScreen, loadList(), same(), saveList()

### Community 35 - "ParticleSystem"
Cohesion: 0.17
Nodes (3): ParticlePool, ParticleSystem, rnd()

### Community 36 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 37 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 38 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 39 - "TerrainGenerator.js"
Cohesion: 0.09
Nodes (24): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+16 more)

### Community 40 - ".tick"
Cohesion: 0.09
Nodes (9): railExits(), Vehicle, run(), run(), run(), run(), run(), run() (+1 more)

### Community 41 - "rgb"
Cohesion: 0.12
Nodes (28): abeille(), ane(), araignee(), axolotl(), chat(), chauve_souris(), cheval(), chevre() (+20 more)

### Community 42 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), textPixel(), textWidth()

### Community 43 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 44 - "blocs.test.js"
Cohesion: 0.11
Nodes (21): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+13 more)

### Community 45 - "Menus.js"
Cohesion: 0.14
Nodes (17): showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml(), groups() (+9 more)

### Community 46 - "PlayerView"
Cohesion: 0.14
Nodes (9): tintArmor(), tintHeldItem(), ease(), PlayerView, smooth(), drawCurve(), holdTremble(), releaseFollow() (+1 more)

### Community 47 - "Hud.js"
Cohesion: 0.10
Nodes (10): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+2 more)

### Community 48 - "World"
Cohesion: 0.17
Nodes (3): isSolid(), equalBytes(), World

### Community 49 - "features/vegetation.js"
Cohesion: 0.08
Nodes (24): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), FANS (+16 more)

### Community 50 - "TerrainGenerator"
Cohesion: 0.14
Nodes (4): SimplexNoise, TerrainGenerator, generator(), chunk()

### Community 51 - "hash2D"
Cohesion: 0.18
Nodes (4): bilerp(), NetherGenerator, hash2D(), chunk()

### Community 52 - "ai.js"
Cohesion: 0.09
Nodes (10): floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, carryItems(), LOOK, MeleeGoal, MOVE, SeekShadeGoal (+2 more)

### Community 53 - "World.js"
Cohesion: 0.14
Nodes (18): createWaterMaterial(), MAX_Y, createGenerator(), DIMENSIONS, getDimension(), DX, DY, DZ (+10 more)

### Community 54 - "EliseCity.js"
Cohesion: 0.15
Nodes (23): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+15 more)

### Community 55 - "NetherGenerator.js"
Cohesion: 0.11
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 56 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 57 - "Blokara"
Cohesion: 0.09
Nodes (21): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+13 more)

### Community 58 - "portal.js"
Cohesion: 0.17
Nodes (19): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+11 more)

### Community 59 - "buildGoals"
Cohesion: 0.11
Nodes (8): Faune marine, Faune réelle, BarterGoal, LurkGoal, offset(), StingGoal, SwimGoal, buildGoals()

### Community 60 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 61 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 62 - "weaponAnim.js"
Cohesion: 0.17
Nodes (15): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), Spring, SWING_KIND (+7 more)

### Community 63 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 65 - "PlayerView.js"
Cohesion: 0.10
Nodes (19): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+11 more)

### Community 66 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 67 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 68 - ".build"
Cohesion: 0.22
Nodes (6): itemsInCategory(), normalize(), iconURL(), icon(), escapeHtml(), itemName()

### Community 69 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 70 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 71 - "Goal"
Cohesion: 0.12
Nodes (3): CounselGoal, Goal, SitGoal

### Community 72 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 73 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 74 - "HoverGoal"
Cohesion: 0.15
Nodes (3): airBox(), HoverGoal, PaperGoal

### Community 75 - "mul"
Cohesion: 0.15
Nodes (17): bateau(), boulette_papier(), canard(), cerf(), hippocampe(), joueur(), lapin(), mix() (+9 more)

### Community 76 - "blocks.test.js"
Cohesion: 0.15
Nodes (12): rayBox(), raycastVoxels(), blockBroken(), collisionBoxes(), hasRandomTick(), lookup(), placementFor(), scheduledTick() (+4 more)

### Community 77 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 78 - "asie.js"
Cohesion: 0.17
Nodes (15): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+7 more)

### Community 80 - "InventoryScreen.js"
Cohesion: 0.23
Nodes (12): LOOT_BLOCKS, countBookshelves(), FUEL_BREWS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems() (+4 more)

### Community 81 - "emitPower"
Cohesion: 0.25
Nodes (16): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+8 more)

### Community 82 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 83 - "i18n.js"
Cohesion: 0.17
Nodes (9): blockName(), lang, LANGS, nav, t(), debugLines(), SIGN_CHARS, SIGN_LINES (+1 more)

### Community 84 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 85 - "village.js"
Cohesion: 0.17
Nodes (13): TILES, door(), farm(), lamp(), planVillage(), plaza(), road(), stairs() (+5 more)

### Community 86 - "FugitiveGoal"
Cohesion: 0.17
Nodes (4): Élise : des raisons d'y aller, BossGoal, fleeFrom(), FugitiveGoal

### Community 87 - "ChaseGoal"
Cohesion: 0.15
Nodes (3): ChaseGoal, ExplodeGoal, RangedGoal

### Community 88 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 89 - "creatures-inventees.test.js"
Cohesion: 0.17
Nodes (11): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+3 more)

### Community 90 - "heldItem.js"
Cohesion: 0.20
Nodes (14): iconBoxes(), iconCanvas(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock() (+6 more)

### Community 91 - "commands.js"
Cohesion: 0.16
Nodes (12): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+4 more)

### Community 92 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 93 - "asie.test.js"
Cohesion: 0.19
Nodes (10): MAX_BAMBOO_HEIGHT, PATTERNS, at(), cache, census(), chunk(), g, key() (+2 more)

### Community 94 - "buildHeldItem"
Cohesion: 0.26
Nodes (8): ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, buildHeldItem(), disposeHeldItem(), placeInHand(), AvatarPreview

### Community 95 - "TerrainMaterial.js"
Cohesion: 0.24
Nodes (8): GLSL_LIGHT, GLSL_NOISE, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, BLOCK_COUNT, SPRITE_COUNT, SPRITE_TILE

### Community 97 - "buildChunkMesh"
Cohesion: 0.35
Nodes (12): terrainGeometry(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner(), makeBuffer(), paddedIndex() (+4 more)

### Community 98 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 99 - "mobVoices.js"
Cohesion: 0.31
Nodes (9): ALIASES, defaultVoice(), hash01(), KNOWN_VOICES, mobVoice(), shape(), vocal(), voiceKeyFor() (+1 more)

### Community 101 - "tir.js"
Cohesion: 0.27
Nodes (8): BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, CROSSBOW_LOAD, fire(), takeArrow(), updateDrawing()

### Community 103 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 107 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 111 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 122 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 128 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

### Community 131 - "Ambience"
Cohesion: 0.40
Nodes (3): Ambience, noiseBuffer(), shared()

### Community 135 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 137 - "lookFacing"
Cohesion: 0.50
Nodes (4): lookFacing(), toward(), toward(), lookFacing6()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1071 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `behaviors.js`, `EntityManager.js`, `survie.test.js`, `audio.test.js`, `Player.js`, `main.js`, `elise-entities.test.js`, `blockIndex`, `simulation.js`, `items.js`, `portalOpening.js`, `Mob.js`, `mesher.js`, `voltite.js`, `nature.test.js`, `blocks-behaviors.js`, `citadelle.js`, `minimap.test.js`, `trees.js`, `structures/index.js`, `EliseGenerator.js`, `voltite-machines.js`, `dynamite.test.js`, `TerrainGenerator.js`, `blocs.test.js`, `features/vegetation.js`, `ai.js`, `World.js`, `EliseCity.js`, `NetherGenerator.js`, `portal.js`, `pyramid.js`, `enchanting.js`, `blocks.test.js`, `asie.js`, `village.js`, `creatures-inventees.test.js`, `asie.test.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `behaviors.js` be split into smaller, more focused modules?**
  _Cohesion score 0.045987654320987656 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `EntityManager.js`, `main.js`, `elise-entities.test.js`, `.tick`, `blockIndex`, `items.js`, `Mob`, `BlockReader`, `creatures-inventees.test.js`, `Fireball`, `dynamite.test.js`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.047784810126582276 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `blocks.js` to `behaviors.js`, `EntityManager.js`, `survie.test.js`, `audio.test.js`, `Player.js`, `blockIndex`, `simulation.js`, `obtention.test.js`, `items.js`, `portalOpening.js`, `Mob.js`, `mesher.js`, `voltite.js`, `nature.test.js`, `items/icons.js`, `blocks-behaviors.js`, `citadelle.js`, `minimap.test.js`, `trees.js`, `voltite-machines.js`, `dynamite.test.js`, `blocs.test.js`, `features/vegetation.js`, `World.js`, `NetherGenerator.js`, `portal.js`, `PlayerView.js`, `stations.js`, `pyramid.js`, `enchanting.js`, `blocks.test.js`, `blockDecor.js`, `i18n.js`, `heldItem.js`, `asie.test.js`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._