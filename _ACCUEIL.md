# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 311 files · ~678,236 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4941 nodes · 14179 edges · 169 communities (135 shown, 34 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 705 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `826c2628`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- synth.js
- EntityManager.js
- audio.test.js
- main.js
- EntityManager
- TerrainGenerator.js
- getItem
- BLOCK_DEFS
- ParticleSystem
- mesher.js
- fonctionnels.js
- blockTextures.js
- items/icons.js
- crafting.js
- portalOpening.js
- merveilles.js
- behaviors.js
- stationAnimations.js
- elise-entities.test.js
- blockIndex
- PlayerView.js
- World.js
- TreeFalls
- structures/index.js
- enchantTable.js
- Mob
- mannequins.js
- BlockReader
- voltite.js
- NetherGenerator.js
- three
- Mob.js
- models.js
- InventoryScreen
- chestAnimations.js
- blocks-behaviors.js
- withState
- citadelle.js
- voltite-machines.js
- minimap.test.js
- ai-merveilles.js
- dynamite.test.js
- Vehicle.js
- AvatarPreview.js
- t
- vnoise
- introWater.js
- Goal
- rgb
- beaconBeams.js
- trees.js
- offline.js
- simulation-hooks.js
- ai.js
- Menus.js
- asie.test.js
- ChaseGoal
- profondeurs.js
- Simulation
- pages.yml
- events.js
- keybinds.js
- AchievementsView.js
- biomes.test.js
- heldItem.js
- balise.js
- PlayerView
- ChunkWriter
- steps
- survie.test.js
- BlockEntities.js
- commerce.js
- fire.js
- Player
- Achievements
- commands.js
- throwables.js
- StationAnimations
- PoleSlideFX
- Blokara
- blocks.js
- buildGoals
- creatures-lot6c.test.js
- InventoryScreen.js
- WorkbenchAnimations
- Hud.js
- EliseCity.js
- EliseGenerator
- EliseGenerator.js
- LightEngine
- FugitiveGoal
- mul
- BlockAnimations
- ChestAnimations
- Fireball
- fishing.js
- portal.js
- Experience
- flowerSprites.js
- Quality.js
- Options.js
- attelage.js
- blocs.js
- rampes.js
- package.json
- headPainter
- iconURL
- stations.js
- blockDecor.js
- survival.js
- morts-vivants.js
- spritePixels
- Inventory
- Player.js
- Vitals
- DayCycle.js
- shellBoxes.js
- BookScreen
- sleep.js
- enchantGlint.js
- mix
- Keybinds
- surroundings.js
- emitPower
- WorldStorage
- steps
- .constructor
- glow
- farming.js
- elise-ville.test.js
- FletriGoal
- nether-behaviors.js
- .step
- .damage
- SkyClock.js
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- CloudGoal
- PostFX
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- BreedGoal
- IdleLookGoal
- StriderGoal
- WanderGoal
- Atlas
- Preparation
- enchantFX.js
- hexRgb
- ParticlePool
- Stats
- .landmarkColumn
- CLAUDE.md
- graphify-hook.sh
- Clouds
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `withState()` - 115 edges
5. `rnd()` - 111 edges
6. `BLOCK_DEFS` - 111 edges
7. `bindSoundEvents()` - 104 edges
8. `noise()` - 104 edges
9. `getItem()` - 104 edges
10. `BLOCK` - 103 edges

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

## Communities (169 total, 34 thin omitted)

### Community 0 - "synth.js"
Cohesion: 0.10
Nodes (118): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, arrowWhooshSound() (+110 more)

### Community 1 - "EntityManager.js"
Cohesion: 0.04
Nodes (92): ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA, IS_WATER (+84 more)

### Community 2 - "audio.test.js"
Cohesion: 0.03
Nodes (49): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+41 more)

### Community 3 - "main.js"
Cohesion: 0.02
Nodes (91): removeAchievements(), prepareIcons(), achievements, achToast, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+83 more)

### Community 4 - "EntityManager"
Cohesion: 0.05
Nodes (16): findGround(), setAbsorbed(), sulfurKind(), directionText(), EntityManager, rollBarter(), rollCounsel(), canSpawnBatAt() (+8 more)

### Community 5 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (64): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+56 more)

### Community 6 - "getItem"
Cohesion: 0.07
Nodes (45): LOOT, animateModel(), buildModel(), disposeModel(), BIOME_SPAWNS, SPECIES, VARIANTS, blockDrops() (+37 more)

### Community 7 - "BLOCK_DEFS"
Cohesion: 0.07
Nodes (43): CONTAINER_TYPES, findRecipe(), blockDef(), FUNCTIONAL, itemCategory(), MECHANISM_MODELS, MECHANISMS, MINERAL (+35 more)

### Community 9 - "mesher.js"
Cohesion: 0.04
Nodes (73): rot(), texVariant(), AO_LEVELS, aoTmp, at(), AXIS, B(), BARREL_AXIS (+65 more)

### Community 10 - "fonctionnels.js"
Cohesion: 0.04
Nodes (45): BlockEntities, addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop() (+37 more)

### Community 11 - "blockTextures.js"
Cohesion: 0.08
Nodes (58): baleEnd(), baleSide(), bee(), cache, clamp01(), comb(), coral(), CORAL_KEYS (+50 more)

### Community 12 - "items/icons.js"
Cohesion: 0.06
Nodes (62): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+54 more)

### Community 13 - "crafting.js"
Cohesion: 0.04
Nodes (24): BARTER, COUNSEL, rollLoot(), rollVerdict(), VERDICT, SHEEP_COLORS, woolItem(), isShearable() (+16 more)

### Community 14 - "portalOpening.js"
Cohesion: 0.08
Nodes (30): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+22 more)

### Community 15 - "merveilles.js"
Cohesion: 0.06
Nodes (50): canAbsorb(), CLOUD_GROW_TICKS, guardSpot(), ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS (+42 more)

### Community 16 - "behaviors.js"
Cohesion: 0.05
Nodes (45): isMoist(), blockBroken(), breaks, collisionCache, lookup(), neighborChanged(), neighbors, NONE (+37 more)

### Community 17 - "stationAnimations.js"
Cohesion: 0.05
Nodes (46): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, _axis, boxesOf(), buffer() (+38 more)

### Community 18 - "elise-entities.test.js"
Cohesion: 0.05
Nodes (42): MODEL_TYPES, ELISE_BIOME_IDS, ELISE_CIVIL_CAP, ELISE_HOSTILE_CAP, ELISE_SPAWNS, NETHER_BIOME_IDS, NETHER_SPAWNS, STRUCTURE_SPAWNS (+34 more)

### Community 19 - "blockIndex"
Cohesion: 0.10
Nodes (19): setMachineBlockEntities(), isSolid(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), World, makeWorld() (+11 more)

### Community 20 - "PlayerView.js"
Cohesion: 0.07
Nodes (46): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+38 more)

### Community 21 - "World.js"
Cohesion: 0.06
Nodes (40): GLSL_LIGHT, GLSL_NOISE, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial(), PATTERNS (+32 more)

### Community 22 - "TreeFalls"
Cohesion: 0.08
Nodes (20): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+12 more)

### Community 23 - "structures/index.js"
Cohesion: 0.09
Nodes (45): mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, SURFACE_KINDS, planBastion() (+37 more)

### Community 24 - "enchantTable.js"
Cohesion: 0.09
Nodes (31): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+23 more)

### Community 25 - "Mob"
Cohesion: 0.07
Nodes (3): GoalSelector, saddleTop(), Mob

### Community 26 - "mannequins.js"
Cohesion: 0.09
Nodes (21): POSES, ARMOR_SLOTS, grainTexture(), PIECES, tintArmor(), bindMannequins(), BONES, canvasTexture() (+13 more)

### Community 27 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 28 - "voltite.js"
Cohesion: 0.09
Nodes (43): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+35 more)

### Community 29 - "NetherGenerator.js"
Cohesion: 0.08
Nodes (16): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+8 more)

### Community 30 - "three"
Cohesion: 0.08
Nodes (34): three, BOX, box(), buildLabel(), buildSaddle(), canSaddle(), disposeGear(), IRON (+26 more)

### Community 31 - "Mob.js"
Cohesion: 0.06
Nodes (24): MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN, isWatched(), lookDir(), ShellGoal (+16 more)

### Community 32 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 33 - "InventoryScreen"
Cohesion: 0.13
Nodes (7): maxStack(), fitsSlot(), InventoryScreen, keepContents(), loadList(), same(), saveList()

### Community 34 - "chestAnimations.js"
Cohesion: 0.08
Nodes (36): _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR, geometryFrom() (+28 more)

### Community 35 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 36 - "withState"
Cohesion: 0.08
Nodes (36): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+28 more)

### Community 37 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 38 - "voltite-machines.js"
Cohesion: 0.08
Nodes (35): lookFacing(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), comparatorOutput(), containerAt() (+27 more)

### Community 39 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 40 - "ai-merveilles.js"
Cohesion: 0.07
Nodes (21): BLUE_SKULL_CHANCE, chestsAround(), CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY, FLETRI_DASH_TICKS, FLETRI_REGEN_EVERY (+13 more)

### Community 41 - "dynamite.test.js"
Cohesion: 0.07
Nodes (18): carryItems(), CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, run() (+10 more)

### Community 42 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 43 - "AvatarPreview.js"
Cohesion: 0.10
Nodes (19): warmModelTypes(), applyArmor(), buildHeldItem(), disposeHeldItem(), placeInHand(), guardShaders(), ready(), keep (+11 more)

### Community 44 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 45 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 46 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 47 - "Goal"
Cohesion: 0.06
Nodes (6): BarterGoal, CounselGoal, FollowParentGoal, Goal, SeekShadeGoal, SitGoal

### Community 48 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 49 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 50 - "trees.js"
Cohesion: 0.15
Nodes (34): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+26 more)

### Community 51 - "offline.js"
Cohesion: 0.12
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 52 - "simulation-hooks.js"
Cohesion: 0.08
Nodes (30): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+22 more)

### Community 53 - "ai.js"
Cohesion: 0.09
Nodes (9): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, HoverGoal, LucineGoal, LOOK, MOVE (+1 more)

### Community 54 - "Menus.js"
Cohesion: 0.11
Nodes (18): showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml(), groups() (+10 more)

### Community 55 - "asie.test.js"
Cohesion: 0.08
Nodes (23): MAX_BAMBOO_HEIGHT, BLOCK_STYLE, SEA_LEVEL, LOOT_TABLES, at(), cache, census(), chunk() (+15 more)

### Community 56 - "ChaseGoal"
Cohesion: 0.07
Nodes (9): ChaseGoal, ExplodeGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, VexGoal (+1 more)

### Community 57 - "profondeurs.js"
Cohesion: 0.09
Nodes (30): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+22 more)

### Community 58 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 59 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 60 - "events.js"
Cohesion: 0.11
Nodes (19): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), cleanPages() (+11 more)

### Community 61 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 62 - "AchievementsView.js"
Cohesion: 0.13
Nodes (16): achievementsHtml(), AchievementToast, bricks(), cardHtml(), dateFmt(), easeOut(), escapeHtml(), fmt() (+8 more)

### Community 63 - "biomes.test.js"
Cohesion: 0.10
Nodes (22): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), isSoil(), placeTrees() (+14 more)

### Community 64 - "heldItem.js"
Cohesion: 0.11
Nodes (25): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+17 more)

### Community 65 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 66 - "PlayerView"
Cohesion: 0.16
Nodes (8): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 67 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 68 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 69 - "survie.test.js"
Cohesion: 0.17
Nodes (22): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), bookCost(), compatible(), countBookshelves() (+14 more)

### Community 70 - "BlockEntities.js"
Cohesion: 0.11
Nodes (22): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace(), fuelValue() (+14 more)

### Community 71 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 72 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 73 - "Player"
Cohesion: 0.12
Nodes (4): stationOf(), doubleChest(), Player, chestPartner()

### Community 74 - "Achievements"
Cohesion: 0.13
Nodes (9): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), bus() (+1 more)

### Community 75 - "commands.js"
Cohesion: 0.11
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 76 - "throwables.js"
Cohesion: 0.12
Nodes (14): BURST_SHAPES, CLOUD_RADIUS, CLOUD_SECONDS, FIREWORK_PALETTES, launchHeld(), POTION_GRAVITY, POTION_SPEED, registerThrowableItems() (+6 more)

### Community 77 - "StationAnimations"
Cohesion: 0.16
Nodes (4): tintHeldItem(), animatedStation(), ease(), StationAnimations

### Community 78 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 79 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 80 - "blocks.js"
Cohesion: 0.16
Nodes (15): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS, BLOCK_BY_KEY (+7 more)

### Community 81 - "buildGoals"
Cohesion: 0.11
Nodes (7): LaserGoal, LurkGoal, offset(), StingGoal, SwoopGoal, SwimGoal, buildGoals()

### Community 82 - "creatures-lot6c.test.js"
Cohesion: 0.13
Nodes (21): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+13 more)

### Community 83 - "InventoryScreen.js"
Cohesion: 0.18
Nodes (20): BOOK_PAGES, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut() (+12 more)

### Community 84 - "WorkbenchAnimations"
Cohesion: 0.13
Nodes (6): getTerrainMaterial(), halo(), haloMaterial(), isWorkbench(), timeline(), WorkbenchAnimations

### Community 85 - "Hud.js"
Cohesion: 0.12
Nodes (8): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS

### Community 86 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 87 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 88 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 90 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 91 - "FugitiveGoal"
Cohesion: 0.12
Nodes (5): Élise : des raisons d'y aller, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 92 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 93 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 94 - "ChestAnimations"
Cohesion: 0.16
Nodes (3): animatedContainer(), barrelFrame(), ChestAnimations

### Community 95 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 96 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 97 - "portal.js"
Cohesion: 0.17
Nodes (18): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+10 more)

### Community 98 - "Experience"
Cohesion: 0.15
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 99 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 100 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 101 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 102 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 103 - "blocs.js"
Cohesion: 0.16
Nodes (19): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+11 more)

### Community 104 - "rampes.js"
Cohesion: 0.12
Nodes (11): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+3 more)

### Community 105 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 106 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 107 - "iconURL"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), itemsInCategory() (+3 more)

### Community 108 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 109 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 110 - "survival.js"
Cohesion: 0.19
Nodes (10): setFishing(), drinkMessage(), setSimulationContext(), initSurvival(), mobXp(), oreXp(), orbTexture(), SIZES (+2 more)

### Community 111 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 112 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 113 - "Inventory"
Cohesion: 0.22
Nodes (4): Inventory, makeManager(), fakePlayer(), archer()

### Community 114 - "Player.js"
Cohesion: 0.16
Nodes (15): ARMORED_SOURCES, createHighlight(), FULL_BOX, HAND, outlineBoxes(), outlineCache, outlineGeometry(), pointInBoxes() (+7 more)

### Community 115 - "Vitals"
Cohesion: 0.20
Nodes (3): Vitals, makePlayer(), player()

### Community 116 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 117 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 118 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 119 - "sleep.js"
Cohesion: 0.18
Nodes (9): MONSTER_RANGE, bedRespawnSpot(), FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS, SleepController, standable() (+1 more)

### Community 120 - "enchantGlint.js"
Cohesion: 0.18
Nodes (8): ItemEntity, round2(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), removeGlint(), uniforms

### Community 121 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 124 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 125 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 126 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 127 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 128 - ".constructor"
Cohesion: 0.19
Nodes (3): strengthBonus(), itemKeyForBlock(), createCrack()

### Community 129 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 130 - "farming.js"
Cohesion: 0.21
Nodes (10): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), CROPS (+2 more)

### Community 131 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 133 - "nether-behaviors.js"
Cohesion: 0.27
Nodes (7): berryHarvest(), igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), registerRandomTick(), registerUse()

### Community 134 - ".step"
Cohesion: 0.24
Nodes (4): hasteFactor(), jumpFactor(), lvl(), speedFactor()

### Community 136 - "SkyClock.js"
Cohesion: 0.29
Nodes (8): applySky(), DAY, hex(), lerp(), mix(), NIGHT, skyState(), TWILIGHT

### Community 140 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 142 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 154 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 156 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1452 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `EntityManager.js`, `audio.test.js`, `farming.js`, `nether-behaviors.js`, `getItem`, `TerrainGenerator.js`, `mesher.js`, `fonctionnels.js`, `blockTextures.js`, `items/icons.js`, `crafting.js`, `portalOpening.js`, `merveilles.js`, `behaviors.js`, `stationAnimations.js`, `PlayerView.js`, `World.js`, `TreeFalls`, `mannequins.js`, `voltite.js`, `NetherGenerator.js`, `three`, `models.js`, `chestAnimations.js`, `blocks-behaviors.js`, `citadelle.js`, `voltite-machines.js`, `minimap.test.js`, `ai-merveilles.js`, `dynamite.test.js`, `Vehicle.js`, `t`, `trees.js`, `simulation-hooks.js`, `asie.test.js`, `profondeurs.js`, `events.js`, `biomes.test.js`, `heldItem.js`, `balise.js`, `survie.test.js`, `BlockEntities.js`, `fire.js`, `Achievements`, `throwables.js`, `PoleSlideFX`, `blocks.js`, `creatures-lot6c.test.js`, `InventoryScreen.js`, `fishing.js`, `portal.js`, `attelage.js`, `blocs.js`, `rampes.js`, `stations.js`, `blockDecor.js`, `morts-vivants.js`, `Player.js`, `shellBoxes.js`, `sleep.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09635854341736695 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `getItem` to `EntityManager.js`, `farming.js`, `main.js`, `audio.test.js`, `nether-behaviors.js`, `TerrainGenerator.js`, `BLOCK_DEFS`, `elise-ville.test.js`, `mesher.js`, `crafting.js`, `portalOpening.js`, `merveilles.js`, `behaviors.js`, `stationAnimations.js`, `elise-entities.test.js`, `World.js`, `TreeFalls`, `structures/index.js`, `enchantTable.js`, `voltite.js`, `NetherGenerator.js`, `three`, `Mob.js`, `chestAnimations.js`, `blocks-behaviors.js`, `withState`, `citadelle.js`, `voltite-machines.js`, `minimap.test.js`, `dynamite.test.js`, `trees.js`, `simulation-hooks.js`, `ai.js`, `asie.test.js`, `profondeurs.js`, `events.js`, `biomes.test.js`, `heldItem.js`, `survie.test.js`, `fire.js`, `Achievements`, `blocks.js`, `creatures-lot6c.test.js`, `EliseCity.js`, `EliseGenerator.js`, `portal.js`, `blocs.js`, `morts-vivants.js`, `Player.js`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03570843570843571 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `audio.test.js`, `.itemArc`, `.jelly`, `portalOpening.js`, `stationAnimations.js`, `enchantTable.js`, `.lightAt`, `.emitAmbient`, `hexRgb`, `ParticlePool`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._