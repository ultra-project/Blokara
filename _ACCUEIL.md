# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 347 files · ~770,555 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5495 nodes · 15751 edges · 181 communities (139 shown, 42 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 756 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5a8a1e8b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blockIndex
- survie.test.js
- blocks.js
- getItem
- behaviors.js
- synth.js
- EntityManager
- main.js
- three
- blockTextures.js
- mesher.js
- EntityManager.js
- ParticleSystem
- crafting.js
- voltite-machines.js
- treeFall.js
- voltite.js
- Mob.js
- structures/index.js
- fonctionnels.test.js
- items/icons.js
- EliseGenerator.js
- portalOpening.js
- World
- buildGoals
- Mob
- Player.js
- noise
- AchievementsView.js
- StationAnimations
- discFX.js
- models.js
- InventoryScreen
- explosionFX.js
- blocks-behaviors.js
- minimap.test.js
- creatures-lot6d.test.js
- t
- Menus.js
- trees.js
- Goal
- frissons.js
- introWater.js
- obtention.test.js
- ai-merveilles.js
- harness.js
- rgb
- beaconBeams.js
- workbenchAnimations.js
- rand
- airBox
- Vehicle.js
- bannerPatterns.js
- blockAnimations.js
- citadelle.js
- Hud.js
- AudioEngine
- merveilles.js
- fire.js
- heldItem.js
- hash2D
- Simulation
- pages.yml
- Player
- keybinds.js
- asie.js
- dynamite.test.js
- ai-profondeurs.js
- bardes.js
- ItemEntity.js
- vnoise
- PlayerView
- enchantTable.js
- EliseGenerator
- ChunkWriter
- steps
- trident.js
- chestAnimations.js
- Mannequins
- commerce.js
- PlayerView.js
- Blokara
- ItemPreview.js
- creatures-lot6c.test.js
- PoleSlideFX
- balise.js
- WorldStorage.js
- EnchantTables
- InventoryScreen.js
- ChestAnimations
- weaponAnim.js
- stationAnimations.js
- LightEngine
- audio.test.js
- music.js
- mul
- Fireball
- portal.js
- Weather
- flowerSprites.js
- Quality.js
- Options.js
- Weather.js
- WeaponFX
- WeatherState
- spritePixels
- package.json
- initAudioAndParticles
- headPainter
- retintAll
- .damage
- enchanting.js
- sacs-livres.test.js
- morts-vivants.js
- armorModel.js
- DayCycle.js
- shellBoxes.js
- BlockReader
- Experience
- blockDecor.js
- itemName
- mannequins.js
- surroundings.js
- mix
- commands.js
- Keybinds
- FugitiveGoal
- leashes.js
- TradeScreen.js
- categories.js
- Vitals
- BannerCloth
- steps
- Blast
- .applyPhysics
- Throwables
- explosiveTexture.js
- particles.js
- NetherGenerator.js
- weatherSounds.js
- iconURL
- bowModel.js
- LucineGoal
- FletriGoal
- .constructor
- ElytraFX
- MobArmorFX
- VolumeSettings
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- computeBoxes
- PostFX
- Chat
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- TemptGoal
- sampleFace
- BreedGoal
- IdleLookGoal
- PanicGoal
- StriderGoal
- Preparation
- WaterfallFX
- masse.js
- hexRgb
- ParticlePool
- SulfurGoal
- EFFECT_INFO
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `noise()` - 128 edges
4. `EntityManager` - 127 edges
5. `bindSoundEvents()` - 124 edges
6. `withState()` - 117 edges
7. `getItem()` - 116 edges
8. `BLOCK_DEFS` - 116 edges
9. `envAD()` - 115 edges
10. `rnd()` - 111 edges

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

## Communities (181 total, 42 thin omitted)

### Community 0 - "blockIndex"
Cohesion: 0.03
Nodes (104): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), blockIndex(), SEA_LEVEL (+96 more)

### Community 1 - "survie.test.js"
Cohesion: 0.03
Nodes (92): armorEnchantReduction(), bonusDamage(), miningMultiplier(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance() (+84 more)

### Community 2 - "blocks.js"
Cohesion: 0.05
Nodes (71): BURNT, RING_CACHE, VITRIFY, rayGrid(), hydrateTick(), iconBoxes(), bindBlockAnimations(), meshOne() (+63 more)

### Community 3 - "getItem"
Cohesion: 0.04
Nodes (73): canSaddle(), VERDICT, events, listeners, canLeash(), consume(), creative(), LEASH_BREAK (+65 more)

### Community 4 - "behaviors.js"
Cohesion: 0.03
Nodes (80): lookFacing(), smeltResult(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def() (+72 more)

### Community 5 - "synth.js"
Cohesion: 0.09
Nodes (103): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+95 more)

### Community 6 - "EntityManager"
Cohesion: 0.04
Nodes (18): directionText(), EntityManager, rollCounsel(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize() (+10 more)

### Community 7 - "main.js"
Cohesion: 0.02
Nodes (90): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+82 more)

### Community 8 - "three"
Cohesion: 0.05
Nodes (68): three, BARTER, COUNSEL, LOOT, rollBarter(), rollLoot(), animateModel(), buildModel() (+60 more)

### Community 9 - "blockTextures.js"
Cohesion: 0.05
Nodes (71): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+63 more)

### Community 10 - "mesher.js"
Cohesion: 0.04
Nodes (83): drawStationIcon(), stationPixel(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, BARREL_AXIS (+75 more)

### Community 11 - "EntityManager.js"
Cohesion: 0.05
Nodes (65): rayBox(), canMergeStacks(), mergeStacks(), MODEL_TYPES, AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns() (+57 more)

### Community 13 - "crafting.js"
Cohesion: 0.04
Nodes (26): findItem(), runCommand(), blockDrops(), breakTime(), canHarvest(), loot, RECIPES, TIER_LEVEL (+18 more)

### Community 14 - "voltite-machines.js"
Cohesion: 0.04
Nodes (49): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+41 more)

### Community 15 - "treeFall.js"
Cohesion: 0.06
Nodes (34): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+26 more)

### Community 16 - "voltite.js"
Cohesion: 0.07
Nodes (66): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+58 more)

### Community 17 - "Mob.js"
Cohesion: 0.05
Nodes (44): ExplodeGoal, fleeFrom(), FUGITIVE_REST, FUGITIVE_RUN, heightOf(), MeleeGoal, GuetteurGoal, StumpGoal (+36 more)

### Community 18 - "structures/index.js"
Cohesion: 0.07
Nodes (57): GRAD3, mulberry32(), TEMPLE_EXTENT, TEMPLE_REGION, int(), LOOSE, regionSeed(), KINDS (+49 more)

### Community 19 - "fonctionnels.test.js"
Cohesion: 0.06
Nodes (47): CONTAINER_TYPES, currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater() (+39 more)

### Community 20 - "items/icons.js"
Cohesion: 0.06
Nodes (59): BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+51 more)

### Community 21 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (54): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf(), DISTRICTS (+46 more)

### Community 22 - "portalOpening.js"
Cohesion: 0.09
Nodes (27): bigExplosionSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalFlameSound(), PORTAL_TYPES (+19 more)

### Community 23 - "World"
Cohesion: 0.09
Nodes (21): setMachineBlockEntities(), createWaterMaterial(), isSolid(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), equalBytes() (+13 more)

### Community 24 - "buildGoals"
Cohesion: 0.05
Nodes (18): BarterGoal, CounselGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN (+10 more)

### Community 25 - "Mob"
Cohesion: 0.06
Nodes (8): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, sizesOf(), validVariant(), wearsGold()

### Community 26 - "Player.js"
Cohesion: 0.06
Nodes (43): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+35 more)

### Community 27 - "noise"
Cohesion: 0.10
Nodes (48): caveWhisper(), breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound() (+40 more)

### Community 28 - "AchievementsView.js"
Cohesion: 0.08
Nodes (21): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+13 more)

### Community 29 - "StationAnimations"
Cohesion: 0.12
Nodes (5): animatedStation(), ease(), heatColor(), StationAnimations, hammerAngle()

### Community 30 - "discFX.js"
Cohesion: 0.07
Nodes (28): MOODS, MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01() (+20 more)

### Community 31 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+35 more)

### Community 32 - "InventoryScreen"
Cohesion: 0.12
Nodes (9): countBookshelves(), maxStack(), fitsSlot(), beaconPyramid(), InventoryScreen, keepContents(), loadList(), same() (+1 more)

### Community 33 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 34 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 35 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 36 - "creatures-lot6d.test.js"
Cohesion: 0.09
Nodes (37): findGround(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+29 more)

### Community 37 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, PAGE_CHARS, TITLE_CHARS, blockName(), lang, nav, t(), debugLines() (+8 more)

### Community 38 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 39 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 40 - "Goal"
Cohesion: 0.06
Nodes (6): FollowParentGoal, Goal, LookAtPlayerGoal, SeekShadeGoal, SitGoal, SlimeGoal

### Community 41 - "frissons.js"
Cohesion: 0.12
Nodes (25): BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf(), FACING_COS (+17 more)

### Community 42 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 43 - "obtention.test.js"
Cohesion: 0.08
Nodes (24): SHEEP_COLORS, isShearable(), ENCHANTMENTS, randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH (+16 more)

### Community 44 - "ai-merveilles.js"
Cohesion: 0.08
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+14 more)

### Community 45 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 46 - "rgb"
Cohesion: 0.10
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+28 more)

### Community 47 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 48 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (17): disposeHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+9 more)

### Community 49 - "rand"
Cohesion: 0.13
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), cricketSound(), dripSound(), fireSound(), lavaSound() (+20 more)

### Community 50 - "airBox"
Cohesion: 0.07
Nodes (7): airBox(), floorBelow(), HoverGoal, SwoopGoal, CloudGoal, hoverHeight(), PaperGoal

### Community 51 - "Vehicle.js"
Cohesion: 0.08
Nodes (13): BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits(), railHeight() (+5 more)

### Community 52 - "bannerPatterns.js"
Cohesion: 0.11
Nodes (28): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, BASIC_PATTERNS, composeBanner(), DYE_HEX, DYE_NAMES (+20 more)

### Community 53 - "blockAnimations.js"
Cohesion: 0.11
Nodes (15): animatable(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key(), LAND_TIME (+7 more)

### Community 54 - "citadelle.js"
Cohesion: 0.15
Nodes (31): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+23 more)

### Community 55 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 56 - "AudioEngine"
Cohesion: 0.09
Nodes (8): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), RateLimiter, VoicePool

### Community 57 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 58 - "fire.js"
Cohesion: 0.11
Nodes (27): chainFuse(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, AGES, agesOf(), catchAt(), consume() (+19 more)

### Community 59 - "heldItem.js"
Cohesion: 0.09
Nodes (30): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), faceTexture(), faceTextures (+22 more)

### Community 60 - "hash2D"
Cohesion: 0.14
Nodes (5): bilerp(), NetherGenerator, hash2D(), SimplexNoise, chunk()

### Community 61 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 62 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 64 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 65 - "asie.js"
Cohesion: 0.10
Nodes (26): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+18 more)

### Community 66 - "dynamite.test.js"
Cohesion: 0.09
Nodes (14): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn() (+6 more)

### Community 67 - "ai-profondeurs.js"
Cohesion: 0.08
Nodes (12): ChaseGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN, isWatched(), lookDir(), ShellGoal, SniffGoal (+4 more)

### Community 68 - "bardes.js"
Cohesion: 0.10
Nodes (23): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt() (+15 more)

### Community 69 - "ItemEntity.js"
Cohesion: 0.12
Nodes (13): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), placeInHand(), addGlint() (+5 more)

### Community 70 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+20 more)

### Community 71 - "PlayerView"
Cohesion: 0.16
Nodes (6): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 72 - "enchantTable.js"
Cohesion: 0.15
Nodes (26): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+18 more)

### Community 73 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), textPixel(), textWidth()

### Community 74 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 75 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 76 - "trident.js"
Cohesion: 0.13
Nodes (21): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 77 - "chestAnimations.js"
Cohesion: 0.11
Nodes (23): getTerrainMaterial(), _axis, BARREL_GLOW, bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 78 - "Mannequins"
Cohesion: 0.18
Nodes (4): isMannequin(), Mannequins, mix(), rnd()

### Community 79 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 80 - "PlayerView.js"
Cohesion: 0.08
Nodes (25): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+17 more)

### Community 81 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 82 - "ItemPreview.js"
Cohesion: 0.15
Nodes (13): warmModelTypes(), guardShaders(), ready(), keep, lightStamp(), linked, linkProgram(), nextFrame() (+5 more)

### Community 83 - "creatures-lot6c.test.js"
Cohesion: 0.12
Nodes (22): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+14 more)

### Community 84 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 85 - "balise.js"
Cohesion: 0.16
Nodes (22): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+14 more)

### Community 86 - "WorldStorage.js"
Cohesion: 0.16
Nodes (12): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+4 more)

### Community 87 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 88 - "InventoryScreen.js"
Cohesion: 0.13
Nodes (21): MAX_LEVEL, PAYMENTS, POWERS, SECONDARY, FUEL_BREWS, STATIONS, sameExtra(), stackExtra() (+13 more)

### Community 89 - "ChestAnimations"
Cohesion: 0.15
Nodes (4): tintHeldItem(), animatedContainer(), barrelFrame(), ChestAnimations

### Community 90 - "weaponAnim.js"
Cohesion: 0.17
Nodes (17): CAM, drawCurve(), FP, holdTremble(), IMPACT_T, impactTime(), releaseFollow(), sampleTrack() (+9 more)

### Community 92 - "stationAnimations.js"
Cohesion: 0.11
Nodes (20): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), center() (+12 more)

### Community 93 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 94 - "audio.test.js"
Cohesion: 0.12
Nodes (13): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), KNOWN_VOICES (+5 more)

### Community 95 - "music.js"
Cohesion: 0.15
Nodes (21): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), nearestIndex(), pad() (+13 more)

### Community 96 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 97 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 98 - "portal.js"
Cohesion: 0.18
Nodes (18): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+10 more)

### Community 100 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 101 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 102 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 103 - "Weather.js"
Cohesion: 0.17
Nodes (14): SOUND_SPEED, DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE, SNOWY, WEATHER_STATES (+6 more)

### Community 104 - "WeaponFX"
Cohesion: 0.18
Nodes (7): thrown, bindWeaponFX(), FOAM, LOYAL, rnd(), STEEL, WeaponFX

### Community 105 - "WeatherState"
Cohesion: 0.11
Nodes (6): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), run()

### Community 106 - "spritePixels"
Cohesion: 0.25
Nodes (14): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, railImage() (+6 more)

### Community 107 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 108 - "initAudioAndParticles"
Cohesion: 0.19
Nodes (4): initAudioAndParticles(), safeLocalStorage(), createMusicBus(), MusicDirector

### Community 109 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 110 - "retintAll"
Cohesion: 0.16
Nodes (19): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lepisme(), lum(), mite_ombre() (+11 more)

### Community 112 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 113 - "sacs-livres.test.js"
Cohesion: 0.26
Nodes (14): BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+6 more)

### Community 114 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 115 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 116 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 117 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 119 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 120 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 121 - "itemName"
Cohesion: 0.26
Nodes (9): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), escapeHtml() (+1 more)

### Community 122 - "mannequins.js"
Cohesion: 0.15
Nodes (13): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), OAK (+5 more)

### Community 123 - "surroundings.js"
Cohesion: 0.17
Nodes (10): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS (+2 more)

### Community 124 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 125 - "commands.js"
Cohesion: 0.14
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+5 more)

### Community 128 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 129 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 130 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 131 - "categories.js"
Cohesion: 0.21
Nodes (11): blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory(), MECHANISM_MODELS, MECHANISMS, MINERAL (+3 more)

### Community 132 - "Vitals"
Cohesion: 0.26
Nodes (3): Vitals, makePlayer(), player()

### Community 134 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 135 - "Blast"
Cohesion: 0.27
Nodes (6): Blast, burntOf(), keyOf(), now(), ringColumns(), vitrified()

### Community 137 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 138 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 139 - "particles.js"
Cohesion: 0.24
Nodes (9): bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid() (+1 more)

### Community 140 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 141 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 142 - "iconURL"
Cohesion: 0.35
Nodes (9): bannerSig(), iconCanvas(), iconURL(), cache, canvas32(), stackIconCanvas(), stackIconSig(), stackIconURL() (+1 more)

### Community 143 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 146 - ".constructor"
Cohesion: 0.22
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 153 - "computeBoxes"
Cohesion: 0.28
Nodes (9): rot(), B(), computeBoxes(), lanternBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox() (+1 more)

### Community 154 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 162 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 170 - "masse.js"
Cohesion: 0.47
Nodes (5): SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1614 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `blockIndex`, `survie.test.js`, `getItem`, `behaviors.js`, `categories.js`, `blockTextures.js`, `mesher.js`, `EntityManager.js`, `particles.js`, `crafting.js`, `voltite-machines.js`, `treeFall.js`, `voltite.js`, `Mob.js`, `iconURL`, `fonctionnels.test.js`, `items/icons.js`, `NetherGenerator.js`, `portalOpening.js`, `structures/index.js`, `Player.js`, `AchievementsView.js`, `models.js`, `blocks-behaviors.js`, `minimap.test.js`, `creatures-lot6d.test.js`, `t`, `trees.js`, `obtention.test.js`, `ai-merveilles.js`, `workbenchAnimations.js`, `rand`, `Vehicle.js`, `bannerPatterns.js`, `blockAnimations.js`, `citadelle.js`, `merveilles.js`, `fire.js`, `heldItem.js`, `dynamite.test.js`, `ItemEntity.js`, `chestAnimations.js`, `PlayerView.js`, `creatures-lot6c.test.js`, `PoleSlideFX`, `balise.js`, `WorldStorage.js`, `InventoryScreen.js`, `stationAnimations.js`, `audio.test.js`, `portal.js`, `Weather.js`, `enchanting.js`, `morts-vivants.js`, `shellBoxes.js`, `blockDecor.js`, `mannequins.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blockIndex` be split into smaller, more focused modules?**
  _Cohesion score 0.02587154130456498 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `blockIndex`, `survie.test.js`, `getItem`, `behaviors.js`, `categories.js`, `main.js`, `three`, `mesher.js`, `EntityManager.js`, `NetherGenerator.js`, `crafting.js`, `voltite-machines.js`, `treeFall.js`, `voltite.js`, `Mob.js`, `structures/index.js`, `fonctionnels.test.js`, `EliseGenerator.js`, `portalOpening.js`, `Player.js`, `blocks-behaviors.js`, `minimap.test.js`, `creatures-lot6d.test.js`, `trees.js`, `citadelle.js`, `merveilles.js`, `fire.js`, `asie.js`, `dynamite.test.js`, `enchantTable.js`, `creatures-lot6c.test.js`, `audio.test.js`, `portal.js`, `Weather.js`, `enchanting.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 121 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 121 INFERRED edges - model-reasoned connections that need verification._
- **Should `survie.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.029988004798080767 - nodes in this community are weakly interconnected._