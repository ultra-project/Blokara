# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 351 files · ~785,096 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5577 nodes · 16013 edges · 173 communities (140 shown, 33 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 753 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b7e7b185`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blocks.js
- synth.js
- getItem
- EntityManager
- Mob.js
- blocks-behaviors.js
- three
- ai.js
- mesher.js
- simulation-hooks.js
- TerrainGenerator.js
- events.js
- main.js
- audio.test.js
- EntityManager.js
- behaviors.js
- items/icons.js
- ParticleSystem
- constants.js
- treeFall.js
- chestAnimations.js
- withState
- blockTextures.js
- trees.js
- portalOpening.js
- LucineGoal
- ai-merveilles.js
- blockReader.js
- AchievementsView.js
- merveilles.js
- InventoryScreen
- models.js
- fonctionnels.js
- bannerPatterns.js
- minimap.test.js
- crafting.js
- discFX.js
- explosionFX.js
- voltite-machines.js
- citadelle.js
- StationAnimations
- Weather.js
- blockAnimations.test.js
- t
- workbenchAnimations.js
- introWater.js
- Blast.js
- rgb
- beaconBeams.js
- music.js
- AvatarPreview.js
- heldItem.js
- Hud.js
- Player
- PrimedDynamite.js
- Menus.js
- stationAnimations.js
- textures.test.js
- Simulation
- pages.yml
- FugitiveGoal
- Mob
- PlayerView
- asie.js
- frissons.js
- EliseGenerator
- NetherGenerator
- Vehicle.js
- stations.js
- TrialFX
- world.test.js
- vnoise
- light.test.js
- steps
- balise.js
- commands.js
- enchantTable.js
- Mannequins
- trident.js
- commerce.js
- particles.js
- filter
- enchanting.js
- InventoryScreen.js
- voltite.js
- PoleSlideFX
- PlayerView.js
- blockIndex
- EnchantTables
- Blokara
- EliseGenerator.js
- EliseCity.js
- World
- mul
- enchantLevel
- illageois.js
- profondeurs.js
- Weather
- Options.js
- Quality.js
- weaponAnim.js
- ItemEntity.js
- flowerSprites.js
- Vitals
- offline.js
- package.json
- mobArmorModel.js
- headPainter
- retintAll
- isSolid
- pyramides.test.js
- morts-vivants.js
- keybinds.js
- DayCycle.js
- shellBoxes.js
- harness.js
- def
- blockDecor.js
- ChunkWriter
- bardes.js
- Experience
- mix
- itemName
- Keybinds
- .constructor
- frame
- mannequins.js
- leashes.js
- TradeScreen.js
- emitPower
- BannerCloth
- WeaponFX
- steps
- elytres.js
- Throwables
- armorModel.js
- explosiveTexture.js
- Tutorial
- NetherGenerator.js
- elise-ville.test.js
- weatherSounds.js
- Fishing
- trialFX.js
- bowModel.js
- NetherStructures
- ElytraFX
- MobArmorFX
- WorkerPool
- FlyGoal
- GoHomeGoal
- ignite
- PostFX
- treePlacement.js
- FollowOwnerGoal
- FollowPartnerGoal
- sampleFace
- .think
- Screamer.js
- .render
- hexRgb
- ParticlePool
- Sheet
- Stats
- CLAUDE.md
- graphify-hook.sh
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `noise()` - 128 edges
4. `EntityManager` - 127 edges
5. `bindSoundEvents()` - 124 edges
6. `withState()` - 124 edges
7. `BLOCK_DEFS` - 119 edges
8. `getItem()` - 118 edges
9. `envAD()` - 115 edges
10. `rnd()` - 111 edges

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

## Communities (173 total, 33 thin omitted)

### Community 0 - "blocks.js"
Cohesion: 0.04
Nodes (82): CONTAINER_TYPES, findRecipe(), MAX_BAMBOO_HEIGHT, stationOf(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory() (+74 more)

### Community 1 - "synth.js"
Cohesion: 0.08
Nodes (140): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+132 more)

### Community 2 - "getItem"
Cohesion: 0.04
Nodes (66): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+58 more)

### Community 3 - "EntityManager"
Cohesion: 0.04
Nodes (24): directionText(), EntityManager, chainFuse(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize(), herdSize() (+16 more)

### Community 4 - "Mob.js"
Cohesion: 0.03
Nodes (48): Faune marine, Faune réelle, ChaseGoal, ExplodeGoal, GoalSelector, CAST_TICKS, ConjureGoal, FANG_COOLDOWN (+40 more)

### Community 5 - "blocks-behaviors.js"
Cohesion: 0.04
Nodes (80): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+72 more)

### Community 6 - "three"
Cohesion: 0.04
Nodes (70): three, canSaddle(), BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot() (+62 more)

### Community 7 - "ai.js"
Cohesion: 0.02
Nodes (18): BarterGoal, BreedGoal, CounselGoal, EatGrassGoal, FollowParentGoal, FUGITIVE_REST, FUGITIVE_RUN, Goal (+10 more)

### Community 8 - "mesher.js"
Cohesion: 0.03
Nodes (93): rot(), drawStationIcon(), stationPixel(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS (+85 more)

### Community 9 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (73): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), BAMBOO_SOILS (+65 more)

### Community 10 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (70): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+62 more)

### Community 11 - "events.js"
Cohesion: 0.04
Nodes (68): ENTITY_TICKERS, MOB_INTERACTIONS, climateOf(), events, listeners, canLeash(), consume(), creative() (+60 more)

### Community 12 - "main.js"
Cohesion: 0.02
Nodes (86): removeAchievements(), findPortalSite(), portalTypeOf(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES (+78 more)

### Community 13 - "audio.test.js"
Cohesion: 0.04
Nodes (36): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+28 more)

### Community 14 - "EntityManager.js"
Cohesion: 0.04
Nodes (72): rayBox(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns(), canSpawnEliseAt() (+64 more)

### Community 15 - "behaviors.js"
Cohesion: 0.04
Nodes (61): dressMannequin(), lowerOf(), nextPose(), POSES, slotAtHeight(), slotFor(), snapYaw(), undressMannequin() (+53 more)

### Community 16 - "items/icons.js"
Cohesion: 0.06
Nodes (71): BARK, beaconCorePixel(), blades(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+63 more)

### Community 18 - "constants.js"
Cohesion: 0.06
Nodes (61): DEFAULT_RENDER_DISTANCE, MAX_Y, SEA_LEVEL, mulberry32(), TEMPLE_EXTENT, TEMPLE_REGION, int(), LOOSE (+53 more)

### Community 19 - "treeFall.js"
Cohesion: 0.06
Nodes (31): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+23 more)

### Community 20 - "chestAnimations.js"
Cohesion: 0.06
Nodes (39): terrainGeometry(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+31 more)

### Community 21 - "withState"
Cohesion: 0.05
Nodes (52): SPECIES, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), isShearable(), randomBook(), defaultMob() (+44 more)

### Community 22 - "blockTextures.js"
Cohesion: 0.08
Nodes (55): baleEnd(), baleSide(), bee(), cache, clamp01(), comb(), coral(), CORAL_KEYS (+47 more)

### Community 23 - "trees.js"
Cohesion: 0.08
Nodes (48): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), acacia(), acajou() (+40 more)

### Community 24 - "portalOpening.js"
Cohesion: 0.09
Nodes (25): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+17 more)

### Community 25 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 26 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (25): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+17 more)

### Community 27 - "blockReader.js"
Cohesion: 0.06
Nodes (28): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4 (+20 more)

### Community 28 - "AchievementsView.js"
Cohesion: 0.07
Nodes (23): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+15 more)

### Community 29 - "merveilles.js"
Cohesion: 0.07
Nodes (43): findGround(), guardSpot(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE (+35 more)

### Community 30 - "InventoryScreen"
Cohesion: 0.11
Nodes (9): sameExtra(), stackExtra(), fitsSlot(), InventoryScreen, keepContents(), loadList(), same(), saveList() (+1 more)

### Community 31 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+35 more)

### Community 32 - "fonctionnels.js"
Cohesion: 0.06
Nodes (35): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+27 more)

### Community 33 - "bannerPatterns.js"
Cohesion: 0.09
Nodes (36): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+28 more)

### Community 34 - "minimap.test.js"
Cohesion: 0.08
Nodes (18): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+10 more)

### Community 35 - "crafting.js"
Cohesion: 0.05
Nodes (8): loot, LOOT_BLOCKS, SMELT_SECONDS, TIER_LEVEL, trim(), MOTIFS, setup(), solid()

### Community 36 - "discFX.js"
Cohesion: 0.08
Nodes (27): MOODS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS (+19 more)

### Community 37 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 38 - "voltite-machines.js"
Cohesion: 0.08
Nodes (36): fuelValue(), lookFacing6(), axisOf(), blockEntities(), COMPARATOR_READERS, comparatorOutput(), containerAt(), def() (+28 more)

### Community 39 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 40 - "StationAnimations"
Cohesion: 0.14
Nodes (3): ease(), heatColor(), StationAnimations

### Community 41 - "Weather.js"
Cohesion: 0.09
Nodes (21): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, isRainingAt(), PRECIP, precipitationFor() (+13 more)

### Community 42 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 43 - "t"
Cohesion: 0.10
Nodes (13): NAME_CHARS, TITLE_CHARS, blockName(), nav, t(), BookScreen, leatherTexture(), paperTexture() (+5 more)

### Community 44 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (18): tintHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle() (+10 more)

### Community 45 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 46 - "Blast.js"
Cohesion: 0.10
Nodes (12): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+4 more)

### Community 47 - "rgb"
Cohesion: 0.10
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+28 more)

### Community 48 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 49 - "music.js"
Cohesion: 0.11
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MusicDirector (+15 more)

### Community 50 - "AvatarPreview.js"
Cohesion: 0.12
Nodes (17): warmModelTypes(), disposeHeldItem(), placeInHand(), glintWarmObject(), guardShaders(), ready(), keep, lightStamp() (+9 more)

### Community 51 - "heldItem.js"
Cohesion: 0.08
Nodes (31): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock(), faceTexture() (+23 more)

### Community 52 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 53 - "Player"
Cohesion: 0.10
Nodes (4): doubleChest(), Player, pointInBoxes(), chestPartner()

### Community 54 - "PrimedDynamite.js"
Cohesion: 0.08
Nodes (12): Body, CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO (+4 more)

### Community 55 - "Menus.js"
Cohesion: 0.12
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 56 - "stationAnimations.js"
Cohesion: 0.10
Nodes (25): getTerrainMaterial(), animatedStation(), ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf() (+17 more)

### Community 57 - "textures.test.js"
Cohesion: 0.09
Nodes (22): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+14 more)

### Community 58 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 59 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 60 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 61 - "Mob"
Cohesion: 0.10
Nodes (3): sulfurAfterStep(), sulfurPhysics(), Mob

### Community 62 - "PlayerView"
Cohesion: 0.14
Nodes (8): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 63 - "asie.js"
Cohesion: 0.10
Nodes (26): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+18 more)

### Community 64 - "frissons.js"
Cohesion: 0.14
Nodes (20): BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf(), FACING_COS (+12 more)

### Community 65 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 66 - "NetherGenerator"
Cohesion: 0.14
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 67 - "Vehicle.js"
Cohesion: 0.10
Nodes (14): IS_WATER, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 68 - "stations.js"
Cohesion: 0.11
Nodes (24): matches(), shapedMatch(), ENCHANTMENTS, anvilResult(), cutCache, directCuts(), durability(), dyeOf() (+16 more)

### Community 70 - "world.test.js"
Cohesion: 0.14
Nodes (13): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+5 more)

### Community 71 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+20 more)

### Community 72 - "light.test.js"
Cohesion: 0.13
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 73 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 74 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 75 - "commands.js"
Cohesion: 0.10
Nodes (17): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+9 more)

### Community 76 - "enchantTable.js"
Cohesion: 0.16
Nodes (25): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+17 more)

### Community 77 - "Mannequins"
Cohesion: 0.18
Nodes (4): isMannequin(), Mannequins, mix(), rnd()

### Community 78 - "trident.js"
Cohesion: 0.12
Nodes (20): ENTITY_RENDERERS, attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+12 more)

### Community 79 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 80 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 81 - "filter"
Cohesion: 0.16
Nodes (23): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+15 more)

### Community 82 - "enchanting.js"
Cohesion: 0.16
Nodes (21): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+13 more)

### Community 83 - "InventoryScreen.js"
Cohesion: 0.15
Nodes (21): countBookshelves(), FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+13 more)

### Community 84 - "voltite.js"
Cohesion: 0.09
Nodes (23): AROUND, boxesOf(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), FRAGILE_MODELS, frameHandlers (+15 more)

### Community 85 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 86 - "PlayerView.js"
Cohesion: 0.08
Nodes (23): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+15 more)

### Community 87 - "blockIndex"
Cohesion: 0.22
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 88 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 89 - "Blokara"
Cohesion: 0.09
Nodes (22): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+14 more)

### Community 90 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 92 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 94 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 95 - "enchantLevel"
Cohesion: 0.14
Nodes (11): armorEnchantReduction(), bonusDamage(), enchantLevel(), ignoresWear(), isSmash(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL (+3 more)

### Community 96 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 97 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 99 - "Options.js"
Cohesion: 0.15
Nodes (10): lang, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 100 - "Quality.js"
Cohesion: 0.17
Nodes (14): applyQuality(), applyRenderDistance(), debugLines(), options, qualityLevel(), detectLevel(), levelById(), levelIndex() (+6 more)

### Community 101 - "weaponAnim.js"
Cohesion: 0.16
Nodes (16): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), Spring (+8 more)

### Community 102 - "ItemEntity.js"
Cohesion: 0.14
Nodes (12): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), addGlint(), glintMaterial() (+4 more)

### Community 103 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 104 - "Vitals"
Cohesion: 0.16
Nodes (3): Vitals, makePlayer(), player()

### Community 105 - "offline.js"
Cohesion: 0.21
Nodes (14): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+6 more)

### Community 106 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 107 - "mobArmorModel.js"
Cohesion: 0.17
Nodes (17): buildPieces(), clamp(), crackedScale(), disposeArmor(), disposePieces(), hashN(), HORSE_PIECES, lookOf() (+9 more)

### Community 108 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 109 - "retintAll"
Cohesion: 0.16
Nodes (19): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lepisme(), lum(), mite_ombre() (+11 more)

### Community 110 - "isSolid"
Cohesion: 0.13
Nodes (10): orbTexture(), XpOrbs, isSolid(), st(), st(), keyAt(), key(), st() (+2 more)

### Community 111 - "pyramides.test.js"
Cohesion: 0.14
Nodes (11): at(), cache, chunk(), g, key(), all, at(), cache (+3 more)

### Community 112 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 113 - "keybinds.js"
Cohesion: 0.16
Nodes (11): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+3 more)

### Community 114 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 115 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 116 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 117 - "def"
Cohesion: 0.25
Nodes (17): breakWithDrops(), def(), extend(), movability(), moveBlocks(), pistonTick(), plateTick(), posKey() (+9 more)

### Community 118 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 120 - "bardes.js"
Cohesion: 0.15
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 121 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 122 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 123 - "itemName"
Cohesion: 0.29
Nodes (9): bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), itemsInCategory(), escapeHtml() (+1 more)

### Community 125 - ".constructor"
Cohesion: 0.17
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 126 - "frame"
Cohesion: 0.14
Nodes (7): frame(), openWorld(), quitToTitle(), save(), updateFog(), updateNightVision(), Preparation

### Community 127 - "mannequins.js"
Cohesion: 0.16
Nodes (12): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), OAK, OAK_DARK (+4 more)

### Community 129 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 130 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 131 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 134 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 135 - "elytres.js"
Cohesion: 0.22
Nodes (10): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+2 more)

### Community 136 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 137 - "armorModel.js"
Cohesion: 0.24
Nodes (12): trimPixels(), ARMOR_SLOTS, applyArmor(), buildWings(), grainTexture(), PIECES, setWings(), tintArmor() (+4 more)

### Community 138 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 140 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 141 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 142 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 143 - "Fishing"
Cohesion: 0.24
Nodes (3): biteDelay(), Fishing, isWaterNum()

### Community 144 - "trialFX.js"
Cohesion: 0.22
Nodes (8): MASKS_OBJETS, SHERD_MOTIFS, bindTrialFX(), FACING_N, keyPalette(), keyVoxels(), TINTS, UNLOCK

### Community 145 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 152 - "ignite"
Cohesion: 0.25
Nodes (9): detonate(), doorTick(), explosiveKey(), explosiveTick(), explosiveUse(), forceSchedule(), ignite(), inputPower() (+1 more)

### Community 153 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 154 - "treePlacement.js"
Cohesion: 0.28
Nodes (7): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), MAX_TREE_RADIUS

### Community 157 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 160 - "Screamer.js"
Cohesion: 0.57
Nodes (5): buildScreamerFace(), clamp(), composeScreamer(), easeOut(), showScreamer()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1633 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `getItem`, `blocks-behaviors.js`, `three`, `mesher.js`, `simulation-hooks.js`, `TerrainGenerator.js`, `events.js`, `NetherGenerator.js`, `audio.test.js`, `EntityManager.js`, `behaviors.js`, `items/icons.js`, `trialFX.js`, `constants.js`, `treeFall.js`, `chestAnimations.js`, `withState`, `blockTextures.js`, `trees.js`, `portalOpening.js`, `ai-merveilles.js`, `blockReader.js`, `AchievementsView.js`, `merveilles.js`, `models.js`, `fonctionnels.js`, `bannerPatterns.js`, `minimap.test.js`, `crafting.js`, `voltite-machines.js`, `citadelle.js`, `Weather.js`, `blockAnimations.test.js`, `t`, `workbenchAnimations.js`, `Blast.js`, `heldItem.js`, `stationAnimations.js`, `textures.test.js`, `Vehicle.js`, `stations.js`, `world.test.js`, `balise.js`, `particles.js`, `enchanting.js`, `InventoryScreen.js`, `voltite.js`, `PoleSlideFX`, `PlayerView.js`, `illageois.js`, `profondeurs.js`, `ItemEntity.js`, `pyramides.test.js`, `morts-vivants.js`, `shellBoxes.js`, `blockDecor.js`, `mannequins.js`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0397242880464357 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `getItem`, `Mob.js`, `blocks-behaviors.js`, `three`, `ai.js`, `mesher.js`, `simulation-hooks.js`, `TerrainGenerator.js`, `events.js`, `main.js`, `NetherGenerator.js`, `EntityManager.js`, `behaviors.js`, `audio.test.js`, `elise-ville.test.js`, `constants.js`, `treeFall.js`, `chestAnimations.js`, `withState`, `trees.js`, `treePlacement.js`, `blockReader.js`, `AchievementsView.js`, `merveilles.js`, `fonctionnels.js`, `minimap.test.js`, `voltite-machines.js`, `citadelle.js`, `Weather.js`, `blockAnimations.test.js`, `Blast.js`, `PrimedDynamite.js`, `textures.test.js`, `asie.js`, `world.test.js`, `light.test.js`, `enchantTable.js`, `enchanting.js`, `voltite.js`, `EliseGenerator.js`, `EliseCity.js`, `illageois.js`, `profondeurs.js`, `pyramides.test.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 121 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 121 INFERRED edges - model-reasoned connections that need verification._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08280891019878134 - nodes in this community are weakly interconnected._