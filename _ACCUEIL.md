# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 359 files · ~808,239 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5704 nodes · 16409 edges · 187 communities (147 shown, 40 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 757 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ae55bec5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BLOCK
- synth.js
- getItem
- main.js
- three
- audio.test.js
- BLOCK_DEFS
- EntityManager
- mesher.js
- blockTextures.js
- withState
- ParticleSystem
- EntityManager.js
- simulation-hooks.js
- behaviors.js
- buildGoals
- treeFall.js
- structures/index.js
- items/icons.js
- PlayerView.js
- EliseGenerator.js
- items.js
- ItemEntity.js
- Mob
- Goal
- AchievementsView.js
- ai.js
- merveilles.js
- voltite.js
- chestAnimations.js
- StationAnimations
- ai-merveilles.js
- bannerPatterns.js
- InventoryScreen
- obtention.test.js
- models.js
- mannequins.js
- discFX.js
- blocks-behaviors.js
- minimap.test.js
- citadelle.js
- dynamite.test.js
- stations.js
- offline.js
- Vehicle.js
- frissons.js
- Menus.js
- trees.js
- crafting.js
- harness.js
- vnoise
- t
- heldItem.js
- blockAnimations.js
- PotionFX
- introWater.js
- rand
- Mob.js
- rgb
- creatures-lot6d.test.js
- beaconBeams.js
- voltite-machines.js
- workbenchAnimations.js
- mobilier.js
- Hud.js
- asie.js
- TrialFX
- fire.js
- Player
- NetherGenerator
- Simulation
- pages.yml
- fishing.js
- keybinds.js
- World
- hash2D
- passage.js
- PortalOpening
- blocs.test.js
- enchantTable.js
- ChunkWriter
- steps
- balise.js
- trident.js
- PlayerView
- commerce.js
- particles.js
- Blokara
- InventoryScreen.js
- creatures-lot6c.test.js
- PoleSlideFX
- EnchantTables
- stationAnimations.js
- Chunk
- LightEngine
- ExplosionFX
- mul
- spritePixels
- Weather.js
- blocks.js
- Fireball
- flowerSprites.js
- Quality.js
- Options.js
- voltite-machines.test.js
- WeatherState
- Weather
- package.json
- headPainter
- Blast.js
- morts-vivants.js
- trialFX.js
- armorModel.js
- DayCycle.js
- shellBoxes.js
- AvoidPlayerGoal
- BlockReader
- mannequin.test.js
- portalOpening.test.js
- blockDecor.js
- BookScreen
- portal.js
- Experience
- PassageFX
- mix
- commands.js
- itemName
- Keybinds
- explosionFX.js
- FugitiveGoal
- leashes.js
- elytres.js
- .damage
- emitPower
- WorldStorage
- BannerCloth
- WeaponFX
- steps
- BreedGoal
- Throwables
- explosiveTexture.js
- NetherGenerator.js
- mobVoices.js
- glow
- bardes.js
- trident-masse.test.js
- potionEffects.js
- .step
- weatherSounds.js
- stationModels.js
- LucineGoal
- isLiquid
- ElytraFX
- MobArmorFX
- WorkerPool
- FlyGoal
- GoHomeGoal
- SlimeGoal
- CloudGoal
- PostFX
- Chat
- EatGrassGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- SleepController
- .constructor
- StriderGoal
- Atlas
- Preparation
- enchantFX.js
- .update
- hexRgb
- ParticlePool
- Stats
- lookFacing
- CLAUDE.md
- graphify-hook.sh
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 129 edges
2. `rgb()` - 129 edges
3. `ParticleSystem` - 129 edges
4. `noise()` - 128 edges
5. `withState()` - 128 edges
6. `bindSoundEvents()` - 124 edges
7. `getItem()` - 122 edges
8. `BLOCK_DEFS` - 122 edges
9. `envAD()` - 115 edges
10. `BLOCK` - 114 edges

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

## Communities (187 total, 40 thin omitted)

### Community 0 - "BLOCK"
Cohesion: 0.03
Nodes (125): findItem(), runCommand(), MAX_BAMBOO_HEIGHT, normalize(), createWaterMaterial(), BLOCK, PATTERNS, blockIndex() (+117 more)

### Community 1 - "synth.js"
Cohesion: 0.08
Nodes (133): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+125 more)

### Community 2 - "getItem"
Cohesion: 0.04
Nodes (82): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit() (+74 more)

### Community 3 - "main.js"
Cohesion: 0.02
Nodes (97): removeAchievements(), findNearbyPortal(), findPortalSite(), portalTypeOf(), achievements, achToast, bannerCloth, beaconBeams (+89 more)

### Community 4 - "three"
Cohesion: 0.04
Nodes (73): three, TICK, LARGE_FIREBALL, PAPER_BALL, SMALL_FIREBALL, BARTER, COUNSEL, LOOT (+65 more)

### Community 5 - "audio.test.js"
Cohesion: 0.04
Nodes (38): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+30 more)

### Community 6 - "BLOCK_DEFS"
Cohesion: 0.05
Nodes (65): canSaddle(), VERDICT, events, listeners, canLeash(), consume(), creative(), LEASH_BREAK (+57 more)

### Community 7 - "EntityManager"
Cohesion: 0.05
Nodes (13): findGround(), directionText(), EntityManager, rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll(), eliseGroupSize() (+5 more)

### Community 8 - "mesher.js"
Cohesion: 0.03
Nodes (86): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BARREL_AXIS (+78 more)

### Community 9 - "blockTextures.js"
Cohesion: 0.05
Nodes (70): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+62 more)

### Community 10 - "withState"
Cohesion: 0.05
Nodes (49): tickFurnace(), smeltResult(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop() (+41 more)

### Community 12 - "EntityManager.js"
Cohesion: 0.05
Nodes (65): rayBox(), canMergeStacks(), mergeStacks(), MODEL_TYPES, AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns() (+57 more)

### Community 13 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (62): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+54 more)

### Community 14 - "behaviors.js"
Cohesion: 0.05
Nodes (53): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), berryHarvest() (+45 more)

### Community 15 - "buildGoals"
Cohesion: 0.04
Nodes (22): BarterGoal, ChaseGoal, ExplodeGoal, ConjureGoal, VexGoal, LurkGoal, MeleeGoal, GuetteurGoal (+14 more)

### Community 16 - "treeFall.js"
Cohesion: 0.06
Nodes (33): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+25 more)

### Community 17 - "structures/index.js"
Cohesion: 0.07
Nodes (53): GRAD3, mulberry32(), int(), LOOSE, planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS, KINDS (+45 more)

### Community 18 - "items/icons.js"
Cohesion: 0.06
Nodes (60): badgeRows(), BARK, beaconCorePixel(), blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+52 more)

### Community 19 - "PlayerView.js"
Cohesion: 0.06
Nodes (52): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+44 more)

### Community 20 - "EliseGenerator.js"
Cohesion: 0.05
Nodes (55): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf(), DISTRICTS (+47 more)

### Community 21 - "items.js"
Cohesion: 0.06
Nodes (22): blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory(), MECHANISM_MODELS, MECHANISMS, MINERAL (+14 more)

### Community 22 - "ItemEntity.js"
Cohesion: 0.08
Nodes (27): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), warmModelTypes(), disposeHeldItem() (+19 more)

### Community 23 - "Mob"
Cohesion: 0.06
Nodes (6): GoalSelector, sulfurAfterStep(), sulfurPhysics(), Mob, sizesOf(), validVariant()

### Community 24 - "Goal"
Cohesion: 0.04
Nodes (8): CounselGoal, FollowOwnerGoal, Goal, IdleLookGoal, SulfurGoal, SeekShadeGoal, SitGoal, WanderGoal

### Community 25 - "AchievementsView.js"
Cohesion: 0.07
Nodes (23): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+15 more)

### Community 26 - "ai.js"
Cohesion: 0.06
Nodes (17): airBox(), floorBelow(), FUGITIVE_REST, FUGITIVE_RUN, HoverGoal, CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE (+9 more)

### Community 27 - "merveilles.js"
Cohesion: 0.06
Nodes (45): guardSpot(), ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE (+37 more)

### Community 28 - "voltite.js"
Cohesion: 0.08
Nodes (47): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+39 more)

### Community 29 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 30 - "StationAnimations"
Cohesion: 0.11
Nodes (7): animatedStation(), boxesOf(), center(), ease(), StationAnimations, stationFrame(), hammerAngle()

### Community 31 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (24): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+16 more)

### Community 32 - "bannerPatterns.js"
Cohesion: 0.09
Nodes (37): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+29 more)

### Community 33 - "InventoryScreen"
Cohesion: 0.11
Nodes (9): sameExtra(), stackExtra(), fitsSlot(), InventoryScreen, keepContents(), loadList(), same(), saveList() (+1 more)

### Community 34 - "obtention.test.js"
Cohesion: 0.07
Nodes (35): SHEEP_COLORS, EXPLORE_NAMES, isShearable(), defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key() (+27 more)

### Community 35 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 36 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 37 - "discFX.js"
Cohesion: 0.08
Nodes (26): MOODS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS (+18 more)

### Community 38 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 39 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 40 - "citadelle.js"
Cohesion: 0.15
Nodes (36): regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony(), blazeRoom() (+28 more)

### Community 41 - "dynamite.test.js"
Cohesion: 0.06
Nodes (23): carryItems(), CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn() (+15 more)

### Community 42 - "stations.js"
Cohesion: 0.10
Nodes (34): matches(), applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel() (+26 more)

### Community 43 - "offline.js"
Cohesion: 0.09
Nodes (35): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), nearestIndex(), pad() (+27 more)

### Community 44 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 45 - "frissons.js"
Cohesion: 0.12
Nodes (26): sampleFace(), BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf() (+18 more)

### Community 46 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 47 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 48 - "crafting.js"
Cohesion: 0.06
Nodes (5): findRecipe(), loot, shapedMatch(), TIER_LEVEL, trim()

### Community 49 - "harness.js"
Cohesion: 0.08
Nodes (31): BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER, LEATHER_DARK (+23 more)

### Community 50 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 51 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 52 - "heldItem.js"
Cohesion: 0.08
Nodes (33): blockFacePixels(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+25 more)

### Community 53 - "blockAnimations.js"
Cohesion: 0.10
Nodes (17): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+9 more)

### Community 54 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 55 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 56 - "rand"
Cohesion: 0.15
Nodes (30): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+22 more)

### Community 57 - "Mob.js"
Cohesion: 0.09
Nodes (30): ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA, IS_WATER (+22 more)

### Community 58 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 59 - "creatures-lot6d.test.js"
Cohesion: 0.09
Nodes (33): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+25 more)

### Community 60 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 61 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 62 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): tintHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+9 more)

### Community 63 - "mobilier.js"
Cohesion: 0.07
Nodes (26): boxes(), consume(), def(), drop(), face6(), held(), paintingMotif(), showcase() (+18 more)

### Community 64 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 65 - "asie.js"
Cohesion: 0.09
Nodes (29): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+21 more)

### Community 67 - "fire.js"
Cohesion: 0.11
Nodes (26): chainFuse(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, AGES, agesOf(), catchAt(), consume() (+18 more)

### Community 69 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 70 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 71 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 72 - "fishing.js"
Cohesion: 0.09
Nodes (16): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+8 more)

### Community 73 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 74 - "World"
Cohesion: 0.13
Nodes (5): isSolid(), equalBytes(), World, place(), place()

### Community 75 - "hash2D"
Cohesion: 0.14
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), hash2D()

### Community 76 - "passage.js"
Cohesion: 0.12
Nodes (25): CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE, fruitTeleport() (+17 more)

### Community 77 - "PortalOpening"
Cohesion: 0.18
Nodes (6): clamp01(), easeOutBack(), phase(), PortalOpening, rnd(), smooth()

### Community 78 - "blocs.test.js"
Cohesion: 0.11
Nodes (22): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+14 more)

### Community 79 - "enchantTable.js"
Cohesion: 0.15
Nodes (26): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+18 more)

### Community 80 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 81 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 82 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 83 - "trident.js"
Cohesion: 0.13
Nodes (21): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 84 - "PlayerView"
Cohesion: 0.17
Nodes (6): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 85 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 86 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 87 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 88 - "InventoryScreen.js"
Cohesion: 0.15
Nodes (21): countBookshelves(), FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain() (+13 more)

### Community 89 - "creatures-lot6c.test.js"
Cohesion: 0.12
Nodes (22): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+14 more)

### Community 90 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 91 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 92 - "stationAnimations.js"
Cohesion: 0.11
Nodes (21): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+13 more)

### Community 93 - "Chunk"
Cohesion: 0.17
Nodes (13): setMachineBlockEntities(), Chunk, makeMesh(), makeWorld(), flatWorld(), makeWorld(), makeWorld(), makeWorld() (+5 more)

### Community 95 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 96 - "ExplosionFX"
Cohesion: 0.13
Nodes (5): Effects, SHAPES, texture(), textures, ExplosionFX

### Community 97 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 98 - "spritePixels"
Cohesion: 0.22
Nodes (16): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+8 more)

### Community 99 - "Weather.js"
Cohesion: 0.17
Nodes (15): SOUND_SPEED, DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE, SNOWY (+7 more)

### Community 100 - "blocks.js"
Cohesion: 0.16
Nodes (14): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS, BLOCK_BY_KEY (+6 more)

### Community 101 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 102 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 103 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 104 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 105 - "voltite-machines.test.js"
Cohesion: 0.13
Nodes (14): useBlock(), st(), use(), num(), OTHERS, st(), use(), WOODS (+6 more)

### Community 106 - "WeatherState"
Cohesion: 0.11
Nodes (6): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), run()

### Community 108 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 109 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 110 - "Blast.js"
Cohesion: 0.20
Nodes (10): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+2 more)

### Community 111 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 112 - "trialFX.js"
Cohesion: 0.13
Nodes (13): CRYSTAL, PASSAGE, MASKS_OBJETS, SHERD_MOTIFS, bindPassageFX(), orbGeometry(), TINTS, bindTrialFX() (+5 more)

### Community 113 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 114 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 115 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 116 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 118 - "mannequin.test.js"
Cohesion: 0.18
Nodes (11): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+3 more)

### Community 119 - "portalOpening.test.js"
Cohesion: 0.15
Nodes (11): setPortalOpener(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), ignitionDistances(), planeDistance(), F (+3 more)

### Community 120 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 121 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 122 - "portal.js"
Cohesion: 0.21
Nodes (15): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+7 more)

### Community 123 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 125 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 126 - "commands.js"
Cohesion: 0.14
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+5 more)

### Community 127 - "itemName"
Cohesion: 0.29
Nodes (9): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), escapeHtml() (+1 more)

### Community 129 - "explosionFX.js"
Cohesion: 0.21
Nodes (12): cubeDir(), dustRing(), FIRE_RAMP, fireball(), KIND, mushroom(), pick(), rnd() (+4 more)

### Community 131 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 132 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 133 - "elytres.js"
Cohesion: 0.20
Nodes (10): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+2 more)

### Community 135 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 136 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 139 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 141 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 142 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 143 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 144 - "mobVoices.js"
Cohesion: 0.24
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+3 more)

### Community 145 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 146 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 147 - "trident-masse.test.js"
Cohesion: 0.21
Nodes (7): SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), setup(), solid()

### Community 148 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 149 - ".step"
Cohesion: 0.20
Nodes (3): hugPoint(), slideVelocity(), pointInBoxes()

### Community 150 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 151 - "stationModels.js"
Cohesion: 0.25
Nodes (9): drawStationIcon(), stationPixel(), pushStation(), LYRETTE_CONN, STATION_MODELS, STATION_VARIANT, stationEndsX(), stationOffset() (+1 more)

### Community 153 - "isLiquid"
Cohesion: 0.36
Nodes (3): rayBox(), raycastVoxels(), isLiquid()

### Community 159 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 162 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 170 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 173 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 175 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 176 - ".update"
Cohesion: 0.40
Nodes (3): fireColor(), lerp(), voxelScale()

### Community 180 - "lookFacing"
Cohesion: 0.50
Nodes (4): lookFacing(), toward(), toward(), lookFacing6()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1661 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **40 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `BLOCK`, `getItem`, `audio.test.js`, `mesher.js`, `blockTextures.js`, `withState`, `EntityManager.js`, `simulation-hooks.js`, `behaviors.js`, `NetherGenerator.js`, `treeFall.js`, `structures/index.js`, `items/icons.js`, `PlayerView.js`, `items.js`, `ItemEntity.js`, `AchievementsView.js`, `merveilles.js`, `voltite.js`, `chestAnimations.js`, `ai-merveilles.js`, `bannerPatterns.js`, `obtention.test.js`, `models.js`, `mannequins.js`, `blocks-behaviors.js`, `minimap.test.js`, `citadelle.js`, `dynamite.test.js`, `stations.js`, `offline.js`, `Vehicle.js`, `trees.js`, `crafting.js`, `t`, `heldItem.js`, `blockAnimations.js`, `Mob.js`, `creatures-lot6d.test.js`, `voltite-machines.js`, `workbenchAnimations.js`, `mobilier.js`, `fire.js`, `fishing.js`, `passage.js`, `blocs.test.js`, `balise.js`, `particles.js`, `InventoryScreen.js`, `creatures-lot6c.test.js`, `PoleSlideFX`, `stationAnimations.js`, `Weather.js`, `blocks.js`, `voltite-machines.test.js`, `Blast.js`, `morts-vivants.js`, `trialFX.js`, `shellBoxes.js`, `mannequin.test.js`, `portalOpening.test.js`, `blockDecor.js`, `portal.js`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `BLOCK` be split into smaller, more focused modules?**
  _Cohesion score 0.026995073891625615 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `getItem`, `main.js`, `three`, `audio.test.js`, `BLOCK_DEFS`, `mesher.js`, `withState`, `EntityManager.js`, `simulation-hooks.js`, `behaviors.js`, `NetherGenerator.js`, `treeFall.js`, `structures/index.js`, `potionEffects.js`, `EliseGenerator.js`, `items.js`, `AchievementsView.js`, `ai.js`, `merveilles.js`, `voltite.js`, `obtention.test.js`, `blocks-behaviors.js`, `minimap.test.js`, `citadelle.js`, `dynamite.test.js`, `stations.js`, `trees.js`, `Mob.js`, `creatures-lot6d.test.js`, `voltite-machines.js`, `asie.js`, `fire.js`, `passage.js`, `blocs.test.js`, `enchantTable.js`, `creatures-lot6c.test.js`, `Weather.js`, `blocks.js`, `voltite-machines.test.js`, `Blast.js`, `morts-vivants.js`, `portalOpening.test.js`, `portal.js`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07960199004975124 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `BLOCK`, `explosionFX.js`, `getItem`, `main.js`, `leashes.js`, `audio.test.js`, `BLOCK_DEFS`, `blockTextures.js`, `EntityManager.js`, `treeFall.js`, `PlayerView.js`, `trident-masse.test.js`, `items.js`, `ItemEntity.js`, `chestAnimations.js`, `bannerPatterns.js`, `PostFX`, `models.js`, `mannequins.js`, `discFX.js`, `dynamite.test.js`, `offline.js`, `frissons.js`, `harness.js`, `heldItem.js`, `PotionFX`, `Mob.js`, `creatures-lot6d.test.js`, `beaconBeams.js`, `workbenchAnimations.js`, `fishing.js`, `enchantTable.js`, `trident.js`, `particles.js`, `creatures-lot6c.test.js`, `PoleSlideFX`, `stationAnimations.js`, `ExplosionFX`, `Weather.js`, `package.json`, `trialFX.js`, `armorModel.js`, `DayCycle.js`, `shellBoxes.js`, `portalOpening.test.js`, `blockDecor.js`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._