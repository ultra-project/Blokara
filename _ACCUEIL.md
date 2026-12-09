# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 314 files · ~682,454 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4977 nodes · 14286 edges · 164 communities (126 shown, 38 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 706 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0787183e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- EntityManager.js
- blocks.js
- synth.js
- EntityManager
- getItem
- behaviors.js
- main.js
- audio.test.js
- blockTextures.js
- species.js
- events.js
- ParticleSystem
- TerrainGenerator.js
- crafting.js
- simulation-hooks.js
- mesher.js
- treeFall.js
- voltite.js
- items/icons.js
- portalOpening.js
- PlayerView.js
- chestAnimations.js
- AvatarPreview.js
- LucineGoal
- InventoryScreen
- models.js
- mannequins.js
- stationAnimations.js
- citadelle.js
- voltite-machines.js
- nature.test.js
- simulation.test.js
- creatures-lot6d.test.js
- blocks-behaviors.js
- minimap.test.js
- obtention.test.js
- t
- vnoise
- introWater.js
- trees.js
- ai-merveilles.js
- rgb
- beaconBeams.js
- World
- workbenchAnimations.js
- structures/index.js
- Menus.js
- merveilles.js
- Hud.js
- asie.js
- categories.js
- Simulation
- pages.yml
- explosionFX.js
- keybinds.js
- PlayerView
- NetherGenerator
- Vehicle.js
- steps
- balise.test.js
- fire.js
- Player
- FugitiveGoal
- InventoryScreen.js
- commerce.js
- PoleSlideFX
- NetherGenerator.js
- blocs.js
- fonctionnels.js
- WorldStorage.js
- EnchantTables
- offline.js
- LightEngine
- TerrainGenerator
- Blokara
- EliseGenerator.js
- mul
- illageois.js
- BlockAnimations
- flowerSprites.js
- Quality.js
- Options.js
- Fireball
- Mob
- buildChunkMesh
- enchantTable.js
- EliseGenerator
- package.json
- music.js
- headPainter
- AchievementsView.js
- iconURL
- blockDecor.js
- shellBoxes.js
- EliseCity.js
- pyramid.js
- enchanting.js
- morts-vivants.js
- spritePixels
- DayCycle.js
- BlockReader
- harness.js
- BookScreen
- Experience
- blockAnimations.test.js
- water.test.js
- faune.js
- Vitals
- particles.js
- ChunkWriter
- mix
- Achievements
- leashes.js
- Keybinds
- FLAG
- surroundings.js
- heldItem.js
- AchievementToast
- steps
- BlockEntities
- Throwables
- glow
- elise-ville.test.js
- FletriGoal
- ItemEntity
- isLiquid
- .step
- WorkerPool
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- .simulate
- TemptGoal
- .constructor
- armorModel.js
- Atlas
- enchantFX.test.js
- Preparation
- enchantFX.js
- .cityColumn
- .landmarkColumn
- Sheet
- EFFECT_INFO
- drawIcon
- Stats
- .applyMesh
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
6. `BLOCK_DEFS` - 111 edges
7. `getItem()` - 108 edges
8. `bindSoundEvents()` - 105 edges
9. `noise()` - 105 edges
10. `BLOCK` - 103 edges

## Surprising Connections (you probably didn't know these)
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (164 total, 38 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (63): Faune marine, Faune réelle, Élise : des raisons d'y aller, BarterGoal, BossGoal, BreedGoal, ChaseGoal, CounselGoal (+55 more)

### Community 1 - "EntityManager.js"
Cohesion: 0.03
Nodes (117): three, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA (+109 more)

### Community 2 - "blocks.js"
Cohesion: 0.04
Nodes (78): COPPER_AGE_CHANCE, MAX_BAMBOO_HEIGHT, drawStationIcon(), stationPixel(), collisionBoxes(), placementFor(), BASE_PATTERNS, BLOCK (+70 more)

### Community 3 - "synth.js"
Cohesion: 0.10
Nodes (119): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, arrowWhooshSound() (+111 more)

### Community 4 - "EntityManager"
Cohesion: 0.03
Nodes (25): carryItems(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), PrimedDynamite (+17 more)

### Community 5 - "getItem"
Cohesion: 0.04
Nodes (69): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace(), blockDrops() (+61 more)

### Community 6 - "behaviors.js"
Cohesion: 0.03
Nodes (78): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+70 more)

### Community 7 - "main.js"
Cohesion: 0.02
Nodes (91): removeAchievements(), findPortalSite(), portalTypeOf(), voltiteFrame(), achievements, achToast, beaconBeams, BIOME_NAMES (+83 more)

### Community 8 - "audio.test.js"
Cohesion: 0.04
Nodes (40): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+32 more)

### Community 9 - "blockTextures.js"
Cohesion: 0.05
Nodes (71): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+63 more)

### Community 10 - "species.js"
Cohesion: 0.05
Nodes (62): FUGITIVE_RUN, LASER_CHARGE, canSaddle(), disposeGear(), BARTER, COUNSEL, LOOT, VERDICT (+54 more)

### Community 11 - "events.js"
Cohesion: 0.05
Nodes (56): events, listeners, canLeash(), consume(), creative(), LEASH_BREAK, BOOST_SECONDS, byKey (+48 more)

### Community 13 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (65): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+57 more)

### Community 14 - "crafting.js"
Cohesion: 0.04
Nodes (30): CONTAINER_TYPES, findRecipe(), loot, matches(), RECIPES, shapedMatch(), TIER_LEVEL, trim() (+22 more)

### Community 15 - "simulation-hooks.js"
Cohesion: 0.05
Nodes (49): setFishing(), drinkMessage(), BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay() (+41 more)

### Community 16 - "mesher.js"
Cohesion: 0.04
Nodes (67): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BEACON_CORE_VARIANT (+59 more)

### Community 17 - "treeFall.js"
Cohesion: 0.06
Nodes (31): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+23 more)

### Community 18 - "voltite.js"
Cohesion: 0.08
Nodes (56): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+48 more)

### Community 19 - "items/icons.js"
Cohesion: 0.06
Nodes (58): BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+50 more)

### Community 20 - "portalOpening.js"
Cohesion: 0.09
Nodes (28): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+20 more)

### Community 21 - "PlayerView.js"
Cohesion: 0.06
Nodes (47): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+39 more)

### Community 22 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 23 - "AvatarPreview.js"
Cohesion: 0.10
Nodes (24): warmModelTypes(), applyArmor(), buildHeldItem(), disposeHeldItem(), getTerrainMaterial(), placeInHand(), addGlint(), glintMaterial() (+16 more)

### Community 24 - "LucineGoal"
Cohesion: 0.06
Nodes (7): airBox(), GhastGoal, HoverGoal, LucineGoal, CloudGoal, hoverHeight(), PaperGoal

### Community 25 - "InventoryScreen"
Cohesion: 0.12
Nodes (8): countBookshelves(), beaconPyramid(), InventoryScreen, keepContents(), loadList(), same(), saveList(), stackSig()

### Community 26 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 27 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 28 - "stationAnimations.js"
Cohesion: 0.09
Nodes (20): tintHeldItem(), animatedStation(), _axis, bindStationAnimations(), boxesOf(), buffer(), center(), DIR (+12 more)

### Community 29 - "citadelle.js"
Cohesion: 0.15
Nodes (38): int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony() (+30 more)

### Community 30 - "voltite-machines.js"
Cohesion: 0.08
Nodes (36): lookFacing(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), comparatorOutput(), containerAt() (+28 more)

### Community 31 - "nature.test.js"
Cohesion: 0.08
Nodes (31): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+23 more)

### Community 32 - "simulation.test.js"
Cohesion: 0.06
Nodes (35): isMoist(), trample(), useBlock(), BLOCKED, DEFAULT_SIM_DISTANCE, DX, DZ, FLUID (+27 more)

### Community 33 - "creatures-lot6d.test.js"
Cohesion: 0.09
Nodes (37): findGround(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+29 more)

### Community 34 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+26 more)

### Community 35 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 36 - "obtention.test.js"
Cohesion: 0.07
Nodes (25): SHEEP_COLORS, isShearable(), ENCHANTMENTS, randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH (+17 more)

### Community 37 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 38 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 39 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 40 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 41 - "ai-merveilles.js"
Cohesion: 0.08
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+14 more)

### Community 42 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 43 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 44 - "World"
Cohesion: 0.13
Nodes (10): equalBytes(), World, flatWorld(), makeWorld(), makeField(), makeWorld(), makeWorld(), place() (+2 more)

### Community 45 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes() (+9 more)

### Community 46 - "structures/index.js"
Cohesion: 0.11
Nodes (30): GRAD3, mulberry32(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, nearVillage(), planQuarry() (+22 more)

### Community 47 - "Menus.js"
Cohesion: 0.11
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+12 more)

### Community 48 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 49 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 50 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 51 - "categories.js"
Cohesion: 0.08
Nodes (23): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+15 more)

### Community 52 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 53 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 54 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 55 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 56 - "PlayerView"
Cohesion: 0.14
Nodes (9): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), holdTremble(), releaseFollow() (+1 more)

### Community 57 - "NetherGenerator"
Cohesion: 0.14
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 58 - "Vehicle.js"
Cohesion: 0.10
Nodes (14): IS_WATER, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 59 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 60 - "balise.test.js"
Cohesion: 0.16
Nodes (24): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+16 more)

### Community 61 - "fire.js"
Cohesion: 0.15
Nodes (23): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 63 - "FugitiveGoal"
Cohesion: 0.11
Nodes (4): AvoidPlayerGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 64 - "InventoryScreen.js"
Cohesion: 0.14
Nodes (21): MAX_LEVEL, PAYMENTS, POWERS, SECONDARY, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+13 more)

### Community 65 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 66 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 67 - "NetherGenerator.js"
Cohesion: 0.10
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 68 - "blocs.js"
Cohesion: 0.13
Nodes (21): currentWorld(), absorbWater(), axeResult(), chainBox(), def(), isWater(), N6, PHARE_BASE (+13 more)

### Community 69 - "fonctionnels.js"
Cohesion: 0.11
Nodes (15): addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held() (+7 more)

### Community 70 - "WorldStorage.js"
Cohesion: 0.16
Nodes (12): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+4 more)

### Community 71 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 72 - "offline.js"
Cohesion: 0.19
Nodes (17): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+9 more)

### Community 74 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 75 - "TerrainGenerator"
Cohesion: 0.15
Nodes (7): smooth(), spline(), TerrainGenerator, touchesAir(), triangular(), generator(), chunk()

### Community 76 - "Blokara"
Cohesion: 0.09
Nodes (21): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+13 more)

### Community 77 - "EliseGenerator.js"
Cohesion: 0.10
Nodes (20): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+12 more)

### Community 78 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 79 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 80 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 81 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 82 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 83 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 84 - "Fireball"
Cohesion: 0.13
Nodes (3): aimArrow(), Arrow, Fireball

### Community 86 - "buildChunkMesh"
Cohesion: 0.21
Nodes (20): meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh(), cornerLight() (+12 more)

### Community 87 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 88 - "EliseGenerator"
Cohesion: 0.17
Nodes (3): EliseGenerator, hash3(), reader()

### Community 89 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 90 - "music.js"
Cohesion: 0.18
Nodes (18): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+10 more)

### Community 91 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 92 - "AchievementsView.js"
Cohesion: 0.16
Nodes (17): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, blockKey(), HAVE, isHostile(), achievementsHtml(), bricks() (+9 more)

### Community 93 - "iconURL"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 94 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 95 - "shellBoxes.js"
Cohesion: 0.18
Nodes (10): shellPixel(), bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd() (+2 more)

### Community 96 - "EliseCity.js"
Cohesion: 0.19
Nodes (18): AWNINGS, blockColumn(), boxColumn(), courtyard(), FACADES, FLOWERS, GLASS, haussBuilding() (+10 more)

### Community 97 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 98 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 99 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 100 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 101 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 103 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 104 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 105 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 106 - "blockAnimations.test.js"
Cohesion: 0.18
Nodes (14): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+6 more)

### Community 107 - "water.test.js"
Cohesion: 0.17
Nodes (10): rnd(), WaterfallFX, LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache (+2 more)

### Community 108 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 109 - "Vitals"
Cohesion: 0.23
Nodes (3): Vitals, makePlayer(), player()

### Community 110 - "particles.js"
Cohesion: 0.14
Nodes (5): bindParticleEvents(), DEFAULT_CAPACITY, hexRgb(), mobMid(), ParticlePool

### Community 112 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 114 - "leashes.js"
Cohesion: 0.18
Nodes (11): collarPoint(), drop(), holderPoint(), LEASH_SLACK, snapLeash(), tickLeashes(), KNOT, LeashRenderer (+3 more)

### Community 116 - "FLAG"
Cohesion: 0.24
Nodes (6): bindElytraFX(), ElytraFX, rnd(), SHELL, FLAG, SHAPE

### Community 118 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 119 - "heldItem.js"
Cohesion: 0.22
Nodes (13): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+5 more)

### Community 120 - "AchievementToast"
Cohesion: 0.32
Nodes (3): AchievementToast, pick(), rand()

### Community 121 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 122 - "BlockEntities"
Cohesion: 0.23
Nodes (6): BlockEntities, newBrewingStand(), setMachineBlockEntities(), makeWorld(), makeWorld(), makeWorld()

### Community 123 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 124 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 125 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 128 - "isLiquid"
Cohesion: 0.36
Nodes (3): rayBox(), raycastVoxels(), isLiquid()

### Community 134 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 141 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 142 - "armorModel.js"
Cohesion: 0.32
Nodes (7): ARMOR_SLOTS, buildWings(), grainTexture(), PIECES, setWings(), tintArmor(), wingTexture()

### Community 144 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 146 - "enchantFX.test.js"
Cohesion: 0.33
Nodes (6): removeGlint(), BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

### Community 148 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 149 - ".cityColumn"
Cohesion: 0.33
Nodes (5): districtOf(), floorDiv(), isBoulevard(), streetColumn(), plotsOf()

### Community 154 - "drawIcon"
Cohesion: 0.40
Nodes (4): drawIcon(), drawMask(), encodeIcons(), shade()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1459 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `EntityManager.js`, `getItem`, `behaviors.js`, `audio.test.js`, `blockTextures.js`, `species.js`, `events.js`, `TerrainGenerator.js`, `crafting.js`, `simulation-hooks.js`, `mesher.js`, `treeFall.js`, `voltite.js`, `items/icons.js`, `portalOpening.js`, `PlayerView.js`, `chestAnimations.js`, `models.js`, `mannequins.js`, `stationAnimations.js`, `citadelle.js`, `voltite-machines.js`, `nature.test.js`, `simulation.test.js`, `creatures-lot6d.test.js`, `blocks-behaviors.js`, `minimap.test.js`, `obtention.test.js`, `t`, `trees.js`, `ai-merveilles.js`, `workbenchAnimations.js`, `merveilles.js`, `categories.js`, `Vehicle.js`, `balise.test.js`, `fire.js`, `InventoryScreen.js`, `PoleSlideFX`, `NetherGenerator.js`, `blocs.js`, `fonctionnels.js`, `WorldStorage.js`, `illageois.js`, `AchievementsView.js`, `blockDecor.js`, `shellBoxes.js`, `pyramid.js`, `enchanting.js`, `morts-vivants.js`, `blockAnimations.test.js`, `particles.js`, `heldItem.js`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.016180904522613067 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `.itemArc`, `.jelly`, `audio.test.js`, `.lightAt`, `particles.js`, `enchantFX.test.js`, `portalOpening.js`, `.emitAmbient`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02840595697738555 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `Mob.js`, `EntityManager.js`, `getItem`, `behaviors.js`, `main.js`, `audio.test.js`, `species.js`, `events.js`, `TerrainGenerator.js`, `crafting.js`, `simulation-hooks.js`, `mesher.js`, `treeFall.js`, `voltite.js`, `enchantFX.test.js`, `portalOpening.js`, `citadelle.js`, `voltite-machines.js`, `nature.test.js`, `simulation.test.js`, `creatures-lot6d.test.js`, `blocks-behaviors.js`, `minimap.test.js`, `trees.js`, `structures/index.js`, `merveilles.js`, `asie.js`, `fire.js`, `NetherGenerator.js`, `blocs.js`, `EliseGenerator.js`, `illageois.js`, `enchantTable.js`, `EliseCity.js`, `pyramid.js`, `enchanting.js`, `morts-vivants.js`, `blockAnimations.test.js`, `water.test.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._