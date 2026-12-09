# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 286 files · ~592,398 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4298 nodes · 12234 edges · 152 communities (121 shown, 31 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 621 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a4437825`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- behaviors.js
- blocks.js
- ParticleSystem
- getItem
- Player.js
- synth.js
- main.js
- EntityManager.js
- EntityManager
- audio.test.js
- TerrainGenerator.js
- events.js
- crafting.js
- elise-entities.test.js
- voltite.js
- portalOpening.js
- .tick
- three
- Mob.js
- mesher.js
- Menus.js
- blockIndex
- items/icons.js
- Mob
- mulberry32
- models.js
- blocks-behaviors.js
- InventoryScreen
- minimap.test.js
- withState
- trees.js
- introWater.js
- voltite-machines.js
- offline.js
- blockAnimations.js
- asie.test.js
- rgb
- Keybinds
- chestAnimations.js
- t
- nature.test.js
- NetherGenerator
- Simulation
- pages.yml
- explosionFX.js
- Player
- structures/index.js
- vnoise
- PlayerView.js
- music.js
- mul
- AvatarPreview.js
- blocs.test.js
- EliseGenerator
- LucineGoal
- mobilier.js
- enchantTable.js
- ChunkWriter
- steps
- Goal
- WorldStorage.js
- TreeFalls
- commerce.js
- fire.js
- buildGoals
- InventoryScreen.js
- DayCycle.js
- Blokara
- ai-profondeurs.js
- PlayerView
- EliseGenerator.js
- ChaseGoal
- Quality.js
- weaponAnim.js
- Hud.js
- EnchantTables
- EliseCity.js
- LightEngine
- illageois.js
- sacs-livres.test.js
- portal.js
- abattage.js
- fonctionnels.js
- flowerSprites.js
- treeFall.js
- Options.js
- ChestAnimations
- package.json
- headPainter
- commands.js
- stations.js
- blockDecor.js
- enchanting.js
- morts-vivants.js
- spritePixels
- TerrainMaterial.js
- TerrainGenerator
- harness.js
- Experience
- Vitals
- BlockReader
- faune.js
- BookScreen
- buildChunkMesh
- pyramid.js
- ItemEntity.js
- FugitiveGoal
- surroundings.js
- retintAll
- leashes.js
- .damage
- heldItem.js
- .updateActions
- steps
- Throwables
- Tutorial
- NetherGenerator.js
- bowModel.js
- elise-ville.test.js
- specials.js
- ItemPreview
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- .constructor
- PostFX
- Chat
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- SwoopGoal
- TemptGoal
- Atlas
- computeBoxes
- IdleLookGoal
- VexGoal
- StriderGoal
- WaterfallFX
- enchantFX.js
- BarterGoal
- CounselGoal
- FollowParentGoal
- ConjureGoal
- momie
- .updateTarget
- pushChest
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 124 edges
2. `EntityManager` - 118 edges
3. `withState()` - 103 edges
4. `ParticleSystem` - 100 edges
5. `BLOCK` - 97 edges
6. `getItem()` - 93 edges
7. `BLOCK_DEFS` - 91 edges
8. `vnoise()` - 88 edges
9. `rnd()` - 85 edges
10. `noise()` - 76 edges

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

## Communities (152 total, 31 thin omitted)

### Community 0 - "behaviors.js"
Cohesion: 0.03
Nodes (94): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+86 more)

### Community 1 - "blocks.js"
Cohesion: 0.05
Nodes (68): CONTAINER_TYPES, blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), MECHANISM_MODELS, MECHANISMS, MINERAL (+60 more)

### Community 2 - "ParticleSystem"
Cohesion: 0.06
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 3 - "getItem"
Cohesion: 0.06
Nodes (53): canSaddle(), SPECIES, VARIANTS, canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK (+45 more)

### Community 4 - "Player.js"
Cohesion: 0.04
Nodes (64): isShearable(), armorEnchantReduction(), bonusDamage(), enchantLevel(), ENCHANTMENTS, miningMultiplier(), randomBook(), BITE_WINDOW (+56 more)

### Community 5 - "synth.js"
Cohesion: 0.12
Nodes (87): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+79 more)

### Community 6 - "main.js"
Cohesion: 0.03
Nodes (77): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen (+69 more)

### Community 7 - "EntityManager.js"
Cohesion: 0.04
Nodes (75): IS_WATER, LIQUID, supports(), extraOf(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y (+67 more)

### Community 8 - "EntityManager"
Cohesion: 0.06
Nodes (6): findGround(), directionText(), EntityManager, rayBox(), herdSize(), makeManager()

### Community 9 - "audio.test.js"
Cohesion: 0.05
Nodes (24): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+16 more)

### Community 10 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (62): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+54 more)

### Community 11 - "events.js"
Cohesion: 0.04
Nodes (53): VERDICT, events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse() (+45 more)

### Community 12 - "crafting.js"
Cohesion: 0.04
Nodes (22): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace(), runCommand() (+14 more)

### Community 13 - "elise-entities.test.js"
Cohesion: 0.05
Nodes (47): BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot(), rollVerdict(), MODEL_TYPES (+39 more)

### Community 14 - "voltite.js"
Cohesion: 0.08
Nodes (57): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+49 more)

### Community 15 - "portalOpening.js"
Cohesion: 0.09
Nodes (28): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+20 more)

### Community 16 - ".tick"
Cohesion: 0.05
Nodes (18): Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, RAIL_DIRS, railExits() (+10 more)

### Community 17 - "three"
Cohesion: 0.06
Nodes (30): three, aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, SOLID (+22 more)

### Community 18 - "Mob.js"
Cohesion: 0.05
Nodes (31): fleeFrom(), FUGITIVE_REST, FUGITIVE_RUN, GoalSelector, PanicGoal, SeekShadeGoal, WanderGoal, blockTop() (+23 more)

### Community 19 - "mesher.js"
Cohesion: 0.04
Nodes (53): PATTERN, AO_LEVELS, aoTmp, AXIS, BARREL_AXIS, BLOCK_BY_KEY_NUM, boxCache, FACE_BOTTOM (+45 more)

### Community 20 - "Menus.js"
Cohesion: 0.06
Nodes (29): quitToTitle(), showPause(), clockText(), decorate(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+21 more)

### Community 21 - "blockIndex"
Cohesion: 0.10
Nodes (20): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), equalBytes(), World (+12 more)

### Community 22 - "items/icons.js"
Cohesion: 0.07
Nodes (49): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+41 more)

### Community 23 - "Mob"
Cohesion: 0.07
Nodes (3): disposeGear(), Mob, wearsGold()

### Community 24 - "mulberry32"
Cohesion: 0.14
Nodes (41): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+33 more)

### Community 25 - "models.js"
Cohesion: 0.06
Nodes (42): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+34 more)

### Community 26 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (37): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+29 more)

### Community 27 - "InventoryScreen"
Cohesion: 0.13
Nodes (8): fuelValue(), fitsSlot(), icon(), InventoryScreen, loadList(), same(), saveList(), stackSig()

### Community 28 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 29 - "withState"
Cohesion: 0.09
Nodes (35): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+27 more)

### Community 30 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 31 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 32 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 33 - "offline.js"
Cohesion: 0.12
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 34 - "blockAnimations.js"
Cohesion: 0.11
Nodes (15): animatable(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key(), LAND_TIME (+7 more)

### Community 35 - "asie.test.js"
Cohesion: 0.08
Nodes (23): MAX_BAMBOO_HEIGHT, BLOCK_STYLE, PATTERNS, LOOT_TABLES, at(), cache, census(), chunk() (+15 more)

### Community 36 - "rgb"
Cohesion: 0.11
Nodes (33): abeille(), ane(), axolotl(), chat(), chauve_souris(), chevre(), dauphin(), dromadaire() (+25 more)

### Community 37 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 38 - "chestAnimations.js"
Cohesion: 0.10
Nodes (25): getTerrainMaterial(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING (+17 more)

### Community 39 - "t"
Cohesion: 0.10
Nodes (12): NAME_CHARS, LEVEL_KEYS, t(), NameTagEditor, SIGN_CHARS, SIGN_LINES, SignEditor, LEVEL_NAMES (+4 more)

### Community 40 - "nature.test.js"
Cohesion: 0.10
Nodes (23): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), SEA_LEVEL, isSoil() (+15 more)

### Community 41 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 42 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 43 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 44 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 46 - "structures/index.js"
Cohesion: 0.11
Nodes (27): KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, nearVillage(), planQuarry(), planShaft(), QUARRY_EXTENT (+19 more)

### Community 47 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 48 - "PlayerView.js"
Cohesion: 0.07
Nodes (28): BOW_FULL, CROSSBOW_LOAD, ARMOR_SLOTS, grainTexture(), PIECES, tintArmor(), _a, _b (+20 more)

### Community 49 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 50 - "mul"
Cohesion: 0.10
Nodes (29): bateau(), boulette_papier(), calmar_luisant(), canard(), cerf(), clapet(), earOf(), guetteur() (+21 more)

### Community 51 - "AvatarPreview.js"
Cohesion: 0.16
Nodes (18): ALL_TYPES, applyArmor(), buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject() (+10 more)

### Community 52 - "blocs.test.js"
Cohesion: 0.11
Nodes (23): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+15 more)

### Community 53 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), plotsOf()

### Community 54 - "LucineGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, LucineGoal, PaperGoal

### Community 55 - "mobilier.js"
Cohesion: 0.10
Nodes (21): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+13 more)

### Community 56 - "enchantTable.js"
Cohesion: 0.16
Nodes (26): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+18 more)

### Community 57 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 58 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 59 - "Goal"
Cohesion: 0.08
Nodes (4): BreedGoal, Goal, LookAtPlayerGoal, SitGoal

### Community 60 - "WorldStorage.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 61 - "TreeFalls"
Cohesion: 0.20
Nodes (3): rnd(), tipModel(), TreeFalls

### Community 62 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 63 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 64 - "buildGoals"
Cohesion: 0.12
Nodes (13): CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN, carryItems(), LurkGoal, offset() (+5 more)

### Community 65 - "InventoryScreen.js"
Cohesion: 0.17
Nodes (17): takeFurnaceXp(), LOOT_BLOCKS, countBookshelves(), FUEL_BREWS, bookItems(), craftingSteps(), droppedBy(), dropsItself() (+9 more)

### Community 66 - "DayCycle.js"
Cohesion: 0.08
Nodes (12): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+4 more)

### Community 67 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 68 - "ai-profondeurs.js"
Cohesion: 0.10
Nodes (12): MeleeGoal, GuetteurGoal, GUST_COOLDOWN, HOP_COOLDOWN, isWatched(), lookDir(), ShellGoal, SONIC_CHARGE (+4 more)

### Community 69 - "PlayerView"
Cohesion: 0.18
Nodes (5): ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 70 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 71 - "ChaseGoal"
Cohesion: 0.09
Nodes (5): ChaseGoal, ExplodeGoal, GustGoal, SniffGoal, RangedGoal

### Community 72 - "Quality.js"
Cohesion: 0.16
Nodes (15): blockName(), applyQuality(), applyRenderDistance(), debugLines(), options, qualityLevel(), detectLevel(), levelById() (+7 more)

### Community 73 - "weaponAnim.js"
Cohesion: 0.17
Nodes (17): CAM, drawCurve(), FP, holdTremble(), IMPACT_T, impactTime(), releaseFollow(), sampleTrack() (+9 more)

### Community 74 - "Hud.js"
Cohesion: 0.12
Nodes (8): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS

### Community 75 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 76 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 77 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 78 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 79 - "sacs-livres.test.js"
Cohesion: 0.21
Nodes (16): BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight() (+8 more)

### Community 80 - "portal.js"
Cohesion: 0.15
Nodes (20): igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildPortal(), buildPortalInner(), fillFrame(), findFrame() (+12 more)

### Community 81 - "abattage.js"
Cohesion: 0.14
Nodes (16): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+8 more)

### Community 82 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 83 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 84 - "treeFall.js"
Cohesion: 0.12
Nodes (17): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, CREAK_TIME, FELL_DISTANCE, MAX_ANGLE (+9 more)

### Community 85 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 87 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 88 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 89 - "commands.js"
Cohesion: 0.13
Nodes (16): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+8 more)

### Community 90 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 91 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), prepareIcon(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 92 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 93 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 94 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 95 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 96 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 97 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 98 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 101 - "faune.js"
Cohesion: 0.18
Nodes (14): ENTITY_TICKERS, MOB_INTERACTIONS, climateOf(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 102 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 103 - "buildChunkMesh"
Cohesion: 0.26
Nodes (16): terrainGeometry(), meshOne(), buildTreeMesh(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner() (+8 more)

### Community 104 - "pyramid.js"
Cohesion: 0.17
Nodes (13): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece(), planPyramid() (+5 more)

### Community 105 - "ItemEntity.js"
Cohesion: 0.19
Nodes (7): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), tintHeldItem()

### Community 106 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 107 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 108 - "retintAll"
Cohesion: 0.22
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), lepisme(), lum(), mite_ombre() (+6 more)

### Community 109 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 111 - "heldItem.js"
Cohesion: 0.21
Nodes (13): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+5 more)

### Community 113 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 114 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 116 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 117 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 118 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 119 - "specials.js"
Cohesion: 0.27
Nodes (9): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+1 more)

### Community 124 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 126 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 135 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 136 - "computeBoxes"
Cohesion: 0.32
Nodes (8): rot(), B(), computeBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox(), wirePointing()

### Community 141 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 146 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 147 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 148 - "pushChest"
Cohesion: 0.40
Nodes (4): chestPartner(), chestStyle(), JOIN_CODE(), pushChest()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1294 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `behaviors.js`, `getItem`, `Player.js`, `main.js`, `EntityManager.js`, `audio.test.js`, `TerrainGenerator.js`, `events.js`, `crafting.js`, `elise-entities.test.js`, `voltite.js`, `portalOpening.js`, `three`, `Mob.js`, `mesher.js`, `mulberry32`, `blocks-behaviors.js`, `minimap.test.js`, `withState`, `trees.js`, `voltite-machines.js`, `asie.test.js`, `chestAnimations.js`, `nature.test.js`, `structures/index.js`, `blocs.test.js`, `enchantTable.js`, `fire.js`, `EliseGenerator.js`, `EliseCity.js`, `illageois.js`, `portal.js`, `abattage.js`, `enchanting.js`, `morts-vivants.js`, `pyramid.js`, `NetherGenerator.js`, `elise-ville.test.js`, `specials.js`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `behaviors.js` be split into smaller, more focused modules?**
  _Cohesion score 0.028993361333152688 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `blocks.js` to `behaviors.js`, `getItem`, `Player.js`, `EntityManager.js`, `audio.test.js`, `TerrainGenerator.js`, `events.js`, `crafting.js`, `voltite.js`, `portalOpening.js`, `.tick`, `three`, `Mob.js`, `mesher.js`, `items/icons.js`, `mulberry32`, `blocks-behaviors.js`, `minimap.test.js`, `trees.js`, `voltite-machines.js`, `blockAnimations.js`, `asie.test.js`, `chestAnimations.js`, `nature.test.js`, `PlayerView.js`, `blocs.test.js`, `mobilier.js`, `WorldStorage.js`, `fire.js`, `illageois.js`, `portal.js`, `abattage.js`, `fonctionnels.js`, `treeFall.js`, `commands.js`, `stations.js`, `blockDecor.js`, `enchanting.js`, `morts-vivants.js`, `pyramid.js`, `ItemEntity.js`, `heldItem.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.049620733249051835 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `getItem`, `BlockReader`, `main.js`, `EntityManager.js`, `events.js`, `explosionFX.js`, `elise-entities.test.js`, `.tick`, `three`, `Mob`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._