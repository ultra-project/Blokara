# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 285 files · ~587,719 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4289 nodes · 12185 edges · 155 communities (123 shown, 32 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 621 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6b18c82e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blocks.js
- items.js
- ParticleSystem
- EntityManager
- blockIndex
- synth.js
- EntityManager.js
- main.js
- Mob.js
- constants.js
- audio.test.js
- mesher.js
- Mob
- voltite.js
- portalOpening.js
- BLOCK_DEFS
- treeFall.js
- enchantTable.js
- trees.js
- World
- BlockReader
- items/icons.js
- NetherGenerator.js
- models.js
- chestAnimations.js
- ChaseGoal
- blocks-behaviors.js
- citadelle.js
- withState
- Menus.js
- blockAnimations.test.js
- voltite-machines.js
- introWater.js
- structures/index.js
- offline.js
- behaviors.js
- getItem
- simulation-hooks.js
- Hud.js
- rgb
- Keybinds
- InventoryScreen
- AvatarPreview.js
- pages.yml
- minimap.test.js
- vnoise
- Player.js
- survie.test.js
- portal.js
- EliseGenerator
- obtention.test.js
- music.js
- dynamite.test.js
- mul
- mobilier.js
- simulation.test.js
- Simulation
- t
- steps
- HoverGoal
- PlayerView
- Goal
- fire.js
- commerce.js
- commands.js
- Options.js
- Player
- Blokara
- EliseGenerator.js
- InventoryScreen.js
- profondeurs.js
- EliseCity.js
- LightEngine
- buildGoals
- illageois.js
- weaponAnim.js
- fishing.js
- fonctionnels.js
- flowerSprites.js
- Quality.js
- Fireball
- attelage.js
- blocs.js
- heldItem.js
- ChestAnimations
- PlayerView.js
- package.json
- headPainter
- stations.js
- enchanting.js
- morts-vivants.js
- .step
- Vitals
- spritePixels
- frame
- maxStack
- sleep.js
- Experience
- blockDecor.js
- ChunkWriter
- world.test.js
- WorldStorage
- Vehicle
- faune.js
- TerrainMaterial.js
- pyramid.js
- FugitiveGoal
- surroundings.js
- retintAll
- TradeScreen.js
- steps
- Throwables
- Tutorial
- elise-ville.test.js
- isLiquid
- .damage
- isSolid
- bowModel.js
- DayCycle.js
- pyramides.test.js
- NetherStructures
- BlockEntities
- itemName
- WaterfallFX
- ItemPreview
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- LucineGoal
- ItemEntity
- PostFX
- Minimap
- SignEditor
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BreedGoal
- PanicGoal
- StriderGoal
- WanderGoal
- .onRightPress
- enchantFX.js
- SeekShadeGoal
- SitGoal
- momie
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 124 edges
2. `EntityManager` - 118 edges
3. `withState()` - 101 edges
4. `ParticleSystem` - 100 edges
5. `BLOCK` - 96 edges
6. `getItem()` - 93 edges
7. `BLOCK_DEFS` - 90 edges
8. `vnoise()` - 88 edges
9. `rnd()` - 85 edges
10. `noise()` - 76 edges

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

## Communities (155 total, 32 thin omitted)

### Community 0 - "blocks.js"
Cohesion: 0.03
Nodes (53): CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, tickFurnace(), blockDrops(), breakTime() (+45 more)

### Community 1 - "items.js"
Cohesion: 0.05
Nodes (68): three, canSaddle(), LOOT, rollLoot(), animateModel(), buildModel(), disposeModel(), MODEL_TYPES (+60 more)

### Community 2 - "ParticleSystem"
Cohesion: 0.06
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, hexRgb(), mobMid(), ParticlePool, ParticleSystem, rnd()

### Community 3 - "EntityManager"
Cohesion: 0.04
Nodes (24): findGround(), fleeFrom(), directionText(), EntityManager, rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt() (+16 more)

### Community 4 - "blockIndex"
Cohesion: 0.04
Nodes (73): blockIndex(), BIOME_NAMES_FR, BIOMES, placeTrees(), AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES (+65 more)

### Community 5 - "synth.js"
Cohesion: 0.12
Nodes (87): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+79 more)

### Community 6 - "EntityManager.js"
Cohesion: 0.04
Nodes (71): supports(), extraOf(), rayBox(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT (+63 more)

### Community 7 - "main.js"
Cohesion: 0.03
Nodes (73): EFFECT_INFO, BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera, chat (+65 more)

### Community 8 - "Mob.js"
Cohesion: 0.04
Nodes (65): FUGITIVE_REST, FUGITIVE_RUN, CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, carryItems(), LOOK (+57 more)

### Community 9 - "constants.js"
Cohesion: 0.05
Nodes (52): MAX_BAMBOO_HEIGHT, placementFor(), stateOf(), makeMesh(), CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y, MIN_Y (+44 more)

### Community 10 - "audio.test.js"
Cohesion: 0.05
Nodes (24): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+16 more)

### Community 11 - "mesher.js"
Cohesion: 0.05
Nodes (64): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BARREL_AXIS (+56 more)

### Community 12 - "Mob"
Cohesion: 0.05
Nodes (14): GoalSelector, BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK (+6 more)

### Community 13 - "voltite.js"
Cohesion: 0.08
Nodes (58): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+50 more)

### Community 14 - "portalOpening.js"
Cohesion: 0.09
Nodes (28): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalFlameSound() (+20 more)

### Community 15 - "BLOCK_DEFS"
Cohesion: 0.07
Nodes (38): events, listeners, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem() (+30 more)

### Community 16 - "treeFall.js"
Cohesion: 0.07
Nodes (27): findTree(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH, MIN_LEAVES (+19 more)

### Community 17 - "enchantTable.js"
Cohesion: 0.09
Nodes (31): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+23 more)

### Community 18 - "trees.js"
Cohesion: 0.10
Nodes (44): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, registerRandomTick(), sameBase(), acacia() (+36 more)

### Community 19 - "World"
Cohesion: 0.11
Nodes (16): setMachineBlockEntities(), Chunk, computeChunkLight(), equalBytes(), World, makeWorld(), flatWorld(), makeWorld() (+8 more)

### Community 20 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 21 - "items/icons.js"
Cohesion: 0.08
Nodes (45): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+37 more)

### Community 22 - "NetherGenerator.js"
Cohesion: 0.08
Nodes (16): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+8 more)

### Community 23 - "models.js"
Cohesion: 0.06
Nodes (42): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+34 more)

### Community 24 - "chestAnimations.js"
Cohesion: 0.08
Nodes (36): getTerrainMaterial(), terrainGeometry(), isRummaged(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer() (+28 more)

### Community 25 - "ChaseGoal"
Cohesion: 0.05
Nodes (8): ChaseGoal, ExplodeGoal, ConjureGoal, VexGoal, GustGoal, ShellGoal, SniffGoal, RangedGoal

### Community 26 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (35): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 27 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 28 - "withState"
Cohesion: 0.09
Nodes (35): stateKeyOf(), withState(), mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform() (+27 more)

### Community 29 - "Menus.js"
Cohesion: 0.09
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 30 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 31 - "voltite-machines.js"
Cohesion: 0.09
Nodes (32): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 32 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 33 - "structures/index.js"
Cohesion: 0.12
Nodes (32): TEMPLE_EXTENT, int(), regionSeed(), KINDS, recorded, SURFACE_KINDS, planBastion(), nearVillage() (+24 more)

### Community 34 - "offline.js"
Cohesion: 0.12
Nodes (28): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+20 more)

### Community 35 - "behaviors.js"
Cohesion: 0.08
Nodes (29): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), CROPS (+21 more)

### Community 36 - "getItem"
Cohesion: 0.11
Nodes (26): arrowPayload(), arrowSlot(), BOW_FULL, BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, CROSSBOW_LOAD, fire() (+18 more)

### Community 37 - "simulation-hooks.js"
Cohesion: 0.08
Nodes (29): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+21 more)

### Community 38 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 39 - "rgb"
Cohesion: 0.11
Nodes (33): abeille(), ane(), axolotl(), chat(), chauve_souris(), chevre(), dauphin(), dromadaire() (+25 more)

### Community 40 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 41 - "InventoryScreen"
Cohesion: 0.15
Nodes (5): icon(), InventoryScreen, loadList(), saveList(), stackSig()

### Community 42 - "AvatarPreview.js"
Cohesion: 0.14
Nodes (20): ALL_TYPES, applyArmor(), buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject() (+12 more)

### Community 43 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 44 - "minimap.test.js"
Cohesion: 0.13
Nodes (15): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+7 more)

### Community 45 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 46 - "Player.js"
Cohesion: 0.10
Nodes (24): fellTree(), holdsAxe(), armorEnchantReduction(), bonusDamage(), enchantLevel(), fortuneDrops(), ignoresWear(), miningMultiplier() (+16 more)

### Community 47 - "survie.test.js"
Cohesion: 0.12
Nodes (20): setFishing(), BREW_SECONDS, brewResult(), canBrew(), DRINK_TIME, drinkMessage(), drinkPotion(), FUEL_BREWS (+12 more)

### Community 48 - "portal.js"
Cohesion: 0.12
Nodes (26): igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildPortal(), buildPortalInner(), fillFrame(), findFrame() (+18 more)

### Community 49 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 50 - "obtention.test.js"
Cohesion: 0.08
Nodes (24): BARTER, COUNSEL, VERDICT, DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE (+16 more)

### Community 51 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 52 - "dynamite.test.js"
Cohesion: 0.10
Nodes (11): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite, makeWorld() (+3 more)

### Community 53 - "mul"
Cohesion: 0.10
Nodes (29): bateau(), boulette_papier(), calmar_luisant(), canard(), cerf(), clapet(), earOf(), guetteur() (+21 more)

### Community 54 - "mobilier.js"
Cohesion: 0.10
Nodes (22): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+14 more)

### Community 55 - "simulation.test.js"
Cohesion: 0.09
Nodes (24): isMoist(), trample(), BLOCKED, DEFAULT_SIM_DISTANCE, DX, DZ, FLUID, GRAVITY_DELAY (+16 more)

### Community 56 - "Simulation"
Cohesion: 0.15
Nodes (3): blocked(), posKey(), Simulation

### Community 57 - "t"
Cohesion: 0.13
Nodes (11): NAME_CHARS, PAGE_CHARS, TITLE_CHARS, blockName(), t(), debugLines(), BookScreen, leatherTexture() (+3 more)

### Community 58 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 59 - "HoverGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, SwoopGoal, PaperGoal

### Community 60 - "PlayerView"
Cohesion: 0.16
Nodes (8): tintArmor(), ease(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 61 - "Goal"
Cohesion: 0.08
Nodes (4): CounselGoal, FollowParentGoal, Goal, IdleLookGoal

### Community 62 - "fire.js"
Cohesion: 0.16
Nodes (22): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+14 more)

### Community 63 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 64 - "commands.js"
Cohesion: 0.11
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 65 - "Options.js"
Cohesion: 0.13
Nodes (12): lang, LANGS, nav, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions() (+4 more)

### Community 67 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 68 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 69 - "InventoryScreen.js"
Cohesion: 0.15
Nodes (18): takeFurnaceXp(), fuelValue(), LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems() (+10 more)

### Community 70 - "profondeurs.js"
Cohesion: 0.12
Nodes (22): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, clearShots(), crumble(), LEVITATION_SECONDS, MITE_CHANCE (+14 more)

### Community 71 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 72 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 73 - "buildGoals"
Cohesion: 0.11
Nodes (7): BarterGoal, LaserGoal, LurkGoal, offset(), StingGoal, SwimGoal, buildGoals()

### Community 74 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 75 - "weaponAnim.js"
Cohesion: 0.16
Nodes (16): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), Spring (+8 more)

### Community 76 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 77 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 78 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 79 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 80 - "Fireball"
Cohesion: 0.13
Nodes (3): Arrow, aimFireball(), Fireball

### Community 81 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 82 - "blocs.js"
Cohesion: 0.16
Nodes (19): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+11 more)

### Community 83 - "heldItem.js"
Cohesion: 0.14
Nodes (18): iconBoxes(), iconCanvas(), iconMask(), isFlatBlockIcon(), MASK_PALETTE, prepareIcon(), blockGeometries(), blockGeos (+10 more)

### Community 84 - "ChestAnimations"
Cohesion: 0.17
Nodes (3): tintHeldItem(), animatedContainer(), ChestAnimations

### Community 85 - "PlayerView.js"
Cohesion: 0.10
Nodes (19): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+11 more)

### Community 86 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 87 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 88 - "stations.js"
Cohesion: 0.19
Nodes (17): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult() (+9 more)

### Community 89 - "enchanting.js"
Cohesion: 0.21
Nodes (16): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+8 more)

### Community 90 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 91 - ".step"
Cohesion: 0.14
Nodes (3): jumpFactor(), speedFactor(), pointInBoxes()

### Community 93 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 94 - "frame"
Cohesion: 0.11
Nodes (5): frame(), updateFog(), updateNightVision(), DayCycle, Preparation

### Community 95 - "maxStack"
Cohesion: 0.26
Nodes (10): bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut(), weightOf(), maxStack() (+2 more)

### Community 96 - "sleep.js"
Cohesion: 0.18
Nodes (9): MONSTER_RANGE, bedRespawnSpot(), FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS, SleepController, standable() (+1 more)

### Community 97 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 98 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 100 - "world.test.js"
Cohesion: 0.26
Nodes (11): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BLOCK_BY_KEY, blockFromStateKey() (+3 more)

### Community 101 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 103 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 104 - "TerrainMaterial.js"
Cohesion: 0.20
Nodes (10): GLSL_LIGHT, GLSL_NOISE, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial(), BLOCK_COUNT, PATTERNS (+2 more)

### Community 105 - "pyramid.js"
Cohesion: 0.18
Nodes (13): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece(), planPyramid() (+5 more)

### Community 106 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 107 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 108 - "retintAll"
Cohesion: 0.22
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), lepisme(), lum(), mite_ombre() (+6 more)

### Community 109 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 110 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 111 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 113 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 115 - ".damage"
Cohesion: 0.20
Nodes (3): reduceDamage(), shieldBlocks(), selectedStack()

### Community 116 - "isSolid"
Cohesion: 0.21
Nodes (8): isSolid(), st(), st(), keyAt(), key(), st(), key(), st()

### Community 117 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 118 - "DayCycle.js"
Cohesion: 0.18
Nodes (10): DAY_LENGTH, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET, ZENITH_DAY (+2 more)

### Community 119 - "pyramides.test.js"
Cohesion: 0.24
Nodes (7): B, all, at(), cache, chunk(), g, key()

### Community 122 - "itemName"
Cohesion: 0.38
Nodes (4): itemsInCategory(), iconURL(), escapeHtml(), itemName()

### Community 123 - "WaterfallFX"
Cohesion: 0.31
Nodes (4): FLAG, SHAPE, rnd(), WaterfallFX

### Community 128 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 131 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 133 - "SignEditor"
Cohesion: 0.28
Nodes (3): SIGN_CHARS, SIGN_LINES, SignEditor

### Community 141 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 146 - ".onRightPress"
Cohesion: 0.29
Nodes (3): stationOf(), doubleChest(), chestPartner()

### Community 147 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 150 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1292 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `blocks.js` to `items.js`, `blockIndex`, `EntityManager.js`, `main.js`, `Mob.js`, `constants.js`, `audio.test.js`, `mesher.js`, `voltite.js`, `portalOpening.js`, `BLOCK_DEFS`, `treeFall.js`, `enchantTable.js`, `trees.js`, `NetherGenerator.js`, `chestAnimations.js`, `blocks-behaviors.js`, `citadelle.js`, `withState`, `blockAnimations.test.js`, `voltite-machines.js`, `structures/index.js`, `behaviors.js`, `getItem`, `simulation-hooks.js`, `minimap.test.js`, `Player.js`, `survie.test.js`, `portal.js`, `obtention.test.js`, `dynamite.test.js`, `simulation.test.js`, `fire.js`, `EliseGenerator.js`, `profondeurs.js`, `EliseCity.js`, `illageois.js`, `blocs.js`, `enchanting.js`, `morts-vivants.js`, `world.test.js`, `pyramid.js`, `elise-ville.test.js`, `pyramides.test.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03305785123966942 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `blocks.js`, `items.js`, `getItem`, `EntityManager.js`, `Vehicle`, `main.js`, `Mob`, `Fireball`, `BlockReader`, `dynamite.test.js`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `items.js` be split into smaller, more focused modules?**
  _Cohesion score 0.052094150224991344 - nodes in this community are weakly interconnected._
- **Why does `three` connect `items.js` to `blocks.js`, `ParticleSystem`, `PostFX`, `EntityManager.js`, `main.js`, `Mob.js`, `constants.js`, `audio.test.js`, `Mob`, `portalOpening.js`, `BLOCK_DEFS`, `treeFall.js`, `enchantTable.js`, `BlockReader`, `models.js`, `chestAnimations.js`, `blockAnimations.test.js`, `getItem`, `AvatarPreview.js`, `Player.js`, `dynamite.test.js`, `InventoryScreen.js`, `fishing.js`, `attelage.js`, `heldItem.js`, `PlayerView.js`, `package.json`, `blockDecor.js`, `TerrainMaterial.js`, `bowModel.js`, `DayCycle.js`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._