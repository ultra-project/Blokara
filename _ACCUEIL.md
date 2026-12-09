# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 306 files · ~658,362 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4798 nodes · 13706 edges · 169 communities (131 shown, 38 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 683 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `59d25747`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EntityManager.js
- getItem
- three
- BLOCK_DEFS
- synth.js
- main.js
- withState
- audio.test.js
- ParticleSystem
- blocks.js
- treeFall.js
- mesher.js
- trees.js
- portalOpening.js
- voltite.js
- EntityManager
- TerrainGenerator.js
- Mob.js
- items/icons.js
- Mob
- behaviors.js
- blockIndex
- Menus.js
- AchievementsView.js
- Keybinds
- hash2D
- models.js
- InventoryScreen
- blocks-behaviors.js
- mobilier.js
- AvatarPreview.js
- citadelle.js
- ai.js
- minimap.test.js
- buildGoals
- enchanting.js
- blockAnimations.test.js
- Goal
- vnoise
- workbenchAnimations.js
- introWater.js
- ai-merveilles.js
- rgb
- t
- voltite-machines.js
- merveilles.js
- Player
- asie.test.js
- Simulation
- pages.yml
- explosionFX.js
- PlayerView
- transport.test.js
- music.js
- simulation-hooks.js
- balise.test.js
- world.test.js
- ChunkWriter
- steps
- Mannequins
- commerce.js
- fire.js
- Hud.js
- chestAnimations.js
- features/vegetation.js
- Vehicle
- InventoryScreen.js
- commands.js
- PoleSlideFX
- Blokara
- findGround
- .tick
- profondeurs.js
- EnchantTables
- LightEngine
- offline.js
- fonctionnels.js
- PlayerView.js
- Quality.js
- spritePixels
- EliseGenerator.js
- enchantFX.test.js
- mul
- illageois.js
- BeaconBeams
- portal.js
- Experience
- flowerSprites.js
- weaponAnim.js
- ChestAnimations
- Options.js
- attelage.js
- particles.js
- TerrainMaterial.js
- enchantTable.js
- EliseGenerator
- package.json
- Fireball
- headPainter
- blocs.js
- icon
- EliseCity.js
- morts-vivants.js
- DayCycle.js
- shellBoxes.js
- AvoidPlayerGoal
- harness.js
- BookScreen
- sleep.js
- Vitals
- blockDecor.js
- BlockReader
- faune.js
- mannequins.js
- mix
- isLiquid
- buildChunkMesh
- FugitiveGoal
- surroundings.js
- survival.js
- heldItem.js
- steps
- .damage
- Throwables
- glow
- mannequin.js
- .constructor
- dynamite.test.js
- bowModel.js
- elise-ville.test.js
- LucineGoal
- FletriGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- CloudGoal
- Body
- PostFX
- water.test.js
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- BlockEntities
- isSolid
- SleepController
- XpOrbs
- BreedGoal
- IdleLookGoal
- Atlas
- Preparation
- WaterfallFX
- enchantFX.js
- .cityColumn
- .landmarkColumn
- CounselGoal
- FollowParentGoal
- hexRgb
- ParticlePool
- .updateTarget
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `withState()` - 112 edges
5. `rnd()` - 111 edges
6. `BLOCK_DEFS` - 107 edges
7. `getItem()` - 104 edges
8. `BLOCK` - 101 edges
9. `noise()` - 96 edges
10. `bindSoundEvents()` - 95 edges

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

## Communities (169 total, 38 thin omitted)

### Community 0 - "EntityManager.js"
Cohesion: 0.03
Nodes (117): aimArrow(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA (+109 more)

### Community 1 - "getItem"
Cohesion: 0.03
Nodes (74): directionText(), CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+66 more)

### Community 2 - "three"
Cohesion: 0.04
Nodes (89): three, canSaddle(), BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot() (+81 more)

### Community 3 - "BLOCK_DEFS"
Cohesion: 0.05
Nodes (69): CONTAINER_TYPES, findRecipe(), blockDef(), FUNCTIONAL, itemCategory(), MECHANISM_MODELS, MECHANISMS, MINERAL (+61 more)

### Community 4 - "synth.js"
Cohesion: 0.10
Nodes (109): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, beaconActivateSound() (+101 more)

### Community 5 - "main.js"
Cohesion: 0.02
Nodes (91): removeAchievements(), findNearbyPortal(), findPortalSite(), portalTypeOf(), achievements, achToast, beaconBeams, BIOME_NAMES (+83 more)

### Community 6 - "withState"
Cohesion: 0.05
Nodes (81): stateKeyOf(), withState(), decorateDeep(), mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple() (+73 more)

### Community 7 - "audio.test.js"
Cohesion: 0.04
Nodes (36): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+28 more)

### Community 9 - "blocks.js"
Cohesion: 0.05
Nodes (49): events, listeners, randomBook(), BITE_WINDOW, catchCategory(), FISH, JUNK, MAX_LINE (+41 more)

### Community 10 - "treeFall.js"
Cohesion: 0.06
Nodes (35): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+27 more)

### Community 11 - "mesher.js"
Cohesion: 0.04
Nodes (65): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BEACON_CORE_VARIANT (+57 more)

### Community 12 - "trees.js"
Cohesion: 0.07
Nodes (55): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), isSoil(), placeTrees() (+47 more)

### Community 13 - "portalOpening.js"
Cohesion: 0.08
Nodes (30): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+22 more)

### Community 14 - "voltite.js"
Cohesion: 0.08
Nodes (57): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+49 more)

### Community 15 - "EntityManager"
Cohesion: 0.05
Nodes (10): EntityManager, rayBox(), makeManager(), makeManager(), makeManager(), seeded(), makeManager(), makeManager() (+2 more)

### Community 16 - "TerrainGenerator.js"
Cohesion: 0.06
Nodes (39): B, BIOME_NAMES_FR, BIOMES, decorateSulfur(), AQUIFER_CELL, aquiferAt(), blockIndexOffset, cavernBoost() (+31 more)

### Community 17 - "Mob.js"
Cohesion: 0.05
Nodes (27): ChaseGoal, ExplodeGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN, isWatched() (+19 more)

### Community 18 - "items/icons.js"
Cohesion: 0.07
Nodes (55): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+47 more)

### Community 19 - "Mob"
Cohesion: 0.06
Nodes (6): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, sizesOf()

### Community 20 - "behaviors.js"
Cohesion: 0.05
Nodes (39): CROPS, isMature(), blockBroken(), breaks, collisionCache, lookup(), neighborChanged(), neighbors (+31 more)

### Community 21 - "blockIndex"
Cohesion: 0.10
Nodes (20): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), equalBytes(), World (+12 more)

### Community 22 - "Menus.js"
Cohesion: 0.07
Nodes (27): showPause(), clockText(), decorate(), ago(), controlsHtml(), creditsHtml(), escapeHtml(), groups() (+19 more)

### Community 23 - "AchievementsView.js"
Cohesion: 0.08
Nodes (21): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+13 more)

### Community 24 - "Keybinds"
Cohesion: 0.08
Nodes (13): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+5 more)

### Community 25 - "hash2D"
Cohesion: 0.09
Nodes (17): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+9 more)

### Community 26 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 27 - "InventoryScreen"
Cohesion: 0.12
Nodes (6): InventoryScreen, keepContents(), loadList(), same(), saveList(), stackSig()

### Community 28 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 29 - "mobilier.js"
Cohesion: 0.06
Nodes (33): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+25 more)

### Community 30 - "AvatarPreview.js"
Cohesion: 0.10
Nodes (21): warmModelTypes(), ARMOR_SLOTS, applyArmor(), grainTexture(), PIECES, buildHeldItem(), disposeHeldItem(), placeInHand() (+13 more)

### Community 31 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 32 - "ai.js"
Cohesion: 0.07
Nodes (10): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, GhastGoal, HoverGoal, SwoopGoal, LOOK (+2 more)

### Community 33 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 34 - "buildGoals"
Cohesion: 0.06
Nodes (13): BarterGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN, VexGoal (+5 more)

### Community 35 - "enchanting.js"
Cohesion: 0.11
Nodes (33): matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants() (+25 more)

### Community 36 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 37 - "Goal"
Cohesion: 0.06
Nodes (6): Goal, SulfurGoal, SeekShadeGoal, SitGoal, StriderGoal, WanderGoal

### Community 38 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 39 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (18): tintHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle() (+10 more)

### Community 40 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 41 - "ai-merveilles.js"
Cohesion: 0.08
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+14 more)

### Community 42 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 43 - "t"
Cohesion: 0.09
Nodes (15): NAME_CHARS, LEVEL_KEYS, lang, LANGS, nav, t(), NameTagEditor, SIGN_CHARS (+7 more)

### Community 44 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 45 - "merveilles.js"
Cohesion: 0.08
Nodes (32): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+24 more)

### Community 47 - "asie.test.js"
Cohesion: 0.08
Nodes (23): MAX_BAMBOO_HEIGHT, BLOCK_STYLE, SEA_LEVEL, LOOT_TABLES, at(), cache, census(), chunk() (+15 more)

### Community 48 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 49 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 50 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 51 - "PlayerView"
Cohesion: 0.14
Nodes (10): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), holdTremble() (+2 more)

### Community 52 - "transport.test.js"
Cohesion: 0.11
Nodes (22): TICK, useItem(), arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire() (+14 more)

### Community 53 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 54 - "simulation-hooks.js"
Cohesion: 0.09
Nodes (23): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), context, dropsOf() (+15 more)

### Community 55 - "balise.test.js"
Cohesion: 0.15
Nodes (25): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+17 more)

### Community 56 - "world.test.js"
Cohesion: 0.14
Nodes (13): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+5 more)

### Community 57 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 58 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 59 - "Mannequins"
Cohesion: 0.18
Nodes (4): isMannequin(), Mannequins, mix(), rnd()

### Community 60 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 61 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 62 - "Hud.js"
Cohesion: 0.10
Nodes (9): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+1 more)

### Community 63 - "chestAnimations.js"
Cohesion: 0.11
Nodes (22): _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR, geometryFrom() (+14 more)

### Community 64 - "features/vegetation.js"
Cohesion: 0.08
Nodes (24): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), FANS (+16 more)

### Community 65 - "Vehicle"
Cohesion: 0.12
Nodes (5): clamp(), railHeight(), railUp(), Vehicle, wrap()

### Community 66 - "InventoryScreen.js"
Cohesion: 0.15
Nodes (22): MAX_LEVEL, PAYMENTS, POWERS, SECONDARY, countBookshelves(), BUNDLE_CAPACITY, bundleFill(), bundleWeight() (+14 more)

### Community 67 - "commands.js"
Cohesion: 0.11
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 68 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 69 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 71 - ".tick"
Cohesion: 0.09
Nodes (11): carryItems(), PrimedDynamite, run(), run(), run(), ticks(), run(), run() (+3 more)

### Community 72 - "profondeurs.js"
Cohesion: 0.11
Nodes (23): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, clearShots(), crumble(), LEVITATION_SECONDS, MITE_CHANCE (+15 more)

### Community 73 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 74 - "LightEngine"
Cohesion: 0.15
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 75 - "offline.js"
Cohesion: 0.19
Nodes (17): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+9 more)

### Community 76 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem() (+6 more)

### Community 77 - "PlayerView.js"
Cohesion: 0.09
Nodes (22): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+14 more)

### Community 78 - "Quality.js"
Cohesion: 0.16
Nodes (15): blockName(), applyQuality(), applyRenderDistance(), debugLines(), options, qualityLevel(), detectLevel(), levelById() (+7 more)

### Community 79 - "spritePixels"
Cohesion: 0.20
Nodes (17): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+9 more)

### Community 81 - "EliseGenerator.js"
Cohesion: 0.10
Nodes (20): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+12 more)

### Community 82 - "enchantFX.test.js"
Cohesion: 0.14
Nodes (13): ItemEntity, round2(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), removeGlint(), uniforms (+5 more)

### Community 83 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 84 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 85 - "BeaconBeams"
Cohesion: 0.21
Nodes (5): BeaconBeams, beamMaterial(), easeIn(), frameMaterial(), rnd()

### Community 86 - "portal.js"
Cohesion: 0.15
Nodes (19): igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildPortal(), buildPortalInner(), fillFrame(), findFrame() (+11 more)

### Community 87 - "Experience"
Cohesion: 0.15
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 88 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 89 - "weaponAnim.js"
Cohesion: 0.17
Nodes (15): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), Spring, SWING_KIND (+7 more)

### Community 90 - "ChestAnimations"
Cohesion: 0.17
Nodes (3): animatedContainer(), barrelFrame(), ChestAnimations

### Community 91 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 92 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 93 - "particles.js"
Cohesion: 0.13
Nodes (17): bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT, CUBE, easeOut(), FRAME (+9 more)

### Community 94 - "TerrainMaterial.js"
Cohesion: 0.14
Nodes (11): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+3 more)

### Community 95 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 96 - "EliseGenerator"
Cohesion: 0.17
Nodes (3): EliseGenerator, hash3(), reader()

### Community 97 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 99 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 100 - "blocs.js"
Cohesion: 0.17
Nodes (18): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+10 more)

### Community 101 - "icon"
Cohesion: 0.22
Nodes (12): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), itemsInCategory() (+4 more)

### Community 102 - "EliseCity.js"
Cohesion: 0.19
Nodes (18): AWNINGS, blockColumn(), boxColumn(), courtyard(), FACADES, FLOWERS, GLASS, haussBuilding() (+10 more)

### Community 103 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 104 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 105 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 106 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 107 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 108 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 109 - "sleep.js"
Cohesion: 0.15
Nodes (16): canSleepAt(), dayTicks(), MONSTER_RANGE, monsterNear(), nextMorning(), plantLight(), say(), useBed() (+8 more)

### Community 110 - "Vitals"
Cohesion: 0.21
Nodes (3): Vitals, makePlayer(), player()

### Community 111 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 113 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 114 - "mannequins.js"
Cohesion: 0.15
Nodes (13): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), OAK (+5 more)

### Community 115 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 116 - "isLiquid"
Cohesion: 0.21
Nodes (4): rayBox(), raycastVoxels(), isLiquid(), chestPartner()

### Community 117 - "buildChunkMesh"
Cohesion: 0.28
Nodes (15): meshOne(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt(), liquidCorner(), makeBuffer() (+7 more)

### Community 119 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 120 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 121 - "survival.js"
Cohesion: 0.24
Nodes (7): Fishing, setFishing(), drinkMessage(), setSimulationContext(), initSurvival(), mobXp(), oreXp()

### Community 122 - "heldItem.js"
Cohesion: 0.21
Nodes (13): iconBoxes(), iconCanvas(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), faceTexture() (+5 more)

### Community 123 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 125 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 126 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 127 - "mannequin.js"
Cohesion: 0.20
Nodes (8): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP

### Community 129 - "dynamite.test.js"
Cohesion: 0.27
Nodes (8): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), makeWorld(), seeded(), setup()

### Community 130 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 131 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 136 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 139 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 140 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 148 - "isSolid"
Cohesion: 0.29
Nodes (3): biteDelay(), isWaterNum(), isSolid()

### Community 153 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 156 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 157 - ".cityColumn"
Cohesion: 0.33
Nodes (5): districtOf(), floorDiv(), isBoulevard(), streetColumn(), plotsOf()

### Community 163 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1428 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `EntityManager.js`, `getItem`, `three`, `dynamite.test.js`, `withState`, `audio.test.js`, `blocks.js`, `treeFall.js`, `mesher.js`, `trees.js`, `portalOpening.js`, `voltite.js`, `TerrainGenerator.js`, `items/icons.js`, `behaviors.js`, `AchievementsView.js`, `hash2D`, `models.js`, `blocks-behaviors.js`, `mobilier.js`, `citadelle.js`, `minimap.test.js`, `enchanting.js`, `blockAnimations.test.js`, `workbenchAnimations.js`, `ai-merveilles.js`, `t`, `voltite-machines.js`, `merveilles.js`, `asie.test.js`, `transport.test.js`, `simulation-hooks.js`, `balise.test.js`, `world.test.js`, `fire.js`, `chestAnimations.js`, `features/vegetation.js`, `InventoryScreen.js`, `PoleSlideFX`, `profondeurs.js`, `fonctionnels.js`, `PlayerView.js`, `illageois.js`, `portal.js`, `attelage.js`, `particles.js`, `blocs.js`, `morts-vivants.js`, `shellBoxes.js`, `sleep.js`, `blockDecor.js`, `mannequins.js`, `heldItem.js`, `mannequin.js`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.029076838032061913 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK_DEFS` to `EntityManager.js`, `dynamite.test.js`, `getItem`, `three`, `elise-ville.test.js`, `main.js`, `withState`, `audio.test.js`, `blocks.js`, `treeFall.js`, `mesher.js`, `trees.js`, `portalOpening.js`, `voltite.js`, `water.test.js`, `TerrainGenerator.js`, `Mob.js`, `behaviors.js`, `hash2D`, `blocks-behaviors.js`, `citadelle.js`, `ai.js`, `minimap.test.js`, `enchanting.js`, `blockAnimations.test.js`, `voltite-machines.js`, `merveilles.js`, `asie.test.js`, `transport.test.js`, `simulation-hooks.js`, `world.test.js`, `fire.js`, `features/vegetation.js`, `profondeurs.js`, `EliseGenerator.js`, `enchantFX.test.js`, `illageois.js`, `portal.js`, `enchantTable.js`, `blocs.js`, `EliseCity.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.029829712272460365 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `hexRgb`, `ParticlePool`, `audio.test.js`, `.itemArc`, `.jelly`, `portalOpening.js`, `.lightAt`, `enchantFX.test.js`, `.emitAmbient`, `particles.js`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._