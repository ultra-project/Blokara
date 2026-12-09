# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 355 files · ~793,854 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5638 nodes · 16204 edges · 172 communities (140 shown, 32 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 754 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `85ff3e3f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- BLOCK
- EntityManager.js
- main.js
- synth.js
- withState
- survie.test.js
- three
- BLOCK_DEFS
- EntityManager
- blockTextures.js
- mesher.js
- crafting.js
- ParticleSystem
- Player
- items.js
- getItem
- behaviors.js
- structures/index.js
- treeFall.js
- balise.js
- EliseGenerator.js
- InventoryScreen
- bannerPatterns.js
- PlayerView.js
- portalOpening.js
- Keybinds
- items/icons.js
- ai-merveilles.js
- voltite.js
- noise
- blocks-behaviors.js
- StationAnimations
- chestAnimations.js
- models.js
- mannequins.js
- explosionFX.js
- Menus.js
- minimap.test.js
- discFX.js
- voltite-machines.js
- stations.js
- AvatarPreview.js
- citadelle.js
- trees.js
- Vehicle.js
- frissons.js
- nature.test.js
- introWater.js
- rgb
- workbenchAnimations.js
- rand
- creatures-lot6d.test.js
- heldItem.js
- merveilles.js
- t
- Hud.js
- asie.js
- TrialFX
- AudioEngine
- pages.yml
- FugitiveGoal
- AchievementsView.js
- World
- hash2D
- NetherGenerator
- Simulation
- Mob
- vnoise
- passage.js
- steps
- dynamite.test.js
- trident.js
- commerce.js
- enchanting.js
- fire.js
- PlayerView
- Blokara
- InventoryScreen.js
- Chunk
- PoleSlideFX
- Blast.js
- EnchantTables
- NetherGenerator.js
- EatGrassGoal
- attelage.js
- blocs.js
- fonctionnels.js
- stationAnimations.js
- LightEngine
- mul
- illageois.js
- Vitals
- BlockAnimations
- obtention.test.js
- blocks.js
- Fireball
- Weather
- flowerSprites.js
- Quality.js
- buildChunkMesh
- enchantTable.js
- initAudioAndParticles
- music.js
- Weather.js
- WeatherState
- package.json
- audio.test.js
- mobArmorModel.js
- headPainter
- retintAll
- gameplay/epreuves.js
- spritePixels
- shellBoxes.js
- morts-vivants.js
- trialFX.js
- portal.js
- attelage.test.js
- particles.js
- DayCycle.js
- BlockReader
- harness.js
- Achievements
- BookScreen
- Experience
- blockDecor.js
- ChunkWriter
- surroundings.js
- blockAnimations.test.js
- PassageFX
- mix
- VoicePool
- emitPower
- WorldStorage
- WeaponFX
- steps
- Throwables
- explosiveTexture.js
- Tutorial
- bardes.js
- faune.js
- weatherSounds.js
- initSurvival
- stationModels.js
- LucineGoal
- .simulate
- ItemEntity
- fishing.js
- Fishing
- ElytraFX
- MobArmorFX
- WorkerPool
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- FollowOwnerGoal
- TemptGoal
- sampleFace
- WaterfallFX
- enchantFX.test.js
- hexRgb
- ParticlePool
- trident-masse.test.js
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `noise()` - 128 edges
4. `withState()` - 128 edges
5. `EntityManager` - 127 edges
6. `bindSoundEvents()` - 124 edges
7. `BLOCK_DEFS` - 122 edges
8. `getItem()` - 119 edges
9. `envAD()` - 115 edges
10. `BLOCK` - 112 edges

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

## Communities (172 total, 32 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (65): airBox(), BarterGoal, BreedGoal, ChaseGoal, CounselGoal, ExplodeGoal, floorBelow(), FollowParentGoal (+57 more)

### Community 1 - "BLOCK"
Cohesion: 0.05
Nodes (72): CONTAINER_TYPES, COPPER_AGE_CHANCE, findRecipe(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory() (+64 more)

### Community 2 - "EntityManager.js"
Cohesion: 0.03
Nodes (102): ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA, IS_WATER (+94 more)

### Community 3 - "main.js"
Cohesion: 0.02
Nodes (95): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+87 more)

### Community 4 - "synth.js"
Cohesion: 0.09
Nodes (103): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+95 more)

### Community 5 - "withState"
Cohesion: 0.03
Nodes (80): iconBoxes(), createWaterMaterial(), stateKeyOf(), withState(), blockIndex(), B, AMETHYST, BERRY_BIOMES (+72 more)

### Community 6 - "survie.test.js"
Cohesion: 0.04
Nodes (79): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), BAMBOO_SOILS (+71 more)

### Community 7 - "three"
Cohesion: 0.04
Nodes (75): three, canSaddle(), BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot() (+67 more)

### Community 8 - "BLOCK_DEFS"
Cohesion: 0.04
Nodes (60): events, listeners, RECIPES, BOOST_SECONDS, byKey, byKind, DEATH_SAVERS, lookedAtLiquid() (+52 more)

### Community 9 - "EntityManager"
Cohesion: 0.05
Nodes (13): findGround(), carryItems(), EntityManager, herdSize(), run(), run(), run(), run() (+5 more)

### Community 10 - "blockTextures.js"
Cohesion: 0.05
Nodes (74): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+66 more)

### Community 11 - "mesher.js"
Cohesion: 0.03
Nodes (79): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BEACON_CORE_VARIANT (+71 more)

### Community 12 - "crafting.js"
Cohesion: 0.03
Nodes (29): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+21 more)

### Community 14 - "Player"
Cohesion: 0.05
Nodes (13): breakTime(), ignoresWear(), stationOf(), itemKeyForBlock(), createCrack(), doubleChest(), Player, pointInBoxes() (+5 more)

### Community 15 - "items.js"
Cohesion: 0.04
Nodes (43): EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), ALIASES, CommandError, COMMANDS, coord() (+35 more)

### Community 16 - "getItem"
Cohesion: 0.05
Nodes (56): fellTree(), harvestDrops(), canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage() (+48 more)

### Community 17 - "behaviors.js"
Cohesion: 0.04
Nodes (47): boxes(), consume(), def(), drop(), face6(), held(), paintingMotif(), showcase() (+39 more)

### Community 18 - "structures/index.js"
Cohesion: 0.07
Nodes (55): GRAD3, mulberry32(), int(), LOOSE, regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS (+47 more)

### Community 19 - "treeFall.js"
Cohesion: 0.06
Nodes (30): findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH (+22 more)

### Community 20 - "balise.js"
Cohesion: 0.06
Nodes (44): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+36 more)

### Community 21 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (54): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, DISTRICTS, FACADES (+46 more)

### Community 22 - "InventoryScreen"
Cohesion: 0.09
Nodes (15): canBrew(), sameExtra(), stackExtra(), fitsSlot(), beaconPyramid(), escapeHtml(), InventoryScreen, itemName() (+7 more)

### Community 23 - "bannerPatterns.js"
Cohesion: 0.07
Nodes (37): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+29 more)

### Community 24 - "PlayerView.js"
Cohesion: 0.06
Nodes (50): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+42 more)

### Community 25 - "portalOpening.js"
Cohesion: 0.09
Nodes (27): bigExplosionSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalFlameSound(), PORTAL_TYPES (+19 more)

### Community 26 - "Keybinds"
Cohesion: 0.06
Nodes (23): lang, nav, ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load() (+15 more)

### Community 27 - "items/icons.js"
Cohesion: 0.07
Nodes (54): BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+46 more)

### Community 28 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (26): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+18 more)

### Community 29 - "voltite.js"
Cohesion: 0.08
Nodes (49): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+41 more)

### Community 30 - "noise"
Cohesion: 0.10
Nodes (48): caveWhisper(), breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound() (+40 more)

### Community 31 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (41): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+33 more)

### Community 32 - "StationAnimations"
Cohesion: 0.11
Nodes (8): animatedStation(), boxesOf(), center(), ease(), heatColor(), StationAnimations, stationFrame(), hammerAngle()

### Community 33 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 34 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+35 more)

### Community 35 - "mannequins.js"
Cohesion: 0.10
Nodes (18): POSES, tintArmor(), bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic() (+10 more)

### Community 36 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 37 - "Menus.js"
Cohesion: 0.08
Nodes (21): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+13 more)

### Community 38 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 39 - "discFX.js"
Cohesion: 0.08
Nodes (26): MOODS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS (+18 more)

### Community 40 - "voltite-machines.js"
Cohesion: 0.08
Nodes (35): lookFacing(), addToCampfire(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), comparatorOutput() (+27 more)

### Community 41 - "stations.js"
Cohesion: 0.08
Nodes (34): ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), dyeOf(), grindstoneResult(), isSmithingTemplate() (+26 more)

### Community 42 - "AvatarPreview.js"
Cohesion: 0.11
Nodes (20): warmModelTypes(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), uniforms, guardShaders() (+12 more)

### Community 43 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 44 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 45 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 46 - "frissons.js"
Cohesion: 0.12
Nodes (25): BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf(), FACING_COS (+17 more)

### Community 47 - "nature.test.js"
Cohesion: 0.08
Nodes (26): berryHarvest(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), sameBase() (+18 more)

### Community 48 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 49 - "rgb"
Cohesion: 0.10
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+28 more)

### Community 50 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (17): disposeHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+9 more)

### Community 51 - "rand"
Cohesion: 0.13
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), cricketSound(), dripSound(), fireSound(), lavaSound() (+20 more)

### Community 52 - "creatures-lot6d.test.js"
Cohesion: 0.09
Nodes (32): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), specialTick(), teleportAway() (+24 more)

### Community 53 - "heldItem.js"
Cohesion: 0.08
Nodes (31): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock(), faceTexture() (+23 more)

### Community 54 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 55 - "t"
Cohesion: 0.09
Nodes (14): NAME_CHARS, LEVEL_KEYS, blockName(), t(), debugLines(), NameTagEditor, SIGN_CHARS, SIGN_LINES (+6 more)

### Community 56 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 57 - "asie.js"
Cohesion: 0.09
Nodes (29): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+21 more)

### Community 59 - "AudioEngine"
Cohesion: 0.09
Nodes (11): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), CATEGORIES, clamp01() (+3 more)

### Community 60 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 61 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 62 - "AchievementsView.js"
Cohesion: 0.13
Nodes (18): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), AchievementToast, bricks(), cardHtml() (+10 more)

### Community 63 - "World"
Cohesion: 0.12
Nodes (6): isSolid(), equalBytes(), World, makeField(), place(), place()

### Community 64 - "hash2D"
Cohesion: 0.13
Nodes (6): districtOf(), EliseGenerator, hash3(), textPixel(), textWidth(), hash2D()

### Community 65 - "NetherGenerator"
Cohesion: 0.14
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 66 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 68 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+20 more)

### Community 69 - "passage.js"
Cohesion: 0.13
Nodes (24): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+16 more)

### Community 70 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 71 - "dynamite.test.js"
Cohesion: 0.10
Nodes (13): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), PrimedDynamite (+5 more)

### Community 72 - "trident.js"
Cohesion: 0.12
Nodes (21): ENTITY_RENDERERS, attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 73 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 74 - "enchanting.js"
Cohesion: 0.15
Nodes (22): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+14 more)

### Community 75 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 76 - "PlayerView"
Cohesion: 0.18
Nodes (5): ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 77 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 78 - "InventoryScreen.js"
Cohesion: 0.19
Nodes (20): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), BUNDLE_CAPACITY (+12 more)

### Community 79 - "Chunk"
Cohesion: 0.18
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 80 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 81 - "Blast.js"
Cohesion: 0.14
Nodes (14): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+6 more)

### Community 82 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 83 - "NetherGenerator.js"
Cohesion: 0.11
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 84 - "EatGrassGoal"
Cohesion: 0.10
Nodes (3): EatGrassGoal, FollowPartnerGoal, StriderGoal

### Community 85 - "attelage.js"
Cohesion: 0.14
Nodes (17): ENTITY_TICKERS, MOB_INTERACTIONS, canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint() (+9 more)

### Community 86 - "blocs.js"
Cohesion: 0.14
Nodes (19): currentWorld(), absorbWater(), axeResult(), chainBox(), def(), isWater(), N6, PHARE_BASE (+11 more)

### Community 87 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held(), heldItem() (+6 more)

### Community 89 - "stationAnimations.js"
Cohesion: 0.11
Nodes (20): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+12 more)

### Community 90 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 91 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 92 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 93 - "Vitals"
Cohesion: 0.15
Nodes (3): Vitals, makePlayer(), player()

### Community 94 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 95 - "obtention.test.js"
Cohesion: 0.10
Nodes (17): VERDICT, SHEEP_COLORS, isShearable(), ENCHANTMENTS, TRIAL_REWARDS, TRIAL_REWARDS_FUNESTE, VAULT_LOOT, VAULT_LOOT_FUNESTE (+9 more)

### Community 96 - "blocks.js"
Cohesion: 0.19
Nodes (12): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS, blockFromStateKey() (+4 more)

### Community 97 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 99 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 100 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 101 - "buildChunkMesh"
Cohesion: 0.20
Nodes (21): terrainGeometry(), meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh() (+13 more)

### Community 102 - "enchantTable.js"
Cohesion: 0.22
Nodes (20): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+12 more)

### Community 103 - "initAudioAndParticles"
Cohesion: 0.17
Nodes (5): initAudioAndParticles(), safeLocalStorage(), createMusicBus(), MusicDirector, setPannerPosition()

### Community 104 - "music.js"
Cohesion: 0.17
Nodes (19): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), nearestIndex(), pad() (+11 more)

### Community 105 - "Weather.js"
Cohesion: 0.17
Nodes (14): SOUND_SPEED, DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE, SNOWY, WEATHER_STATES (+6 more)

### Community 106 - "WeatherState"
Cohesion: 0.11
Nodes (6): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), run()

### Community 107 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 108 - "audio.test.js"
Cohesion: 0.13
Nodes (11): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), KNOWN_VOICES (+3 more)

### Community 109 - "mobArmorModel.js"
Cohesion: 0.17
Nodes (17): buildPieces(), clamp(), crackedScale(), disposeArmor(), disposePieces(), hashN(), HORSE_PIECES, lookOf() (+9 more)

### Community 110 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 111 - "retintAll"
Cohesion: 0.16
Nodes (19): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lepisme(), lum(), mite_ombre() (+11 more)

### Community 112 - "gameplay/epreuves.js"
Cohesion: 0.19
Nodes (17): defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE, rollTable(), setTrialState() (+9 more)

### Community 113 - "spritePixels"
Cohesion: 0.27
Nodes (13): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, railImage() (+5 more)

### Community 114 - "shellBoxes.js"
Cohesion: 0.18
Nodes (10): shellPixel(), bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd() (+2 more)

### Community 115 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 116 - "trialFX.js"
Cohesion: 0.13
Nodes (13): CRYSTAL, PASSAGE, MASKS_OBJETS, SHERD_MOTIFS, bindPassageFX(), orbGeometry(), TINTS, bindTrialFX() (+5 more)

### Community 117 - "portal.js"
Cohesion: 0.20
Nodes (17): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+9 more)

### Community 118 - "attelage.test.js"
Cohesion: 0.19
Nodes (15): arrowPayload(), arrowSlot(), BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, CROSSBOW_LOAD, fire() (+7 more)

### Community 119 - "particles.js"
Cohesion: 0.16
Nodes (14): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+6 more)

### Community 120 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 122 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 123 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 124 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 125 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 126 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 128 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 129 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 131 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 134 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 135 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 137 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 138 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 139 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 141 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 142 - "faune.js"
Cohesion: 0.23
Nodes (11): biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose(), PUFF_HOLD, PUFF_RANGE (+3 more)

### Community 143 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 144 - "initSurvival"
Cohesion: 0.24
Nodes (4): setFishing(), initSurvival(), orbTexture(), XpOrbs

### Community 145 - "stationModels.js"
Cohesion: 0.25
Nodes (9): drawStationIcon(), stationPixel(), pushStation(), LYRETTE_CONN, STATION_MODELS, STATION_VARIANT, stationEndsX(), stationOffset() (+1 more)

### Community 148 - "ItemEntity"
Cohesion: 0.29
Nodes (3): ItemEntity, round2(), tintHeldItem()

### Community 149 - "fishing.js"
Cohesion: 0.27
Nodes (9): randomBook(), BITE_WINDOW, catchCategory(), FISH, JUNK, MAX_LINE, pick(), rollCatch() (+1 more)

### Community 150 - "Fishing"
Cohesion: 0.27
Nodes (3): biteDelay(), Fishing, isWaterNum()

### Community 157 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 161 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 163 - "enchantFX.test.js"
Cohesion: 0.33
Nodes (6): removeGlint(), BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1645 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `BLOCK`, `EntityManager.js`, `blockAnimations.test.js`, `withState`, `survie.test.js`, `blockTextures.js`, `mesher.js`, `crafting.js`, `items.js`, `getItem`, `behaviors.js`, `structures/index.js`, `treeFall.js`, `balise.js`, `fishing.js`, `bannerPatterns.js`, `PlayerView.js`, `portalOpening.js`, `Keybinds`, `items/icons.js`, `ai-merveilles.js`, `voltite.js`, `blocks-behaviors.js`, `chestAnimations.js`, `models.js`, `mannequins.js`, `minimap.test.js`, `voltite-machines.js`, `stations.js`, `citadelle.js`, `trees.js`, `Vehicle.js`, `nature.test.js`, `workbenchAnimations.js`, `rand`, `creatures-lot6d.test.js`, `heldItem.js`, `merveilles.js`, `AchievementsView.js`, `passage.js`, `dynamite.test.js`, `enchanting.js`, `fire.js`, `InventoryScreen.js`, `PoleSlideFX`, `Blast.js`, `NetherGenerator.js`, `attelage.js`, `blocs.js`, `fonctionnels.js`, `stationAnimations.js`, `illageois.js`, `obtention.test.js`, `blocks.js`, `Weather.js`, `audio.test.js`, `gameplay/epreuves.js`, `shellBoxes.js`, `morts-vivants.js`, `trialFX.js`, `portal.js`, `particles.js`, `blockDecor.js`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.015257552705933493 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `blockAnimations.test.js`, `EntityManager.js`, `main.js`, `withState`, `survie.test.js`, `three`, `BLOCK_DEFS`, `mesher.js`, `crafting.js`, `items.js`, `getItem`, `behaviors.js`, `structures/index.js`, `treeFall.js`, `EliseGenerator.js`, `portalOpening.js`, `voltite.js`, `blocks-behaviors.js`, `enchantFX.test.js`, `minimap.test.js`, `voltite-machines.js`, `citadelle.js`, `trees.js`, `nature.test.js`, `creatures-lot6d.test.js`, `merveilles.js`, `asie.js`, `passage.js`, `dynamite.test.js`, `enchanting.js`, `fire.js`, `Blast.js`, `NetherGenerator.js`, `blocs.js`, `illageois.js`, `blocks.js`, `enchantTable.js`, `Weather.js`, `audio.test.js`, `morts-vivants.js`, `portal.js`, `attelage.test.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.048502642395772164 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `Mob.js`, `BLOCK`, `EntityManager.js`, `main.js`, `blockAnimations.test.js`, `survie.test.js`, `BLOCK_DEFS`, `blockTextures.js`, `crafting.js`, `items.js`, `getItem`, `behaviors.js`, `treeFall.js`, `balise.js`, `fishing.js`, `bannerPatterns.js`, `PlayerView.js`, `portalOpening.js`, `PostFX`, `blocks-behaviors.js`, `chestAnimations.js`, `models.js`, `mannequins.js`, `explosionFX.js`, `enchantFX.test.js`, `trident-masse.test.js`, `discFX.js`, `stations.js`, `AvatarPreview.js`, `frissons.js`, `workbenchAnimations.js`, `rand`, `creatures-lot6d.test.js`, `heldItem.js`, `dynamite.test.js`, `trident.js`, `PoleSlideFX`, `attelage.js`, `stationAnimations.js`, `enchantTable.js`, `Weather.js`, `package.json`, `mobArmorModel.js`, `shellBoxes.js`, `trialFX.js`, `attelage.test.js`, `particles.js`, `DayCycle.js`, `harness.js`, `blockDecor.js`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._