# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 380 files · ~871,881 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6067 nodes · 17447 edges · 196 communities (150 shown, 46 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 848 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `11538cbf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blocks.js
- items.js
- synth.js
- main.js
- getItem
- simulation-hooks.js
- structures/index.js
- mesher.js
- events.js
- TerrainGenerator.js
- constants.js
- items/icons.js
- audio.test.js
- EntityManager
- EntityManager.js
- InventoryScreen.js
- introWater.js
- ParticleSystem
- balise.js
- trees.js
- SaveFile.js
- simulation.js
- hash2D
- InventoryScreen
- blockIndex
- ai.js
- voltite.js
- Mob
- obtention.test.js
- ai-merveilles.js
- AchievementsView.js
- bannerPatterns.js
- models.js
- chestAnimations.js
- IoannaFX
- StationAnimations
- crafting.js
- explosionFX.js
- blocks-behaviors.js
- mannequins.js
- Goal
- ioanna.test.js
- stationAnimations.js
- citadelle.js
- rand
- t
- fonctionnels.js
- spritePixels
- discFX.js
- PotionFX
- Vehicle.js
- harness.js
- voltite-machines.js
- Menus.js
- Blast.js
- fire.js
- buildGoals
- merveilles.js
- rgb
- Hud.js
- workbenchAnimations.js
- PlayerView
- TreeFalls
- TrialFX
- ChaseGoal
- Mob.js
- ai-profondeurs.js
- profondeurs.js
- treeFall.js
- weaponAnim.js
- Simulation
- pages.yml
- offline.js
- vnoise
- passage.js
- particles.js
- PortalOpening
- EliseGenerator
- trident.js
- ioannaPortalOpening.js
- steps
- Blokara
- ItemEntity.js
- buildHeldItem
- blocs.test.js
- enchantTable.js
- commerce.js
- Player
- PoleSlideFX
- Options.js
- EliseGenerator.js
- commands.js
- frissons.js
- portal.js
- EnchantTables
- ioannaModels
- textures.test.js
- EliseCity.js
- LightEngine
- Body
- mul
- illageois.js
- Experience
- PlayerView.js
- IoannaGenerator
- explosifs.test.js
- flowerSprites.js
- Quality.js
- ramp
- Weather.js
- Fireball.js
- mix
- attelage.js
- WeatherState
- ChestAnimations
- Weather
- package.json
- headPainter
- portalOpening.js
- tridentModel.js
- .tick
- .updateActions
- morts-vivants.js
- keybinds.js
- armorModel.js
- DayCycle.js
- PassageFX
- shellBoxes.js
- blockTextures.js
- AvoidPlayerGoal
- blockDecor.js
- ChunkWriter
- surroundings.js
- faune.js
- retintAll
- BookScreen
- .constructor
- Keybinds
- WorldMap
- FugitiveGoal
- emitPower
- heldItem.js
- BannerCloth
- WeaponFX
- steps
- elise-ville.test.js
- .update
- Throwables
- explosiveTexture.js
- WaterMaterial.js
- Tutorial
- texTile
- bardes.js
- potionEffects.js
- weatherSounds.js
- ai-ioanna.js
- mobVoices.js
- LucineGoal
- FletriGoal
- Arrow
- ElytraFX
- MobArmorFX
- hex
- FlyGoal
- GoHomeGoal
- PostFX
- ItemPreview
- Minimap
- EatGrassGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- Preparation
- seeds
- buildingTextures
- IdleLookGoal
- StriderGoal
- WaterfallFX
- enchantFX.js
- masse.js
- .onRightPress
- hexRgb
- ParticlePool
- Stats
- hybridOf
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

## Communities (196 total, 46 thin omitted)

### Community 0 - "blocks.js"
Cohesion: 0.03
Nodes (104): BlockEntities, LOOT_BLOCKS, addToCampfire(), dressMannequin(), lowerOf(), nextPose(), POSES, slotAtHeight() (+96 more)

### Community 1 - "items.js"
Cohesion: 0.03
Nodes (91): three, ARROW_GRAVITY, FORWARD, TIP_GEO, hit, TICK, BARTER, COUNSEL (+83 more)

### Community 2 - "synth.js"
Cohesion: 0.07
Nodes (143): caveWhisper(), hiss(), vocal(), bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P (+135 more)

### Community 3 - "main.js"
Cohesion: 0.02
Nodes (102): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+94 more)

### Community 4 - "getItem"
Cohesion: 0.04
Nodes (83): climateOf(), pickVariant(), BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED (+75 more)

### Community 5 - "simulation-hooks.js"
Cohesion: 0.03
Nodes (76): randomBook(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+68 more)

### Community 6 - "structures/index.js"
Cohesion: 0.04
Nodes (85): GRAD3, mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+77 more)

### Community 7 - "mesher.js"
Cohesion: 0.03
Nodes (92): rot(), drawStationIcon(), stationPixel(), PATTERN, texRoleVariant(), texVariant(), AO_LEVELS, aoTmp (+84 more)

### Community 8 - "events.js"
Cohesion: 0.05
Nodes (65): canSaddle(), events, listeners, nearestPlace(), SEARCH_RADII, useExplorationMap(), byKey, byKind (+57 more)

### Community 9 - "TerrainGenerator.js"
Cohesion: 0.03
Nodes (69): BIOME_NAMES_FR, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves() (+61 more)

### Community 10 - "constants.js"
Cohesion: 0.05
Nodes (61): MAX_BAMBOO_HEIGHT, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), CANOPY (+53 more)

### Community 11 - "items/icons.js"
Cohesion: 0.04
Nodes (85): AWN, badgeRows(), BARK, beaconCorePixel(), BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB (+77 more)

### Community 12 - "audio.test.js"
Cohesion: 0.04
Nodes (28): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+20 more)

### Community 13 - "EntityManager"
Cohesion: 0.06
Nodes (11): findGround(), directionText(), EntityManager, herdSize(), woolItem(), makeManager(), makeManager(), makeManager() (+3 more)

### Community 14 - "EntityManager.js"
Cohesion: 0.04
Nodes (75): ARROW_SPEED, rayBox(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, canSpawnBatAt(), canSpawnEliseAt(), canSpawnHostileAt() (+67 more)

### Community 15 - "InventoryScreen.js"
Cohesion: 0.05
Nodes (65): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), bookCost(), compatible(), countBookshelves() (+57 more)

### Community 16 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 18 - "balise.js"
Cohesion: 0.06
Nodes (46): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+38 more)

### Community 19 - "trees.js"
Cohesion: 0.07
Nodes (56): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), isSoil(), placeTrees() (+48 more)

### Community 20 - "SaveFile.js"
Cohesion: 0.07
Nodes (27): dumpWorlds(), req(), downloadSaves(), idb(), localSnapshot(), mergeIntoBrowser(), packBrowserSaves(), PICKER_TYPES (+19 more)

### Community 21 - "simulation.js"
Cohesion: 0.06
Nodes (35): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+27 more)

### Community 22 - "hash2D"
Cohesion: 0.07
Nodes (18): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+10 more)

### Community 23 - "InventoryScreen"
Cohesion: 0.10
Nodes (14): findItem(), normalize(), maxStack(), sameExtra(), stackExtra(), beaconPyramid(), escapeHtml(), InventoryScreen (+6 more)

### Community 24 - "blockIndex"
Cohesion: 0.10
Nodes (19): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), equalBytes(), World, makeWorld() (+11 more)

### Community 25 - "ai.js"
Cohesion: 0.05
Nodes (15): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, GhastGoal, heightOf(), HoverGoal, carryItems() (+7 more)

### Community 26 - "voltite.js"
Cohesion: 0.08
Nodes (49): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+41 more)

### Community 27 - "Mob"
Cohesion: 0.07
Nodes (5): sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, wearsGold()

### Community 28 - "obtention.test.js"
Cohesion: 0.07
Nodes (37): EXPLORE_NAMES, isShearable(), ENCHANTMENTS, defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key() (+29 more)

### Community 29 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (23): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+15 more)

### Community 30 - "AchievementsView.js"
Cohesion: 0.08
Nodes (21): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+13 more)

### Community 31 - "bannerPatterns.js"
Cohesion: 0.09
Nodes (37): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+29 more)

### Community 32 - "models.js"
Cohesion: 0.06
Nodes (42): animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS (+34 more)

### Community 33 - "chestAnimations.js"
Cohesion: 0.08
Nodes (37): _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+29 more)

### Community 34 - "IoannaFX"
Cohesion: 0.14
Nodes (15): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), IoannaFX, keyColors(), rnd(), cache (+7 more)

### Community 35 - "StationAnimations"
Cohesion: 0.12
Nodes (4): animatedStation(), ease(), StationAnimations, hammerAngle()

### Community 36 - "crafting.js"
Cohesion: 0.05
Nodes (8): findRecipe(), loot, matches(), shapedMatch(), TIER_LEVEL, trim(), setup(), solid()

### Community 37 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 38 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 39 - "mannequins.js"
Cohesion: 0.10
Nodes (16): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin(), Mannequins (+8 more)

### Community 40 - "Goal"
Cohesion: 0.05
Nodes (6): BarterGoal, FollowOwnerGoal, FollowParentGoal, Goal, SeekShadeGoal, WanderGoal

### Community 41 - "ioanna.test.js"
Cohesion: 0.08
Nodes (31): IOANNA_SPAWNS, EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt() (+23 more)

### Community 42 - "stationAnimations.js"
Cohesion: 0.08
Nodes (30): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW, buffer() (+22 more)

### Community 43 - "citadelle.js"
Cohesion: 0.15
Nodes (34): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+26 more)

### Community 44 - "rand"
Cohesion: 0.14
Nodes (32): Ambience, BIG_FIRE, birdSong(), bubblesSound(), cricketSound(), dripSound(), fireSound(), lavaSound() (+24 more)

### Community 45 - "t"
Cohesion: 0.09
Nodes (17): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), debugLines() (+9 more)

### Community 46 - "fonctionnels.js"
Cohesion: 0.07
Nodes (26): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held(), heldItem() (+18 more)

### Community 47 - "spritePixels"
Cohesion: 0.19
Nodes (31): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+23 more)

### Community 48 - "discFX.js"
Cohesion: 0.08
Nodes (23): bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS, DiscFX (+15 more)

### Community 49 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 50 - "Vehicle.js"
Cohesion: 0.08
Nodes (15): setAbsorbed(), sulfurKind(), BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS (+7 more)

### Community 51 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 52 - "voltite-machines.js"
Cohesion: 0.08
Nodes (31): lookFacing(), toward(), toward(), lookFacing6(), axisOf(), comparatorOutput(), def(), dispense() (+23 more)

### Community 53 - "Menus.js"
Cohesion: 0.11
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 54 - "Blast.js"
Cohesion: 0.11
Nodes (12): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+4 more)

### Community 55 - "fire.js"
Cohesion: 0.11
Nodes (27): chainFuse(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, AGES, agesOf(), catchAt(), consume() (+19 more)

### Community 56 - "buildGoals"
Cohesion: 0.07
Nodes (9): BreedGoal, CounselGoal, LaserGoal, LurkGoal, offset(), StingGoal, SitGoal, SwimGoal (+1 more)

### Community 57 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 58 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 59 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 60 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 61 - "PlayerView"
Cohesion: 0.13
Nodes (10): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), holdTremble() (+2 more)

### Community 62 - "TreeFalls"
Cohesion: 0.15
Nodes (5): getTerrainMaterial(), octant(), octantGeometry(), rnd(), TreeFalls

### Community 64 - "ChaseGoal"
Cohesion: 0.07
Nodes (9): ChaseGoal, ExplodeGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, VexGoal (+1 more)

### Community 65 - "Mob.js"
Cohesion: 0.10
Nodes (26): GoalSelector, blockTop(), DIRS4, IS_LAVA, IS_WATER, LAVA, LIQUID, SOLID (+18 more)

### Community 66 - "ai-profondeurs.js"
Cohesion: 0.07
Nodes (14): MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN, isWatched(), lookDir(), ShellGoal (+6 more)

### Community 67 - "profondeurs.js"
Cohesion: 0.09
Nodes (30): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+22 more)

### Community 68 - "treeFall.js"
Cohesion: 0.09
Nodes (26): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+18 more)

### Community 69 - "weaponAnim.js"
Cohesion: 0.12
Nodes (25): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+17 more)

### Community 70 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 71 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 72 - "offline.js"
Cohesion: 0.11
Nodes (28): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+20 more)

### Community 73 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 74 - "passage.js"
Cohesion: 0.12
Nodes (26): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+18 more)

### Community 75 - "particles.js"
Cohesion: 0.10
Nodes (21): MASKS_OBJETS, SHERD_MOTIFS, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, DEFAULT_CAPACITY, FLAG (+13 more)

### Community 76 - "PortalOpening"
Cohesion: 0.18
Nodes (6): clamp01(), easeOutBack(), phase(), PortalOpening, rnd(), smooth()

### Community 77 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 78 - "trident.js"
Cohesion: 0.13
Nodes (22): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+14 more)

### Community 79 - "ioannaPortalOpening.js"
Cohesion: 0.16
Nodes (12): FLOOR_RING, clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening, ORB_COLORS (+4 more)

### Community 80 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 81 - "Blokara"
Cohesion: 0.07
Nodes (26): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+18 more)

### Community 82 - "ItemEntity.js"
Cohesion: 0.11
Nodes (16): canMergeStacks(), ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2() (+8 more)

### Community 83 - "buildHeldItem"
Cohesion: 0.16
Nodes (17): warmModelTypes(), buildHeldItem(), disposeHeldItem(), placeInHand(), guardShaders(), ready(), keep, lightStamp() (+9 more)

### Community 84 - "blocs.test.js"
Cohesion: 0.11
Nodes (21): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+13 more)

### Community 85 - "enchantTable.js"
Cohesion: 0.16
Nodes (25): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+17 more)

### Community 86 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 88 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 89 - "Options.js"
Cohesion: 0.15
Nodes (10): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 90 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 91 - "commands.js"
Cohesion: 0.11
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+6 more)

### Community 92 - "frissons.js"
Cohesion: 0.15
Nodes (20): BEHIND_COS, buildEyes(), cellNoise(), eyeClusters(), faceCache, faceOf(), FACING_COS, haloTexture() (+12 more)

### Community 93 - "portal.js"
Cohesion: 0.17
Nodes (23): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+15 more)

### Community 94 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 97 - "textures.test.js"
Cohesion: 0.13
Nodes (20): createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, weatherUniforms(), BLOCK_COUNT, PATTERNS, TEX_DRAWS (+12 more)

### Community 98 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 99 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 101 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 102 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 103 - "Experience"
Cohesion: 0.15
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 104 - "PlayerView.js"
Cohesion: 0.09
Nodes (21): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+13 more)

### Community 105 - "IoannaGenerator"
Cohesion: 0.20
Nodes (4): B(), biomeAngle(), IoannaGenerator, SHRINE_MAT()

### Community 106 - "explosifs.test.js"
Cohesion: 0.14
Nodes (15): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), RECIPES (+7 more)

### Community 107 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 108 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 109 - "ramp"
Cohesion: 0.24
Nodes (21): baleEnd(), baleSide(), coral(), deadCoral(), fbm(), fineRock(), hashI(), hiveBottom() (+13 more)

### Community 110 - "Weather.js"
Cohesion: 0.18
Nodes (14): SOUND_SPEED, DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE, SNOWY (+6 more)

### Community 111 - "Fireball.js"
Cohesion: 0.12
Nodes (10): aimFireball(), Fireball, LARGE_FIREBALL, MUSIC_NOTE, PAPER_BALL, SMALL_FIREBALL, SOFT, SOFT_MODEL (+2 more)

### Community 112 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 113 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 114 - "WeatherState"
Cohesion: 0.11
Nodes (6): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), run()

### Community 117 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 118 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 119 - "portalOpening.js"
Cohesion: 0.18
Nodes (14): PORTAL_TYPES, setPortalOpener(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), HIT_STOP, ignitionDistances() (+6 more)

### Community 120 - "tridentModel.js"
Cohesion: 0.12
Nodes (17): BRONZE, BRONZE_L, buildTrident(), cache, LEATHER, LEATHER_L, material(), mix() (+9 more)

### Community 121 - ".tick"
Cohesion: 0.11
Nodes (12): run(), run(), run(), ticks(), run(), run(), run(), ticks() (+4 more)

### Community 123 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 124 - "keybinds.js"
Cohesion: 0.16
Nodes (11): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+3 more)

### Community 125 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 126 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 127 - "PassageFX"
Cohesion: 0.24
Nodes (3): orbGeometry(), PassageFX, rnd()

### Community 128 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 129 - "blockTextures.js"
Cohesion: 0.12
Nodes (14): alphaCache, BUILDING, cache, CORAL_KEYS, coralTones, DEFS, HAY, rawCache (+6 more)

### Community 130 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 131 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 133 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 134 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 135 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 136 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 137 - ".constructor"
Cohesion: 0.16
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 141 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Ελίζ : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 142 - "emitPower"
Cohesion: 0.30
Nodes (14): conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom(), reactDelay() (+6 more)

### Community 143 - "heldItem.js"
Cohesion: 0.22
Nodes (13): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+5 more)

### Community 146 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 147 - "elise-ville.test.js"
Cohesion: 0.17
Nodes (12): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+4 more)

### Community 148 - ".update"
Cohesion: 0.32
Nodes (5): clamp(), Frissons, rand(), smooth(), threatLevel()

### Community 149 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 150 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 151 - "WaterMaterial.js"
Cohesion: 0.21
Nodes (5): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createWaterMaterial()

### Community 153 - "texTile"
Cohesion: 0.24
Nodes (6): clamp01(), lum(), rng(), texTile(), Tile, W()

### Community 154 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 155 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 156 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 157 - "ai-ioanna.js"
Cohesion: 0.20
Nodes (6): AXIS_Y, DIVA_MINIONS, DivaGoal, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP

### Community 158 - "mobVoices.js"
Cohesion: 0.29
Nodes (9): ALIASES, clack(), defaultVoice(), hash01(), KNOWN_VOICES, mobVoice(), shape(), voiceKeyFor() (+1 more)

### Community 164 - "hex"
Cohesion: 0.33
Nodes (10): bee(), comb(), hex(), hiveBody(), nestBottom(), nestFront(), nestPaper(), nestSide() (+2 more)

### Community 168 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 175 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 178 - "seeds"
Cohesion: 0.39
Nodes (8): crystalline(), facets(), nearest(), nuggets(), reefStone(), seeds(), torus(), wrapD()

### Community 184 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 185 - "masse.js"
Cohesion: 0.47
Nodes (5): SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight()

### Community 190 - "hybridOf"
Cohesion: 0.50
Nodes (3): canMate(), hybridOf(), pairKey()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1775 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `shellBoxes.js`, `items.js`, `blockTextures.js`, `blockDecor.js`, `getItem`, `simulation-hooks.js`, `structures/index.js`, `mesher.js`, `events.js`, `TerrainGenerator.js`, `constants.js`, `items/icons.js`, `audio.test.js`, `EntityManager.js`, `InventoryScreen.js`, `heldItem.js`, `balise.js`, `trees.js`, `simulation.js`, `hash2D`, `voltite.js`, `obtention.test.js`, `ai-merveilles.js`, `AchievementsView.js`, `bannerPatterns.js`, `models.js`, `chestAnimations.js`, `IoannaFX`, `crafting.js`, `blocks-behaviors.js`, `mannequins.js`, `ioanna.test.js`, `stationAnimations.js`, `citadelle.js`, `t`, `fonctionnels.js`, `Vehicle.js`, `voltite-machines.js`, `Blast.js`, `fire.js`, `merveilles.js`, `workbenchAnimations.js`, `Mob.js`, `profondeurs.js`, `treeFall.js`, `passage.js`, `particles.js`, `ItemEntity.js`, `blocs.test.js`, `PoleSlideFX`, `portal.js`, `textures.test.js`, `illageois.js`, `PlayerView.js`, `explosifs.test.js`, `Weather.js`, `attelage.js`, `portalOpening.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02690317812269032 - nodes in this community are weakly interconnected._
- **Why does `ParticleSystem` connect `ParticleSystem` to `.lightAt`, `.itemArc`, `.jelly`, `.emitAmbient`, `particles.js`, `audio.test.js`, `enchantTable.js`, `portalOpening.js`, `hexRgb`, `ParticlePool`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `items.js` be split into smaller, more focused modules?**
  _Cohesion score 0.032090490155006285 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `items.js`, `main.js`, `getItem`, `simulation-hooks.js`, `structures/index.js`, `mesher.js`, `events.js`, `TerrainGenerator.js`, `constants.js`, `audio.test.js`, `EntityManager.js`, `InventoryScreen.js`, `trees.js`, `elise-ville.test.js`, `simulation.js`, `hash2D`, `ai.js`, `voltite.js`, `potionEffects.js`, `obtention.test.js`, `chestAnimations.js`, `blocks-behaviors.js`, `ioanna.test.js`, `stationAnimations.js`, `citadelle.js`, `voltite-machines.js`, `Blast.js`, `fire.js`, `merveilles.js`, `Mob.js`, `profondeurs.js`, `treeFall.js`, `passage.js`, `blocs.test.js`, `enchantTable.js`, `EliseGenerator.js`, `portal.js`, `textures.test.js`, `EliseCity.js`, `illageois.js`, `explosifs.test.js`, `Weather.js`, `portalOpening.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._