# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 301 files · ~647,633 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4709 nodes · 13421 edges · 162 communities (121 shown, 41 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 680 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7d430e86`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- withState
- survie.test.js
- synth.js
- BLOCK
- main.js
- audio.test.js
- EntityManager.js
- three
- EntityManager
- BLOCK_DEFS
- ParticleSystem
- Goal
- crafting.js
- treeFall.js
- TerrainGenerator.js
- blocks.js
- Vehicle.js
- mesher.js
- items/icons.js
- portalOpening.js
- structures/index.js
- behaviors.js
- AchievementsView.js
- Player.js
- getItem
- NetherGenerator.js
- ai.js
- LucineGoal
- models.js
- citadelle.js
- minimap.test.js
- voltite-machines.js
- blockAnimations.test.js
- obtention.test.js
- vnoise
- t
- Menus.js
- introWater.js
- features/vegetation.js
- trees.js
- ai-merveilles.js
- rgb
- workbenchAnimations.js
- InventoryScreen
- merveilles.js
- AvatarPreview.js
- weaponAnim.js
- Hud.js
- asie.js
- profondeurs.js
- Simulation
- pages.yml
- explosionFX.js
- voltite.js
- keybinds.js
- PlayerView
- InventoryScreen.js
- balise.js
- ChunkWriter
- steps
- chestAnimations.js
- World
- commerce.js
- fire.js
- PoleSlideFX
- Blokara
- blockIndex
- EliseCity.js
- EliseGenerator
- offline.js
- EliseGenerator.js
- PlayerView.js
- Player
- EnchantTables
- LightEngine
- mul
- illageois.js
- BeaconBeams
- music.js
- Fireball
- flowerSprites.js
- Quality.js
- ChestAnimations
- Options.js
- Mob
- def
- enchantTable.js
- package.json
- headPainter
- particles.js
- iconURL
- stations.js
- isSolid
- enchanting.js
- morts-vivants.js
- spritePixels
- TerrainMaterial.js
- DayCycle.js
- harness.js
- Experience
- blockDecor.js
- BlockReader
- faune.js
- commands.js
- BookScreen
- heldItem.js
- buildChunkMesh
- mix
- Keybinds
- surroundings.js
- leashes.js
- .damage
- WorldStorage
- steps
- Throwables
- glow
- .step
- player.test.js
- elise-ville.test.js
- FletriGoal
- ItemEntity
- emitPower
- FlyGoal
- GoHomeGoal
- CloudGoal
- PostFX
- Chat
- ItemPreview
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- .simulate
- TemptGoal
- computeBoxes
- .constructor
- Atlas
- enchantFX.test.js
- Preparation
- WaterfallFX
- enchantFX.js
- hexRgb
- ParticlePool
- Sheet
- .landmarkColumn
- CLAUDE.md
- graphify-hook.sh
- inputPower
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `rnd()` - 111 edges
5. `withState()` - 106 edges
6. `BLOCK` - 101 edges
7. `BLOCK_DEFS` - 101 edges
8. `getItem()` - 100 edges
9. `noise()` - 93 edges
10. `vnoise()` - 93 edges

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

## Communities (162 total, 41 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (48): BarterGoal, ChaseGoal, CounselGoal, ExplodeGoal, FollowParentGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN (+40 more)

### Community 1 - "withState"
Cohesion: 0.03
Nodes (87): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), currentWorld(), def() (+79 more)

### Community 2 - "survie.test.js"
Cohesion: 0.03
Nodes (84): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), setFishing() (+76 more)

### Community 3 - "synth.js"
Cohesion: 0.11
Nodes (106): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, beaconActivateSound() (+98 more)

### Community 4 - "BLOCK"
Cohesion: 0.05
Nodes (63): CONTAINER_TYPES, findRecipe(), MAX_BAMBOO_HEIGHT, blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory() (+55 more)

### Community 5 - "main.js"
Cohesion: 0.03
Nodes (86): removeAchievements(), findPortalSite(), portalTypeOf(), achievements, achToast, beaconBeams, BIOME_NAMES, blockAnims (+78 more)

### Community 6 - "audio.test.js"
Cohesion: 0.04
Nodes (40): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+32 more)

### Community 7 - "EntityManager.js"
Cohesion: 0.04
Nodes (82): supports(), directionText(), extraOf(), rayBox(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks() (+74 more)

### Community 8 - "three"
Cohesion: 0.05
Nodes (68): three, BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot(), animateModel() (+60 more)

### Community 9 - "EntityManager"
Cohesion: 0.05
Nodes (16): findGround(), EntityManager, herdSize(), run(), makeManager(), run(), makeManager(), makeManager() (+8 more)

### Community 10 - "BLOCK_DEFS"
Cohesion: 0.05
Nodes (59): events, listeners, absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater() (+51 more)

### Community 12 - "Goal"
Cohesion: 0.03
Nodes (12): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, BreedGoal, fleeFrom(), FugitiveGoal, Goal, IdleLookGoal (+4 more)

### Community 13 - "crafting.js"
Cohesion: 0.04
Nodes (24): VERDICT, BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+16 more)

### Community 14 - "treeFall.js"
Cohesion: 0.06
Nodes (33): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+25 more)

### Community 15 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (49): decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), AQUIFER_CELL, aquiferAt(), blockIndexOffset (+41 more)

### Community 16 - "blocks.js"
Cohesion: 0.05
Nodes (43): runCommand(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, decode(), rleDecode() (+35 more)

### Community 17 - "Vehicle.js"
Cohesion: 0.05
Nodes (24): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, BOAT_SPEED (+16 more)

### Community 18 - "mesher.js"
Cohesion: 0.04
Nodes (59): PATTERN, AO_LEVELS, aoTmp, AXIS, BARREL_AXIS, BEACON_CORE_VARIANT, BLOCK_BY_KEY_NUM, boxCache (+51 more)

### Community 19 - "items/icons.js"
Cohesion: 0.07
Nodes (56): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+48 more)

### Community 20 - "portalOpening.js"
Cohesion: 0.09
Nodes (28): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+20 more)

### Community 21 - "structures/index.js"
Cohesion: 0.08
Nodes (49): mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS (+41 more)

### Community 22 - "behaviors.js"
Cohesion: 0.06
Nodes (40): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), isAnyPortal(), isFillable(), lightByPlayer() (+32 more)

### Community 23 - "AchievementsView.js"
Cohesion: 0.07
Nodes (23): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+15 more)

### Community 24 - "Player.js"
Cohesion: 0.07
Nodes (38): armorEnchantReduction(), bonusDamage(), enchantLevel(), miningMultiplier(), BREW_SECONDS, brewResult(), canBrew(), DRINK_TIME (+30 more)

### Community 25 - "getItem"
Cohesion: 0.08
Nodes (30): canSaddle(), canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, clearSkulls(), hydrateTick() (+22 more)

### Community 26 - "NetherGenerator.js"
Cohesion: 0.08
Nodes (16): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+8 more)

### Community 27 - "ai.js"
Cohesion: 0.07
Nodes (30): FUGITIVE_REST, FUGITIVE_RUN, GoalSelector, heightOf(), SlimeGoal, widthOf(), ARROW_GRAVITY, ARROW_SPEED (+22 more)

### Community 28 - "LucineGoal"
Cohesion: 0.06
Nodes (7): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, PaperGoal

### Community 29 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 30 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 31 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 32 - "voltite-machines.js"
Cohesion: 0.09
Nodes (33): axisOf(), blockEntities(), COMPARATOR_READERS, comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+25 more)

### Community 33 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 34 - "obtention.test.js"
Cohesion: 0.07
Nodes (24): SHEEP_COLORS, isShearable(), ENCHANTMENTS, randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH (+16 more)

### Community 35 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 36 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 37 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 38 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 39 - "features/vegetation.js"
Cohesion: 0.06
Nodes (32): SEA_LEVEL, B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2 (+24 more)

### Community 40 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 41 - "ai-merveilles.js"
Cohesion: 0.08
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+14 more)

### Community 42 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 43 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes() (+9 more)

### Community 44 - "InventoryScreen"
Cohesion: 0.15
Nodes (4): InventoryScreen, loadList(), saveList(), stackSig()

### Community 45 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 46 - "AvatarPreview.js"
Cohesion: 0.13
Nodes (22): warmModelTypes(), buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted() (+14 more)

### Community 47 - "weaponAnim.js"
Cohesion: 0.12
Nodes (26): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+18 more)

### Community 48 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 49 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 50 - "profondeurs.js"
Cohesion: 0.09
Nodes (30): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+22 more)

### Community 51 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 52 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 53 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 54 - "voltite.js"
Cohesion: 0.07
Nodes (28): lookFacing(), toward(), toward(), AROUND, boxesOf(), BUTTON_TICKS, BUTTONS, buttonTicks() (+20 more)

### Community 55 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 56 - "PlayerView"
Cohesion: 0.15
Nodes (9): tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow() (+1 more)

### Community 57 - "InventoryScreen.js"
Cohesion: 0.14
Nodes (21): countBookshelves(), FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+13 more)

### Community 58 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 59 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 60 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 61 - "chestAnimations.js"
Cohesion: 0.11
Nodes (23): _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 62 - "World"
Cohesion: 0.15
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 63 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 64 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 65 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 66 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 67 - "blockIndex"
Cohesion: 0.22
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 68 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 69 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 70 - "offline.js"
Cohesion: 0.19
Nodes (17): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+9 more)

### Community 71 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 72 - "PlayerView.js"
Cohesion: 0.09
Nodes (22): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+14 more)

### Community 74 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 76 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 77 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 78 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 79 - "BeaconBeams"
Cohesion: 0.21
Nodes (5): BeaconBeams, beamMaterial(), easeIn(), frameMaterial(), rnd()

### Community 80 - "music.js"
Cohesion: 0.16
Nodes (20): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+12 more)

### Community 81 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 82 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 83 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 85 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 87 - "def"
Cohesion: 0.19
Nodes (20): breakWithDrops(), def(), extend(), forceSchedule(), instrumentOf(), movability(), moveBlocks(), pistonTick() (+12 more)

### Community 88 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 89 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 90 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 91 - "particles.js"
Cohesion: 0.13
Nodes (16): litBeacons(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT, CUBE, easeOut() (+8 more)

### Community 92 - "iconURL"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 93 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 94 - "isSolid"
Cohesion: 0.13
Nodes (10): orbTexture(), XpOrbs, isSolid(), st(), st(), keyAt(), key(), st() (+2 more)

### Community 95 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 96 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 97 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 98 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 99 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 100 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 101 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 102 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 104 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 105 - "commands.js"
Cohesion: 0.15
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+6 more)

### Community 106 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 107 - "heldItem.js"
Cohesion: 0.19
Nodes (15): iconBoxes(), iconCanvas(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock() (+7 more)

### Community 108 - "buildChunkMesh"
Cohesion: 0.26
Nodes (16): meshOne(), buildTreeMesh(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner() (+8 more)

### Community 109 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 112 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 113 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 115 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 116 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 117 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 118 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 119 - ".step"
Cohesion: 0.20
Nodes (3): hugPoint(), slideVelocity(), pointInBoxes()

### Community 120 - "player.test.js"
Cohesion: 0.24
Nodes (7): ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, tintArmor(), makePlayer(), platform()

### Community 121 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 124 - "emitPower"
Cohesion: 0.40
Nodes (10): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+2 more)

### Community 130 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 140 - "computeBoxes"
Cohesion: 0.32
Nodes (8): rot(), B(), computeBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox(), wirePointing()

### Community 141 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 143 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 146 - "enchantFX.test.js"
Cohesion: 0.33
Nodes (6): BURST_TIME, CHARGE_TIME, MAX_RIGS, poseEnchantBook(), fakeWorld(), setup()

### Community 149 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 158 - "inputPower"
Cohesion: 0.67
Nodes (3): doorTick(), inputPower(), bulbTick()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1407 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **41 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ParticleSystem` connect `ParticleSystem` to `.itemArc`, `.jelly`, `audio.test.js`, `.lightAt`, `.emitAmbient`, `enchantFX.test.js`, `portalOpening.js`, `hexRgb`, `ParticlePool`, `particles.js`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.023741935483870966 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `withState`, `survie.test.js`, `main.js`, `audio.test.js`, `EntityManager.js`, `three`, `BLOCK_DEFS`, `crafting.js`, `treeFall.js`, `TerrainGenerator.js`, `blocks.js`, `Vehicle.js`, `mesher.js`, `enchantFX.test.js`, `portalOpening.js`, `structures/index.js`, `behaviors.js`, `AchievementsView.js`, `Player.js`, `getItem`, `NetherGenerator.js`, `ai.js`, `citadelle.js`, `minimap.test.js`, `voltite-machines.js`, `blockAnimations.test.js`, `features/vegetation.js`, `trees.js`, `merveilles.js`, `asie.js`, `profondeurs.js`, `voltite.js`, `fire.js`, `EliseCity.js`, `EliseGenerator.js`, `illageois.js`, `enchantTable.js`, `enchanting.js`, `morts-vivants.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `withState` be split into smaller, more focused modules?**
  _Cohesion score 0.02972144475543116 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `withState`, `survie.test.js`, `BLOCK`, `audio.test.js`, `EntityManager.js`, `crafting.js`, `treeFall.js`, `TerrainGenerator.js`, `blocks.js`, `Vehicle.js`, `mesher.js`, `items/icons.js`, `portalOpening.js`, `structures/index.js`, `behaviors.js`, `AchievementsView.js`, `Player.js`, `getItem`, `NetherGenerator.js`, `ai.js`, `models.js`, `citadelle.js`, `minimap.test.js`, `voltite-machines.js`, `blockAnimations.test.js`, `obtention.test.js`, `t`, `features/vegetation.js`, `trees.js`, `ai-merveilles.js`, `workbenchAnimations.js`, `merveilles.js`, `profondeurs.js`, `voltite.js`, `balise.js`, `chestAnimations.js`, `fire.js`, `PoleSlideFX`, `PlayerView.js`, `illageois.js`, `particles.js`, `stations.js`, `enchanting.js`, `morts-vivants.js`, `blockDecor.js`, `heldItem.js`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._