# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 293 files · ~631,333 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4558 nodes · 13020 edges · 144 communities (121 shown, 23 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 676 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e1ff7ce0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- EntityManager.js
- synth.js
- BLOCK
- simulation-hooks.js
- getItem
- merveilles.js
- EntityManager
- main.js
- Player.js
- ParticleSystem
- obtention.test.js
- audio.test.js
- withState
- mesher.js
- treeFall.js
- portal.js
- Vehicle.js
- ai-profondeurs.js
- items/icons.js
- chestAnimations.js
- TerrainGenerator.js
- Mob
- enchantTable.js
- BlockReader
- mulberry32
- voltite.js
- models.js
- fonctionnels.test.js
- crafting.js
- blocks-behaviors.js
- minimap.test.js
- InventoryScreen
- Menus.js
- voltite-machines.js
- gameplay/index.js
- vnoise
- survie.test.js
- workbenchAnimations.js
- introWater.js
- asie.js
- trees.js
- rgb
- creatures-lot6d.test.js
- offline.js
- Player
- t
- Keybinds
- weaponAnim.js
- blockIndex
- blocs.test.js
- World
- pages.yml
- Simulation
- structures/index.js
- TerrainGenerator
- Arrow.js
- PlayerView
- attelage.js
- LightEngine
- ChunkWriter
- steps
- music.js
- AvatarPreview.js
- features/vegetation.js
- commerce.js
- PlayerView.js
- commands.js
- fire.js
- PoleSlideFX
- Blokara
- Hud.js
- EliseCity.js
- EliseGenerator
- EliseGenerator.js
- BlockAnimations
- blocks.js
- mul
- illageois.js
- flowerSprites.js
- Quality.js
- Options.js
- particles.js
- package.json
- harness.js
- headPainter
- faune.js
- mobilier.js
- sacs-livres.test.js
- morts-vivants.js
- Chunk
- spritePixels
- TerrainMaterial.js
- DayCycle.js
- pyramid.js
- FugitiveGoal
- buildChunkMesh
- blockDecor.js
- isLiquid
- Experience
- WorldStorage
- mix
- emitPower
- Vitals
- blockAnimations.test.js
- surroundings.js
- ItemEntity.js
- TradeScreen.js
- .constructor
- steps
- Throwables
- heldItem.js
- .damage
- Tutorial
- NetherGenerator.js
- mobVoices.js
- glow
- icon
- .renderEnchant
- elise-ville.test.js
- ItemPreview
- SkyClock.js
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- XpOrbs
- PostFX
- WorkerPool
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- Preparation
- hexRgb
- .updateTarget
- Stats
- .landmarkColumn
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `rnd()` - 111 edges
5. `withState()` - 106 edges
6. `getItem()` - 100 edges
7. `BLOCK` - 100 edges
8. `BLOCK_DEFS` - 98 edges
9. `vnoise()` - 93 edges
10. `noise()` - 91 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (144 total, 23 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (61): Élise : des raisons d'y aller, airBox(), BarterGoal, BossGoal, BreedGoal, CounselGoal, EatGrassGoal, floorBelow() (+53 more)

### Community 1 - "EntityManager.js"
Cohesion: 0.03
Nodes (122): FUGITIVE_RUN, supports(), directionText(), extraOf(), canMergeStacks(), mergeStacks(), BARTER, COUNSEL (+114 more)

### Community 2 - "synth.js"
Cohesion: 0.11
Nodes (102): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+94 more)

### Community 3 - "BLOCK"
Cohesion: 0.06
Nodes (49): itemCategory(), collisionBoxes(), placementFor(), BLOCK, BLOCK_BY_KEY, BLOCK_DEFS, CHUNK_HEIGHT, CHUNK_SIZE (+41 more)

### Community 4 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (74): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), BAMBOO_SOILS (+66 more)

### Community 5 - "getItem"
Cohesion: 0.05
Nodes (60): three, CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, LOOT, animateModel(), buildModel() (+52 more)

### Community 6 - "merveilles.js"
Cohesion: 0.04
Nodes (59): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+51 more)

### Community 7 - "EntityManager"
Cohesion: 0.05
Nodes (9): findGround(), EntityManager, rayBox(), herdSize(), run(), run(), run(), run() (+1 more)

### Community 8 - "main.js"
Cohesion: 0.03
Nodes (73): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, chestAnims (+65 more)

### Community 9 - "Player.js"
Cohesion: 0.04
Nodes (54): BREW_SECONDS, DRINK_TIME, drinkPotion(), EFFECT_INFO, FUEL_BREWS, INGREDIENTS, jumpFactor(), speedFactor() (+46 more)

### Community 11 - "obtention.test.js"
Cohesion: 0.05
Nodes (57): SHEEP_COLORS, isShearable(), LOOT_BLOCKS, applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bookCost() (+49 more)

### Community 12 - "audio.test.js"
Cohesion: 0.05
Nodes (27): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+19 more)

### Community 13 - "withState"
Cohesion: 0.04
Nodes (53): berryHarvest(), igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), findSquare(), growSapling(), hasRoom() (+45 more)

### Community 14 - "mesher.js"
Cohesion: 0.04
Nodes (68): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BLOCK_BY_KEY_NUM (+60 more)

### Community 15 - "treeFall.js"
Cohesion: 0.06
Nodes (33): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+25 more)

### Community 16 - "portal.js"
Cohesion: 0.07
Nodes (36): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+28 more)

### Community 17 - "Vehicle.js"
Cohesion: 0.05
Nodes (25): Body, TICK, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite (+17 more)

### Community 18 - "ai-profondeurs.js"
Cohesion: 0.04
Nodes (21): ChaseGoal, ExplodeGoal, heightOf(), ConjureGoal, VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN (+13 more)

### Community 19 - "items/icons.js"
Cohesion: 0.07
Nodes (53): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+45 more)

### Community 20 - "chestAnimations.js"
Cohesion: 0.07
Nodes (26): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+18 more)

### Community 21 - "TerrainGenerator.js"
Cohesion: 0.06
Nodes (46): createWaterMaterial(), isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), MAX_TREE_RADIUS (+38 more)

### Community 22 - "Mob"
Cohesion: 0.06
Nodes (4): GoalSelector, sulfurAfterStep(), sulfurPhysics(), Mob

### Community 23 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+24 more)

### Community 24 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 25 - "mulberry32"
Cohesion: 0.14
Nodes (41): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+33 more)

### Community 26 - "voltite.js"
Cohesion: 0.08
Nodes (42): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+34 more)

### Community 27 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 28 - "fonctionnels.test.js"
Cohesion: 0.07
Nodes (30): smeltResult(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop() (+22 more)

### Community 29 - "crafting.js"
Cohesion: 0.06
Nodes (11): blockDrops(), breakTime(), canHarvest(), findRecipe(), loot, matches(), shapedMatch(), TIER_LEVEL (+3 more)

### Community 30 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+26 more)

### Community 31 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 32 - "InventoryScreen"
Cohesion: 0.14
Nodes (6): maxStack(), InventoryScreen, loadList(), same(), saveList(), stackSig()

### Community 33 - "Menus.js"
Cohesion: 0.09
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 34 - "voltite-machines.js"
Cohesion: 0.09
Nodes (33): fuelValue(), axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt(), def(), dispense() (+25 more)

### Community 35 - "gameplay/index.js"
Cohesion: 0.09
Nodes (26): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), ARCHEO, ARCHEO_ITEMS, archeoPick() (+18 more)

### Community 36 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 37 - "survie.test.js"
Cohesion: 0.10
Nodes (23): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+15 more)

### Community 38 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (18): disposeHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle() (+10 more)

### Community 39 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 40 - "asie.js"
Cohesion: 0.08
Nodes (31): B, BIOME_NAMES_FR, BIOMES, bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform() (+23 more)

### Community 41 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 42 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 43 - "creatures-lot6d.test.js"
Cohesion: 0.09
Nodes (33): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+25 more)

### Community 44 - "offline.js"
Cohesion: 0.12
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 46 - "t"
Cohesion: 0.11
Nodes (15): PAGE_CHARS, TITLE_CHARS, blockName(), lang, LANGS, nav, t(), debugLines() (+7 more)

### Community 47 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 48 - "weaponAnim.js"
Cohesion: 0.11
Nodes (26): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+18 more)

### Community 49 - "blockIndex"
Cohesion: 0.14
Nodes (5): blockIndex(), bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 50 - "blocs.test.js"
Cohesion: 0.09
Nodes (23): CONTAINER_TYPES, currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater() (+15 more)

### Community 51 - "World"
Cohesion: 0.12
Nodes (4): isSolid(), makeMesh(), equalBytes(), World

### Community 52 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 53 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 54 - "structures/index.js"
Cohesion: 0.11
Nodes (27): KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, nearVillage(), planQuarry(), planShaft(), QUARRY_EXTENT (+19 more)

### Community 55 - "TerrainGenerator"
Cohesion: 0.10
Nodes (15): smooth(), spline(), TerrainGenerator, touchesAir(), triangular(), at(), chunk(), generator() (+7 more)

### Community 56 - "Arrow.js"
Cohesion: 0.08
Nodes (11): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, aimFireball(), Fireball (+3 more)

### Community 57 - "PlayerView"
Cohesion: 0.15
Nodes (9): tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), impactTime(), releaseFollow() (+1 more)

### Community 58 - "attelage.js"
Cohesion: 0.11
Nodes (17): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+9 more)

### Community 59 - "LightEngine"
Cohesion: 0.12
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 60 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 61 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 62 - "music.js"
Cohesion: 0.13
Nodes (20): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+12 more)

### Community 63 - "AvatarPreview.js"
Cohesion: 0.16
Nodes (16): ALL_TYPES, buildHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), uniforms (+8 more)

### Community 64 - "features/vegetation.js"
Cohesion: 0.08
Nodes (25): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateSulfur() (+17 more)

### Community 65 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 66 - "PlayerView.js"
Cohesion: 0.09
Nodes (24): applyArmor(), grainTexture(), PIECES, tintArmor(), _a, _b, BOW3_AIM_Q, BOW3_REST_Q (+16 more)

### Community 67 - "commands.js"
Cohesion: 0.11
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 68 - "fire.js"
Cohesion: 0.16
Nodes (21): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+13 more)

### Community 70 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 71 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 72 - "Hud.js"
Cohesion: 0.12
Nodes (8): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS

### Community 73 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 74 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 75 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 76 - "BlockAnimations"
Cohesion: 0.20
Nodes (4): animatable(), BlockAnimations, cubeLight(), key()

### Community 77 - "blocks.js"
Cohesion: 0.14
Nodes (15): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS, blockFromStateKey() (+7 more)

### Community 78 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 79 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 80 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 81 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 82 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 83 - "particles.js"
Cohesion: 0.15
Nodes (8): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), ParticlePool, SHAPE, rnd(), WaterfallFX

### Community 84 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 85 - "harness.js"
Cohesion: 0.14
Nodes (15): BOX, box(), buildLabel(), buildSaddle(), canSaddle(), disposeGear(), IRON, LEATHER (+7 more)

### Community 86 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 87 - "faune.js"
Cohesion: 0.16
Nodes (16): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, climateOf(), pickVariant(), biomeUnder(), DIM_TICKS, FROG_COLOR (+8 more)

### Community 88 - "mobilier.js"
Cohesion: 0.15
Nodes (15): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+7 more)

### Community 89 - "sacs-livres.test.js"
Cohesion: 0.26
Nodes (14): BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+6 more)

### Community 90 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 91 - "Chunk"
Cohesion: 0.29
Nodes (13): setMachineBlockEntities(), Chunk, computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld(), makeWorld() (+5 more)

### Community 92 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 93 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 94 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 95 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 96 - "FugitiveGoal"
Cohesion: 0.16
Nodes (3): fleeFrom(), FugitiveGoal, PanicGoal

### Community 97 - "buildChunkMesh"
Cohesion: 0.24
Nodes (17): terrainGeometry(), meshOne(), buildTreeMesh(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt() (+9 more)

### Community 98 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 99 - "isLiquid"
Cohesion: 0.19
Nodes (5): stationOf(), doubleChest(), rayBox(), raycastVoxels(), isLiquid()

### Community 100 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 101 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 102 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 103 - "emitPower"
Cohesion: 0.28
Nodes (15): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+7 more)

### Community 104 - "Vitals"
Cohesion: 0.23
Nodes (3): Vitals, fakePlayer(), player()

### Community 105 - "blockAnimations.test.js"
Cohesion: 0.21
Nodes (12): bindBlockAnimations(), BREAK_TIME, easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS, NEIGHBORS (+4 more)

### Community 107 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 108 - "ItemEntity.js"
Cohesion: 0.20
Nodes (6): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2()

### Community 109 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 110 - ".constructor"
Cohesion: 0.18
Nodes (4): bonusDamage(), strengthBonus(), itemKeyForBlock(), createCrack()

### Community 111 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 112 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 113 - "heldItem.js"
Cohesion: 0.23
Nodes (12): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+4 more)

### Community 116 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 117 - "mobVoices.js"
Cohesion: 0.24
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+3 more)

### Community 118 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 119 - "icon"
Cohesion: 0.30
Nodes (5): iconURL(), icon(), escapeHtml(), itemName(), showTalismanFlash()

### Community 120 - ".renderEnchant"
Cohesion: 0.29
Nodes (8): describeEnchants(), enchantLabel(), build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 121 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 123 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 127 - "XpOrbs"
Cohesion: 0.28
Nodes (3): orbTexture(), splitXp(), XpOrbs

### Community 128 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 134 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 137 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1370 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK` to `Mob.js`, `EntityManager.js`, `simulation-hooks.js`, `getItem`, `merveilles.js`, `Player.js`, `obtention.test.js`, `audio.test.js`, `withState`, `mesher.js`, `treeFall.js`, `portal.js`, `Vehicle.js`, `items/icons.js`, `chestAnimations.js`, `TerrainGenerator.js`, `mulberry32`, `voltite.js`, `models.js`, `fonctionnels.test.js`, `crafting.js`, `blocks-behaviors.js`, `minimap.test.js`, `voltite-machines.js`, `gameplay/index.js`, `survie.test.js`, `workbenchAnimations.js`, `trees.js`, `creatures-lot6d.test.js`, `offline.js`, `t`, `blocs.test.js`, `attelage.js`, `features/vegetation.js`, `PlayerView.js`, `fire.js`, `PoleSlideFX`, `blocks.js`, `illageois.js`, `particles.js`, `mobilier.js`, `morts-vivants.js`, `blockDecor.js`, `blockAnimations.test.js`, `ItemEntity.js`, `heldItem.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.017199935900859997 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `EntityManager.js`, `simulation-hooks.js`, `getItem`, `merveilles.js`, `main.js`, `Player.js`, `obtention.test.js`, `audio.test.js`, `withState`, `mesher.js`, `treeFall.js`, `portal.js`, `Vehicle.js`, `chestAnimations.js`, `TerrainGenerator.js`, `enchantTable.js`, `mulberry32`, `voltite.js`, `fonctionnels.test.js`, `crafting.js`, `blocks-behaviors.js`, `minimap.test.js`, `voltite-machines.js`, `gameplay/index.js`, `survie.test.js`, `asie.js`, `trees.js`, `creatures-lot6d.test.js`, `blocs.test.js`, `structures/index.js`, `features/vegetation.js`, `fire.js`, `EliseCity.js`, `EliseGenerator.js`, `blocks.js`, `illageois.js`, `morts-vivants.js`, `pyramid.js`, `blockAnimations.test.js`, `NetherGenerator.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02730281301709873 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `EntityManager.js`, `getItem`, `merveilles.js`, `main.js`, `creatures-lot6d.test.js`, `Vehicle.js`, `Mob`, `BlockReader`, `Arrow.js`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._