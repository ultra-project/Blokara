# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 378 files · ~871,451 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6062 nodes · 17436 edges · 196 communities (159 shown, 37 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 848 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4c384b2f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- items.js
- blocks.js
- survie.test.js
- synth.js
- audio.test.js
- hash2D
- main.js
- mesher.js
- crafting.js
- IoannaGenerator.js
- events.js
- TerrainGenerator.js
- ParticleSystem
- EntityManager.js
- bannerPatterns.js
- EntityManager
- WorldStorage.js
- introWater.js
- Mob.js
- Weather.js
- blockIndex
- ItemEntity.js
- items/icons.js
- NetherGenerator.js
- Player
- withState
- Goal
- noise
- Mob
- voltite.js
- chestAnimations.js
- StationAnimations
- trees.js
- models.js
- Menus.js
- ai-merveilles.js
- InventoryScreen
- explosionFX.js
- mannequins.js
- minimap.test.js
- blocks-behaviors.js
- citadelle.js
- Vehicle.js
- harness.js
- frissons.js
- InventoryScreen.js
- heldItem.js
- blockAnimations.test.js
- voltite-machines.js
- discFX.js
- PotionFX
- beaconBeams.js
- drawBlockIcon
- spritePixels
- airBox
- Blast.js
- rgb
- Player.js
- workbenchAnimations.js
- merveilles.js
- fire.js
- TreeFalls
- findGround
- Keybinds
- TrialFX
- ai.js
- buildGoals
- profondeurs.js
- Simulation
- pages.yml
- behaviors.js
- t
- getItem
- ramp
- vnoise
- trident.js
- PortalOpening
- mannequin.js
- ioannaPortalOpening.js
- enchantTable.js
- blockTextures.js
- steps
- Blokara
- AchievementsView.js
- balise.js
- passage.js
- PlayerView
- EliseGenerator
- features/vegetation.js
- biomes.test.js
- commerce.js
- EliseGenerator.js
- .tick
- portal.js
- PoleSlideFX
- Options.js
- Achievements
- blocs.js
- PlayerView.js
- EnchantTables
- ioannaModels
- abattage.js
- iconURL
- elytres.js
- Quality.js
- Hud.js
- stationAnimations.js
- LightEngine
- mul
- attelage.js
- fonctionnels.js
- illageois.js
- particles.js
- offline.js
- Fireball
- flowerSprites.js
- mix
- explosifs.test.js
- mobilier.js
- tridentModel.js
- package.json
- headPainter
- stations.js
- Experience
- EliseCity.js
- commands.js
- morts-vivants.js
- portalOpening.test.js
- weaponAnim.js
- DayCycle.js
- PassageFX
- shellBoxes.js
- AvoidPlayerGoal
- armorModel.js
- ChunkWriter
- surroundings.js
- retintAll
- BookScreen
- frame
- Vitals
- TerrainMaterial.js
- .updateActions
- potionEffects.js
- FugitiveGoal
- emitPower
- WeaponFX
- texTile
- steps
- bardes.js
- faune.js
- maxStack
- Throwables
- explosiveTexture.js
- Tutorial
- elise-ville.test.js
- WaterMaterial.js
- weatherSounds.js
- ai-ioanna.js
- trialFX.js
- bowModel.js
- mobVoices.js
- LucineGoal
- ElytraFX
- ioannaVoxels.js
- MobArmorFX
- WorkerPool
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Spring
- buildingTextures
- StriderGoal
- Atlas
- WaterfallFX
- .cityColumn
- SeekShadeGoal
- hexRgb
- ParticlePool
- Sheet
- trident-masse.test.js
- SurvivalHud.js
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 133 edges
2. `noise()` - 131 edges
3. `withState()` - 131 edges
4. `rgb()` - 129 edges
5. `ParticleSystem` - 129 edges
6. `getItem()` - 127 edges
7. `BLOCK_DEFS` - 125 edges
8. `bindSoundEvents()` - 124 edges
9. `envAD()` - 117 edges
10. `BLOCK` - 117 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (196 total, 37 thin omitted)

### Community 0 - "items.js"
Cohesion: 0.03
Nodes (106): three, ARROW_GRAVITY, FORWARD, TIP_GEO, hit, TICK, LARGE_FIREBALL, MUSIC_NOTE (+98 more)

### Community 1 - "blocks.js"
Cohesion: 0.04
Nodes (87): CONTAINER_TYPES, findRecipe(), smeltResult(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory() (+79 more)

### Community 2 - "survie.test.js"
Cohesion: 0.03
Nodes (93): randomBook(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+85 more)

### Community 3 - "synth.js"
Cohesion: 0.08
Nodes (119): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+111 more)

### Community 4 - "audio.test.js"
Cohesion: 0.03
Nodes (51): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+43 more)

### Community 5 - "hash2D"
Cohesion: 0.05
Nodes (86): SEA_LEVEL, GRAD3, hash2D(), mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple() (+78 more)

### Community 6 - "main.js"
Cohesion: 0.02
Nodes (91): achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor, blockEntities (+83 more)

### Community 7 - "mesher.js"
Cohesion: 0.03
Nodes (94): rot(), drawStationIcon(), PATTERN, TEX_SET, texRoleVariant(), texVariant(), AO_LEVELS, aoTmp (+86 more)

### Community 8 - "crafting.js"
Cohesion: 0.03
Nodes (30): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+22 more)

### Community 9 - "IoannaGenerator.js"
Cohesion: 0.05
Nodes (38): EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt(), socleNum() (+30 more)

### Community 10 - "events.js"
Cohesion: 0.04
Nodes (55): events, listeners, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), BOOST_SECONDS, byKey (+47 more)

### Community 11 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (61): B, BIOME_NAMES_FR, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt() (+53 more)

### Community 13 - "EntityManager.js"
Cohesion: 0.05
Nodes (71): ARROW_SPEED, supports(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns(), canSpawnEliseAt(), canSpawnHostileAt() (+63 more)

### Community 14 - "bannerPatterns.js"
Cohesion: 0.05
Nodes (47): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+39 more)

### Community 15 - "EntityManager"
Cohesion: 0.05
Nodes (15): setAbsorbed(), sulfurKind(), directionText(), EntityManager, rayBox(), makeManager(), makeManager(), makeManager() (+7 more)

### Community 16 - "WorldStorage.js"
Cohesion: 0.06
Nodes (34): title, decode(), rleDecode(), rleDecode8(), rleEncode(), downloadSaves(), idb(), localSnapshot() (+26 more)

### Community 17 - "introWater.js"
Cohesion: 0.06
Nodes (36): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+28 more)

### Community 18 - "Mob.js"
Cohesion: 0.04
Nodes (28): ChaseGoal, ExplodeGoal, ConjureGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN (+20 more)

### Community 19 - "Weather.js"
Cohesion: 0.06
Nodes (21): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE (+13 more)

### Community 20 - "blockIndex"
Cohesion: 0.10
Nodes (20): setMachineBlockEntities(), isSolid(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), equalBytes(), World (+12 more)

### Community 21 - "ItemEntity.js"
Cohesion: 0.08
Nodes (28): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), warmModelTypes(), buildHeldItem() (+20 more)

### Community 22 - "items/icons.js"
Cohesion: 0.04
Nodes (53): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+45 more)

### Community 23 - "NetherGenerator.js"
Cohesion: 0.07
Nodes (17): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+9 more)

### Community 24 - "Player"
Cohesion: 0.07
Nodes (7): fallFromSpeed(), speedFactor(), stationOf(), createCrack(), doubleChest(), Player, chestPartner()

### Community 25 - "withState"
Cohesion: 0.07
Nodes (41): SHEEP_COLORS, isShearable(), ENCHANTMENTS, defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key() (+33 more)

### Community 26 - "Goal"
Cohesion: 0.04
Nodes (8): BarterGoal, BreedGoal, CounselGoal, FollowParentGoal, Goal, IdleLookGoal, SulfurGoal, WanderGoal

### Community 27 - "noise"
Cohesion: 0.10
Nodes (48): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+40 more)

### Community 28 - "Mob"
Cohesion: 0.06
Nodes (5): GoalSelector, sulfurAfterStep(), sulfurPhysics(), Mob, wearsGold()

### Community 29 - "voltite.js"
Cohesion: 0.08
Nodes (48): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+40 more)

### Community 30 - "chestAnimations.js"
Cohesion: 0.07
Nodes (26): tintHeldItem(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+18 more)

### Community 31 - "StationAnimations"
Cohesion: 0.11
Nodes (8): animatedStation(), boxesOf(), center(), ease(), heatColor(), StationAnimations, stationFrame(), hammerAngle()

### Community 32 - "trees.js"
Cohesion: 0.10
Nodes (43): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), acacia(), acajou() (+35 more)

### Community 33 - "models.js"
Cohesion: 0.06
Nodes (42): animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+34 more)

### Community 34 - "Menus.js"
Cohesion: 0.08
Nodes (30): removeAchievements(), deleteWorld(), quitToTitle(), showPause(), clockText(), decorate(), UI_ICONS, ago() (+22 more)

### Community 35 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+14 more)

### Community 36 - "InventoryScreen"
Cohesion: 0.11
Nodes (10): fuelValue(), countBookshelves(), sameExtra(), fitsSlot(), beaconPyramid(), InventoryScreen, keepContents(), loadList() (+2 more)

### Community 37 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 38 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 39 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 40 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+26 more)

### Community 41 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 42 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 43 - "harness.js"
Cohesion: 0.08
Nodes (31): BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER, LEATHER_DARK (+23 more)

### Community 44 - "frissons.js"
Cohesion: 0.12
Nodes (26): sampleFace(), BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf() (+18 more)

### Community 45 - "InventoryScreen.js"
Cohesion: 0.10
Nodes (33): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+25 more)

### Community 46 - "heldItem.js"
Cohesion: 0.09
Nodes (36): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+28 more)

### Community 47 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 48 - "voltite-machines.js"
Cohesion: 0.08
Nodes (32): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 49 - "discFX.js"
Cohesion: 0.08
Nodes (23): bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS, DiscFX (+15 more)

### Community 50 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 51 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 52 - "drawBlockIcon"
Cohesion: 0.10
Nodes (36): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+28 more)

### Community 53 - "spritePixels"
Cohesion: 0.20
Nodes (29): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+21 more)

### Community 54 - "airBox"
Cohesion: 0.07
Nodes (7): airBox(), floorBelow(), HoverGoal, SwoopGoal, CloudGoal, hoverHeight(), PaperGoal

### Community 55 - "Blast.js"
Cohesion: 0.11
Nodes (12): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+4 more)

### Community 56 - "rgb"
Cohesion: 0.10
Nodes (35): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+27 more)

### Community 57 - "Player.js"
Cohesion: 0.09
Nodes (28): bonusDamage(), isSmash(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), DRINK_TIME (+20 more)

### Community 58 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 59 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 60 - "fire.js"
Cohesion: 0.11
Nodes (28): chainFuse(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, canSurvive(), AGES, agesOf(), catchAt() (+20 more)

### Community 61 - "TreeFalls"
Cohesion: 0.15
Nodes (6): getTerrainMaterial(), octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 62 - "findGround"
Cohesion: 0.12
Nodes (9): findGround(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize(), herdSize(), lavaSurfaceY(), netherGroupSize() (+1 more)

### Community 63 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 65 - "ai.js"
Cohesion: 0.09
Nodes (19): FUGITIVE_REST, FUGITIVE_RUN, heightOf(), SitGoal, SlimeGoal, widthOf(), blockTop(), DIRS4 (+11 more)

### Community 66 - "buildGoals"
Cohesion: 0.09
Nodes (14): CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN, VexGoal, carryItems(), LurkGoal (+6 more)

### Community 67 - "profondeurs.js"
Cohesion: 0.09
Nodes (30): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+22 more)

### Community 68 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 69 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 70 - "behaviors.js"
Cohesion: 0.08
Nodes (20): blockBroken(), breaks, collisionCache, FULL, lookup(), neighbors, NONE, placements (+12 more)

### Community 71 - "t"
Cohesion: 0.11
Nodes (11): LEVEL_KEYS, t(), NameTagEditor, SIGN_CHARS, SIGN_LINES, SignEditor, LEVEL_NAMES, parchmentTexture() (+3 more)

### Community 72 - "getItem"
Cohesion: 0.10
Nodes (27): BREWED, brewKind(), CORRUPTER, CORRUPTIONS, drinkMessage(), drinkPotion(), hasteFactor(), isBottle() (+19 more)

### Community 73 - "ramp"
Cohesion: 0.18
Nodes (30): baleEnd(), baleSide(), bee(), comb(), coral(), deadCoral(), fbm(), fineRock() (+22 more)

### Community 74 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+21 more)

### Community 75 - "trident.js"
Cohesion: 0.12
Nodes (23): armorEnchantReduction(), enchantLevel(), miningMultiplier(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN (+15 more)

### Community 76 - "PortalOpening"
Cohesion: 0.18
Nodes (6): clamp01(), easeOutBack(), phase(), PortalOpening, rnd(), smooth()

### Community 77 - "mannequin.js"
Cohesion: 0.09
Nodes (21): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+13 more)

### Community 78 - "ioannaPortalOpening.js"
Cohesion: 0.16
Nodes (12): FLOOR_RING, clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening, ORB_COLORS (+4 more)

### Community 79 - "enchantTable.js"
Cohesion: 0.15
Nodes (26): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+18 more)

### Community 80 - "blockTextures.js"
Cohesion: 0.11
Nodes (24): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, crystalline(), DEFS, facets() (+16 more)

### Community 81 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 82 - "Blokara"
Cohesion: 0.07
Nodes (26): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+18 more)

### Community 83 - "AchievementsView.js"
Cohesion: 0.15
Nodes (15): ACH_BY_ID, achievementsHtml(), AchievementToast, bricks(), cardHtml(), dateFmt(), easeOut(), escapeHtml() (+7 more)

### Community 84 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 85 - "passage.js"
Cohesion: 0.14
Nodes (23): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+15 more)

### Community 86 - "PlayerView"
Cohesion: 0.17
Nodes (8): tintArmor(), ease(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 87 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 88 - "features/vegetation.js"
Cohesion: 0.08
Nodes (25): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+17 more)

### Community 89 - "biomes.test.js"
Cohesion: 0.09
Nodes (14): runCommand(), iconMask(), LEAVES, LOGS, TREES, LOOT_TABLES, gens, cache (+6 more)

### Community 90 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 91 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (23): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+15 more)

### Community 92 - ".tick"
Cohesion: 0.08
Nodes (13): PrimedDynamite, run(), run(), run(), ticks(), run(), run(), run() (+5 more)

### Community 93 - "portal.js"
Cohesion: 0.17
Nodes (22): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+14 more)

### Community 94 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 95 - "Options.js"
Cohesion: 0.15
Nodes (10): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 96 - "Achievements"
Cohesion: 0.14
Nodes (8): ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), bus(), store

### Community 97 - "blocs.js"
Cohesion: 0.13
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 98 - "PlayerView.js"
Cohesion: 0.08
Nodes (23): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+15 more)

### Community 99 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 101 - "abattage.js"
Cohesion: 0.14
Nodes (17): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+9 more)

### Community 102 - "iconURL"
Cohesion: 0.19
Nodes (13): findItem(), LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor() (+5 more)

### Community 103 - "elytres.js"
Cohesion: 0.13
Nodes (13): canGlide(), CHEST, glideStep(), lookVector(), wallDamage(), WEAR_SECONDS, wearElytra(), wearsElytra() (+5 more)

### Community 104 - "Quality.js"
Cohesion: 0.16
Nodes (15): blockName(), applyQuality(), applyRenderDistance(), debugLines(), options, qualityLevel(), detectLevel(), levelById() (+7 more)

### Community 105 - "Hud.js"
Cohesion: 0.12
Nodes (8): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS

### Community 107 - "stationAnimations.js"
Cohesion: 0.11
Nodes (20): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+12 more)

### Community 108 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 109 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 110 - "attelage.js"
Cohesion: 0.15
Nodes (16): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+8 more)

### Community 111 - "fonctionnels.js"
Cohesion: 0.12
Nodes (13): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), def(), drop(), held(), heldItem(), isCampfire() (+5 more)

### Community 112 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 113 - "particles.js"
Cohesion: 0.13
Nodes (16): CRYSTAL, PASSAGE, thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, DEFAULT_CAPACITY (+8 more)

### Community 114 - "offline.js"
Cohesion: 0.19
Nodes (15): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+7 more)

### Community 115 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 116 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 117 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 118 - "explosifs.test.js"
Cohesion: 0.15
Nodes (14): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), MAX_VOXELS (+6 more)

### Community 119 - "mobilier.js"
Cohesion: 0.13
Nodes (17): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+9 more)

### Community 120 - "tridentModel.js"
Cohesion: 0.12
Nodes (18): BRONZE, BRONZE_L, buildTrident(), cache, disposeTrident(), LEATHER, LEATHER_L, material() (+10 more)

### Community 121 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 122 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 123 - "stations.js"
Cohesion: 0.20
Nodes (17): matches(), anvilResult(), cutCache, directCuts(), durability(), dyeOf(), grindstoneResult(), isStone() (+9 more)

### Community 124 - "Experience"
Cohesion: 0.16
Nodes (5): Experience, newSeed(), pointsToNext(), makeManager(), seeded()

### Community 125 - "EliseCity.js"
Cohesion: 0.19
Nodes (18): AWNINGS, blockColumn(), boxColumn(), courtyard(), FACADES, FLOWERS, GLASS, haussBuilding() (+10 more)

### Community 126 - "commands.js"
Cohesion: 0.12
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+7 more)

### Community 127 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 128 - "portalOpening.test.js"
Cohesion: 0.15
Nodes (13): setPortalOpener(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), ignitionDistances(), planeDistance(), neighborChanged() (+5 more)

### Community 129 - "weaponAnim.js"
Cohesion: 0.22
Nodes (15): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), SWING_KIND (+7 more)

### Community 130 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 131 - "PassageFX"
Cohesion: 0.24
Nodes (3): orbGeometry(), PassageFX, rnd()

### Community 132 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 133 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 134 - "armorModel.js"
Cohesion: 0.19
Nodes (13): TRIM_KEYS, TRIM_MATERIALS, trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture(), PIECES (+5 more)

### Community 136 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 137 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 138 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 139 - "frame"
Cohesion: 0.12
Nodes (7): frame(), showLoading(), startWorld(), updateFog(), updateNightVision(), updateGlint(), Preparation

### Community 140 - "Vitals"
Cohesion: 0.23
Nodes (3): Vitals, makePlayer(), player()

### Community 141 - "TerrainMaterial.js"
Cohesion: 0.17
Nodes (14): createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, weatherUniforms(), TEX_DRAWS, TEX_ROLES, TEX_VARIANT (+6 more)

### Community 142 - ".updateActions"
Cohesion: 0.18
Nodes (4): canMergeStacks(), mergeStacks(), breakTime(), stackExtra()

### Community 143 - "potionEffects.js"
Cohesion: 0.18
Nodes (13): ENTITY_RENDERERS, ENTITY_TICKERS, deathEffect(), DONE, GUST, gust(), OOZE, ooze() (+5 more)

### Community 145 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Ελίζ : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 146 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 148 - "texTile"
Cohesion: 0.22
Nodes (7): clamp01(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 149 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 150 - "bardes.js"
Cohesion: 0.19
Nodes (10): MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE (+2 more)

### Community 151 - "faune.js"
Cohesion: 0.22
Nodes (12): climateOf(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose(), PUFF_HOLD (+4 more)

### Community 152 - "maxStack"
Cohesion: 0.32
Nodes (10): BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut(), weightOf() (+2 more)

### Community 153 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 154 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 156 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 157 - "WaterMaterial.js"
Cohesion: 0.23
Nodes (4): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky

### Community 158 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 159 - "ai-ioanna.js"
Cohesion: 0.20
Nodes (6): AXIS_Y, DIVA_MINIONS, DivaGoal, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP

### Community 160 - "trialFX.js"
Cohesion: 0.22
Nodes (8): MASKS_OBJETS, SHERD_MOTIFS, bindTrialFX(), FACING_N, keyPalette(), keyVoxels(), TINTS, UNLOCK

### Community 161 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 162 - "mobVoices.js"
Cohesion: 0.29
Nodes (9): ALIASES, clack(), defaultVoice(), hash01(), KNOWN_VOICES, mobVoice(), shape(), voiceKeyFor() (+1 more)

### Community 165 - "ioannaVoxels.js"
Cohesion: 0.42
Nodes (8): cache, hexRgb(), ioannaItemGeometry(), keyVoxelGeometry(), mix(), mul(), voxelGeometry(), wandVoxelGeometry()

### Community 170 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 181 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 183 - ".cityColumn"
Cohesion: 0.33
Nodes (5): districtOf(), floorDiv(), isBoulevard(), streetColumn(), plotsOf()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1775 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `items.js`, `portalOpening.test.js`, `survie.test.js`, `audio.test.js`, `shellBoxes.js`, `hash2D`, `mesher.js`, `crafting.js`, `IoannaGenerator.js`, `events.js`, `TerrainGenerator.js`, `EntityManager.js`, `bannerPatterns.js`, `WorldStorage.js`, `Weather.js`, `ItemEntity.js`, `items/icons.js`, `NetherGenerator.js`, `withState`, `noise`, `voltite.js`, `chestAnimations.js`, `trees.js`, `models.js`, `trialFX.js`, `ai-merveilles.js`, `mannequins.js`, `minimap.test.js`, `blocks-behaviors.js`, `citadelle.js`, `Vehicle.js`, `InventoryScreen.js`, `heldItem.js`, `blockAnimations.test.js`, `voltite-machines.js`, `Blast.js`, `Player.js`, `workbenchAnimations.js`, `merveilles.js`, `fire.js`, `ai.js`, `profondeurs.js`, `behaviors.js`, `mannequin.js`, `blockTextures.js`, `balise.js`, `passage.js`, `features/vegetation.js`, `biomes.test.js`, `portal.js`, `PoleSlideFX`, `Achievements`, `blocs.js`, `PlayerView.js`, `abattage.js`, `stationAnimations.js`, `attelage.js`, `fonctionnels.js`, `illageois.js`, `particles.js`, `explosifs.test.js`, `mobilier.js`, `stations.js`, `commands.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `items.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03412452700378397 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `portalOpening.test.js`, `.itemArc`, `.jelly`, `audio.test.js`, `.lightAt`, `enchantTable.js`, `.emitAmbient`, `particles.js`, `hexRgb`, `ParticlePool`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03991169977924945 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `items.js`, `portalOpening.test.js`, `survie.test.js`, `audio.test.js`, `hash2D`, `main.js`, `mesher.js`, `crafting.js`, `IoannaGenerator.js`, `events.js`, `TerrainGenerator.js`, `EntityManager.js`, `potionEffects.js`, `Mob.js`, `Weather.js`, `NetherGenerator.js`, `withState`, `elise-ville.test.js`, `voltite.js`, `trees.js`, `minimap.test.js`, `blocks-behaviors.js`, `citadelle.js`, `InventoryScreen.js`, `heldItem.js`, `blockAnimations.test.js`, `voltite-machines.js`, `Blast.js`, `Player.js`, `merveilles.js`, `fire.js`, `ai.js`, `profondeurs.js`, `behaviors.js`, `enchantTable.js`, `passage.js`, `features/vegetation.js`, `biomes.test.js`, `EliseGenerator.js`, `portal.js`, `Achievements`, `blocs.js`, `abattage.js`, `illageois.js`, `explosifs.test.js`, `EliseCity.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._