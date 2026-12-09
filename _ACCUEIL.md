# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 309 files · ~669,907 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4866 nodes · 13952 edges · 155 communities (128 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 694 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fc3875c1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getItem
- blocks.js
- Mob.js
- synth.js
- Player.js
- main.js
- EntityManager.js
- survie.test.js
- EntityManager
- audio.test.js
- mesher.js
- behaviors.js
- ParticleSystem
- events.js
- portalOpening.js
- TerrainGenerator.js
- items/icons.js
- EliseGenerator.js
- ai-merveilles.js
- trees.js
- Mob
- World
- Goal
- Vehicle.js
- chestAnimations.js
- stationAnimations.js
- BlockReader
- fonctionnels.js
- voltite.js
- Keybinds
- InventoryScreen
- LucineGoal
- models.js
- mannequins.js
- citadelle.js
- structures/index.js
- blocks-behaviors.js
- minimap.test.js
- blockAnimations.test.js
- vnoise
- Menus.js
- introWater.js
- rgb
- voltite-machines.js
- workbenchAnimations.js
- t
- TreeFalls
- blockIndex
- merveilles.js
- treeFall.js
- AchievementsView.js
- Hud.js
- Simulation
- pages.yml
- FugitiveGoal
- AvatarPreview.js
- TerrainGenerator
- PlayerView.js
- PlayerView
- EliseGenerator
- ChunkWriter
- steps
- balise.js
- fire.js
- Options.js
- obtention.test.js
- commerce.js
- PoleSlideFX
- Blokara
- WorldStorage.js
- EnchantTables
- offline.js
- InventoryScreen.js
- LightEngine
- mul
- illageois.js
- profondeurs.js
- weaponAnim.js
- BeaconBeams
- Fireball
- flowerSprites.js
- blockDecor.js
- Quality.js
- mobilier.js
- stations.js
- Player
- enchantTable.js
- package.json
- music.js
- headPainter
- pyramid.js
- ItemEntity.js
- faune.js
- enchanting.js
- morts-vivants.js
- iconURL
- spritePixels
- TerrainMaterial.js
- DayCycle.js
- shellBoxes.js
- harness.js
- portal.js
- Experience
- village.js
- BookScreen
- SleepController
- asie.js
- mix
- Achievements
- leashes.js
- commands.js
- isLiquid
- surroundings.js
- beaconBeams.js
- .damage
- emitPower
- particles.js
- steps
- Throwables
- NetherGenerator.js
- glow
- .step
- heldItem.js
- isSolid
- dynamite.test.js
- bowModel.js
- FlyGoal
- GoHomeGoal
- .constructor
- PostFX
- Chat
- ItemPreview
- water.test.js
- WorkerPool
- FollowOwnerGoal
- FollowPartnerGoal
- TemptGoal
- Atlas
- XpOrbs
- enchantFX.test.js
- enchantFX.js
- hexRgb
- ParticlePool
- Sheet
- .updateTarget
- CLAUDE.md
- graphify-hook.sh
- iconMasks.js
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `withState()` - 115 edges
5. `rnd()` - 111 edges
6. `BLOCK_DEFS` - 109 edges
7. `bindSoundEvents()` - 104 edges
8. `noise()` - 104 edges
9. `getItem()` - 104 edges
10. `BLOCK` - 102 edges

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

## Communities (155 total, 27 thin omitted)

### Community 0 - "getItem"
Cohesion: 0.04
Nodes (98): three, ARROW_GRAVITY, FORWARD, TIP_GEO, hit, TICK, LARGE_FIREBALL, PAPER_BALL (+90 more)

### Community 1 - "blocks.js"
Cohesion: 0.04
Nodes (92): COPPER_AGE_CHANCE, runCommand(), findRecipe(), hydrateTick(), MAX_BAMBOO_HEIGHT, blockDef(), CATEGORIES, FUNCTIONAL (+84 more)

### Community 2 - "Mob.js"
Cohesion: 0.02
Nodes (53): BarterGoal, ChaseGoal, CounselGoal, ExplodeGoal, floorBelow(), FollowParentGoal, FUGITIVE_REST, FUGITIVE_RUN (+45 more)

### Community 3 - "synth.js"
Cohesion: 0.10
Nodes (118): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, arrowWhooshSound() (+110 more)

### Community 4 - "Player.js"
Cohesion: 0.03
Nodes (60): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+52 more)

### Community 5 - "main.js"
Cohesion: 0.02
Nodes (89): removeAchievements(), achievements, achToast, beaconBeams, BIOME_NAMES, blockAnims, blockDecor, blockEntities (+81 more)

### Community 6 - "EntityManager.js"
Cohesion: 0.04
Nodes (89): findGround(), ARROW_SPEED, blockTop(), DIRS4, IS_LAVA, LAVA, LIQUID, OPAQUE (+81 more)

### Community 7 - "survie.test.js"
Cohesion: 0.03
Nodes (74): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), biteDelay() (+66 more)

### Community 8 - "EntityManager"
Cohesion: 0.04
Nodes (24): carryItems(), directionText(), EntityManager, rayBox(), canSpawnBatAt(), chunkRoll(), shouldDespawnHostile(), run() (+16 more)

### Community 9 - "audio.test.js"
Cohesion: 0.04
Nodes (40): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+32 more)

### Community 10 - "mesher.js"
Cohesion: 0.04
Nodes (86): rot(), terrainGeometry(), meshOne(), meshOne(), buildTreeMesh(), meshOne(), PATTERN, AO_LEVELS (+78 more)

### Community 11 - "behaviors.js"
Cohesion: 0.04
Nodes (56): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+48 more)

### Community 13 - "events.js"
Cohesion: 0.05
Nodes (54): events, listeners, canLeash(), consume(), creative(), LEASH_BREAK, byKey, byKind (+46 more)

### Community 14 - "portalOpening.js"
Cohesion: 0.08
Nodes (30): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+22 more)

### Community 15 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (55): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+47 more)

### Community 16 - "items/icons.js"
Cohesion: 0.07
Nodes (58): BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+50 more)

### Community 17 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (54): ELISE_SPAWNS, AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf() (+46 more)

### Community 18 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (26): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+18 more)

### Community 19 - "trees.js"
Cohesion: 0.08
Nodes (50): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), isSoil(), placeTrees() (+42 more)

### Community 20 - "Mob"
Cohesion: 0.06
Nodes (8): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, sizesOf(), validVariant(), wearsGold()

### Community 21 - "World"
Cohesion: 0.10
Nodes (20): setMachineBlockEntities(), createWaterMaterial(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), equalBytes(), World (+12 more)

### Community 22 - "Goal"
Cohesion: 0.04
Nodes (7): BreedGoal, EatGrassGoal, Goal, IdleLookGoal, LookAtPlayerGoal, StriderGoal, WanderGoal

### Community 23 - "Vehicle.js"
Cohesion: 0.06
Nodes (16): IS_WATER, Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp() (+8 more)

### Community 24 - "chestAnimations.js"
Cohesion: 0.07
Nodes (26): disposeHeldItem(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+18 more)

### Community 25 - "stationAnimations.js"
Cohesion: 0.08
Nodes (22): tintHeldItem(), animatedStation(), _axis, bindStationAnimations(), boxesOf(), buffer(), center(), DIR (+14 more)

### Community 26 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 27 - "fonctionnels.js"
Cohesion: 0.07
Nodes (34): currentWorld(), absorbWater(), axeResult(), chainBox(), def(), isWater(), N6, PHARE_BASE (+26 more)

### Community 28 - "voltite.js"
Cohesion: 0.09
Nodes (41): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+33 more)

### Community 29 - "Keybinds"
Cohesion: 0.09
Nodes (13): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+5 more)

### Community 30 - "InventoryScreen"
Cohesion: 0.12
Nodes (7): fitsSlot(), InventoryScreen, keepContents(), loadList(), same(), saveList(), stackSig()

### Community 31 - "LucineGoal"
Cohesion: 0.06
Nodes (6): airBox(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, PaperGoal

### Community 32 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 33 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 34 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 35 - "structures/index.js"
Cohesion: 0.11
Nodes (36): mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS (+28 more)

### Community 36 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+26 more)

### Community 37 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 38 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 39 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 40 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 41 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 42 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 43 - "voltite-machines.js"
Cohesion: 0.08
Nodes (31): doorTick(), inputPower(), axisOf(), bulbTick(), comparatorOutput(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 44 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes() (+9 more)

### Community 45 - "t"
Cohesion: 0.09
Nodes (14): NAME_CHARS, LEVEL_KEYS, blockName(), t(), debugLines(), NameTagEditor, SIGN_CHARS, SIGN_LINES (+6 more)

### Community 46 - "TreeFalls"
Cohesion: 0.15
Nodes (6): getTerrainMaterial(), octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 47 - "blockIndex"
Cohesion: 0.13
Nodes (6): blockIndex(), bilerp(), NetherGenerator, SimplexNoise, reader(), chunk()

### Community 48 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 49 - "treeFall.js"
Cohesion: 0.09
Nodes (26): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+18 more)

### Community 50 - "AchievementsView.js"
Cohesion: 0.12
Nodes (20): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, blockKey(), HAVE, isHostile(), achievementsHtml(), AchievementToast (+12 more)

### Community 51 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 52 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 53 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 54 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 55 - "AvatarPreview.js"
Cohesion: 0.13
Nodes (21): warmModelTypes(), buildHeldItem(), flatGeometry(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted() (+13 more)

### Community 56 - "TerrainGenerator"
Cohesion: 0.10
Nodes (15): smooth(), spline(), TerrainGenerator, touchesAir(), triangular(), at(), chunk(), generator() (+7 more)

### Community 57 - "PlayerView.js"
Cohesion: 0.08
Nodes (27): BOW_FULL, CROSSBOW_LOAD, ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), _a (+19 more)

### Community 58 - "PlayerView"
Cohesion: 0.15
Nodes (8): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 59 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), textPixel(), textWidth()

### Community 60 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 61 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 62 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 63 - "fire.js"
Cohesion: 0.15
Nodes (23): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 64 - "Options.js"
Cohesion: 0.12
Nodes (12): lang, LANGS, nav, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions() (+4 more)

### Community 65 - "obtention.test.js"
Cohesion: 0.10
Nodes (21): SEEDS, isShearable(), LOOT_BLOCKS, randomBook(), BITE_WINDOW, catchCategory(), FISH, JUNK (+13 more)

### Community 66 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 67 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 68 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 69 - "WorldStorage.js"
Cohesion: 0.16
Nodes (12): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+4 more)

### Community 70 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 71 - "offline.js"
Cohesion: 0.19
Nodes (17): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+9 more)

### Community 72 - "InventoryScreen.js"
Cohesion: 0.17
Nodes (19): countBookshelves(), FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+11 more)

### Community 74 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 75 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 76 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 77 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 78 - "weaponAnim.js"
Cohesion: 0.16
Nodes (16): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), Spring (+8 more)

### Community 79 - "BeaconBeams"
Cohesion: 0.21
Nodes (5): BeaconBeams, beamMaterial(), easeIn(), frameMaterial(), rnd()

### Community 80 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 81 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 82 - "blockDecor.js"
Cohesion: 0.14
Nodes (14): drawIcon(), encodeIcons(), iconCanvas(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas() (+6 more)

### Community 83 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 84 - "mobilier.js"
Cohesion: 0.14
Nodes (17): lookFacing(), addToCampfire(), boxes(), consume(), def(), drop(), face6(), held() (+9 more)

### Community 85 - "stations.js"
Cohesion: 0.17
Nodes (18): matches(), shapedMatch(), ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability() (+10 more)

### Community 87 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 88 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 89 - "music.js"
Cohesion: 0.18
Nodes (18): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+10 more)

### Community 90 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 91 - "pyramid.js"
Cohesion: 0.15
Nodes (16): B, BIOME_NAMES_FR, BIOMES, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock() (+8 more)

### Community 92 - "ItemEntity.js"
Cohesion: 0.16
Nodes (9): extraOf(), canMergeStacks(), ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+1 more)

### Community 93 - "faune.js"
Cohesion: 0.16
Nodes (16): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, climateOf(), pickVariant(), biomeUnder(), DIM_TICKS, FROG_COLOR (+8 more)

### Community 94 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 95 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 96 - "iconURL"
Cohesion: 0.24
Nodes (10): bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL(), escapeHtml() (+2 more)

### Community 97 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 98 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 99 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 100 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 101 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 102 - "portal.js"
Cohesion: 0.20
Nodes (16): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+8 more)

### Community 103 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 104 - "village.js"
Cohesion: 0.16
Nodes (14): TILES, torii(), door(), farm(), lamp(), planVillage(), plaza(), road() (+6 more)

### Community 105 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 106 - "SleepController"
Cohesion: 0.18
Nodes (9): canSleepAt(), dayTicks(), monsterNear(), nextMorning(), plantLight(), say(), useBed(), SleepController (+1 more)

### Community 107 - "asie.js"
Cohesion: 0.17
Nodes (14): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+6 more)

### Community 108 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 110 - "leashes.js"
Cohesion: 0.18
Nodes (11): collarPoint(), drop(), holderPoint(), LEASH_SLACK, snapLeash(), tickLeashes(), KNOT, LeashRenderer (+3 more)

### Community 111 - "commands.js"
Cohesion: 0.16
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+5 more)

### Community 112 - "isLiquid"
Cohesion: 0.21
Nodes (4): rayBox(), raycastVoxels(), isLiquid(), chestPartner()

### Community 114 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 115 - "beaconBeams.js"
Cohesion: 0.15
Nodes (13): litBeacons(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT, CUBE, easeOut() (+5 more)

### Community 117 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 118 - "particles.js"
Cohesion: 0.23
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, rnd(), WaterfallFX

### Community 119 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 120 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 121 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 122 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 123 - ".step"
Cohesion: 0.20
Nodes (3): hugPoint(), slideVelocity(), pointInBoxes()

### Community 124 - "heldItem.js"
Cohesion: 0.24
Nodes (11): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture(), faceTextures (+3 more)

### Community 125 - "isSolid"
Cohesion: 0.21
Nodes (8): isSolid(), st(), st(), keyAt(), key(), st(), key(), st()

### Community 126 - "dynamite.test.js"
Cohesion: 0.27
Nodes (8): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), makeWorld(), seeded(), setup()

### Community 127 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 132 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 135 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 141 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 143 - "enchantFX.test.js"
Cohesion: 0.33
Nodes (6): removeGlint(), BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

### Community 144 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 148 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1439 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `getItem`, `Player.js`, `EntityManager.js`, `survie.test.js`, `audio.test.js`, `mesher.js`, `behaviors.js`, `events.js`, `portalOpening.js`, `TerrainGenerator.js`, `items/icons.js`, `ai-merveilles.js`, `trees.js`, `Vehicle.js`, `chestAnimations.js`, `stationAnimations.js`, `fonctionnels.js`, `voltite.js`, `models.js`, `mannequins.js`, `citadelle.js`, `structures/index.js`, `blocks-behaviors.js`, `minimap.test.js`, `blockAnimations.test.js`, `voltite-machines.js`, `workbenchAnimations.js`, `merveilles.js`, `treeFall.js`, `AchievementsView.js`, `PlayerView.js`, `balise.js`, `fire.js`, `Options.js`, `obtention.test.js`, `PoleSlideFX`, `WorldStorage.js`, `InventoryScreen.js`, `illageois.js`, `profondeurs.js`, `blockDecor.js`, `mobilier.js`, `stations.js`, `ItemEntity.js`, `enchanting.js`, `morts-vivants.js`, `shellBoxes.js`, `portal.js`, `particles.js`, `NetherGenerator.js`, `heldItem.js`, `dynamite.test.js`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.03781055900621118 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `getItem`, `Mob.js`, `Player.js`, `main.js`, `EntityManager.js`, `survie.test.js`, `water.test.js`, `audio.test.js`, `mesher.js`, `behaviors.js`, `events.js`, `portalOpening.js`, `TerrainGenerator.js`, `enchantFX.test.js`, `EliseGenerator.js`, `trees.js`, `fonctionnels.js`, `voltite.js`, `citadelle.js`, `structures/index.js`, `blocks-behaviors.js`, `minimap.test.js`, `blockAnimations.test.js`, `voltite-machines.js`, `merveilles.js`, `treeFall.js`, `fire.js`, `illageois.js`, `profondeurs.js`, `enchantTable.js`, `pyramid.js`, `enchanting.js`, `morts-vivants.js`, `portal.js`, `village.js`, `asie.js`, `NetherGenerator.js`, `dynamite.test.js`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03789507204840379 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `.lightAt`, `audio.test.js`, `portalOpening.js`, `enchantFX.test.js`, `hexRgb`, `.emitAmbient`, `ParticlePool`, `particles.js`, `.itemArc`, `.jelly`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._