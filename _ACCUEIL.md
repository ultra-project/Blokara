# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 324 files · ~714,611 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5167 nodes · 14829 edges · 158 communities (131 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 732 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4f2aaee4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BLOCK_DEFS
- blockIndex
- synth.js
- Mob.js
- behaviors.js
- EntityManager.js
- withState
- main.js
- EntityManager
- elise-entities.test.js
- blockTextures.js
- audio.test.js
- ParticleSystem
- blocks.js
- mesher.js
- Goal
- getItem
- treeFall.js
- crafting.js
- items/icons.js
- fonctionnels.js
- Player
- Weather
- PlayerView.js
- citadelle.js
- events.js
- LucineGoal
- AchievementsView.js
- portalOpening.js
- chestAnimations.js
- voltite.js
- rand
- voltite-machines.js
- InventoryScreen
- commerce.js
- mannequins.js
- models.js
- StationAnimations
- blocks-behaviors.js
- t
- creatures-lot6d.test.js
- creatures-lot6c.test.js
- Vehicle.js
- itemUse.js
- trees.js
- asie.test.js
- vnoise
- introWater.js
- rgb
- workbenchAnimations.js
- heldItem.js
- beaconBeams.js
- Mob
- buildHeldItem
- nature.test.js
- Hud.js
- Menus.js
- Simulation
- pages.yml
- FugitiveGoal
- explosionFX.js
- InventoryScreen.js
- keybinds.js
- PlayerView
- music.js
- EliseGenerator
- balise.test.js
- Player.js
- blocs.test.js
- LightEngine
- steps
- World
- fire.js
- trident.js
- Blokara
- elytres.js
- sleep.js
- PoleSlideFX
- commands.js
- EnchantTables
- EliseGenerator.js
- EliseCity.js
- mul
- Chunk
- BlockAnimations
- Fireball
- fishing.js
- flowerSprites.js
- spritePixels
- buildChunkMesh
- stationAnimations.js
- Options.js
- attelage.test.js
- stations.js
- enchanting.js
- Quality.js
- enchantTable.js
- package.json
- CopperGolemGoal
- headPainter
- potions.js
- FLAG
- attelage.js
- sacs-livres.test.js
- DayCycle.js
- shellBoxes.js
- BlockReader
- harness.js
- survival.js
- Experience
- blockDecor.js
- enchantGlint.js
- Vitals
- blockAnimations.test.js
- particles.js
- mix
- rampes.js
- Keybinds
- surroundings.js
- iconURL
- TradeScreen.js
- WorldStorage
- WeaponFX
- steps
- gameplay.test.js
- Throwables
- armorModel.js
- WorldMap
- glow
- elise-ville.test.js
- FletriGoal
- emitPower
- stationModels.js
- ElytraFX
- WorkerPool
- GoHomeGoal
- PostFX
- Minimap
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- Preparation
- enchantFX.test.js
- Sheet
- Stats
- demonRoarSound
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `bindSoundEvents()` - 119 edges
5. `withState()` - 117 edges
6. `noise()` - 116 edges
7. `BLOCK_DEFS` - 112 edges
8. `rnd()` - 111 edges
9. `getItem()` - 108 edges
10. `envAD()` - 106 edges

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

## Communities (158 total, 27 thin omitted)

### Community 0 - "BLOCK_DEFS"
Cohesion: 0.04
Nodes (67): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit() (+59 more)

### Community 1 - "blockIndex"
Cohesion: 0.03
Nodes (73): createWaterMaterial(), blockIndex(), AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS (+65 more)

### Community 2 - "synth.js"
Cohesion: 0.09
Nodes (124): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+116 more)

### Community 3 - "Mob.js"
Cohesion: 0.03
Nodes (48): ChaseGoal, CounselGoal, ExplodeGoal, GoalSelector, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE (+40 more)

### Community 4 - "behaviors.js"
Cohesion: 0.03
Nodes (96): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+88 more)

### Community 5 - "EntityManager.js"
Cohesion: 0.04
Nodes (74): three, extraOf(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+66 more)

### Community 6 - "withState"
Cohesion: 0.05
Nodes (85): stateKeyOf(), withState(), B, BIOME_NAMES_FR, BIOMES, GRAD3, mulberry32(), bambooClump() (+77 more)

### Community 7 - "main.js"
Cohesion: 0.02
Nodes (90): removeAchievements(), findPortalSite(), portalTypeOf(), achievements, achToast, beaconBeams, BIOME_NAMES, blockAnims (+82 more)

### Community 8 - "EntityManager"
Cohesion: 0.04
Nodes (24): directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), CHAIN_FUSE, DYNAMITE_FUSE (+16 more)

### Community 9 - "elise-entities.test.js"
Cohesion: 0.05
Nodes (66): BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel(), disposeModel(), MODEL_TYPES (+58 more)

### Community 10 - "blockTextures.js"
Cohesion: 0.05
Nodes (70): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+62 more)

### Community 11 - "audio.test.js"
Cohesion: 0.04
Nodes (36): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+28 more)

### Community 13 - "blocks.js"
Cohesion: 0.07
Nodes (49): IS_WATER, STOPS, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk() (+41 more)

### Community 14 - "mesher.js"
Cohesion: 0.04
Nodes (69): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BEACON_CORE_VARIANT (+61 more)

### Community 15 - "Goal"
Cohesion: 0.03
Nodes (10): BarterGoal, BreedGoal, EatGrassGoal, FlyGoal, FollowParentGoal, Goal, IdleLookGoal, SeekShadeGoal (+2 more)

### Community 16 - "getItem"
Cohesion: 0.05
Nodes (57): BLUE_SKULL_CHANCE, canAbsorb(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY, FLETRI_DASH_TICKS, FLETRI_REGEN_EVERY (+49 more)

### Community 17 - "treeFall.js"
Cohesion: 0.06
Nodes (32): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+24 more)

### Community 18 - "crafting.js"
Cohesion: 0.03
Nodes (28): SHEEP_COLORS, isShearable(), loot, SMELT_SECONDS, TIER_LEVEL, trim(), BIOME_POINTS, HOST (+20 more)

### Community 19 - "items/icons.js"
Cohesion: 0.06
Nodes (59): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+51 more)

### Community 20 - "fonctionnels.js"
Cohesion: 0.04
Nodes (37): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+29 more)

### Community 21 - "Player"
Cohesion: 0.07
Nodes (6): stationOf(), doubleChest(), Player, pointInBoxes(), isLiquid(), chestPartner()

### Community 22 - "Weather"
Cohesion: 0.06
Nodes (19): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE (+11 more)

### Community 23 - "PlayerView.js"
Cohesion: 0.06
Nodes (48): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+40 more)

### Community 24 - "citadelle.js"
Cohesion: 0.09
Nodes (36): ChunkWriter, Structures, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom() (+28 more)

### Community 25 - "events.js"
Cohesion: 0.06
Nodes (37): FUGITIVE_REST, FUGITIVE_RUN, heightOf(), SlimeGoal, widthOf(), ARROW_GRAVITY, ARROW_SPEED, FORWARD (+29 more)

### Community 26 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 27 - "AchievementsView.js"
Cohesion: 0.07
Nodes (23): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+15 more)

### Community 28 - "portalOpening.js"
Cohesion: 0.10
Nodes (19): setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), HIT_STOP (+11 more)

### Community 29 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 30 - "voltite.js"
Cohesion: 0.09
Nodes (43): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+35 more)

### Community 31 - "rand"
Cohesion: 0.11
Nodes (34): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+26 more)

### Community 32 - "voltite-machines.js"
Cohesion: 0.07
Nodes (40): lookFacing(), addToCampfire(), toward(), toward(), doorTick(), inputPower(), lookFacing6(), axisOf() (+32 more)

### Community 33 - "InventoryScreen"
Cohesion: 0.11
Nodes (9): fuelValue(), maxStack(), beaconPyramid(), InventoryScreen, keepContents(), loadList(), same(), saveList() (+1 more)

### Community 34 - "commerce.js"
Cohesion: 0.08
Nodes (39): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+31 more)

### Community 35 - "mannequins.js"
Cohesion: 0.10
Nodes (18): POSES, tintArmor(), bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic() (+10 more)

### Community 36 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 37 - "StationAnimations"
Cohesion: 0.12
Nodes (8): disposeHeldItem(), animatedStation(), boxesOf(), center(), ease(), StationAnimations, stationFrame(), hammerAngle()

### Community 38 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 39 - "t"
Cohesion: 0.08
Nodes (17): NAME_CHARS, PAGE_CHARS, TITLE_CHARS, blockName(), lang, LANGS, nav, t() (+9 more)

### Community 40 - "creatures-lot6d.test.js"
Cohesion: 0.09
Nodes (37): findGround(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+29 more)

### Community 41 - "creatures-lot6c.test.js"
Cohesion: 0.08
Nodes (35): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+27 more)

### Community 42 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 43 - "itemUse.js"
Cohesion: 0.07
Nodes (28): byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), ARCHEO, ARCHEO_ITEMS, archeoPick() (+20 more)

### Community 44 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 45 - "asie.test.js"
Cohesion: 0.07
Nodes (27): blockDrops(), dropsOf(), MAX_BAMBOO_HEIGHT, setSimulationContext(), iconMask(), BLOCK_STYLE, PATTERNS, LOOT_TABLES (+19 more)

### Community 46 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 47 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 48 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 49 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): getTerrainMaterial(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+9 more)

### Community 50 - "heldItem.js"
Cohesion: 0.08
Nodes (32): blockFacePixels(), iconCanvas(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock() (+24 more)

### Community 51 - "beaconBeams.js"
Cohesion: 0.12
Nodes (17): BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT, CUBE (+9 more)

### Community 52 - "Mob"
Cohesion: 0.09
Nodes (4): sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob

### Community 53 - "buildHeldItem"
Cohesion: 0.12
Nodes (17): warmModelTypes(), buildHeldItem(), placeInHand(), glintWarmObject(), guardShaders(), ready(), keep, lightStamp() (+9 more)

### Community 54 - "nature.test.js"
Cohesion: 0.09
Nodes (25): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), SEA_LEVEL, isSoil() (+17 more)

### Community 55 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 56 - "Menus.js"
Cohesion: 0.12
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 57 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 58 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 59 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 60 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 61 - "InventoryScreen.js"
Cohesion: 0.12
Nodes (26): MAX_LEVEL, PAYMENTS, POWERS, SECONDARY, LOOT_BLOCKS, bookCost(), describeEnchants(), enchantLabel() (+18 more)

### Community 62 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 63 - "PlayerView"
Cohesion: 0.15
Nodes (8): tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow(), stringVibration()

### Community 64 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 65 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 66 - "balise.test.js"
Cohesion: 0.15
Nodes (25): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+17 more)

### Community 67 - "Player.js"
Cohesion: 0.11
Nodes (23): armorEnchantReduction(), bonusDamage(), enchantLevel(), miningMultiplier(), isSmash(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL (+15 more)

### Community 68 - "blocs.test.js"
Cohesion: 0.11
Nodes (22): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+14 more)

### Community 69 - "LightEngine"
Cohesion: 0.12
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 70 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 71 - "World"
Cohesion: 0.15
Nodes (3): isSolid(), equalBytes(), World

### Community 72 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 73 - "trident.js"
Cohesion: 0.13
Nodes (20): attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic(), recallTridents() (+12 more)

### Community 74 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 75 - "elytres.js"
Cohesion: 0.13
Nodes (14): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+6 more)

### Community 76 - "sleep.js"
Cohesion: 0.12
Nodes (17): canSleepAt(), dayTicks(), MONSTER_RANGE, monsterNear(), nextMorning(), plantLight(), say(), useBed() (+9 more)

### Community 77 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 78 - "commands.js"
Cohesion: 0.11
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+6 more)

### Community 79 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 80 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 82 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 83 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 84 - "Chunk"
Cohesion: 0.22
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 85 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 86 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 87 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 88 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 89 - "spritePixels"
Cohesion: 0.23
Nodes (15): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+7 more)

### Community 90 - "buildChunkMesh"
Cohesion: 0.20
Nodes (21): terrainGeometry(), meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh() (+13 more)

### Community 91 - "stationAnimations.js"
Cohesion: 0.12
Nodes (18): ANVIL, _axis, bindStationAnimations(), BREW, buffer(), DIR, DURATION, FORGE (+10 more)

### Community 92 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 93 - "attelage.test.js"
Cohesion: 0.16
Nodes (17): canLeash(), LEASH_BREAK, arrowPayload(), arrowSlot(), BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE (+9 more)

### Community 94 - "stations.js"
Cohesion: 0.17
Nodes (18): matches(), shapedMatch(), ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability() (+10 more)

### Community 95 - "enchanting.js"
Cohesion: 0.16
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), compatible(), countBookshelves(), enchantOffers(), EXCLUSIVE, hashKey() (+7 more)

### Community 96 - "Quality.js"
Cohesion: 0.19
Nodes (12): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+4 more)

### Community 97 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 98 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 99 - "CopperGolemGoal"
Cohesion: 0.16
Nodes (6): chestsAround(), CopperGolemGoal, insertInto(), isCopperChest(), isTargetChest(), roomFor()

### Community 100 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 101 - "potions.js"
Cohesion: 0.14
Nodes (13): BREW_SECONDS, BREWING, DRINK_TIME, EFFECT_INFO, FUEL_BREWS, hasteFactor(), isBottle(), jumpFactor() (+5 more)

### Community 102 - "FLAG"
Cohesion: 0.15
Nodes (11): thrown, bindElytraFX(), SHELL, FLAG, SHAPE, rnd(), WaterfallFX, bindWeaponFX() (+3 more)

### Community 103 - "attelage.js"
Cohesion: 0.19
Nodes (13): collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_SLACK, snapLeash(), tickLeashes() (+5 more)

### Community 104 - "sacs-livres.test.js"
Cohesion: 0.26
Nodes (14): BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+6 more)

### Community 105 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 106 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 108 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 109 - "survival.js"
Cohesion: 0.20
Nodes (9): setFishing(), drinkMessage(), initSurvival(), mobXp(), oreXp(), orbTexture(), SIZES, splitXp() (+1 more)

### Community 110 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 111 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 112 - "enchantGlint.js"
Cohesion: 0.17
Nodes (8): ItemEntity, round2(), addGlint(), glintMaterial(), isEnchanted(), removeGlint(), uniforms, updateGlint()

### Community 113 - "Vitals"
Cohesion: 0.23
Nodes (3): Vitals, makePlayer(), fakePlayer()

### Community 114 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 115 - "particles.js"
Cohesion: 0.14
Nodes (5): bindParticleEvents(), DEFAULT_CAPACITY, hexRgb(), mobMid(), ParticlePool

### Community 116 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 117 - "rampes.js"
Cohesion: 0.16
Nodes (12): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+4 more)

### Community 120 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 121 - "iconURL"
Cohesion: 0.29
Nodes (6): findItem(), normalize(), iconURL(), escapeHtml(), itemName(), showTalismanFlash()

### Community 122 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 123 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 125 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 126 - "gameplay.test.js"
Cohesion: 0.21
Nodes (7): breakTime(), canHarvest(), ARMORED_SOURCES, armorStats(), fitsSlot(), reduceDamage(), SLOT_LABELS

### Community 127 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 128 - "armorModel.js"
Cohesion: 0.23
Nodes (9): ARMOR_SLOTS, applyArmor(), buildWings(), grainTexture(), PIECES, setWings(), wingTexture(), makePlayer() (+1 more)

### Community 130 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 131 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 133 - "emitPower"
Cohesion: 0.38
Nodes (10): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), neighbor(), powerFrom(), strongPower() (+2 more)

### Community 134 - "stationModels.js"
Cohesion: 0.29
Nodes (8): drawStationIcon(), stationPixel(), pushStation(), STATION_MODELS, STATION_VARIANT, stationEndsX(), stationOffset(), stationRole()

### Community 139 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 145 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 148 - "enchantFX.test.js"
Cohesion: 0.40
Nodes (5): BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

### Community 151 - "demonRoarSound"
Cohesion: 0.50
Nodes (4): demonRoarSound(), echo(), gavelSlamSound(), portalBlastSound()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1520 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `blockIndex`, `behaviors.js`, `EntityManager.js`, `EntityManager`, `blockTextures.js`, `audio.test.js`, `blocks.js`, `mesher.js`, `getItem`, `treeFall.js`, `crafting.js`, `items/icons.js`, `fonctionnels.js`, `PlayerView.js`, `citadelle.js`, `events.js`, `AchievementsView.js`, `portalOpening.js`, `chestAnimations.js`, `voltite.js`, `voltite-machines.js`, `commerce.js`, `mannequins.js`, `models.js`, `blocks-behaviors.js`, `t`, `creatures-lot6d.test.js`, `creatures-lot6c.test.js`, `Vehicle.js`, `itemUse.js`, `trees.js`, `asie.test.js`, `workbenchAnimations.js`, `heldItem.js`, `nature.test.js`, `InventoryScreen.js`, `balise.test.js`, `Player.js`, `blocs.test.js`, `fire.js`, `sleep.js`, `PoleSlideFX`, `fishing.js`, `stationAnimations.js`, `stations.js`, `enchanting.js`, `attelage.js`, `shellBoxes.js`, `blockDecor.js`, `blockAnimations.test.js`, `particles.js`, `rampes.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `BLOCK_DEFS` be split into smaller, more focused modules?**
  _Cohesion score 0.04411764705882353 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK_DEFS` to `blockIndex`, `Mob.js`, `behaviors.js`, `EntityManager.js`, `withState`, `main.js`, `EntityManager`, `elise-entities.test.js`, `elise-ville.test.js`, `audio.test.js`, `blocks.js`, `mesher.js`, `getItem`, `treeFall.js`, `crafting.js`, `enchantFX.test.js`, `citadelle.js`, `events.js`, `AchievementsView.js`, `portalOpening.js`, `voltite.js`, `voltite-machines.js`, `commerce.js`, `blocks-behaviors.js`, `creatures-lot6d.test.js`, `creatures-lot6c.test.js`, `itemUse.js`, `trees.js`, `asie.test.js`, `nature.test.js`, `Player.js`, `blocs.test.js`, `fire.js`, `EliseGenerator.js`, `EliseCity.js`, `attelage.test.js`, `enchanting.js`, `enchantTable.js`, `blockAnimations.test.js`, `gameplay.test.js`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 116 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 116 INFERRED edges - model-reasoned connections that need verification._
- **Should `blockIndex` be split into smaller, more focused modules?**
  _Cohesion score 0.031214399635452268 - nodes in this community are weakly interconnected._