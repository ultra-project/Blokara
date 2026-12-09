# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 318 files · ~702,073 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5067 nodes · 14546 edges · 172 communities (136 shown, 36 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 718 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `12f419f9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- behaviors.js
- getItem
- synth.js
- blocks.js
- audio.test.js
- items.js
- crafting.js
- main.js
- mesher.js
- Player.js
- EntityManager.js
- ParticleSystem
- items/icons.js
- portal.js
- EntityManager
- Weather.js
- EliseGenerator.js
- ai-profondeurs.js
- BLOCK_DEFS
- PlayerView.js
- Mob
- TerrainGenerator.js
- blockTextures.js
- AchievementsView.js
- blockIndex
- voltite.js
- chestAnimations.js
- blocks-behaviors.js
- ai.js
- ItemEntity.js
- rand
- NetherGenerator.js
- ai-merveilles.js
- models.js
- mannequins.js
- citadelle.js
- mannequin.test.js
- Menus.js
- minimap.test.js
- obtention.test.js
- Goal
- Vehicle.js
- t
- vnoise
- voltite-machines.js
- workbenchAnimations.js
- introWater.js
- trees.js
- structures/index.js
- rgb
- beaconBeams.js
- InventoryScreen
- profondeurs.js
- merveilles.js
- treeFall.js
- Hud.js
- StationAnimations
- TerrainGenerator
- Simulation
- pages.yml
- explosionFX.js
- TreeFalls
- InventoryScreen.js
- keybinds.js
- PlayerView
- EliseGenerator
- Mob.js
- balise.js
- ChunkWriter
- steps
- buildGoals
- .spawnNether
- .tick
- features/vegetation.js
- blocs.test.js
- commerce.js
- fire.js
- frame
- TerrainMaterial.js
- enchantTable.js
- Blokara
- attelage.js
- PoleSlideFX
- WorldStorage.js
- EnchantTables
- stationAnimations.js
- LightEngine
- music.js
- mul
- illageois.js
- Options.js
- Player
- BlockAnimations
- Fireball
- flowerSprites.js
- spritePixels
- package.json
- headPainter
- stations.js
- .damage
- blockDecor.js
- shellBoxes.js
- pyramid.js
- enchanting.js
- morts-vivants.js
- DayCycle.js
- AvoidPlayerGoal
- harness.js
- mobilier.js
- commands.js
- maxStack
- particles.js
- asie.js
- BlockReader
- attelage.test.js
- Experience
- heldItem.js
- village.js
- mix
- elytres.js
- Keybinds
- blockAnimations.js
- FugitiveGoal
- faune.js
- TradeScreen.js
- steps
- Throwables
- glow
- portalOpening.js
- dynamite.test.js
- texTile
- weatherSounds.js
- FletriGoal
- .step
- saplings.js
- .constructor
- ElytraFX
- ItemPreview
- FlyGoal
- GoHomeGoal
- SlimeGoal
- emitPower
- PostFX
- Chat
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- armorModel.js
- StriderGoal
- Atlas
- Preparation
- enchantFX.js
- CounselGoal
- FollowParentGoal
- hexRgb
- ParticlePool
- .updateTarget
- Stats
- hybridOf
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `withState()` - 117 edges
5. `BLOCK_DEFS` - 112 edges
6. `bindSoundEvents()` - 111 edges
7. `noise()` - 111 edges
8. `rnd()` - 111 edges
9. `getItem()` - 108 edges
10. `BLOCK` - 104 edges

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

## Communities (172 total, 36 thin omitted)

### Community 0 - "behaviors.js"
Cohesion: 0.03
Nodes (93): addCompost(), CAN_CAPACITY, COMPOST_FULL, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest(), BAMBOO_SOILS (+85 more)

### Community 1 - "getItem"
Cohesion: 0.05
Nodes (78): three, ARROW_GRAVITY, FORWARD, TIP_GEO, hit, TICK, LARGE_FIREBALL, PAPER_BALL (+70 more)

### Community 2 - "synth.js"
Cohesion: 0.09
Nodes (112): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+104 more)

### Community 3 - "blocks.js"
Cohesion: 0.04
Nodes (65): runCommand(), hydrateTick(), MAX_BAMBOO_HEIGHT, iconBoxes(), iconMask(), doubleChest(), BASE_PATTERNS, BLOCK (+57 more)

### Community 4 - "audio.test.js"
Cohesion: 0.04
Nodes (36): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+28 more)

### Community 5 - "items.js"
Cohesion: 0.06
Nodes (42): CONTAINER_TYPES, findRecipe(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), MECHANISM_MODELS, MECHANISMS (+34 more)

### Community 6 - "crafting.js"
Cohesion: 0.03
Nodes (38): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+30 more)

### Community 7 - "main.js"
Cohesion: 0.02
Nodes (84): removeAchievements(), achievements, achToast, beaconBeams, BIOME_NAMES, blockAnims, blockDecor, blockEntities (+76 more)

### Community 8 - "mesher.js"
Cohesion: 0.04
Nodes (81): rot(), PATTERN, TEX_FRONT, TEX_ROLE, TEX_SET, TEXTURED_KEYS, texVariant(), AO_LEVELS (+73 more)

### Community 9 - "Player.js"
Cohesion: 0.05
Nodes (53): breakTime(), armorEnchantReduction(), bonusDamage(), enchantLevel(), miningMultiplier(), COMPOST_READY, setFishing(), BREW_SECONDS (+45 more)

### Community 10 - "EntityManager.js"
Cohesion: 0.05
Nodes (67): ARROW_SPEED, extraOf(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns() (+59 more)

### Community 12 - "items/icons.js"
Cohesion: 0.06
Nodes (65): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+57 more)

### Community 13 - "portal.js"
Cohesion: 0.07
Nodes (35): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+27 more)

### Community 14 - "EntityManager"
Cohesion: 0.06
Nodes (12): setAbsorbed(), sulfurKind(), directionText(), EntityManager, rayBox(), makeManager(), makeManager(), makeManager() (+4 more)

### Community 15 - "Weather.js"
Cohesion: 0.06
Nodes (22): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, isRainingAt(), PRECIP, precipitationFor() (+14 more)

### Community 16 - "EliseGenerator.js"
Cohesion: 0.05
Nodes (55): ELISE_SPAWNS, AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf() (+47 more)

### Community 17 - "ai-profondeurs.js"
Cohesion: 0.04
Nodes (19): ChaseGoal, ExplodeGoal, ConjureGoal, VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal (+11 more)

### Community 18 - "BLOCK_DEFS"
Cohesion: 0.07
Nodes (39): rollVerdict(), events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse() (+31 more)

### Community 19 - "PlayerView.js"
Cohesion: 0.06
Nodes (49): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+41 more)

### Community 20 - "Mob"
Cohesion: 0.06
Nodes (8): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, sizesOf(), validVariant(), wearsGold()

### Community 21 - "TerrainGenerator.js"
Cohesion: 0.06
Nodes (47): B, BIOME_NAMES_FR, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt() (+39 more)

### Community 22 - "blockTextures.js"
Cohesion: 0.10
Nodes (49): baleEnd(), baleSide(), bee(), cache, clamp01(), comb(), coral(), CORAL_KEYS (+41 more)

### Community 23 - "AchievementsView.js"
Cohesion: 0.07
Nodes (23): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+15 more)

### Community 24 - "blockIndex"
Cohesion: 0.10
Nodes (18): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), equalBytes(), World, makeWorld(), flatWorld() (+10 more)

### Community 25 - "voltite.js"
Cohesion: 0.08
Nodes (47): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+39 more)

### Community 26 - "chestAnimations.js"
Cohesion: 0.07
Nodes (27): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+19 more)

### Community 27 - "blocks-behaviors.js"
Cohesion: 0.07
Nodes (42): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+34 more)

### Community 28 - "ai.js"
Cohesion: 0.06
Nodes (15): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, HoverGoal, CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE (+7 more)

### Community 29 - "ItemEntity.js"
Cohesion: 0.09
Nodes (30): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), warmModelTypes(), buildHeldItem() (+22 more)

### Community 30 - "rand"
Cohesion: 0.10
Nodes (40): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+32 more)

### Community 31 - "NetherGenerator.js"
Cohesion: 0.08
Nodes (16): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+8 more)

### Community 32 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+14 more)

### Community 33 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 34 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 35 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 36 - "mannequin.test.js"
Cohesion: 0.07
Nodes (28): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+20 more)

### Community 37 - "Menus.js"
Cohesion: 0.09
Nodes (21): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+13 more)

### Community 38 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 39 - "obtention.test.js"
Cohesion: 0.07
Nodes (26): COUNSEL, VERDICT, isShearable(), LOOT_BLOCKS, ENCHANTMENTS, randomBook(), BITE_WINDOW, biteDelay() (+18 more)

### Community 40 - "Goal"
Cohesion: 0.05
Nodes (6): BreedGoal, Goal, IdleLookGoal, SeekShadeGoal, SitGoal, WanderGoal

### Community 41 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 42 - "t"
Cohesion: 0.09
Nodes (14): PAGE_CHARS, TITLE_CHARS, blockName(), lang, nav, t(), BookScreen, leatherTexture() (+6 more)

### Community 43 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 44 - "voltite-machines.js"
Cohesion: 0.09
Nodes (32): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 45 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (18): getTerrainMaterial(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+10 more)

### Community 46 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 47 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 48 - "structures/index.js"
Cohesion: 0.12
Nodes (33): mulberry32(), int(), regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, planBastion() (+25 more)

### Community 49 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 50 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 51 - "InventoryScreen"
Cohesion: 0.15
Nodes (4): InventoryScreen, loadList(), saveList(), stackSig()

### Community 52 - "profondeurs.js"
Cohesion: 0.09
Nodes (33): findGround(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+25 more)

### Community 53 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 54 - "treeFall.js"
Cohesion: 0.09
Nodes (26): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+18 more)

### Community 55 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 56 - "StationAnimations"
Cohesion: 0.15
Nodes (4): ease(), heatColor(), StationAnimations, hammerAngle()

### Community 57 - "TerrainGenerator"
Cohesion: 0.09
Nodes (17): smooth(), spline(), TerrainGenerator, touchesAir(), triangular(), at(), census(), chunk() (+9 more)

### Community 58 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 59 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 60 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 61 - "TreeFalls"
Cohesion: 0.16
Nodes (5): buildTreeMesh(), octant(), rnd(), tipModel(), TreeFalls

### Community 62 - "InventoryScreen.js"
Cohesion: 0.13
Nodes (21): countBookshelves(), FUEL_BREWS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor() (+13 more)

### Community 63 - "keybinds.js"
Cohesion: 0.12
Nodes (11): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, createRoot(), esc() (+3 more)

### Community 64 - "PlayerView"
Cohesion: 0.15
Nodes (8): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow(), stringVibration()

### Community 65 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 66 - "Mob.js"
Cohesion: 0.11
Nodes (24): blockTop(), DIRS4, IS_LAVA, IS_WATER, LAVA, LIQUID, OPAQUE, SOLID (+16 more)

### Community 67 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 68 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 69 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 70 - "buildGoals"
Cohesion: 0.09
Nodes (8): BarterGoal, LaserGoal, LurkGoal, offset(), StingGoal, SulfurGoal, SwimGoal, buildGoals()

### Community 71 - ".spawnNether"
Cohesion: 0.13
Nodes (8): canSpawnBatAt(), canSpawnInWaterAt(), canSpawnNetherAt(), chunkRoll(), eliseGroupSize(), herdSize(), lavaSurfaceY(), netherGroupSize()

### Community 72 - ".tick"
Cohesion: 0.08
Nodes (10): PrimedDynamite, run(), run(), run(), ticks(), run(), run(), run() (+2 more)

### Community 73 - "features/vegetation.js"
Cohesion: 0.08
Nodes (25): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateSulfur() (+17 more)

### Community 74 - "blocs.test.js"
Cohesion: 0.12
Nodes (20): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+12 more)

### Community 75 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 76 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 77 - "frame"
Cohesion: 0.14
Nodes (17): applyQuality(), applyRenderDistance(), debugLines(), frame(), options, qualityLevel(), updateFog(), updateNightVision() (+9 more)

### Community 78 - "TerrainMaterial.js"
Cohesion: 0.11
Nodes (17): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+9 more)

### Community 79 - "enchantTable.js"
Cohesion: 0.17
Nodes (24): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+16 more)

### Community 80 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 81 - "attelage.js"
Cohesion: 0.13
Nodes (19): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, canLeash(), collarPoint(), consume(), creative(), drop() (+11 more)

### Community 82 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 83 - "WorldStorage.js"
Cohesion: 0.16
Nodes (12): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+4 more)

### Community 84 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 86 - "stationAnimations.js"
Cohesion: 0.12
Nodes (20): animatedStation(), ANVIL, _axis, bindStationAnimations(), boxesOf(), buffer(), center(), DIR (+12 more)

### Community 87 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 88 - "music.js"
Cohesion: 0.15
Nodes (21): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+13 more)

### Community 89 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 90 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 91 - "Options.js"
Cohesion: 0.15
Nodes (10): RESERVED, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 93 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 94 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 95 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 96 - "spritePixels"
Cohesion: 0.25
Nodes (14): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, rng() (+6 more)

### Community 97 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 98 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 99 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 101 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 102 - "shellBoxes.js"
Cohesion: 0.18
Nodes (10): shellPixel(), bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd() (+2 more)

### Community 103 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 104 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 105 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 106 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 107 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 108 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 109 - "mobilier.js"
Cohesion: 0.16
Nodes (14): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+6 more)

### Community 110 - "commands.js"
Cohesion: 0.14
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 111 - "maxStack"
Cohesion: 0.24
Nodes (11): bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut(), weightOf(), maxStack() (+3 more)

### Community 112 - "particles.js"
Cohesion: 0.19
Nodes (9): bindElytraFX(), SHELL, bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, rnd() (+1 more)

### Community 113 - "asie.js"
Cohesion: 0.17
Nodes (15): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+7 more)

### Community 115 - "attelage.test.js"
Cohesion: 0.23
Nodes (13): arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow(), isArrow() (+5 more)

### Community 116 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 117 - "heldItem.js"
Cohesion: 0.17
Nodes (13): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture(), faceTextures (+5 more)

### Community 118 - "village.js"
Cohesion: 0.17
Nodes (13): TILES, door(), farm(), lamp(), planVillage(), plaza(), road(), stairs() (+5 more)

### Community 119 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 120 - "elytres.js"
Cohesion: 0.18
Nodes (10): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+2 more)

### Community 122 - "blockAnimations.js"
Cohesion: 0.13
Nodes (14): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+6 more)

### Community 124 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 125 - "faune.js"
Cohesion: 0.20
Nodes (13): climateOf(), pickVariant(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 126 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 127 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 128 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 129 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 130 - "portalOpening.js"
Cohesion: 0.22
Nodes (10): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalOpenSound() (+2 more)

### Community 131 - "dynamite.test.js"
Cohesion: 0.27
Nodes (8): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), makeWorld(), seeded(), setup()

### Community 132 - "texTile"
Cohesion: 0.25
Nodes (6): lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 133 - "weatherSounds.js"
Cohesion: 0.33
Nodes (5): noiseBuffer(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 136 - "saplings.js"
Cohesion: 0.31
Nodes (8): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree(), worldIO()

### Community 142 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 143 - "emitPower"
Cohesion: 0.44
Nodes (9): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), neighbor(), powerFrom(), strongPower() (+1 more)

### Community 144 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 153 - "armorModel.js"
Cohesion: 0.39
Nodes (7): ARMOR_SLOTS, applyArmor(), buildWings(), grainTexture(), PIECES, setWings(), wingTexture()

### Community 155 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 158 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 164 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 166 - "hybridOf"
Cohesion: 0.50
Nodes (3): canMate(), hybridOf(), pairKey()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1484 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `behaviors.js`, `getItem`, `portalOpening.js`, `blocks.js`, `audio.test.js`, `items.js`, `crafting.js`, `dynamite.test.js`, `saplings.js`, `Player.js`, `EntityManager.js`, `mesher.js`, `items/icons.js`, `portal.js`, `Weather.js`, `PlayerView.js`, `TerrainGenerator.js`, `blockTextures.js`, `AchievementsView.js`, `voltite.js`, `chestAnimations.js`, `blocks-behaviors.js`, `ItemEntity.js`, `NetherGenerator.js`, `ai-merveilles.js`, `models.js`, `mannequins.js`, `citadelle.js`, `mannequin.test.js`, `minimap.test.js`, `obtention.test.js`, `Vehicle.js`, `t`, `voltite-machines.js`, `workbenchAnimations.js`, `trees.js`, `profondeurs.js`, `merveilles.js`, `treeFall.js`, `InventoryScreen.js`, `Mob.js`, `balise.js`, `features/vegetation.js`, `blocs.test.js`, `fire.js`, `attelage.js`, `PoleSlideFX`, `WorldStorage.js`, `stationAnimations.js`, `illageois.js`, `stations.js`, `blockDecor.js`, `shellBoxes.js`, `pyramid.js`, `enchanting.js`, `morts-vivants.js`, `mobilier.js`, `particles.js`, `heldItem.js`, `blockAnimations.js`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `behaviors.js` be split into smaller, more focused modules?**
  _Cohesion score 0.030134932533733134 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `behaviors.js`, `getItem`, `dynamite.test.js`, `audio.test.js`, `items.js`, `crafting.js`, `main.js`, `saplings.js`, `Player.js`, `EntityManager.js`, `mesher.js`, `portal.js`, `Weather.js`, `EliseGenerator.js`, `BLOCK_DEFS`, `TerrainGenerator.js`, `AchievementsView.js`, `voltite.js`, `blocks-behaviors.js`, `ai.js`, `NetherGenerator.js`, `citadelle.js`, `minimap.test.js`, `voltite-machines.js`, `trees.js`, `structures/index.js`, `profondeurs.js`, `merveilles.js`, `treeFall.js`, `Mob.js`, `features/vegetation.js`, `blocs.test.js`, `fire.js`, `enchantTable.js`, `illageois.js`, `pyramid.js`, `enchanting.js`, `morts-vivants.js`, `asie.js`, `attelage.test.js`, `village.js`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.04546147978642258 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `hexRgb`, `ParticlePool`, `audio.test.js`, `.itemArc`, `.jelly`, `portal.js`, `enchantTable.js`, `particles.js`, `.lightAt`, `.emitAmbient`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._