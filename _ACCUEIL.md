# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 347 files · ~768,332 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5490 nodes · 15743 edges · 174 communities (137 shown, 37 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 755 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `664aa08f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- EntityManager.js
- getItem
- blocks.js
- synth.js
- audio.test.js
- main.js
- behaviors.js
- Player.js
- EntityManager
- simulation-hooks.js
- mesher.js
- blockIndex
- crafting.js
- TerrainGenerator.js
- ParticleSystem
- bannerPatterns.js
- portalOpening.js
- voltite.js
- blockTextures.js
- events.js
- items/icons.js
- structures/index.js
- fonctionnels.test.js
- ai-merveilles.js
- chestAnimations.js
- blockReader.js
- PlayerView.js
- discFX.js
- Goal
- models.js
- mannequins.js
- voltite-machines.js
- InventoryScreen
- minimap.test.js
- blocks-behaviors.js
- citadelle.js
- StationAnimations
- Vehicle
- frissons.js
- Menus.js
- introWater.js
- trees.js
- rgb
- beaconBeams.js
- fire.js
- blocs.test.js
- rand
- airBox
- merveilles.js
- Hud.js
- asie.js
- t
- NetherGenerator
- pages.yml
- FugitiveGoal
- buildHeldItem
- AchievementsView.js
- keybinds.js
- Simulation
- enchantTable.js
- PlayerView
- EliseGenerator
- Mob
- vnoise
- balise.js
- stationAnimations.js
- steps
- trident.js
- commerce.js
- heldItem.js
- filter
- ExplosionFX
- InventoryScreen.js
- PoleSlideFX
- WorldStorage.js
- treeFall.js
- TerrainMaterial.js
- TreeFalls
- NetherGenerator.js
- Blokara
- EliseGenerator.js
- Options.js
- Quality.js
- EnchantTables
- EliseCity.js
- LightEngine
- mul
- illageois.js
- profondeurs.js
- Player
- BlockAnimations
- Weather
- flowerSprites.js
- Fireball
- abattage.js
- attelage.js
- iconURL
- WeatherState
- package.json
- Weather.js
- mobArmorModel.js
- headPainter
- retintAll
- tridentModel.js
- workbenchAnimations.js
- enchanting.js
- morts-vivants.js
- armorModel.js
- spritePixels
- DayCycle.js
- shellBoxes.js
- Blast.js
- BlockReader
- harness.js
- ItemEntity.js
- Achievements
- water.test.js
- WorkbenchAnimations
- ChunkWriter
- faune.js
- BookScreen
- Experience
- particles.js
- mix
- commands.js
- Keybinds
- surroundings.js
- FLAG
- WeaponFX
- steps
- Throwables
- explosiveTexture.js
- .damage
- MobArmorFX
- .simulate
- bardes.js
- explosionFX.js
- weatherSounds.js
- bowModel.js
- treePlacement.js
- elise-ville.test.js
- LucineGoal
- .updateFournaise
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- ItemPreview
- WorkerPool
- FollowOwnerGoal
- TemptGoal
- sampleFace
- .constructor
- Preparation
- enchantFX.js
- .update
- weaponFX.js
- ease
- Stats
- Tile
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

## Communities (174 total, 37 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (61): Faune marine, Faune réelle, BarterGoal, BreedGoal, ChaseGoal, CounselGoal, ExplodeGoal, floorBelow() (+53 more)

### Community 1 - "EntityManager.js"
Cohesion: 0.03
Nodes (127): directionText(), rayBox(), canMergeStacks(), mergeStacks(), BARTER, COUNSEL, rollBarter(), rollCounsel() (+119 more)

### Community 2 - "getItem"
Cohesion: 0.04
Nodes (89): three, canSaddle(), LOOT, animateModel(), buildModel(), disposeModel(), SPECIES, VARIANTS (+81 more)

### Community 3 - "blocks.js"
Cohesion: 0.04
Nodes (81): runCommand(), hydrateTick(), MAX_BAMBOO_HEIGHT, iconMask(), doubleChest(), bindBlockAnimations(), createWaterMaterial(), collisionBoxes() (+73 more)

### Community 4 - "synth.js"
Cohesion: 0.08
Nodes (128): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+120 more)

### Community 5 - "audio.test.js"
Cohesion: 0.04
Nodes (48): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+40 more)

### Community 6 - "main.js"
Cohesion: 0.02
Nodes (92): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+84 more)

### Community 7 - "behaviors.js"
Cohesion: 0.03
Nodes (74): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+66 more)

### Community 8 - "Player.js"
Cohesion: 0.04
Nodes (76): BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+68 more)

### Community 9 - "EntityManager"
Cohesion: 0.05
Nodes (15): findGround(), carryItems(), EntityManager, herdSize(), run(), makeManager(), run(), run() (+7 more)

### Community 10 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (72): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), BAMBOO_SOILS (+64 more)

### Community 11 - "mesher.js"
Cohesion: 0.04
Nodes (86): rot(), drawStationIcon(), PATTERN, texVariant(), AO_LEVELS, aoTmp, at(), AXIS (+78 more)

### Community 12 - "blockIndex"
Cohesion: 0.05
Nodes (39): BlockEntities, CONTAINER_TYPES, newBrewingStand(), setMachineBlockEntities(), useBlock(), isSolid(), Chunk, makeMesh() (+31 more)

### Community 13 - "crafting.js"
Cohesion: 0.03
Nodes (37): VERDICT, SEEDS, blockDrops(), breakTime(), canHarvest(), harvestDrops(), isShearable(), loot (+29 more)

### Community 14 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (63): BIOME_NAMES_FR, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves() (+55 more)

### Community 16 - "bannerPatterns.js"
Cohesion: 0.05
Nodes (47): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+39 more)

### Community 17 - "portalOpening.js"
Cohesion: 0.07
Nodes (38): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+30 more)

### Community 18 - "voltite.js"
Cohesion: 0.08
Nodes (60): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+52 more)

### Community 19 - "blockTextures.js"
Cohesion: 0.08
Nodes (58): baleEnd(), baleSide(), bee(), cache, clamp01(), comb(), coral(), CORAL_KEYS (+50 more)

### Community 20 - "events.js"
Cohesion: 0.05
Nodes (41): BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, RAIL_DIRS, railExits(), SLOPE_ACCEL, SPECS (+33 more)

### Community 21 - "items/icons.js"
Cohesion: 0.07
Nodes (57): BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+49 more)

### Community 22 - "structures/index.js"
Cohesion: 0.08
Nodes (51): mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS (+43 more)

### Community 23 - "fonctionnels.test.js"
Cohesion: 0.06
Nodes (41): matches(), shapedMatch(), smeltResult(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse() (+33 more)

### Community 24 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (26): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+18 more)

### Community 25 - "chestAnimations.js"
Cohesion: 0.07
Nodes (27): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+19 more)

### Community 26 - "blockReader.js"
Cohesion: 0.07
Nodes (37): aimArrow(), ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4, IS_LAVA (+29 more)

### Community 27 - "PlayerView.js"
Cohesion: 0.07
Nodes (41): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+33 more)

### Community 28 - "discFX.js"
Cohesion: 0.07
Nodes (28): MOODS, MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01() (+20 more)

### Community 29 - "Goal"
Cohesion: 0.05
Nodes (6): EatGrassGoal, FollowPartnerGoal, Goal, LookAtPlayerGoal, StriderGoal, WanderGoal

### Community 30 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+35 more)

### Community 31 - "mannequins.js"
Cohesion: 0.10
Nodes (18): POSES, tintArmor(), bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic() (+10 more)

### Community 32 - "voltite-machines.js"
Cohesion: 0.07
Nodes (37): lookFacing(), fuelValue(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), comparatorOutput() (+29 more)

### Community 33 - "InventoryScreen"
Cohesion: 0.12
Nodes (8): countBookshelves(), fitsSlot(), beaconPyramid(), InventoryScreen, keepContents(), loadList(), same(), saveList()

### Community 34 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 35 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (35): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 36 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 37 - "StationAnimations"
Cohesion: 0.13
Nodes (4): animatedStation(), bellAngle(), StationAnimations, hammerAngle()

### Community 38 - "Vehicle"
Cohesion: 0.07
Nodes (7): Body, PrimedDynamite, clamp(), railHeight(), railUp(), Vehicle, wrap()

### Community 39 - "frissons.js"
Cohesion: 0.12
Nodes (26): BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf(), FACING_COS (+18 more)

### Community 40 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 41 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 42 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 43 - "rgb"
Cohesion: 0.10
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+28 more)

### Community 44 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 45 - "fire.js"
Cohesion: 0.11
Nodes (29): chainFuse(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, rayGrid(), canSurvive(), AGES, agesOf() (+21 more)

### Community 46 - "blocs.test.js"
Cohesion: 0.09
Nodes (25): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+17 more)

### Community 47 - "rand"
Cohesion: 0.15
Nodes (27): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+19 more)

### Community 48 - "airBox"
Cohesion: 0.07
Nodes (5): airBox(), GhastGoal, HoverGoal, SwoopGoal, PaperGoal

### Community 49 - "merveilles.js"
Cohesion: 0.08
Nodes (30): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+22 more)

### Community 50 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 51 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 52 - "t"
Cohesion: 0.10
Nodes (12): NAME_CHARS, LEVEL_KEYS, t(), NameTagEditor, SIGN_CHARS, SIGN_LINES, SignEditor, LEVEL_NAMES (+4 more)

### Community 53 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 54 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 55 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 56 - "buildHeldItem"
Cohesion: 0.14
Nodes (20): warmModelTypes(), buildHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), uniforms (+12 more)

### Community 57 - "AchievementsView.js"
Cohesion: 0.13
Nodes (18): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), AchievementToast, bricks(), cardHtml() (+10 more)

### Community 58 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 59 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 60 - "enchantTable.js"
Cohesion: 0.14
Nodes (28): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+20 more)

### Community 61 - "PlayerView"
Cohesion: 0.16
Nodes (6): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow()

### Community 62 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), plotsOf()

### Community 64 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+20 more)

### Community 65 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 66 - "stationAnimations.js"
Cohesion: 0.11
Nodes (23): ANVIL, _axis, BELL, bindStationAnimations(), boxesOf(), BREW, buffer(), center() (+15 more)

### Community 67 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 68 - "trident.js"
Cohesion: 0.12
Nodes (21): ENTITY_RENDERERS, attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 69 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 70 - "heldItem.js"
Cohesion: 0.10
Nodes (24): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), faceTexture(), faceTextures, flatGeometry() (+16 more)

### Community 71 - "filter"
Cohesion: 0.16
Nodes (23): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+15 more)

### Community 72 - "ExplosionFX"
Cohesion: 0.11
Nodes (6): Effects, SHAPES, texture(), textures, ExplosionFX, shadedCube()

### Community 73 - "InventoryScreen.js"
Cohesion: 0.16
Nodes (21): FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut() (+13 more)

### Community 74 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 75 - "WorldStorage.js"
Cohesion: 0.16
Nodes (12): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+4 more)

### Community 76 - "treeFall.js"
Cohesion: 0.11
Nodes (17): buildTerrainBlock(), getTerrainMaterial(), terrainGeometry(), buildTreeMesh(), CREAK_TIME, FELL_DISTANCE, MAX_ANGLE, MAX_FALLS (+9 more)

### Community 77 - "TerrainMaterial.js"
Cohesion: 0.12
Nodes (15): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+7 more)

### Community 79 - "NetherGenerator.js"
Cohesion: 0.11
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 80 - "Blokara"
Cohesion: 0.09
Nodes (22): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+14 more)

### Community 81 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 82 - "Options.js"
Cohesion: 0.15
Nodes (10): lang, nav, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 83 - "Quality.js"
Cohesion: 0.16
Nodes (15): blockName(), applyQuality(), applyRenderDistance(), debugLines(), options, qualityLevel(), detectLevel(), levelById() (+7 more)

### Community 84 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 86 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 87 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 88 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 89 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 90 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 92 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 94 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 95 - "Fireball"
Cohesion: 0.13
Nodes (3): Arrow, aimFireball(), Fireball

### Community 96 - "abattage.js"
Cohesion: 0.15
Nodes (15): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+7 more)

### Community 97 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 98 - "iconURL"
Cohesion: 0.22
Nodes (11): findItem(), bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), normalize() (+3 more)

### Community 99 - "WeatherState"
Cohesion: 0.11
Nodes (6): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), run()

### Community 100 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 101 - "Weather.js"
Cohesion: 0.18
Nodes (13): SOUND_SPEED, DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE, SNOWY, WEATHER_STATES (+5 more)

### Community 102 - "mobArmorModel.js"
Cohesion: 0.17
Nodes (17): buildPieces(), clamp(), crackedScale(), disposeArmor(), disposePieces(), hashN(), HORSE_PIECES, lookOf() (+9 more)

### Community 103 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 104 - "retintAll"
Cohesion: 0.16
Nodes (19): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lepisme(), lum(), mite_ombre() (+11 more)

### Community 105 - "tridentModel.js"
Cohesion: 0.12
Nodes (17): BRONZE, BRONZE_L, buildTrident(), cache, LEATHER, LEATHER_L, material(), mix() (+9 more)

### Community 106 - "workbenchAnimations.js"
Cohesion: 0.15
Nodes (15): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+7 more)

### Community 107 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 108 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 109 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 110 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 111 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 112 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 113 - "Blast.js"
Cohesion: 0.22
Nodes (9): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+1 more)

### Community 115 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 116 - "ItemEntity.js"
Cohesion: 0.17
Nodes (8): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), disposeHeldItem(), tintHeldItem()

### Community 117 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 118 - "water.test.js"
Cohesion: 0.17
Nodes (10): rnd(), WaterfallFX, LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache (+2 more)

### Community 121 - "faune.js"
Cohesion: 0.18
Nodes (14): ENTITY_TICKERS, MOB_INTERACTIONS, climateOf(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 122 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 123 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 124 - "particles.js"
Cohesion: 0.14
Nodes (5): bindParticleEvents(), DEFAULT_CAPACITY, hexRgb(), mobMid(), ParticlePool

### Community 125 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 126 - "commands.js"
Cohesion: 0.14
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+5 more)

### Community 129 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 130 - "FLAG"
Cohesion: 0.26
Nodes (5): bindElytraFX(), ElytraFX, rnd(), SHELL, FLAG

### Community 132 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 133 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 134 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 136 - "MobArmorFX"
Cohesion: 0.31
Nodes (4): bindMobArmorFX(), COLORS, MobArmorFX, rnd()

### Community 138 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 140 - "explosionFX.js"
Cohesion: 0.29
Nodes (11): cubeDir(), dustRing(), FIRE_RAMP, fireball(), KIND, mushroom(), pick(), rnd() (+3 more)

### Community 141 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 142 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 143 - "treePlacement.js"
Cohesion: 0.22
Nodes (9): SEA_LEVEL, B, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt() (+1 more)

### Community 144 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 146 - ".updateFournaise"
Cohesion: 0.25
Nodes (8): demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound(), portalOpenSound()

### Community 151 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 157 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 158 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 162 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 164 - ".update"
Cohesion: 0.40
Nodes (3): fireColor(), lerp(), voxelScale()

### Community 165 - "weaponFX.js"
Cohesion: 0.33
Nodes (5): thrown, bindWeaponFX(), FOAM, LOYAL, STEEL

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1610 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `EntityManager.js`, `getItem`, `audio.test.js`, `behaviors.js`, `Player.js`, `simulation-hooks.js`, `mesher.js`, `blockIndex`, `crafting.js`, `TerrainGenerator.js`, `bannerPatterns.js`, `portalOpening.js`, `voltite.js`, `blockTextures.js`, `events.js`, `items/icons.js`, `structures/index.js`, `fonctionnels.test.js`, `ai-merveilles.js`, `chestAnimations.js`, `blockReader.js`, `PlayerView.js`, `models.js`, `mannequins.js`, `voltite-machines.js`, `minimap.test.js`, `blocks-behaviors.js`, `citadelle.js`, `trees.js`, `fire.js`, `blocs.test.js`, `merveilles.js`, `AchievementsView.js`, `balise.js`, `stationAnimations.js`, `heldItem.js`, `InventoryScreen.js`, `PoleSlideFX`, `WorldStorage.js`, `treeFall.js`, `NetherGenerator.js`, `Options.js`, `illageois.js`, `profondeurs.js`, `abattage.js`, `attelage.js`, `Weather.js`, `workbenchAnimations.js`, `enchanting.js`, `morts-vivants.js`, `shellBoxes.js`, `Blast.js`, `ItemEntity.js`, `particles.js`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.019153074966332485 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `getItem` to `Mob.js`, `EntityManager.js`, `blocks.js`, `audio.test.js`, `main.js`, `behaviors.js`, `Player.js`, `simulation-hooks.js`, `mesher.js`, `blockIndex`, `crafting.js`, `TerrainGenerator.js`, `treePlacement.js`, `elise-ville.test.js`, `portalOpening.js`, `voltite.js`, `events.js`, `structures/index.js`, `fonctionnels.test.js`, `blockReader.js`, `voltite-machines.js`, `minimap.test.js`, `blocks-behaviors.js`, `citadelle.js`, `trees.js`, `fire.js`, `blocs.test.js`, `merveilles.js`, `asie.js`, `enchantTable.js`, `treeFall.js`, `NetherGenerator.js`, `EliseGenerator.js`, `EliseCity.js`, `illageois.js`, `profondeurs.js`, `abattage.js`, `Weather.js`, `enchanting.js`, `morts-vivants.js`, `Blast.js`, `water.test.js`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Are the 121 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 121 INFERRED edges - model-reasoned connections that need verification._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.025555090071219103 - nodes in this community are weakly interconnected._