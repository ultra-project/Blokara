# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 390 files · ~891,334 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6185 nodes · 17784 edges · 195 communities (146 shown, 49 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 851 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `16220267`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EntityManager.js
- items.js
- synth.js
- BLOCK_DEFS
- TerrainGenerator.js
- simulation-hooks.js
- withState
- audio.test.js
- main.js
- blocks-behaviors.js
- mesher.js
- Mob.js
- blocks.js
- blockIndex
- explosifs.test.js
- getItem
- introWater.js
- ParticleSystem
- WorldStorage.js
- behaviors.js
- structures/index.js
- crafting.js
- treeFall.js
- ioanna.test.js
- merveilles.js
- PlayerView.js
- chestAnimations.js
- items/icons.js
- frissons.js
- AchievementsView.js
- commerce.js
- passage.js
- Mob
- InventoryScreen
- asie.test.js
- IoannaFX
- creatures-lot6d.test.js
- models.js
- bannerPatterns.js
- StationAnimations
- mannequins.js
- discFX.js
- minimap.test.js
- Player
- stationAnimations.js
- Weather
- citadelle.js
- transport.test.js
- Menus.js
- trees.js
- rand
- spritePixels
- blockAnimations.test.js
- t
- PotionFX
- IoannaGenerator.js
- airBox
- ChaseGoal
- workbenchAnimations.js
- heldItem.js
- beaconBeams.js
- rgb
- balise.test.js
- drawBlockIcon
- Hud.js
- asie.js
- AvatarPreview.js
- PlayerView
- hash2D
- Simulation
- pages.yml
- keybinds.js
- buildChunkMesh
- vnoise
- mannequin.test.js
- blockTextures.js
- ramp
- Goal
- PortalOpening
- TrialFX
- railing.js
- mobVoices.js
- ioannaPortalOpening.js
- bubble-columns.test.js
- enchantTable.js
- steps
- trident.js
- .damage
- Blokara
- portal.js
- EliseGenerator.js
- ExplosionFX
- creatures-lot6c.test.js
- EnchantTables
- TerrainMaterial.js
- Options.js
- ioannaModels
- frame
- particles.js
- EliseCity.js
- mul
- InventoryScreen.js
- Fireball
- enchanting.js
- fishing.js
- fonctionnels.js
- stations.js
- flowerSprites.js
- Quality.js
- mix
- attelage.js
- Vitals
- EliseGenerator
- package.json
- CopperGolemGoal
- explosionFX.js
- headPainter
- buildGoals
- BlockReader
- mobArmorModel.js
- morts-vivants.js
- portalOpening.test.js
- Experience
- armorModel.js
- Blast.js
- BookScreen
- blockDecor.js
- DayCycle.js
- ChunkWriter
- retintAll
- itemName
- Keybinds
- FugitiveGoal
- BannerCloth
- ShellBoxes
- WeaponFX
- texTile
- steps
- Throwables
- explosiveTexture.js
- elytres.js
- WaterMaterial.js
- elise-ville.test.js
- trialFX.js
- NetherStructures
- portalOpening.js
- weatherSounds.js
- FletriGoal
- masse.js
- .constructor
- ElytraFX
- MobArmorFX
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- LucineGoal
- ItemEntity
- PostFX
- Chat
- ItemPreview
- .landmarkColumn
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- drawStationIcon
- buildingTextures
- BreedGoal
- IdleLookGoal
- PanicGoal
- StriderGoal
- WanderGoal
- WaterfallFX
- enchantFX.js
- BarterGoal
- CounselGoal
- nether-behaviors.js
- hexRgb
- ParticlePool
- ConjureGoal
- DivaGoal
- Stats
- CLAUDE.md
- graphify-hook.sh
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `withState()` - 137 edges
2. `noise()` - 133 edges
3. `EntityManager` - 133 edges
4. `BLOCK_DEFS` - 131 edges
5. `rgb()` - 129 edges
6. `ParticleSystem` - 129 edges
7. `getItem()` - 127 edges
8. `bindSoundEvents()` - 124 edges
9. `BLOCK` - 120 edges
10. `envAD()` - 119 edges

## Surprising Connections (you probably didn't know these)
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (195 total, 49 thin omitted)

### Community 0 - "EntityManager.js"
Cohesion: 0.03
Nodes (89): findGround(), IS_WATER, LIQUID, supports(), directionText(), EntityManager, rayBox(), rollBarter() (+81 more)

### Community 1 - "items.js"
Cohesion: 0.04
Nodes (73): three, BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel(), disposeModel() (+65 more)

### Community 2 - "synth.js"
Cohesion: 0.08
Nodes (131): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+123 more)

### Community 3 - "BLOCK_DEFS"
Cohesion: 0.04
Nodes (83): CONTAINER_TYPES, tickFurnace(), blockDrops(), findRecipe(), matches(), shapedMatch(), smeltResult(), addCompost() (+75 more)

### Community 4 - "TerrainGenerator.js"
Cohesion: 0.03
Nodes (88): SEA_LEVEL, B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2 (+80 more)

### Community 5 - "simulation-hooks.js"
Cohesion: 0.03
Nodes (87): CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, WATER_GROW_CHANCE, waterArea(), setFishing(), BAMBOO_SOILS, bambooCanStay() (+79 more)

### Community 6 - "withState"
Cohesion: 0.04
Nodes (100): addToCampfire(), AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks() (+92 more)

### Community 7 - "audio.test.js"
Cohesion: 0.04
Nodes (48): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+40 more)

### Community 8 - "main.js"
Cohesion: 0.02
Nodes (97): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+89 more)

### Community 9 - "blocks-behaviors.js"
Cohesion: 0.04
Nodes (84): chainFuse(), boxesOf(), canSurvive(), chestBox(), CONNECTING, currentPlayer(), def(), freeAt() (+76 more)

### Community 10 - "mesher.js"
Cohesion: 0.03
Nodes (92): connectedState(), rot(), PATTERN, texRoleVariant(), texSetOf(), AO_LEVELS, aoTmp, AXIS (+84 more)

### Community 11 - "Mob.js"
Cohesion: 0.04
Nodes (67): fleeFrom(), FUGITIVE_REST, CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, LOOK, MOVE (+59 more)

### Community 12 - "blocks.js"
Cohesion: 0.04
Nodes (61): FUGITIVE_RUN, VERDICT, events, listeners, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap() (+53 more)

### Community 13 - "blockIndex"
Cohesion: 0.06
Nodes (31): setMachineBlockEntities(), isSolid(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), LightEngine, equalBytes() (+23 more)

### Community 14 - "explosifs.test.js"
Cohesion: 0.03
Nodes (42): carryItems(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, rayGrid(), CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER (+34 more)

### Community 15 - "getItem"
Cohesion: 0.05
Nodes (66): BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, breakTime(), canHarvest(), harvestDrops() (+58 more)

### Community 16 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 18 - "WorldStorage.js"
Cohesion: 0.06
Nodes (35): dumpWorlds(), req(), decode(), rleDecode(), rleDecode8(), rleEncode(), downloadSaves(), idb() (+27 more)

### Community 19 - "behaviors.js"
Cohesion: 0.04
Nodes (65): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+57 more)

### Community 20 - "structures/index.js"
Cohesion: 0.07
Nodes (56): openVault(), rollTable(), trialReward(), vaultLoot(), GRAD3, mulberry32(), int(), LOOSE (+48 more)

### Community 21 - "crafting.js"
Cohesion: 0.03
Nodes (30): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, SHEEP_COLORS (+22 more)

### Community 22 - "treeFall.js"
Cohesion: 0.06
Nodes (31): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+23 more)

### Community 23 - "ioanna.test.js"
Cohesion: 0.05
Nodes (47): AXIS_Y, DIVA_MINIONS, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP, ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS (+39 more)

### Community 24 - "merveilles.js"
Cohesion: 0.05
Nodes (50): BLUE_SKULL_CHANCE, canAbsorb(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY, FLETRI_DASH_TICKS, FLETRI_REGEN_EVERY (+42 more)

### Community 25 - "PlayerView.js"
Cohesion: 0.06
Nodes (49): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+41 more)

### Community 26 - "chestAnimations.js"
Cohesion: 0.07
Nodes (29): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+21 more)

### Community 27 - "items/icons.js"
Cohesion: 0.04
Nodes (50): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+42 more)

### Community 28 - "frissons.js"
Cohesion: 0.10
Nodes (38): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+30 more)

### Community 29 - "AchievementsView.js"
Cohesion: 0.07
Nodes (23): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+15 more)

### Community 30 - "commerce.js"
Cohesion: 0.08
Nodes (32): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+24 more)

### Community 31 - "passage.js"
Cohesion: 0.07
Nodes (31): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+23 more)

### Community 32 - "Mob"
Cohesion: 0.07
Nodes (4): GoalSelector, sulfurAfterStep(), sulfurPhysics(), Mob

### Community 33 - "InventoryScreen"
Cohesion: 0.11
Nodes (9): takeFurnaceXp(), fuelValue(), maxStack(), InventoryScreen, keepContents(), loadList(), same(), saveList() (+1 more)

### Community 34 - "asie.test.js"
Cohesion: 0.06
Nodes (37): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+29 more)

### Community 35 - "IoannaFX"
Cohesion: 0.13
Nodes (16): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), IoannaFX, keyColors(), rnd(), cache (+8 more)

### Community 36 - "creatures-lot6d.test.js"
Cohesion: 0.07
Nodes (36): MeleeGoal, GuetteurGoal, GUST_COOLDOWN, HOP_COOLDOWN, isWatched(), lookDir(), SONIC_CHARGE, SONIC_COOLDOWN (+28 more)

### Community 37 - "models.js"
Cohesion: 0.06
Nodes (42): animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+34 more)

### Community 38 - "bannerPatterns.js"
Cohesion: 0.09
Nodes (36): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+28 more)

### Community 39 - "StationAnimations"
Cohesion: 0.12
Nodes (6): animatedStation(), bellAngle(), ease(), heatColor(), StationAnimations, hammerAngle()

### Community 40 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 41 - "discFX.js"
Cohesion: 0.08
Nodes (26): MOODS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS (+18 more)

### Community 42 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 43 - "Player"
Cohesion: 0.09
Nodes (4): hugPoint(), slideVelocity(), Player, pointInBoxes()

### Community 44 - "stationAnimations.js"
Cohesion: 0.08
Nodes (30): getTerrainMaterial(), ANVIL, _axis, BELL, bindStationAnimations(), boxesOf(), BREW, buffer() (+22 more)

### Community 45 - "Weather"
Cohesion: 0.08
Nodes (7): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), Weather, run()

### Community 46 - "citadelle.js"
Cohesion: 0.15
Nodes (35): BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 47 - "transport.test.js"
Cohesion: 0.08
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), canSaddle(), IRON, LEATHER, LEATHER_DARK (+22 more)

### Community 48 - "Menus.js"
Cohesion: 0.10
Nodes (21): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+13 more)

### Community 49 - "trees.js"
Cohesion: 0.13
Nodes (37): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+29 more)

### Community 50 - "rand"
Cohesion: 0.13
Nodes (32): Ambience, BIG_FIRE, birdSong(), bloopSound(), bubblesSound(), caveWhisper(), columnSound(), cricketSound() (+24 more)

### Community 51 - "spritePixels"
Cohesion: 0.19
Nodes (31): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+23 more)

### Community 52 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 53 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 54 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 55 - "IoannaGenerator.js"
Cohesion: 0.10
Nodes (17): ARRIVAL_PORTAL, B(), biomeAngle(), clamp01(), FEATURES, GROUND, IOANNA_BIOME_NAMES_FR, IOANNA_LOOT_TABLES (+9 more)

### Community 56 - "airBox"
Cohesion: 0.07
Nodes (7): airBox(), floorBelow(), HoverGoal, SwoopGoal, CloudGoal, hoverHeight(), PaperGoal

### Community 57 - "ChaseGoal"
Cohesion: 0.06
Nodes (7): ChaseGoal, ExplodeGoal, VexGoal, GustGoal, ShellGoal, SniffGoal, RangedGoal

### Community 58 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+9 more)

### Community 59 - "heldItem.js"
Cohesion: 0.08
Nodes (31): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock(), faceTexture() (+23 more)

### Community 60 - "beaconBeams.js"
Cohesion: 0.12
Nodes (17): BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT, CUBE (+9 more)

### Community 61 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 62 - "balise.test.js"
Cohesion: 0.12
Nodes (29): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+21 more)

### Community 63 - "drawBlockIcon"
Cohesion: 0.11
Nodes (33): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+25 more)

### Community 64 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 65 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 66 - "AvatarPreview.js"
Cohesion: 0.13
Nodes (20): warmModelTypes(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), uniforms (+12 more)

### Community 67 - "PlayerView"
Cohesion: 0.14
Nodes (10): tintArmor(), tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve() (+2 more)

### Community 68 - "hash2D"
Cohesion: 0.14
Nodes (5): bilerp(), NetherGenerator, hash2D(), SimplexNoise, chunk()

### Community 69 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 70 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 71 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 72 - "buildChunkMesh"
Cohesion: 0.12
Nodes (28): terrainGeometry(), buildTreeMesh(), texVariant(), BARK, entryFor(), INDEX, LOG_WOODS, logIndexOf() (+20 more)

### Community 73 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 74 - "mannequin.test.js"
Cohesion: 0.10
Nodes (16): BlockEntities, syncFurnaceLit(), dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw() (+8 more)

### Community 75 - "blockTextures.js"
Cohesion: 0.10
Nodes (25): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, crystalline(), DEFS, facets() (+17 more)

### Community 76 - "ramp"
Cohesion: 0.18
Nodes (30): baleEnd(), baleSide(), bee(), comb(), coral(), deadCoral(), fbm(), fineRock() (+22 more)

### Community 77 - "Goal"
Cohesion: 0.07
Nodes (5): FollowParentGoal, Goal, SulfurGoal, SeekShadeGoal, SitGoal

### Community 78 - "PortalOpening"
Cohesion: 0.18
Nodes (6): clamp01(), easeOutBack(), phase(), PortalOpening, rnd(), smooth()

### Community 80 - "railing.js"
Cohesion: 0.10
Nodes (25): canonicalParts(), CF, CF_DIRS, decodeRailing(), DIR_LIST, DIRS, END, faceIndex() (+17 more)

### Community 81 - "mobVoices.js"
Cohesion: 0.09
Nodes (22): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+14 more)

### Community 82 - "ioannaPortalOpening.js"
Cohesion: 0.16
Nodes (12): FLOOR_RING, clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening, ORB_COLORS (+4 more)

### Community 83 - "bubble-columns.test.js"
Cohesion: 0.16
Nodes (7): BubbleColumnFX, helix(), riseSpeed(), rnd(), SAND, sign(), SOUL

### Community 84 - "enchantTable.js"
Cohesion: 0.15
Nodes (26): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+18 more)

### Community 85 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 86 - "trident.js"
Cohesion: 0.13
Nodes (21): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 87 - ".damage"
Cohesion: 0.12
Nodes (6): ignoresWear(), miningMultiplier(), stationOf(), doubleChest(), chestPartner(), selectedStack()

### Community 88 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 89 - "portal.js"
Cohesion: 0.17
Nodes (22): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+14 more)

### Community 90 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 91 - "ExplosionFX"
Cohesion: 0.12
Nodes (6): Effects, SHAPES, texture(), textures, ExplosionFX, shadedCube()

### Community 92 - "creatures-lot6c.test.js"
Cohesion: 0.13
Nodes (21): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+13 more)

### Community 93 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 94 - "TerrainMaterial.js"
Cohesion: 0.12
Nodes (21): createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT, LOG_WOOD_LIST, PATTERN_DEFINES, weatherUniforms(), PATTERNS (+13 more)

### Community 95 - "Options.js"
Cohesion: 0.16
Nodes (9): DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS, timeOf() (+1 more)

### Community 97 - "frame"
Cohesion: 0.10
Nodes (15): defaultMob(), freeSpot(), h(), key(), setTrialState(), spawnSpots(), tickSpawner(), tickTrial() (+7 more)

### Community 98 - "particles.js"
Cohesion: 0.13
Nodes (17): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+9 more)

### Community 100 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 101 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 102 - "InventoryScreen.js"
Cohesion: 0.17
Nodes (19): BREW_SECONDS, FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+11 more)

### Community 103 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 104 - "enchanting.js"
Cohesion: 0.18
Nodes (18): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bookCost(), compatible(), countBookshelves(), describeEnchants() (+10 more)

### Community 105 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 106 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 107 - "stations.js"
Cohesion: 0.16
Nodes (19): ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), dyeOf(), grindstoneResult(), isSmithingTemplate() (+11 more)

### Community 108 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 109 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 110 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 111 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 112 - "Vitals"
Cohesion: 0.18
Nodes (3): Vitals, makePlayer(), player()

### Community 114 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 115 - "CopperGolemGoal"
Cohesion: 0.16
Nodes (6): chestsAround(), CopperGolemGoal, insertInto(), isCopperChest(), isTargetChest(), roomFor()

### Community 116 - "explosionFX.js"
Cohesion: 0.17
Nodes (14): cubeDir(), dustRing(), FIRE_RAMP, fireball(), fireColor(), KIND, lerp(), mushroom() (+6 more)

### Community 117 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 118 - "buildGoals"
Cohesion: 0.14
Nodes (8): Faune marine, Faune réelle, LaserGoal, LurkGoal, offset(), StingGoal, SwimGoal, buildGoals()

### Community 120 - "mobArmorModel.js"
Cohesion: 0.18
Nodes (16): buildPieces(), clamp(), crackedScale(), disposePieces(), hashN(), HORSE_PIECES, lookOf(), MAT_OF (+8 more)

### Community 121 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 122 - "portalOpening.test.js"
Cohesion: 0.15
Nodes (13): setPortalOpener(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), ignitionDistances(), planeDistance(), neighborChanged() (+5 more)

### Community 123 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 124 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 125 - "Blast.js"
Cohesion: 0.22
Nodes (9): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+1 more)

### Community 126 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 127 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 128 - "DayCycle.js"
Cohesion: 0.12
Nodes (10): DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET, ZENITH_DAY (+2 more)

### Community 130 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 131 - "itemName"
Cohesion: 0.26
Nodes (9): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), escapeHtml() (+1 more)

### Community 134 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Ελίζ : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 136 - "ShellBoxes"
Cohesion: 0.22
Nodes (6): easeIn(), easeOutBack(), isBox(), rnd(), ShellBoxes, tex()

### Community 138 - "texTile"
Cohesion: 0.22
Nodes (7): clamp01(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 139 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 140 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 141 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 142 - "elytres.js"
Cohesion: 0.23
Nodes (8): canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS, wearsElytra()

### Community 143 - "WaterMaterial.js"
Cohesion: 0.23
Nodes (4): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky

### Community 144 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+3 more)

### Community 145 - "trialFX.js"
Cohesion: 0.22
Nodes (8): MASKS_OBJETS, SHERD_MOTIFS, bindTrialFX(), FACING_N, keyPalette(), keyVoxels(), TINTS, UNLOCK

### Community 147 - "portalOpening.js"
Cohesion: 0.24
Nodes (9): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), portalBlastSound(), portalDroneSound(), portalOpenSound(), HIT_STOP (+1 more)

### Community 148 - "weatherSounds.js"
Cohesion: 0.31
Nodes (5): patterBuffer(), smooth(), SOUND_SPEED, thunderSound(), WeatherAudio

### Community 150 - "masse.js"
Cohesion: 0.27
Nodes (7): bonusDamage(), isSmash(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight()

### Community 151 - ".constructor"
Cohesion: 0.22
Nodes (7): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), rayBox(), raycastVoxels(), unionBox()

### Community 157 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 160 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 163 - ".landmarkColumn"
Cohesion: 0.28
Nodes (3): hash3(), textPixel(), textWidth()

### Community 170 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 171 - "drawStationIcon"
Cohesion: 0.36
Nodes (8): drawStationIcon(), stationPixel(), boxStyleColor(), pushStation(), pushStyledBox(), stationEndsX(), stationOffset(), stationRole()

### Community 179 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 182 - "nether-behaviors.js"
Cohesion: 0.47
Nodes (5): igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), PORTAL_TYPES

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1815 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **49 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `EntityManager.js`, `items.js`, `TerrainGenerator.js`, `simulation-hooks.js`, `withState`, `audio.test.js`, `blocks-behaviors.js`, `mesher.js`, `Mob.js`, `blocks.js`, `explosifs.test.js`, `getItem`, `trialFX.js`, `WorldStorage.js`, `behaviors.js`, `portalOpening.js`, `crafting.js`, `treeFall.js`, `structures/index.js`, `merveilles.js`, `PlayerView.js`, `chestAnimations.js`, `items/icons.js`, `ioanna.test.js`, `AchievementsView.js`, `commerce.js`, `passage.js`, `asie.test.js`, `IoannaFX`, `creatures-lot6d.test.js`, `models.js`, `bannerPatterns.js`, `mannequins.js`, `minimap.test.js`, `stationAnimations.js`, `citadelle.js`, `transport.test.js`, `trees.js`, `blockAnimations.test.js`, `t`, `nether-behaviors.js`, `workbenchAnimations.js`, `heldItem.js`, `balise.test.js`, `buildChunkMesh`, `mannequin.test.js`, `blockTextures.js`, `railing.js`, `portal.js`, `creatures-lot6c.test.js`, `TerrainMaterial.js`, `particles.js`, `InventoryScreen.js`, `enchanting.js`, `fishing.js`, `fonctionnels.js`, `stations.js`, `attelage.js`, `morts-vivants.js`, `portalOpening.test.js`, `Blast.js`, `blockDecor.js`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0269821802178775 - nodes in this community are weakly interconnected._
- **Why does `three` connect `items.js` to `EntityManager.js`, `DayCycle.js`, `BLOCK_DEFS`, `simulation-hooks.js`, `audio.test.js`, `main.js`, `Mob.js`, `blocks.js`, `explosifs.test.js`, `getItem`, `WaterMaterial.js`, `trialFX.js`, `portalOpening.js`, `treeFall.js`, `ioanna.test.js`, `merveilles.js`, `PlayerView.js`, `chestAnimations.js`, `frissons.js`, `commerce.js`, `passage.js`, `PostFX`, `asie.test.js`, `IoannaFX`, `creatures-lot6d.test.js`, `models.js`, `bannerPatterns.js`, `mannequins.js`, `discFX.js`, `stationAnimations.js`, `transport.test.js`, `blockAnimations.test.js`, `PotionFX`, `workbenchAnimations.js`, `heldItem.js`, `beaconBeams.js`, `AvatarPreview.js`, `ioannaPortalOpening.js`, `enchantTable.js`, `trident.js`, `ExplosionFX`, `creatures-lot6c.test.js`, `TerrainMaterial.js`, `particles.js`, `fishing.js`, `attelage.js`, `package.json`, `explosionFX.js`, `mobArmorModel.js`, `portalOpening.test.js`, `armorModel.js`, `blockDecor.js`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `items.js` be split into smaller, more focused modules?**
  _Cohesion score 0.035838779956427015 - nodes in this community are weakly interconnected._
- **Why does `getItem()` connect `getItem` to `EntityManager.js`, `items.js`, `BLOCK_DEFS`, `itemName`, `simulation-hooks.js`, `withState`, `Mob.js`, `blocks.js`, `Throwables`, `elytres.js`, `structures/index.js`, `crafting.js`, `ioanna.test.js`, `merveilles.js`, `PlayerView.js`, `items/icons.js`, `InventoryScreen`, `ItemPreview`, `IoannaFX`, `creatures-lot6d.test.js`, `bannerPatterns.js`, `mannequins.js`, `Player`, `transport.test.js`, `heldItem.js`, `drawBlockIcon`, `.itemArc`, `AvatarPreview.js`, `mannequin.test.js`, `.damage`, `creatures-lot6c.test.js`, `particles.js`, `InventoryScreen.js`, `enchanting.js`, `fonctionnels.js`, `stations.js`, `armorModel.js`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._