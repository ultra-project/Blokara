# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 237 files · ~460,901 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3416 nodes · 9415 edges · 132 communities (99 shown, 33 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 445 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e2910b83`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- simulation-hooks.js
- blockIndex
- crafting.js
- EntityManager
- elise-entities.test.js
- main.js
- TerrainGenerator.js
- mesher.js
- EntityManager.js
- voltite.js
- asie.test.js
- synth.js
- blocks.js
- structures/index.js
- survie.test.js
- Mob
- BlockReader
- portalOpening.js
- audio.test.js
- Mob.js
- items/icons.js
- entity.test.js
- citadelle.js
- initAudioAndParticles
- blocks-behaviors.js
- minimap.test.js
- withState
- trees.js
- dynamite.test.js
- voltite-machines.js
- Menus.js
- World
- Hud.js
- nature.test.js
- Keybinds
- ParticleSystem
- Simulation
- pages.yml
- models.js
- Player
- NetherGenerator
- ai.js
- music.js
- vnoise
- EliseGenerator
- rgb
- mobilier.js
- steps
- behaviors.js
- InventoryScreen.js
- PlayerView
- WorldStorage.js
- Blokara
- Goal
- buildGoals
- InventoryScreen
- heldItem.js
- EliseGenerator.js
- fonctionnels.js
- portal.js
- EliseCity.js
- LightEngine
- Options.js
- BlockAnimations
- Quality.js
- Fireball
- PlayerView.js
- package.json
- Vehicle
- blocs.js
- stations.js
- spritePixels
- blockDecor.js
- maxStack
- obtention.test.js
- HoverGoal
- Inventory
- TerrainMaterial.js
- DayCycle.js
- ChunkWriter
- AvoidPlayerGoal
- mul
- weaponAnim.js
- enchanting.js
- Experience
- i18n.js
- headPainter
- FugitiveGoal
- buildHeldItem
- steps
- commands.js
- Vitals
- Tutorial
- NetherGenerator.js
- isLiquid
- .constructor
- mobVoices.js
- bowModel.js
- elise-ville.test.js
- NetherStructures
- LucineGoal
- specials.js
- tir.js
- FlyGoal
- GoHomeGoal
- BlockEntities
- PostFX
- Chat
- ItemPreview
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
- WanderGoal
- momie
- Ambience
- BarterGoal
- FollowParentGoal
- Sheet
- SurvivalHud.js
- Spring
- CLAUDE.md
- graphify-hook.sh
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

## Communities (132 total, 33 thin omitted)

### Community 0 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (75): addCompost(), CAN_CAPACITY, COMPOST_FULL, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest(), BAMBOO_SOILS (+67 more)

### Community 1 - "blockIndex"
Cohesion: 0.06
Nodes (57): CONTAINER_TYPES, setMachineBlockEntities(), bindBlockAnimations(), createWaterMaterial(), collisionBoxes(), placementFor(), useBlock(), BASES (+49 more)

### Community 2 - "crafting.js"
Cohesion: 0.04
Nodes (42): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, takeFurnaceXp(), tickFurnace(), blockDrops(), breakTime() (+34 more)

### Community 3 - "EntityManager"
Cohesion: 0.05
Nodes (13): findGround(), directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt() (+5 more)

### Community 4 - "elise-entities.test.js"
Cohesion: 0.06
Nodes (52): three, BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel(), disposeModel() (+44 more)

### Community 5 - "main.js"
Cohesion: 0.03
Nodes (65): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, camera (+57 more)

### Community 6 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (45): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+37 more)

### Community 7 - "mesher.js"
Cohesion: 0.05
Nodes (61): rot(), terrainGeometry(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B() (+53 more)

### Community 8 - "EntityManager.js"
Cohesion: 0.06
Nodes (55): supports(), rayBox(), AMBIENT_CAP, BAT_MAX_Y, biomeSpawns(), canSpawnEliseAt(), canSpawnHostileAt(), canSpawnNetherAt() (+47 more)

### Community 9 - "voltite.js"
Cohesion: 0.08
Nodes (58): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+50 more)

### Community 10 - "asie.test.js"
Cohesion: 0.05
Nodes (42): runCommand(), MAX_BAMBOO_HEIGHT, blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory(), MECHANISM_MODELS (+34 more)

### Community 11 - "synth.js"
Cohesion: 0.15
Nodes (55): birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), lavaSound(), rumbleSound(), smooth() (+47 more)

### Community 12 - "blocks.js"
Cohesion: 0.07
Nodes (30): VERDICT, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem(), ARCHEO (+22 more)

### Community 13 - "structures/index.js"
Cohesion: 0.08
Nodes (46): mulberry32(), TEMPLE_EXTENT, TEMPLE_REGION, int(), LOOSE, KINDS, recorded, STRUCTURE_CHESTS (+38 more)

### Community 14 - "survie.test.js"
Cohesion: 0.07
Nodes (30): events, listeners, armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), miningMultiplier(), randomBook() (+22 more)

### Community 15 - "Mob"
Cohesion: 0.06
Nodes (7): GoalSelector, Mob, effectiveSkyLight(), pickVariant(), sizesOf(), validVariant(), wearsGold()

### Community 16 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 17 - "portalOpening.js"
Cohesion: 0.11
Nodes (18): setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), HIT_STOP (+10 more)

### Community 18 - "audio.test.js"
Cohesion: 0.07
Nodes (25): DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL (+17 more)

### Community 19 - "Mob.js"
Cohesion: 0.08
Nodes (35): aimArrow(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, blockTop(), DIRS4, IS_LAVA, IS_WATER (+27 more)

### Community 20 - "items/icons.js"
Cohesion: 0.08
Nodes (41): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+33 more)

### Community 21 - "entity.test.js"
Cohesion: 0.07
Nodes (24): Body, blockGeometry(), canMergeStacks(), FIXED, geometries, ICONS, iconTexture(), ITEM_LIFETIME (+16 more)

### Community 22 - "citadelle.js"
Cohesion: 0.15
Nodes (36): GRAD3, regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony() (+28 more)

### Community 23 - "initAudioAndParticles"
Cohesion: 0.07
Nodes (8): AudioEngine, buildOutputChain(), softClipCurve(), initAudioAndParticles(), safeLocalStorage(), VoicePool, clamp01(), VolumeSettings

### Community 24 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (35): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 25 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 26 - "withState"
Cohesion: 0.09
Nodes (33): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+25 more)

### Community 27 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 28 - "dynamite.test.js"
Cohesion: 0.07
Nodes (18): carryItems(), CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, run() (+10 more)

### Community 29 - "voltite-machines.js"
Cohesion: 0.08
Nodes (32): addToCampfire(), INGREDIENTS, axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense() (+24 more)

### Community 30 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 31 - "World"
Cohesion: 0.11
Nodes (7): isSolid(), makeMesh(), equalBytes(), World, makeField(), place(), place()

### Community 32 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 33 - "nature.test.js"
Cohesion: 0.10
Nodes (23): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), SEA_LEVEL, isSoil() (+15 more)

### Community 34 - "Keybinds"
Cohesion: 0.11
Nodes (11): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, createRoot() (+3 more)

### Community 35 - "ParticleSystem"
Cohesion: 0.16
Nodes (4): ParticlePool, ParticleSystem, rnd(), setup()

### Community 36 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 37 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 38 - "models.js"
Cohesion: 0.08
Nodes (29): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, DEFS, dragon_braise() (+21 more)

### Community 40 - "NetherGenerator"
Cohesion: 0.14
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 41 - "ai.js"
Cohesion: 0.09
Nodes (10): ChaseGoal, ExplodeGoal, FUGITIVE_REST, FUGITIVE_RUN, heightOf(), MeleeGoal, RangedGoal, SlimeGoal (+2 more)

### Community 42 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 43 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 44 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), plotsOf()

### Community 45 - "rgb"
Cohesion: 0.12
Nodes (28): abeille(), ane(), araignee(), axolotl(), chat(), chauve_souris(), cheval(), chevre() (+20 more)

### Community 46 - "mobilier.js"
Cohesion: 0.10
Nodes (21): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+13 more)

### Community 47 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 48 - "behaviors.js"
Cohesion: 0.10
Nodes (19): blockBroken(), breaks, collisionCache, lookup(), neighborChanged(), neighbors, NONE, placements (+11 more)

### Community 49 - "InventoryScreen.js"
Cohesion: 0.17
Nodes (17): findItem(), LOOT_BLOCKS, FUEL_BREWS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems() (+9 more)

### Community 50 - "PlayerView"
Cohesion: 0.15
Nodes (8): tintHeldItem(), ease(), PlayerView, smooth(), drawCurve(), holdTremble(), releaseFollow(), stringVibration()

### Community 51 - "WorldStorage.js"
Cohesion: 0.15
Nodes (13): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+5 more)

### Community 52 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 53 - "Goal"
Cohesion: 0.09
Nodes (4): CounselGoal, Goal, SeekShadeGoal, SitGoal

### Community 54 - "buildGoals"
Cohesion: 0.12
Nodes (8): LurkGoal, offset(), StingGoal, SwoopGoal, LOOK, MOVE, SwimGoal, buildGoals()

### Community 55 - "InventoryScreen"
Cohesion: 0.18
Nodes (6): countBookshelves(), describeEnchants(), enchantLabel(), fitsSlot(), InventoryScreen, slotInner()

### Community 56 - "heldItem.js"
Cohesion: 0.11
Nodes (22): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+14 more)

### Community 57 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 58 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem() (+6 more)

### Community 59 - "portal.js"
Cohesion: 0.14
Nodes (21): ETERNAL, igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildPortal(), buildPortalInner(), fillFrame() (+13 more)

### Community 60 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 61 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 62 - "Options.js"
Cohesion: 0.15
Nodes (10): RESERVED, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 63 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 64 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 65 - "Fireball"
Cohesion: 0.13
Nodes (3): Arrow, aimFireball(), Fireball

### Community 66 - "PlayerView.js"
Cohesion: 0.10
Nodes (19): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+11 more)

### Community 67 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 69 - "blocs.js"
Cohesion: 0.17
Nodes (18): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+10 more)

### Community 70 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 71 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 72 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 73 - "maxStack"
Cohesion: 0.20
Nodes (4): maxStack(), loadList(), same(), saveList()

### Community 74 - "obtention.test.js"
Cohesion: 0.12
Nodes (14): SHEEP_COLORS, isShearable(), FISH, JUNK, TREASURE, BREWING, CREATIVE_ONLY, generatedBlocks() (+6 more)

### Community 75 - "HoverGoal"
Cohesion: 0.14
Nodes (4): airBox(), floorBelow(), HoverGoal, PaperGoal

### Community 76 - "Inventory"
Cohesion: 0.20
Nodes (4): ignoresWear(), Inventory, fakePlayer(), archer()

### Community 77 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 78 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 80 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 81 - "mul"
Cohesion: 0.15
Nodes (17): bateau(), boulette_papier(), canard(), cerf(), hippocampe(), joueur(), lapin(), mix() (+9 more)

### Community 82 - "weaponAnim.js"
Cohesion: 0.23
Nodes (14): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), SWING_KIND, SWING_TIMES (+6 more)

### Community 83 - "enchanting.js"
Cohesion: 0.23
Nodes (14): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), ENCHANTMENTS, enchantOffers(), EXCLUSIVE (+6 more)

### Community 84 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 85 - "i18n.js"
Cohesion: 0.17
Nodes (9): blockName(), lang, LANGS, nav, t(), debugLines(), SIGN_CHARS, SIGN_LINES (+1 more)

### Community 86 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 87 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 88 - "buildHeldItem"
Cohesion: 0.23
Nodes (9): ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), buildHeldItem(), disposeHeldItem(), placeInHand() (+1 more)

### Community 89 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 90 - "commands.js"
Cohesion: 0.17
Nodes (11): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+3 more)

### Community 93 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 94 - "isLiquid"
Cohesion: 0.29
Nodes (3): rayBox(), raycastVoxels(), isLiquid()

### Community 96 - "mobVoices.js"
Cohesion: 0.29
Nodes (10): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, shape(), vocal() (+2 more)

### Community 97 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 98 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 101 - "specials.js"
Cohesion: 0.27
Nodes (9): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+1 more)

### Community 102 - "tir.js"
Cohesion: 0.27
Nodes (8): BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, CROSSBOW_LOAD, fire(), takeArrow(), updateDrawing()

### Community 106 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 116 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 121 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

### Community 122 - "Ambience"
Cohesion: 0.40
Nodes (3): Ambience, noiseBuffer(), shared()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1073 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `simulation-hooks.js`, `blockIndex`, `crafting.js`, `elise-entities.test.js`, `main.js`, `TerrainGenerator.js`, `mesher.js`, `EntityManager.js`, `voltite.js`, `asie.test.js`, `structures/index.js`, `survie.test.js`, `portalOpening.js`, `audio.test.js`, `Mob.js`, `entity.test.js`, `citadelle.js`, `blocks-behaviors.js`, `minimap.test.js`, `withState`, `trees.js`, `dynamite.test.js`, `voltite-machines.js`, `nature.test.js`, `ai.js`, `behaviors.js`, `EliseGenerator.js`, `portal.js`, `EliseCity.js`, `blocs.js`, `enchanting.js`, `NetherGenerator.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `simulation-hooks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.035867697594501716 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `Fireball`, `Vehicle`, `main.js`, `elise-entities.test.js`, `EntityManager.js`, `asie.test.js`, `blocks.js`, `Mob`, `BlockReader`, `entity.test.js`, `dynamite.test.js`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `blockIndex` be split into smaller, more focused modules?**
  _Cohesion score 0.06491228070175438 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `blocks.js` to `simulation-hooks.js`, `blockIndex`, `crafting.js`, `TerrainGenerator.js`, `mesher.js`, `EntityManager.js`, `voltite.js`, `asie.test.js`, `structures/index.js`, `survie.test.js`, `portalOpening.js`, `audio.test.js`, `Mob.js`, `items/icons.js`, `entity.test.js`, `citadelle.js`, `blocks-behaviors.js`, `minimap.test.js`, `trees.js`, `dynamite.test.js`, `voltite-machines.js`, `nature.test.js`, `mobilier.js`, `behaviors.js`, `WorldStorage.js`, `heldItem.js`, `fonctionnels.js`, `portal.js`, `PlayerView.js`, `blocs.js`, `stations.js`, `blockDecor.js`, `obtention.test.js`, `enchanting.js`, `i18n.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._