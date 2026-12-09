# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 274 files · ~561,925 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4078 nodes · 11581 edges · 138 communities (108 shown, 30 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 592 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4bb9be8e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BLOCK
- synth.js
- elise-entities.test.js
- main.js
- ParticleSystem
- EntityManager
- PlayerView.js
- simulation-hooks.js
- TerrainGenerator.js
- EntityManager.js
- getItem
- mesher.js
- blocks.js
- portalOpening.js
- audio.test.js
- Keybinds
- Player.js
- enchantTable.js
- voltite.js
- constants.js
- withState
- events.js
- crafting.js
- items/icons.js
- Mob
- blocks-behaviors.js
- mulberry32
- models.js
- NetherGenerator.js
- InventoryScreen
- enchanting.js
- BLOCK_DEFS
- dynamite.test.js
- blockAnimations.test.js
- asie.js
- three
- trees.js
- voltite-machines.js
- buildGoals
- minimap.test.js
- Mob.js
- blockReader.js
- rgb
- Hud.js
- ai.js
- mobilier.js
- Menus.js
- Simulation
- pages.yml
- Goal
- explosionFX.js
- mul
- music.js
- world.test.js
- fire.test.js
- t
- vnoise
- attelage.js
- ChestAnimations
- ChunkWriter
- steps
- World
- ChaseGoal
- blocs.test.js
- commerce.js
- chestAnimations.js
- commands.js
- blockIndex
- EliseCity.js
- EliseGenerator
- EliseGenerator.js
- fonctionnels.js
- LightEngine
- Blokara
- offline.js
- headPainter
- illageois.js
- Fireball
- Quality.js
- Player
- package.json
- Vehicle
- spritePixels
- TerrainMaterial.js
- morts-vivants.js
- DayCycle.js
- AvoidPlayerGoal
- Body
- attelage.test.js
- blockDecor.js
- BlockReader
- faune.js
- BookScreen
- heldItem.js
- FugitiveGoal
- surroundings.js
- steps
- Throwables
- mobVoices.js
- Experience
- elise-ville.test.js
- LucineGoal
- water.test.js
- FlyGoal
- GoHomeGoal
- specials.js
- .constructor
- PostFX
- treePlacement.js
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BlockEntities
- .get
- BreedGoal
- IdleLookGoal
- StriderGoal
- enchantFX.js
- FollowParentGoal
- SeekShadeGoal
- Sheet
- momie
- vacheFroide
- .updateTarget
- Stats
- .landmarkColumn
- at
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 120 edges
2. `EntityManager` - 116 edges
3. `withState()` - 101 edges
4. `BLOCK` - 92 edges
5. `getItem()` - 91 edges
6. `BLOCK_DEFS` - 87 edges
7. `ParticleSystem` - 85 edges
8. `vnoise()` - 83 edges
9. `blockIndex()` - 74 edges
10. `rnd()` - 72 edges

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

## Communities (138 total, 30 thin omitted)

### Community 0 - "BLOCK"
Cohesion: 0.06
Nodes (49): CONTAINER_TYPES, findRecipe(), bookItems(), craftingSteps(), droppedBy(), ingredientItems(), recipesFor(), blockDef() (+41 more)

### Community 1 - "synth.js"
Cohesion: 0.12
Nodes (84): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+76 more)

### Community 2 - "elise-entities.test.js"
Cohesion: 0.05
Nodes (62): LOOT, rollLoot(), animateModel(), buildModel(), disposeModel(), MODEL_TYPES, BIOME_SPAWNS, ELISE_BIOME_IDS (+54 more)

### Community 3 - "main.js"
Cohesion: 0.03
Nodes (71): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, chestAnims (+63 more)

### Community 4 - "ParticleSystem"
Cohesion: 0.07
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 5 - "EntityManager"
Cohesion: 0.05
Nodes (16): findGround(), directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt() (+8 more)

### Community 6 - "PlayerView.js"
Cohesion: 0.05
Nodes (57): BOW_FULL, CROSSBOW_LOAD, tintArmor(), box(), buildBow(), lookQuat(), placeStrand(), update() (+49 more)

### Community 7 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (62): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+54 more)

### Community 8 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (62): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+54 more)

### Community 9 - "EntityManager.js"
Cohesion: 0.05
Nodes (67): supports(), extraOf(), rayBox(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT (+59 more)

### Community 10 - "getItem"
Cohesion: 0.06
Nodes (56): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace(), blockDrops() (+48 more)

### Community 11 - "mesher.js"
Cohesion: 0.04
Nodes (73): rot(), terrainGeometry(), meshOne(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS (+65 more)

### Community 12 - "blocks.js"
Cohesion: 0.05
Nodes (53): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+45 more)

### Community 13 - "portalOpening.js"
Cohesion: 0.07
Nodes (38): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+30 more)

### Community 14 - "audio.test.js"
Cohesion: 0.05
Nodes (24): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+16 more)

### Community 15 - "Keybinds"
Cohesion: 0.06
Nodes (22): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+14 more)

### Community 16 - "Player.js"
Cohesion: 0.06
Nodes (34): armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), ignoresWear(), miningMultiplier(), useItem(), DRINK_TIME (+26 more)

### Community 17 - "enchantTable.js"
Cohesion: 0.07
Nodes (39): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+31 more)

### Community 18 - "voltite.js"
Cohesion: 0.08
Nodes (57): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+49 more)

### Community 19 - "constants.js"
Cohesion: 0.06
Nodes (41): runCommand(), MAX_BAMBOO_HEIGHT, iconMask(), createWaterMaterial(), BLOCK_STYLE, PATTERNS, CHUNK_HEIGHT, CHUNK_SIZE (+33 more)

### Community 20 - "withState"
Cohesion: 0.06
Nodes (51): AIR_COLOR, MINIMAP_SIZES, scanColumns(), visible(), stateKeyOf(), withState(), MIN_Y, LOOSE (+43 more)

### Community 21 - "events.js"
Cohesion: 0.06
Nodes (31): VERDICT, events, listeners, randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH (+23 more)

### Community 22 - "crafting.js"
Cohesion: 0.04
Nodes (17): BARTER, COUNSEL, SEEDS, isShearable(), loot, LOOT_BLOCKS, SMELT_SECONDS, TIER_LEVEL (+9 more)

### Community 23 - "items/icons.js"
Cohesion: 0.08
Nodes (48): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+40 more)

### Community 24 - "Mob"
Cohesion: 0.07
Nodes (3): disposeGear(), Mob, wearsGold()

### Community 25 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (40): canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING, isAir() (+32 more)

### Community 26 - "mulberry32"
Cohesion: 0.14
Nodes (41): GRAD3, mulberry32(), int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion() (+33 more)

### Community 27 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+35 more)

### Community 28 - "NetherGenerator.js"
Cohesion: 0.08
Nodes (16): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+8 more)

### Community 29 - "InventoryScreen"
Cohesion: 0.13
Nodes (7): iconURL(), escapeHtml(), InventoryScreen, itemName(), loadList(), saveList(), showTalismanFlash()

### Community 30 - "enchanting.js"
Cohesion: 0.10
Nodes (34): matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves() (+26 more)

### Community 31 - "BLOCK_DEFS"
Cohesion: 0.08
Nodes (28): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), ARCHEO, ARCHEO_ITEMS, archeoPick() (+20 more)

### Community 32 - "dynamite.test.js"
Cohesion: 0.07
Nodes (20): carryItems(), TICK, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite (+12 more)

### Community 33 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 34 - "asie.js"
Cohesion: 0.08
Nodes (32): B, BIOME_NAMES_FR, BIOMES, bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform() (+24 more)

### Community 35 - "three"
Cohesion: 0.11
Nodes (17): three, ALL_TYPES, placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), uniforms (+9 more)

### Community 36 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 37 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 38 - "buildGoals"
Cohesion: 0.07
Nodes (14): Faune marine, Faune réelle, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN (+6 more)

### Community 39 - "minimap.test.js"
Cohesion: 0.11
Nodes (12): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), chunkPixels(), columnColor(), Minimap, chunkKey() (+4 more)

### Community 40 - "Mob.js"
Cohesion: 0.08
Nodes (26): GoalSelector, BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK (+18 more)

### Community 41 - "blockReader.js"
Cohesion: 0.09
Nodes (28): ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA, IS_WATER (+20 more)

### Community 42 - "rgb"
Cohesion: 0.11
Nodes (33): abeille(), ane(), axolotl(), chat(), chauve_souris(), cheval(), cheval_squelette(), chevre() (+25 more)

### Community 43 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 44 - "ai.js"
Cohesion: 0.09
Nodes (9): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, HoverGoal, SwoopGoal, LOOK, MOVE (+1 more)

### Community 45 - "mobilier.js"
Cohesion: 0.09
Nodes (25): boxesOf(), chestBox(), lookFacing(), boxes(), consume(), def(), drop(), face6() (+17 more)

### Community 46 - "Menus.js"
Cohesion: 0.12
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 47 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 48 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 49 - "Goal"
Cohesion: 0.07
Nodes (5): BarterGoal, CounselGoal, Goal, SitGoal, WanderGoal

### Community 50 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 51 - "mul"
Cohesion: 0.12
Nodes (31): araignee(), araignee_venimeuse(), bateau(), boulette_papier(), calmar_luisant(), canard(), cerf(), cheval_zombie() (+23 more)

### Community 52 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 53 - "world.test.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 54 - "fire.test.js"
Cohesion: 0.14
Nodes (24): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+16 more)

### Community 55 - "t"
Cohesion: 0.12
Nodes (14): LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), SIGN_CHARS, SIGN_LINES (+6 more)

### Community 56 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+20 more)

### Community 57 - "attelage.js"
Cohesion: 0.11
Nodes (17): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+9 more)

### Community 58 - "ChestAnimations"
Cohesion: 0.13
Nodes (7): disposeHeldItem(), getTerrainMaterial(), ChestAnimations, geometryFrom(), glowMaterial(), pixelTexture(), textures()

### Community 59 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 60 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 61 - "World"
Cohesion: 0.15
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 62 - "ChaseGoal"
Cohesion: 0.09
Nodes (7): ChaseGoal, ExplodeGoal, heightOf(), MeleeGoal, RangedGoal, SlimeGoal, widthOf()

### Community 63 - "blocs.test.js"
Cohesion: 0.12
Nodes (20): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+12 more)

### Community 64 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 65 - "chestAnimations.js"
Cohesion: 0.12
Nodes (21): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING (+13 more)

### Community 66 - "commands.js"
Cohesion: 0.10
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 67 - "blockIndex"
Cohesion: 0.22
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 68 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 69 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 70 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 71 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem() (+6 more)

### Community 72 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 73 - "Blokara"
Cohesion: 0.09
Nodes (21): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+13 more)

### Community 74 - "offline.js"
Cohesion: 0.20
Nodes (16): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+8 more)

### Community 75 - "headPainter"
Cohesion: 0.21
Nodes (22): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), earOf() (+14 more)

### Community 76 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 77 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 78 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 80 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 82 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 83 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, BLOCK_COUNT (+2 more)

### Community 84 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 85 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 86 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 87 - "Body"
Cohesion: 0.17
Nodes (3): Body, ItemEntity, round2()

### Community 88 - "attelage.test.js"
Cohesion: 0.21
Nodes (14): canSaddle(), arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow() (+6 more)

### Community 89 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 91 - "faune.js"
Cohesion: 0.18
Nodes (14): ENTITY_TICKERS, MOB_INTERACTIONS, climateOf(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 92 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 93 - "heldItem.js"
Cohesion: 0.21
Nodes (14): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+6 more)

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

### Community 98 - "mobVoices.js"
Cohesion: 0.24
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+3 more)

### Community 99 - "Experience"
Cohesion: 0.27
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 100 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 102 - "water.test.js"
Cohesion: 0.22
Nodes (9): LAVA_FALLING, WATER_FALLING, PAD, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk() (+1 more)

### Community 105 - "specials.js"
Cohesion: 0.31
Nodes (8): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), specialTick(), teleportAway()

### Community 107 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 108 - "treePlacement.js"
Cohesion: 0.28
Nodes (7): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), MAX_TREE_RADIUS

### Community 116 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 124 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 128 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 129 - "vacheFroide"
Cohesion: 0.40
Nodes (5): vache(), vache_champignon(), vacheChaude(), vacheFroide(), vacheTemperee()

### Community 130 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 134 - "at"
Cohesion: 0.50
Nodes (4): at(), census(), chunk(), key()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1226 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EntityManager` connect `EntityManager` to `dynamite.test.js`, `BLOCK`, `elise-entities.test.js`, `main.js`, `EntityManager.js`, `Fireball`, `Player.js`, `Vehicle`, `explosionFX.js`, `events.js`, `Mob`, `BlockReader`, `attelage.test.js`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.06450071667462971 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `elise-entities.test.js`, `main.js`, `simulation-hooks.js`, `TerrainGenerator.js`, `EntityManager.js`, `getItem`, `mesher.js`, `blocks.js`, `portalOpening.js`, `audio.test.js`, `Player.js`, `enchantTable.js`, `voltite.js`, `constants.js`, `withState`, `events.js`, `blocks-behaviors.js`, `mulberry32`, `NetherGenerator.js`, `enchanting.js`, `BLOCK_DEFS`, `dynamite.test.js`, `blockAnimations.test.js`, `asie.js`, `trees.js`, `voltite-machines.js`, `minimap.test.js`, `Mob.js`, `blockReader.js`, `ai.js`, `world.test.js`, `fire.test.js`, `blocs.test.js`, `chestAnimations.js`, `EliseCity.js`, `EliseGenerator.js`, `illageois.js`, `morts-vivants.js`, `attelage.test.js`, `elise-ville.test.js`, `water.test.js`, `specials.js`, `treePlacement.js`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11983584131326949 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `BLOCK`, `elise-entities.test.js`, `main.js`, `PlayerView.js`, `EntityManager.js`, `getItem`, `portalOpening.js`, `audio.test.js`, `Player.js`, `enchantTable.js`, `constants.js`, `events.js`, `models.js`, `dynamite.test.js`, `blockAnimations.test.js`, `Mob.js`, `blockReader.js`, `explosionFX.js`, `attelage.js`, `chestAnimations.js`, `package.json`, `TerrainMaterial.js`, `DayCycle.js`, `attelage.test.js`, `blockDecor.js`, `heldItem.js`, `PostFX`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._