# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 293 files · ~631,587 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4559 nodes · 13023 edges · 147 communities (112 shown, 35 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 676 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `019b6a0a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BLOCK
- items.js
- synth.js
- survie.test.js
- Mob.js
- main.js
- EntityManager.js
- EntityManager
- mesher.js
- TerrainGenerator.js
- ParticleSystem
- ai.js
- portalOpening.js
- treeFall.js
- crafting.js
- enchantTable.js
- voltite.js
- EliseGenerator.js
- audio/index.js
- trees.js
- blockIndex
- PlayerView.js
- items/icons.js
- World.js
- events.js
- ItemEntity.js
- models.js
- Goal
- blocks-behaviors.js
- getItem
- citadelle.js
- blockReader.js
- mobilier.js
- Player.js
- workbenchAnimations.js
- minimap.test.js
- hash2D
- blockAnimations.test.js
- withState
- Vehicle.js
- vnoise
- t
- chestAnimations.js
- introWater.js
- ai-merveilles.js
- rgb
- voltite-machines.js
- obtention.test.js
- findGround
- merveilles.js
- InventoryScreen
- Menus.js
- Keybinds
- Hud.js
- blocks.js
- Simulation
- pages.yml
- FugitiveGoal
- explosionFX.js
- rand
- music.js
- world.test.js
- fire.test.js
- NetherGenerator
- audio.test.js
- PlayerView
- EliseGenerator
- .tick
- steps
- InventoryScreen.js
- commands.js
- commerce.js
- features/vegetation.js
- .damage
- PoleSlideFX
- Blokara
- Mob
- NetherGenerator.js
- mul
- illageois.js
- profondeurs.js
- Fireball
- blocs.js
- fonctionnels.js
- flowerSprites.js
- Quality.js
- ChestAnimations
- Options.js
- simulation.js
- itemName
- Player
- package.json
- headPainter
- blockDecor.js
- enchanting.js
- morts-vivants.js
- spritePixels
- DayCycle.js
- harness.js
- BookScreen
- LightEngine
- ChunkWriter
- BlockReader
- faune.js
- stations.js
- Experience
- pyramid.js
- mix
- surroundings.js
- leashes.js
- Vitals
- steps
- Throwables
- Tutorial
- .simulate
- glow
- .step
- heldItem.js
- FletriGoal
- ItemPreview
- FlyGoal
- GoHomeGoal
- CloudGoal
- .constructor
- PostFX
- FollowOwnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- nether-behaviors.js
- Atlas
- enchantFX.js
- .render
- hexRgb
- ParticlePool
- Sheet
- .updateTarget
- Stats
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
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (147 total, 35 thin omitted)

### Community 0 - "BLOCK"
Cohesion: 0.04
Nodes (81): CONTAINER_TYPES, findRecipe(), matches(), shapedMatch(), smeltResult(), campfireResult(), stepCampfire(), blockDef() (+73 more)

### Community 1 - "items.js"
Cohesion: 0.05
Nodes (69): three, canSaddle(), BARTER, COUNSEL, LOOT, rollLoot(), VERDICT, animateModel() (+61 more)

### Community 2 - "synth.js"
Cohesion: 0.10
Nodes (103): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+95 more)

### Community 3 - "survie.test.js"
Cohesion: 0.04
Nodes (69): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), setFishing() (+61 more)

### Community 4 - "Mob.js"
Cohesion: 0.03
Nodes (36): BarterGoal, ChaseGoal, ExplodeGoal, FollowParentGoal, GoalSelector, ConjureGoal, VexGoal, MeleeGoal (+28 more)

### Community 5 - "main.js"
Cohesion: 0.03
Nodes (75): BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat, chestAnims (+67 more)

### Community 6 - "EntityManager.js"
Cohesion: 0.04
Nodes (72): extraOf(), rayBox(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns() (+64 more)

### Community 7 - "EntityManager"
Cohesion: 0.05
Nodes (15): directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll() (+7 more)

### Community 8 - "mesher.js"
Cohesion: 0.04
Nodes (77): rot(), terrainGeometry(), buildTreeMesh(), meshOne(), PATTERN, AO_LEVELS, aoTmp, at() (+69 more)

### Community 9 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (54): B, BIOME_NAMES_FR, BIOMES, decorateDeep(), decorateSulfur(), AQUIFER_CELL, aquiferAt(), blockIndexOffset (+46 more)

### Community 11 - "ai.js"
Cohesion: 0.04
Nodes (22): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, heightOf(), HoverGoal, CAST_TICKS, FANG_COOLDOWN (+14 more)

### Community 12 - "portalOpening.js"
Cohesion: 0.07
Nodes (38): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+30 more)

### Community 13 - "treeFall.js"
Cohesion: 0.06
Nodes (31): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+23 more)

### Community 14 - "crafting.js"
Cohesion: 0.04
Nodes (20): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace(), blockDrops() (+12 more)

### Community 15 - "enchantTable.js"
Cohesion: 0.07
Nodes (37): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+29 more)

### Community 16 - "voltite.js"
Cohesion: 0.08
Nodes (58): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+50 more)

### Community 17 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (53): ELISE_SPAWNS, AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf() (+45 more)

### Community 18 - "audio/index.js"
Cohesion: 0.06
Nodes (18): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+10 more)

### Community 19 - "trees.js"
Cohesion: 0.08
Nodes (50): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), isSoil(), placeTrees() (+42 more)

### Community 20 - "blockIndex"
Cohesion: 0.10
Nodes (21): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), World, makeWorld(), flatWorld() (+13 more)

### Community 21 - "PlayerView.js"
Cohesion: 0.06
Nodes (48): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+40 more)

### Community 22 - "items/icons.js"
Cohesion: 0.07
Nodes (51): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+43 more)

### Community 23 - "World.js"
Cohesion: 0.06
Nodes (30): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+22 more)

### Community 24 - "events.js"
Cohesion: 0.07
Nodes (35): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), BOOK_PAGES (+27 more)

### Community 25 - "ItemEntity.js"
Cohesion: 0.09
Nodes (27): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), ALL_TYPES, applyArmor() (+19 more)

### Community 26 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 27 - "Goal"
Cohesion: 0.05
Nodes (6): BreedGoal, CounselGoal, EatGrassGoal, Goal, IdleLookGoal, StriderGoal

### Community 28 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 29 - "getItem"
Cohesion: 0.09
Nodes (31): canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, useItem(), clearShots(), arrowPayload() (+23 more)

### Community 30 - "citadelle.js"
Cohesion: 0.15
Nodes (36): regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony(), blazeRoom() (+28 more)

### Community 31 - "blockReader.js"
Cohesion: 0.09
Nodes (32): ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA, LAVA (+24 more)

### Community 32 - "mobilier.js"
Cohesion: 0.07
Nodes (31): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+23 more)

### Community 33 - "Player.js"
Cohesion: 0.08
Nodes (33): armorEnchantReduction(), bonusDamage(), enchantLevel(), miningMultiplier(), BREW_SECONDS, BREWING, brewResult(), canBrew() (+25 more)

### Community 34 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (19): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes() (+11 more)

### Community 35 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 36 - "hash2D"
Cohesion: 0.11
Nodes (35): GRAD3, hash2D(), mulberry32(), TEMPLE_EXTENT, TEMPLE_REGION, int(), KINDS, recorded (+27 more)

### Community 37 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 38 - "withState"
Cohesion: 0.09
Nodes (33): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+25 more)

### Community 39 - "Vehicle.js"
Cohesion: 0.08
Nodes (15): IS_WATER, Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS (+7 more)

### Community 40 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 41 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 42 - "chestAnimations.js"
Cohesion: 0.09
Nodes (30): getTerrainMaterial(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+22 more)

### Community 43 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 44 - "ai-merveilles.js"
Cohesion: 0.08
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+14 more)

### Community 45 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 46 - "voltite-machines.js"
Cohesion: 0.09
Nodes (30): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+22 more)

### Community 47 - "obtention.test.js"
Cohesion: 0.08
Nodes (21): SEEDS, isShearable(), randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing (+13 more)

### Community 48 - "findGround"
Cohesion: 0.08
Nodes (15): findGround(), FollowPartnerGoal, SeekShadeGoal, WanderGoal, canStandAt(), DIG_CHANCE, isMovable(), MOVABLE (+7 more)

### Community 49 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 50 - "InventoryScreen"
Cohesion: 0.15
Nodes (5): countBookshelves(), InventoryScreen, loadList(), saveList(), stackSig()

### Community 51 - "Menus.js"
Cohesion: 0.11
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+12 more)

### Community 52 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 53 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 54 - "blocks.js"
Cohesion: 0.07
Nodes (18): MAX_BAMBOO_HEIGHT, iconMask(), BASE_PATTERNS, BLOCK_STYLE, BY_STATE_KEY, CUBE_MODELS, DEFAULT_HOTBAR, PATTERNS (+10 more)

### Community 55 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 56 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 57 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 58 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 59 - "rand"
Cohesion: 0.17
Nodes (24): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+16 more)

### Community 60 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 61 - "world.test.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 62 - "fire.test.js"
Cohesion: 0.14
Nodes (24): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+16 more)

### Community 63 - "NetherGenerator"
Cohesion: 0.14
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 64 - "audio.test.js"
Cohesion: 0.10
Nodes (20): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), ALIASES (+12 more)

### Community 65 - "PlayerView"
Cohesion: 0.16
Nodes (7): tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow()

### Community 66 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 67 - ".tick"
Cohesion: 0.08
Nodes (11): carryItems(), fuseLook(), PrimedDynamite, run(), run(), run(), run(), run() (+3 more)

### Community 68 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 69 - "InventoryScreen.js"
Cohesion: 0.16
Nodes (19): takeFurnaceXp(), FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+11 more)

### Community 70 - "commands.js"
Cohesion: 0.11
Nodes (16): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+8 more)

### Community 71 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 72 - "features/vegetation.js"
Cohesion: 0.08
Nodes (24): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), FANS (+16 more)

### Community 73 - ".damage"
Cohesion: 0.15
Nodes (3): ignoresWear(), doubleChest(), selectedStack()

### Community 74 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 75 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 77 - "NetherGenerator.js"
Cohesion: 0.11
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 79 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 80 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 81 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 82 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 83 - "blocs.js"
Cohesion: 0.15
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 84 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 85 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 86 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 88 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 89 - "simulation.js"
Cohesion: 0.10
Nodes (19): BLOCKED, DEFAULT_SIM_DISTANCE, DX, DZ, FLUID, GRAVITY_DELAY, HARDENS, isLiquidSource() (+11 more)

### Community 90 - "itemName"
Cohesion: 0.21
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 92 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 93 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 94 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), prepareIcon(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 95 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 96 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 97 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 98 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 99 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 100 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 104 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 105 - "stations.js"
Cohesion: 0.23
Nodes (14): ENCHANTMENTS, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult(), isStone(), MATERIALS (+6 more)

### Community 106 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 107 - "pyramid.js"
Cohesion: 0.17
Nodes (13): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece(), planPyramid() (+5 more)

### Community 108 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 110 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 111 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 113 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 114 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 117 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 119 - "heldItem.js"
Cohesion: 0.26
Nodes (11): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+3 more)

### Community 126 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 131 - "nether-behaviors.js"
Cohesion: 0.32
Nodes (7): igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), PORTAL_TYPES, registerBreak(), registerRandomTick()

### Community 132 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 133 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 139 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1370 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK` to `items.js`, `survie.test.js`, `nether-behaviors.js`, `EntityManager.js`, `mesher.js`, `TerrainGenerator.js`, `portalOpening.js`, `treeFall.js`, `crafting.js`, `enchantTable.js`, `voltite.js`, `audio/index.js`, `trees.js`, `PlayerView.js`, `items/icons.js`, `World.js`, `events.js`, `ItemEntity.js`, `models.js`, `blocks-behaviors.js`, `getItem`, `citadelle.js`, `blockReader.js`, `mobilier.js`, `Player.js`, `workbenchAnimations.js`, `minimap.test.js`, `blockAnimations.test.js`, `Vehicle.js`, `t`, `chestAnimations.js`, `ai-merveilles.js`, `voltite-machines.js`, `obtention.test.js`, `merveilles.js`, `blocks.js`, `world.test.js`, `fire.test.js`, `audio.test.js`, `features/vegetation.js`, `PoleSlideFX`, `NetherGenerator.js`, `illageois.js`, `profondeurs.js`, `blocs.js`, `fonctionnels.js`, `simulation.js`, `blockDecor.js`, `enchanting.js`, `morts-vivants.js`, `stations.js`, `pyramid.js`, `heldItem.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.04245439469320066 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `items.js`, `survie.test.js`, `Mob.js`, `nether-behaviors.js`, `EntityManager.js`, `main.js`, `mesher.js`, `TerrainGenerator.js`, `ai.js`, `portalOpening.js`, `treeFall.js`, `crafting.js`, `enchantTable.js`, `voltite.js`, `EliseGenerator.js`, `trees.js`, `blockIndex`, `World.js`, `events.js`, `blocks-behaviors.js`, `getItem`, `citadelle.js`, `blockReader.js`, `Player.js`, `workbenchAnimations.js`, `minimap.test.js`, `hash2D`, `blockAnimations.test.js`, `withState`, `chestAnimations.js`, `voltite-machines.js`, `findGround`, `merveilles.js`, `blocks.js`, `world.test.js`, `fire.test.js`, `audio.test.js`, `features/vegetation.js`, `NetherGenerator.js`, `illageois.js`, `profondeurs.js`, `blocs.js`, `simulation.js`, `enchanting.js`, `morts-vivants.js`, `pyramid.js`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `items.js` be split into smaller, more focused modules?**
  _Cohesion score 0.051666372773761245 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `items.js`, `.tick`, `main.js`, `.hurt`, `EntityManager.js`, `BlockReader`, `Vehicle.js`, `Fireball`, `explosionFX.js`, `getItem`, `blockReader.js`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._