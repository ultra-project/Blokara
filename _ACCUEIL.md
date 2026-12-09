# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 287 files · ~596,591 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4341 nodes · 12361 edges · 146 communities (121 shown, 25 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 626 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d7d80547`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- EntityManager.js
- getItem
- BLOCK
- ParticleSystem
- synth.js
- blocks.js
- EntityManager
- TerrainGenerator.js
- audio.test.js
- main.js
- dynamite.test.js
- constants.js
- Keybinds
- three
- treeFall.js
- BLOCK_DEFS
- Mob
- voltite.js
- asie.test.js
- portalOpening.js
- crafting.js
- simulation-hooks.js
- mesher.js
- Goal
- items/icons.js
- structures/index.js
- BlockReader
- models.js
- blocks-behaviors.js
- withState
- ai.js
- citadelle.js
- minimap.test.js
- introWater.js
- trees.js
- LucineGoal
- voltite-machines.js
- InventoryScreen
- World
- fishing.js
- offline.js
- rgb
- chestAnimations.js
- NetherGenerator
- pages.yml
- FugitiveGoal
- Simulation
- music.js
- world.test.js
- species.js
- vnoise
- Player
- mul
- mobilier.js
- PlayerView
- ChunkWriter
- steps
- AvatarPreview.js
- LightEngine
- commerce.js
- fire.js
- Blokara
- blockIndex
- EnchantTables
- EliseCity.js
- EliseGenerator
- EliseGenerator.js
- Hud.js
- attelage.js
- illageois.js
- BlockAnimations
- Fireball
- ItemEntity.js
- fonctionnels.js
- flowerSprites.js
- Quality.js
- Menus.js
- PlayerView.js
- weaponAnim.js
- blocs.js
- ChestAnimations
- enchantTable.js
- package.json
- headPainter
- blockDecor.js
- morts-vivants.js
- spritePixels
- TerrainMaterial.js
- DayCycle.js
- workbenchAnimations.js
- TerrainGenerator
- t
- BookScreen
- frame
- buildChunkMesh
- WorkbenchAnimations
- portal.js
- Experience
- blockAnimations.test.js
- TitleScreen
- faune.js
- maxStack
- surroundings.js
- retintAll
- .damage
- .constructor
- Vitals
- particles.js
- steps
- Throwables
- heldItem.js
- NetherGenerator.js
- icon
- .updateActions
- bowModel.js
- elise-ville.test.js
- ui/icons.js
- ItemPreview
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- SignEditor
- water.test.js
- WorkerPool
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- Atlas
- BlockEntities
- computeBoxes
- XpOrbs
- enchantFX.test.js
- enchantFX.js
- NameTagEditor
- momie
- pushChest
- Stats
- .landmarkColumn
- CLAUDE.md
- graphify-hook.sh
- CurseFlash.js
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 124 edges
2. `EntityManager` - 118 edges
3. `withState()` - 103 edges
4. `ParticleSystem` - 100 edges
5. `BLOCK` - 97 edges
6. `getItem()` - 93 edges
7. `BLOCK_DEFS` - 92 edges
8. `vnoise()` - 88 edges
9. `rnd()` - 85 edges
10. `noise()` - 79 edges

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

## Communities (146 total, 25 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (47): BarterGoal, ChaseGoal, CounselGoal, ExplodeGoal, FollowParentGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN (+39 more)

### Community 1 - "EntityManager.js"
Cohesion: 0.03
Nodes (96): extraOf(), canMergeStacks(), mergeStacks(), BARTER, COUNSEL, rollLoot(), rollVerdict(), MODEL_TYPES (+88 more)

### Community 2 - "getItem"
Cohesion: 0.04
Nodes (88): LOOT_BLOCKS, matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage() (+80 more)

### Community 3 - "BLOCK"
Cohesion: 0.05
Nodes (51): absorbWater(), findRecipe(), useItem(), arrowPayload(), arrowSlot(), BOW_FULL, BOW_MIN, bowDamage() (+43 more)

### Community 4 - "ParticleSystem"
Cohesion: 0.06
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 5 - "synth.js"
Cohesion: 0.12
Nodes (91): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+83 more)

### Community 6 - "blocks.js"
Cohesion: 0.04
Nodes (72): blockDrops(), berryHarvest(), igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), findSquare(), growSapling() (+64 more)

### Community 7 - "EntityManager"
Cohesion: 0.05
Nodes (15): findGround(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), canSpawnBatAt(), canSpawnInWaterAt() (+7 more)

### Community 8 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (67): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+59 more)

### Community 9 - "audio.test.js"
Cohesion: 0.05
Nodes (24): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+16 more)

### Community 10 - "main.js"
Cohesion: 0.03
Nodes (66): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen (+58 more)

### Community 11 - "dynamite.test.js"
Cohesion: 0.04
Nodes (28): Body, TICK, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), PrimedDynamite (+20 more)

### Community 12 - "constants.js"
Cohesion: 0.07
Nodes (43): CONTAINER_KEYS, CONTAINER_SIZE, CONTAINER_TYPES, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+35 more)

### Community 13 - "Keybinds"
Cohesion: 0.06
Nodes (22): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+14 more)

### Community 14 - "three"
Cohesion: 0.07
Nodes (49): three, canSaddle(), LOOT, animateModel(), buildModel(), disposeModel(), BIOME_SPAWNS, SPECIES (+41 more)

### Community 15 - "treeFall.js"
Cohesion: 0.07
Nodes (31): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+23 more)

### Community 16 - "BLOCK_DEFS"
Cohesion: 0.06
Nodes (43): VERDICT, events, listeners, CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, WATER_GROW_CHANCE, byKey (+35 more)

### Community 17 - "Mob"
Cohesion: 0.05
Nodes (15): BOX, box(), buildLabel(), buildSaddle(), disposeGear(), IRON, LEATHER, LEATHER_DARK (+7 more)

### Community 18 - "voltite.js"
Cohesion: 0.08
Nodes (57): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+49 more)

### Community 19 - "asie.test.js"
Cohesion: 0.05
Nodes (42): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+34 more)

### Community 20 - "portalOpening.js"
Cohesion: 0.09
Nodes (27): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), portalBlastSound(), portalDroneSound(), portalFlameSound(), portalOpenSound() (+19 more)

### Community 21 - "crafting.js"
Cohesion: 0.04
Nodes (21): SEEDS, breakTime(), canHarvest(), harvestDrops(), isShearable(), loot, TIER_LEVEL, trim() (+13 more)

### Community 22 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (39): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+31 more)

### Community 23 - "mesher.js"
Cohesion: 0.05
Nodes (51): PATTERN, AO_LEVELS, aoTmp, AXIS, BARREL_AXIS, BLOCK_BY_KEY_NUM, boxCache, FACE_BOTTOM (+43 more)

### Community 24 - "Goal"
Cohesion: 0.04
Nodes (7): BreedGoal, EatGrassGoal, Goal, IdleLookGoal, StriderGoal, TemptGoal, WanderGoal

### Community 25 - "items/icons.js"
Cohesion: 0.07
Nodes (49): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+41 more)

### Community 26 - "structures/index.js"
Cohesion: 0.08
Nodes (43): int(), LOOSE, KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, crowded(), CRYPT (+35 more)

### Community 27 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 28 - "models.js"
Cohesion: 0.06
Nodes (42): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL, cochon() (+34 more)

### Community 29 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (37): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+29 more)

### Community 30 - "withState"
Cohesion: 0.08
Nodes (37): stateKeyOf(), withState(), GRAD3, mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple() (+29 more)

### Community 31 - "ai.js"
Cohesion: 0.08
Nodes (28): FUGITIVE_REST, FUGITIVE_RUN, heightOf(), SlimeGoal, widthOf(), ARROW_GRAVITY, ARROW_SPEED, FORWARD (+20 more)

### Community 32 - "citadelle.js"
Cohesion: 0.15
Nodes (36): regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony(), blazeRoom() (+28 more)

### Community 33 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 34 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 35 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 36 - "LucineGoal"
Cohesion: 0.07
Nodes (6): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, PaperGoal

### Community 37 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 38 - "InventoryScreen"
Cohesion: 0.14
Nodes (4): InventoryScreen, loadList(), saveList(), stackSig()

### Community 39 - "World"
Cohesion: 0.10
Nodes (10): isSolid(), equalBytes(), World, st(), st(), keyAt(), key(), st() (+2 more)

### Community 40 - "fishing.js"
Cohesion: 0.09
Nodes (22): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+14 more)

### Community 41 - "offline.js"
Cohesion: 0.12
Nodes (27): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+19 more)

### Community 42 - "rgb"
Cohesion: 0.11
Nodes (33): abeille(), ane(), axolotl(), chat(), chauve_souris(), chevre(), dauphin(), dromadaire() (+25 more)

### Community 43 - "chestAnimations.js"
Cohesion: 0.10
Nodes (24): _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+16 more)

### Community 44 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 45 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 46 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 47 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 48 - "music.js"
Cohesion: 0.12
Nodes (23): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+15 more)

### Community 49 - "world.test.js"
Cohesion: 0.13
Nodes (15): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+7 more)

### Community 50 - "species.js"
Cohesion: 0.08
Nodes (24): GoalSelector, BREED_COOLDOWN, canMate(), CLIMATE, CLIMATE_TYPES, climateOf(), DRAGON_TYPES, ELISE_TYPES (+16 more)

### Community 51 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 53 - "mul"
Cohesion: 0.10
Nodes (29): bateau(), boulette_papier(), calmar_luisant(), canard(), cerf(), clapet(), earOf(), guetteur() (+21 more)

### Community 54 - "mobilier.js"
Cohesion: 0.10
Nodes (22): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+14 more)

### Community 55 - "PlayerView"
Cohesion: 0.14
Nodes (10): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), holdTremble() (+2 more)

### Community 56 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 57 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 58 - "AvatarPreview.js"
Cohesion: 0.15
Nodes (16): ALL_TYPES, applyArmor(), grainTexture(), buildHeldItem(), disposeHeldItem(), flatGeometry(), getTerrainMaterial(), placeInHand() (+8 more)

### Community 59 - "LightEngine"
Cohesion: 0.13
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 60 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 61 - "fire.js"
Cohesion: 0.15
Nodes (22): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+14 more)

### Community 62 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 63 - "blockIndex"
Cohesion: 0.22
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 64 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 65 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 66 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 67 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 68 - "Hud.js"
Cohesion: 0.12
Nodes (8): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS

### Community 69 - "attelage.js"
Cohesion: 0.15
Nodes (16): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+8 more)

### Community 70 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 71 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 72 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 73 - "ItemEntity.js"
Cohesion: 0.15
Nodes (12): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), tintHeldItem(), addGlint() (+4 more)

### Community 74 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, cauldronUse(), def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 75 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 76 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 77 - "Menus.js"
Cohesion: 0.15
Nodes (17): showPause(), clockText(), pauseInfoHtml(), SPLASHES, statsHtml(), TIPS, applySky(), DAY (+9 more)

### Community 78 - "PlayerView.js"
Cohesion: 0.10
Nodes (20): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+12 more)

### Community 79 - "weaponAnim.js"
Cohesion: 0.17
Nodes (15): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), Spring, SWING_KIND (+7 more)

### Community 80 - "blocs.js"
Cohesion: 0.15
Nodes (19): currentWorld(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+11 more)

### Community 82 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 83 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 84 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 85 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), prepareIcon(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 86 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 87 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 88 - "TerrainMaterial.js"
Cohesion: 0.16
Nodes (9): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, SPRITE_COUNT (+1 more)

### Community 89 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 90 - "workbenchAnimations.js"
Cohesion: 0.14
Nodes (15): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+7 more)

### Community 91 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 92 - "t"
Cohesion: 0.21
Nodes (9): LEVEL_KEYS, blockName(), t(), debugLines(), LEVEL_NAMES, parchmentTexture(), plankTexture(), rng() (+1 more)

### Community 93 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 94 - "frame"
Cohesion: 0.12
Nodes (9): frame(), openWorld(), quitToTitle(), save(), travel(), updateFog(), updateNightVision(), updateGlint() (+1 more)

### Community 95 - "buildChunkMesh"
Cohesion: 0.24
Nodes (17): terrainGeometry(), meshOne(), buildTreeMesh(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt() (+9 more)

### Community 97 - "portal.js"
Cohesion: 0.21
Nodes (15): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+7 more)

### Community 98 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 99 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 100 - "TitleScreen"
Cohesion: 0.19
Nodes (7): ago(), controlsHtml(), creditsHtml(), escapeHtml(), groups(), TitleScreen, worldColor()

### Community 101 - "faune.js"
Cohesion: 0.19
Nodes (13): ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose() (+5 more)

### Community 102 - "maxStack"
Cohesion: 0.28
Nodes (10): bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut(), weightOf(), maxStack() (+2 more)

### Community 103 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 104 - "retintAll"
Cohesion: 0.22
Nodes (14): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), lepisme(), lum(), mite_ombre() (+6 more)

### Community 106 - ".constructor"
Cohesion: 0.19
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 108 - "particles.js"
Cohesion: 0.23
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, rnd(), WaterfallFX

### Community 109 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 110 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 111 - "heldItem.js"
Cohesion: 0.23
Nodes (12): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+4 more)

### Community 112 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 113 - "icon"
Cohesion: 0.35
Nodes (5): iconURL(), icon(), escapeHtml(), itemName(), showTalismanFlash()

### Community 115 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 116 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 117 - "ui/icons.js"
Cohesion: 0.24
Nodes (3): decorate(), UI_ICONS, Sheet

### Community 121 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 123 - "SignEditor"
Cohesion: 0.28
Nodes (3): SIGN_CHARS, SIGN_LINES, SignEditor

### Community 124 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 129 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 131 - "computeBoxes"
Cohesion: 0.32
Nodes (8): rot(), B(), computeBoxes(), orientAll(), orientBox(), rotateAll(), rotateBox(), wirePointing()

### Community 133 - "enchantFX.test.js"
Cohesion: 0.33
Nodes (6): removeGlint(), BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

### Community 134 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 137 - "momie"
Cohesion: 0.50
Nodes (5): momie(), noye(), retint(), squelette_givre(), zombie()

### Community 138 - "pushChest"
Cohesion: 0.40
Nodes (4): chestPartner(), chestStyle(), JOIN_CODE(), pushChest()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1302 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `EntityManager.js`, `getItem`, `enchantFX.test.js`, `blocks.js`, `TerrainGenerator.js`, `audio.test.js`, `main.js`, `dynamite.test.js`, `constants.js`, `three`, `treeFall.js`, `BLOCK_DEFS`, `voltite.js`, `asie.test.js`, `portalOpening.js`, `simulation-hooks.js`, `mesher.js`, `structures/index.js`, `blocks-behaviors.js`, `withState`, `ai.js`, `citadelle.js`, `minimap.test.js`, `trees.js`, `voltite-machines.js`, `chestAnimations.js`, `world.test.js`, `fire.js`, `EliseCity.js`, `EliseGenerator.js`, `illageois.js`, `blocs.js`, `enchantTable.js`, `morts-vivants.js`, `portal.js`, `blockAnimations.test.js`, `NetherGenerator.js`, `elise-ville.test.js`, `water.test.js`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.022783323546682326 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `EntityManager.js`, `getItem`, `BLOCK`, `blocks.js`, `TerrainGenerator.js`, `audio.test.js`, `dynamite.test.js`, `constants.js`, `three`, `treeFall.js`, `voltite.js`, `asie.test.js`, `portalOpening.js`, `crafting.js`, `simulation-hooks.js`, `mesher.js`, `items/icons.js`, `structures/index.js`, `blocks-behaviors.js`, `ai.js`, `citadelle.js`, `minimap.test.js`, `trees.js`, `voltite-machines.js`, `fishing.js`, `chestAnimations.js`, `world.test.js`, `mobilier.js`, `fire.js`, `attelage.js`, `illageois.js`, `ItemEntity.js`, `fonctionnels.js`, `PlayerView.js`, `blocs.js`, `blockDecor.js`, `morts-vivants.js`, `workbenchAnimations.js`, `portal.js`, `blockAnimations.test.js`, `particles.js`, `heldItem.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.032758866258367755 - nodes in this community are weakly interconnected._
- **Why does `events` connect `BLOCK_DEFS` to `Mob.js`, `EntityManager.js`, `getItem`, `BLOCK`, `blocks.js`, `main.js`, `dynamite.test.js`, `constants.js`, `Keybinds`, `three`, `treeFall.js`, `voltite.js`, `simulation-hooks.js`, `blocks-behaviors.js`, `ai.js`, `voltite-machines.js`, `fishing.js`, `mobilier.js`, `commerce.js`, `fire.js`, `attelage.js`, `illageois.js`, `fonctionnels.js`, `PlayerView.js`, `blocs.js`, `morts-vivants.js`, `BookScreen`, `blockAnimations.test.js`, `faune.js`, `maxStack`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._