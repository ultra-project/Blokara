# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 332 files · ~739,293 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5296 nodes · 15181 edges · 167 communities (132 shown, 35 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 743 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `08e1438c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- EntityManager.js
- synth.js
- BLOCK
- EntityManager
- obtention.test.js
- main.js
- merveilles.js
- TerrainGenerator.js
- survie.test.js
- mesher.js
- ParticleSystem
- constants.js
- Keybinds
- ai-inventees.js
- blockTextures.js
- blockIndex
- balise.js
- Player
- items/icons.js
- portalOpening.js
- ItemEntity.js
- InventoryScreen
- EliseGenerator.js
- voltite.js
- rand
- Inventory
- crafting.js
- events.js
- Player.js
- behaviors.js
- AchievementsView.js
- getItem
- chestAnimations.js
- Mob
- mulberry32
- models.js
- blocks-behaviors.js
- voltite-machines.js
- withState
- Menus.js
- Vehicle.js
- TerrainMaterial.js
- trees.js
- vnoise
- introWater.js
- rgb
- dynamite.test.js
- blockAnimations.js
- StationAnimations
- creatures-lot6d.test.js
- t
- workbenchAnimations.js
- asie.js
- gameplay.test.js
- Hud.js
- TreeFalls
- structures/index.js
- heldItem.js
- hash2D
- Simulation
- pages.yml
- treeFall.js
- mobilier.js
- BLOCK_DEFS
- stationAnimations.js
- PlayerView
- blocks.js
- EliseGenerator
- throwables.js
- steps
- fire.js
- blocs.test.js
- commerce.js
- frame
- FugitiveGoal
- trident.js
- enchantTable.js
- Blokara
- InventoryScreen.js
- Mannequins
- PoleSlideFX
- sacs-livres.test.js
- PlayerView.js
- EnchantTables
- fonctionnels.js
- spritePixels
- LightEngine
- audio.test.js
- music.js
- mul
- attelage.js
- weaponAnim.js
- ExplosionFX
- fishing.js
- Weather
- flowerSprites.js
- initAudioAndParticles
- explosionFX.js
- WeatherState
- package.json
- mobArmorModel.js
- headPainter
- mannequins.js
- blockDecor.js
- morts-vivants.js
- portal.js
- particles.js
- DayCycle.js
- shellBoxes.js
- pyramid.js
- BlockReader
- attelage.test.js
- sleep.js
- Experience
- buildChunkMesh
- nether.test.js
- ChunkWriter
- FollowOwnerGoal
- harness.js
- weather.test.js
- mix
- surroundings.js
- WorldStorage
- WeaponFX
- steps
- Blast
- rampes.js
- Throwables
- WorldMap
- glow
- bardes.js
- armorModel.js
- xpOrbs.js
- bowModel.js
- NetherStructures
- AudioEngine.js
- VolumeSettings
- runCommand
- ElytraFX
- MobArmorFX
- FlyGoal
- GoHomeGoal
- PostFX
- Minimap
- WorkerPool
- VoicePool
- EatGrassGoal
- FollowPartnerGoal
- SleepController
- WaterfallFX
- MusicDirector
- Atlas
- Preparation
- survival.js
- hexRgb
- ParticlePool
- NameTagEditor
- ease
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 127 edges
4. `bindSoundEvents()` - 123 edges
5. `noise()` - 120 edges
6. `withState()` - 117 edges
7. `BLOCK_DEFS` - 114 edges
8. `getItem()` - 111 edges
9. `rnd()` - 111 edges
10. `envAD()` - 109 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (167 total, 35 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (65): Élise : des raisons d'y aller, BarterGoal, BossGoal, BreedGoal, ChaseGoal, CounselGoal, ExplodeGoal, FollowParentGoal (+57 more)

### Community 1 - "EntityManager.js"
Cohesion: 0.03
Nodes (104): three, supports(), TICK, SHAPES, textures, extraOf(), aimFireball(), Fireball (+96 more)

### Community 2 - "synth.js"
Cohesion: 0.08
Nodes (127): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+119 more)

### Community 3 - "BLOCK"
Cohesion: 0.06
Nodes (42): CONTAINER_TYPES, findRecipe(), byKey, byKind, DEATH_SAVERS, useItem(), blockDef(), CATEGORIES (+34 more)

### Community 4 - "EntityManager"
Cohesion: 0.05
Nodes (13): findGround(), EntityManager, rayBox(), herdSize(), run(), run(), run(), run() (+5 more)

### Community 5 - "obtention.test.js"
Cohesion: 0.04
Nodes (76): FUGITIVE_RUN, directionText(), disposeGear(), BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel() (+68 more)

### Community 6 - "main.js"
Cohesion: 0.02
Nodes (85): removeAchievements(), achievements, achToast, beaconBeams, BIOME_NAMES, blockAnims, blockDecor, blockEntities (+77 more)

### Community 7 - "merveilles.js"
Cohesion: 0.03
Nodes (63): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+55 more)

### Community 8 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (59): SEA_LEVEL, B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2 (+51 more)

### Community 9 - "survie.test.js"
Cohesion: 0.04
Nodes (69): blockDrops(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+61 more)

### Community 10 - "mesher.js"
Cohesion: 0.04
Nodes (80): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BARREL_AXIS (+72 more)

### Community 12 - "constants.js"
Cohesion: 0.07
Nodes (44): bindBlockAnimations(), createWaterMaterial(), IS_WATER, STOPS, CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels() (+36 more)

### Community 13 - "Keybinds"
Cohesion: 0.06
Nodes (22): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+14 more)

### Community 14 - "ai-inventees.js"
Cohesion: 0.04
Nodes (14): airBox(), floorBelow(), GhastGoal, HoverGoal, carryItems(), LucineGoal, offset(), StingGoal (+6 more)

### Community 15 - "blockTextures.js"
Cohesion: 0.08
Nodes (57): baleEnd(), baleSide(), bee(), cache, clamp01(), comb(), coral(), CORAL_KEYS (+49 more)

### Community 16 - "blockIndex"
Cohesion: 0.08
Nodes (28): setMachineBlockEntities(), isSolid(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), equalBytes() (+20 more)

### Community 17 - "balise.js"
Cohesion: 0.06
Nodes (44): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+36 more)

### Community 18 - "Player"
Cohesion: 0.06
Nodes (11): fallFromSpeed(), wallDamage(), armorEnchantReduction(), stationOf(), itemKeyForBlock(), doubleChest(), Player, pointInBoxes() (+3 more)

### Community 19 - "items/icons.js"
Cohesion: 0.07
Nodes (58): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+50 more)

### Community 20 - "portalOpening.js"
Cohesion: 0.08
Nodes (30): bigExplosionSound(), demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound() (+22 more)

### Community 21 - "ItemEntity.js"
Cohesion: 0.07
Nodes (31): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), warmModelTypes(), buildHeldItem() (+23 more)

### Community 22 - "InventoryScreen"
Cohesion: 0.10
Nodes (14): describeEnchants(), enchantLabel(), iconURL(), maxStack(), fitsSlot(), icon(), escapeHtml(), InventoryScreen (+6 more)

### Community 23 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (54): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf(), DISTRICTS (+46 more)

### Community 24 - "voltite.js"
Cohesion: 0.08
Nodes (56): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+48 more)

### Community 25 - "rand"
Cohesion: 0.08
Nodes (43): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+35 more)

### Community 26 - "Inventory"
Cohesion: 0.06
Nodes (19): fellTree(), harvestDrops(), fortuneDrops(), miningMultiplier(), drinkPotion(), clearShots(), Inventory, createCrack() (+11 more)

### Community 27 - "crafting.js"
Cohesion: 0.04
Nodes (15): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+7 more)

### Community 28 - "events.js"
Cohesion: 0.06
Nodes (35): CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN, LOOK, aimArrow(), Arrow (+27 more)

### Community 29 - "Player.js"
Cohesion: 0.07
Nodes (36): bonusDamage(), enchantLevel(), isSmash(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight() (+28 more)

### Community 30 - "behaviors.js"
Cohesion: 0.06
Nodes (37): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+29 more)

### Community 31 - "AchievementsView.js"
Cohesion: 0.08
Nodes (21): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+13 more)

### Community 32 - "getItem"
Cohesion: 0.08
Nodes (40): matches(), canGlide(), CHEST, glideStep(), lookVector(), WEAR_SECONDS, wearElytra(), wearsElytra() (+32 more)

### Community 33 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 34 - "Mob"
Cohesion: 0.07
Nodes (3): sulfurAfterStep(), sulfurPhysics(), Mob

### Community 35 - "mulberry32"
Cohesion: 0.14
Nodes (38): GRAD3, mulberry32(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock() (+30 more)

### Community 36 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 37 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 38 - "voltite-machines.js"
Cohesion: 0.08
Nodes (36): fuelValue(), doorTick(), inputPower(), isConductor(), axisOf(), bulbTick(), comparatorOutput(), comparatorRear() (+28 more)

### Community 39 - "withState"
Cohesion: 0.06
Nodes (33): cauldronUse(), stateKeyOf(), withState(), AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+25 more)

### Community 40 - "Menus.js"
Cohesion: 0.09
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 41 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 42 - "TerrainMaterial.js"
Cohesion: 0.07
Nodes (28): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+20 more)

### Community 43 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 44 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 45 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 46 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 47 - "dynamite.test.js"
Cohesion: 0.08
Nodes (19): BURNT, RING_CACHE, VITRIFY, CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, rayGrid(), CHAIN_FUSE (+11 more)

### Community 48 - "blockAnimations.js"
Cohesion: 0.11
Nodes (15): animatable(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key(), LAND_TIME (+7 more)

### Community 49 - "StationAnimations"
Cohesion: 0.15
Nodes (3): animatedStation(), StationAnimations, hammerAngle()

### Community 50 - "creatures-lot6d.test.js"
Cohesion: 0.09
Nodes (31): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+23 more)

### Community 51 - "t"
Cohesion: 0.11
Nodes (10): t(), BookScreen, SIGN_CHARS, SIGN_LINES, SignEditor, LEVEL_NAMES, parchmentTexture(), plankTexture() (+2 more)

### Community 52 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 53 - "asie.js"
Cohesion: 0.09
Nodes (29): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+21 more)

### Community 54 - "gameplay.test.js"
Cohesion: 0.08
Nodes (24): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+16 more)

### Community 55 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 56 - "TreeFalls"
Cohesion: 0.15
Nodes (5): octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 57 - "structures/index.js"
Cohesion: 0.12
Nodes (29): int(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, nearVillage(), planQuarry(), planShaft() (+21 more)

### Community 58 - "heldItem.js"
Cohesion: 0.08
Nodes (29): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture(), faceTextures (+21 more)

### Community 59 - "hash2D"
Cohesion: 0.14
Nodes (5): bilerp(), NetherGenerator, hash2D(), SimplexNoise, chunk()

### Community 60 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 61 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 62 - "treeFall.js"
Cohesion: 0.09
Nodes (24): findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH (+16 more)

### Community 63 - "mobilier.js"
Cohesion: 0.09
Nodes (23): lookFacing(), addToCampfire(), boxes(), consume(), def(), drop(), face6(), held() (+15 more)

### Community 64 - "BLOCK_DEFS"
Cohesion: 0.11
Nodes (21): smeltResult(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, BLOCK_DEFS, sameBase() (+13 more)

### Community 65 - "stationAnimations.js"
Cohesion: 0.10
Nodes (24): getTerrainMaterial(), ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW (+16 more)

### Community 66 - "PlayerView"
Cohesion: 0.15
Nodes (8): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 67 - "blocks.js"
Cohesion: 0.13
Nodes (18): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS, BLOCK_BY_KEY (+10 more)

### Community 68 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 69 - "throwables.js"
Cohesion: 0.08
Nodes (23): BOOST_SECONDS, lookedAtLiquid(), registerItemUse(), ARCHEO, ARCHEO_ITEMS, archeoPick(), brush(), BRUSH_STROKES (+15 more)

### Community 70 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 71 - "fire.js"
Cohesion: 0.14
Nodes (23): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 72 - "blocs.test.js"
Cohesion: 0.12
Nodes (21): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+13 more)

### Community 73 - "commerce.js"
Cohesion: 0.13
Nodes (24): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_KEYS, LEVEL_XP, levelOf(), offersFor() (+16 more)

### Community 74 - "frame"
Cohesion: 0.13
Nodes (17): blockName(), applyQuality(), applyRenderDistance(), debugLines(), frame(), options, qualityLevel(), updateFog() (+9 more)

### Community 75 - "FugitiveGoal"
Cohesion: 0.11
Nodes (4): AvoidPlayerGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 76 - "trident.js"
Cohesion: 0.13
Nodes (20): attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic(), recallTridents() (+12 more)

### Community 77 - "enchantTable.js"
Cohesion: 0.17
Nodes (24): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+16 more)

### Community 78 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 79 - "InventoryScreen.js"
Cohesion: 0.15
Nodes (21): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), ANVIL_WEAR (+13 more)

### Community 80 - "Mannequins"
Cohesion: 0.18
Nodes (4): isMannequin(), Mannequins, mix(), rnd()

### Community 81 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 82 - "sacs-livres.test.js"
Cohesion: 0.18
Nodes (19): BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook(), TITLE_CHARS, BUNDLE_CAPACITY, bundleFill() (+11 more)

### Community 83 - "PlayerView.js"
Cohesion: 0.08
Nodes (23): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+15 more)

### Community 84 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 85 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), def(), drop(), held(), heldItem() (+6 more)

### Community 86 - "spritePixels"
Cohesion: 0.20
Nodes (17): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+9 more)

### Community 88 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 89 - "audio.test.js"
Cohesion: 0.12
Nodes (13): buildMaterialTable(), BY_KEY, BY_NAME, BY_PATTERN, BY_TOOL, SOUND_MATERIALS, soundMaterialOf(), KNOWN_VOICES (+5 more)

### Community 90 - "music.js"
Cohesion: 0.16
Nodes (21): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+13 more)

### Community 91 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 92 - "attelage.js"
Cohesion: 0.15
Nodes (16): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+8 more)

### Community 93 - "weaponAnim.js"
Cohesion: 0.16
Nodes (16): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), Spring (+8 more)

### Community 94 - "ExplosionFX"
Cohesion: 0.13
Nodes (4): Effects, texture(), ExplosionFX, shadedCube()

### Community 95 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 97 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 98 - "initAudioAndParticles"
Cohesion: 0.13
Nodes (3): AudioEngine, initAudioAndParticles(), safeLocalStorage()

### Community 99 - "explosionFX.js"
Cohesion: 0.16
Nodes (15): cubeDir(), dustRing(), FIRE_RAMP, fireball(), fireColor(), KIND, lerp(), MAX_VOXELS (+7 more)

### Community 100 - "WeatherState"
Cohesion: 0.11
Nodes (6): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), run()

### Community 101 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 102 - "mobArmorModel.js"
Cohesion: 0.17
Nodes (17): buildPieces(), clamp(), crackedScale(), disposeArmor(), disposePieces(), hashN(), HORSE_PIECES, lookOf() (+9 more)

### Community 103 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 104 - "mannequins.js"
Cohesion: 0.14
Nodes (14): POSES, tintArmor(), bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic() (+6 more)

### Community 105 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 106 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 107 - "portal.js"
Cohesion: 0.20
Nodes (17): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+9 more)

### Community 108 - "particles.js"
Cohesion: 0.16
Nodes (14): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+6 more)

### Community 109 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 110 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 111 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 113 - "attelage.test.js"
Cohesion: 0.21
Nodes (14): RIDEABLE, arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow() (+6 more)

### Community 114 - "sleep.js"
Cohesion: 0.15
Nodes (16): canSleepAt(), dayTicks(), MONSTER_RANGE, monsterNear(), nextMorning(), plantLight(), say(), useBed() (+8 more)

### Community 115 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 116 - "buildChunkMesh"
Cohesion: 0.21
Nodes (16): terrainGeometry(), meshOne(), buildTreeMesh(), meshOne(), TEX_SET, TEXTURED_KEYS, texVariant(), buildChunkMesh() (+8 more)

### Community 117 - "nether.test.js"
Cohesion: 0.14
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 120 - "harness.js"
Cohesion: 0.17
Nodes (12): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+4 more)

### Community 121 - "weather.test.js"
Cohesion: 0.17
Nodes (11): SOUND_SPEED, DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE, SNOWY, WEATHER_STATES (+3 more)

### Community 122 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 124 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 125 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 127 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 128 - "Blast"
Cohesion: 0.27
Nodes (6): Blast, burntOf(), keyOf(), now(), ringColumns(), vitrified()

### Community 129 - "rampes.js"
Cohesion: 0.17
Nodes (11): isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP, POLE_SIDE (+3 more)

### Community 130 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 132 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 133 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 134 - "armorModel.js"
Cohesion: 0.26
Nodes (8): applyArmor(), buildWings(), grainTexture(), PIECES, setWings(), wingTexture(), makePlayer(), platform()

### Community 135 - "xpOrbs.js"
Cohesion: 0.25
Nodes (4): orbTexture(), SIZES, splitXp(), XpOrbs

### Community 136 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 138 - "AudioEngine.js"
Cohesion: 0.24
Nodes (6): buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), RateLimiter

### Community 145 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 154 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 156 - "survival.js"
Cohesion: 0.60
Nodes (5): setFishing(), drinkMessage(), initSurvival(), mobXp(), oreXp()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1556 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `Mob.js`, `EntityManager.js`, `rampes.js`, `BLOCK`, `obtention.test.js`, `merveilles.js`, `TerrainGenerator.js`, `survie.test.js`, `mesher.js`, `constants.js`, `blockTextures.js`, `balise.js`, `items/icons.js`, `portalOpening.js`, `ItemEntity.js`, `voltite.js`, `rand`, `crafting.js`, `events.js`, `Player.js`, `behaviors.js`, `AchievementsView.js`, `getItem`, `chestAnimations.js`, `mulberry32`, `models.js`, `blocks-behaviors.js`, `voltite-machines.js`, `withState`, `Vehicle.js`, `trees.js`, `dynamite.test.js`, `blockAnimations.js`, `creatures-lot6d.test.js`, `workbenchAnimations.js`, `gameplay.test.js`, `heldItem.js`, `treeFall.js`, `mobilier.js`, `stationAnimations.js`, `blocks.js`, `throwables.js`, `fire.js`, `blocs.test.js`, `InventoryScreen.js`, `PoleSlideFX`, `PlayerView.js`, `fonctionnels.js`, `audio.test.js`, `attelage.js`, `fishing.js`, `mannequins.js`, `blockDecor.js`, `morts-vivants.js`, `portal.js`, `particles.js`, `shellBoxes.js`, `sleep.js`, `buildChunkMesh`, `nether.test.js`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.017135299867747686 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `EntityManager.js`, `obtention.test.js`, `main.js`, `merveilles.js`, `TerrainGenerator.js`, `survie.test.js`, `mesher.js`, `constants.js`, `portalOpening.js`, `EliseGenerator.js`, `voltite.js`, `events.js`, `Player.js`, `behaviors.js`, `getItem`, `mulberry32`, `blocks-behaviors.js`, `voltite-machines.js`, `withState`, `trees.js`, `dynamite.test.js`, `creatures-lot6d.test.js`, `asie.js`, `gameplay.test.js`, `structures/index.js`, `treeFall.js`, `BLOCK_DEFS`, `blocks.js`, `throwables.js`, `fire.js`, `blocs.test.js`, `enchantTable.js`, `audio.test.js`, `morts-vivants.js`, `portal.js`, `pyramid.js`, `attelage.test.js`, `buildChunkMesh`, `nether.test.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 120 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 120 INFERRED edges - model-reasoned connections that need verification._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.02841348811498065 - nodes in this community are weakly interconnected._