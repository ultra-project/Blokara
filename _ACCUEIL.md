# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 323 files · ~709,906 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5150 nodes · 14751 edges · 171 communities (133 shown, 38 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 726 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3caf765f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- items.js
- synth.js
- main.js
- blocks.js
- simulation-hooks.js
- audio.test.js
- blockTextures.js
- events.js
- mesher.js
- EntityManager
- ParticleSystem
- behaviors.js
- EntityManager.js
- Player
- TerrainGenerator.js
- asie.test.js
- items/icons.js
- Mob.js
- balise.js
- portal.js
- voltite.js
- InventoryScreen
- survie.test.js
- Mob
- structures/index.js
- crafting.js
- Player.js
- AchievementsView.js
- chestAnimations.js
- PlayerView.js
- Goal
- NetherGenerator.js
- models.js
- buildGoals
- blocks-behaviors.js
- ai-merveilles.js
- voltite-machines.js
- citadelle.js
- minimap.test.js
- World
- rand
- withState
- blockAnimations.test.js
- LucineGoal
- vnoise
- t
- introWater.js
- trees.js
- profondeurs.js
- rgb
- heldItem.js
- workbenchAnimations.js
- blocs.test.js
- ai.js
- InventoryScreen.js
- merveilles.js
- TreeFalls
- BlockEntities.js
- Hud.js
- Menus.js
- pages.yml
- explosionFX.js
- keybinds.js
- Simulation
- AvatarPreview.js
- treeFall.js
- EliseGenerator
- StationAnimations
- PlayerView
- ChunkWriter
- steps
- music.js
- fire.js
- mannequin.test.js
- LightEngine
- commerce.js
- enchanting.js
- mannequins.js
- stationAnimations.js
- Vehicle
- .tick
- DayCycle.js
- Mannequins
- PoleSlideFX
- weather.test.js
- trident.js
- EnchantTables
- Blokara
- EliseGenerator.js
- fonctionnels.js
- EliseCity.js
- features/vegetation.js
- entity.test.js
- mul
- illageois.js
- Vitals
- pyramides.test.js
- blockIndex
- flowerSprites.js
- ChestAnimations
- Options.js
- Quality.js
- enchantTable.js
- Weather
- package.json
- headPainter
- stations.js
- morts-vivants.js
- spritePixels
- shellBoxes.js
- AvoidPlayerGoal
- harness.js
- blockDecor.js
- BlockReader
- faune.js
- BookScreen
- obtention.test.js
- Arrow.js
- mix
- commands.js
- Keybinds
- FugitiveGoal
- offline.js
- leashes.js
- particles.js
- WeatherState
- WorldStorage
- WeaponFX
- steps
- Throwables
- mobVoices.js
- glow
- elise-ville.test.js
- Fireball
- bowModel.js
- FletriGoal
- dynamite.test.js
- runCommand
- ElytraFX
- WorkerPool
- FlyGoal
- GoHomeGoal
- ItemEntity
- PostFX
- ItemPreview
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Body
- BlockEntities
- IdleLookGoal
- StriderGoal
- WanderGoal
- Atlas
- WaterfallFX
- BarterGoal
- enchantFX.test.js
- hexRgb
- ParticlePool
- Sheet
- Stats
- CLAUDE.md
- graphify-hook.sh
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `withState()` - 117 edges
5. `bindSoundEvents()` - 113 edges
6. `noise()` - 113 edges
7. `BLOCK_DEFS` - 112 edges
8. `rnd()` - 111 edges
9. `getItem()` - 108 edges
10. `BLOCK` - 104 edges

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

## Communities (171 total, 38 thin omitted)

### Community 0 - "items.js"
Cohesion: 0.05
Nodes (78): three, hit, TICK, LARGE_FIREBALL, PAPER_BALL, SMALL_FIREBALL, canSaddle(), BARTER (+70 more)

### Community 1 - "synth.js"
Cohesion: 0.09
Nodes (118): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+110 more)

### Community 2 - "main.js"
Cohesion: 0.02
Nodes (94): removeAchievements(), findNearbyPortal(), findPortalSite(), portalTypeOf(), achievements, achToast, beaconBeams, BIOME_NAMES (+86 more)

### Community 3 - "blocks.js"
Cohesion: 0.06
Nodes (56): CONTAINER_TYPES, IS_WATER, STOPS, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk() (+48 more)

### Community 4 - "simulation-hooks.js"
Cohesion: 0.04
Nodes (70): CAN_CAPACITY, COMPOST_FULL, WATER_GROW_CHANCE, waterArea(), BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay() (+62 more)

### Community 5 - "audio.test.js"
Cohesion: 0.04
Nodes (38): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+30 more)

### Community 6 - "blockTextures.js"
Cohesion: 0.05
Nodes (72): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+64 more)

### Community 7 - "events.js"
Cohesion: 0.05
Nodes (59): events, listeners, canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, BOOST_SECONDS (+51 more)

### Community 8 - "mesher.js"
Cohesion: 0.04
Nodes (81): rot(), PATTERN, TEX_SET, texVariant(), AO_LEVELS, aoTmp, at(), AXIS (+73 more)

### Community 9 - "EntityManager"
Cohesion: 0.06
Nodes (11): findGround(), directionText(), EntityManager, rollVerdict(), herdSize(), woolItem(), makeManager(), makeManager() (+3 more)

### Community 11 - "behaviors.js"
Cohesion: 0.04
Nodes (51): boxes(), consume(), def(), drop(), face6(), held(), paintingMotif(), showcase() (+43 more)

### Community 12 - "EntityManager.js"
Cohesion: 0.05
Nodes (67): rayBox(), rollBarter(), rollCounsel(), AMBIENT_CAP, BAT_MAX_Y, biomeSpawns(), canSpawnBatAt(), canSpawnEliseAt() (+59 more)

### Community 13 - "Player"
Cohesion: 0.06
Nodes (12): ignoresWear(), miningMultiplier(), drinkPotion(), stationOf(), itemKeyForBlock(), doubleChest(), Player, pointInBoxes() (+4 more)

### Community 14 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (49): SEA_LEVEL, decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), AQUIFER_CELL, aquiferAt() (+41 more)

### Community 15 - "asie.test.js"
Cohesion: 0.04
Nodes (47): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, MAX_BAMBOO_HEIGHT, blockDef(), CATEGORIES (+39 more)

### Community 16 - "items/icons.js"
Cohesion: 0.06
Nodes (62): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+54 more)

### Community 17 - "Mob.js"
Cohesion: 0.04
Nodes (28): ChaseGoal, ExplodeGoal, ConjureGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN (+20 more)

### Community 18 - "balise.js"
Cohesion: 0.06
Nodes (44): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+36 more)

### Community 19 - "portal.js"
Cohesion: 0.07
Nodes (31): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+23 more)

### Community 20 - "voltite.js"
Cohesion: 0.08
Nodes (56): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+48 more)

### Community 21 - "InventoryScreen"
Cohesion: 0.10
Nodes (15): takeFurnaceXp(), findItem(), bookCost(), describeEnchants(), enchantLabel(), normalize(), iconURL(), maxStack() (+7 more)

### Community 22 - "survie.test.js"
Cohesion: 0.06
Nodes (29): randomBook(), addCompost(), COMPOST_READY, compostChance(), BITE_WINDOW, biteDelay(), catchCategory(), FISH (+21 more)

### Community 23 - "Mob"
Cohesion: 0.06
Nodes (8): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, sizesOf(), validVariant(), wearsGold()

### Community 24 - "structures/index.js"
Cohesion: 0.08
Nodes (47): mulberry32(), TEMPLE_EXTENT, TEMPLE_REGION, int(), LOOSE, regionSeed(), KINDS, recorded (+39 more)

### Community 25 - "crafting.js"
Cohesion: 0.05
Nodes (11): blockDrops(), breakTime(), canHarvest(), findRecipe(), loot, shapedMatch(), TIER_LEVEL, trim() (+3 more)

### Community 26 - "Player.js"
Cohesion: 0.07
Nodes (36): fellTree(), harvestDrops(), canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage() (+28 more)

### Community 27 - "AchievementsView.js"
Cohesion: 0.08
Nodes (21): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+13 more)

### Community 28 - "chestAnimations.js"
Cohesion: 0.08
Nodes (38): terrainGeometry(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING (+30 more)

### Community 29 - "PlayerView.js"
Cohesion: 0.07
Nodes (39): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+31 more)

### Community 30 - "Goal"
Cohesion: 0.05
Nodes (7): BreedGoal, CounselGoal, EatGrassGoal, FollowParentGoal, Goal, SeekShadeGoal, SitGoal

### Community 31 - "NetherGenerator.js"
Cohesion: 0.08
Nodes (16): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+8 more)

### Community 32 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 33 - "buildGoals"
Cohesion: 0.07
Nodes (17): Faune marine, Faune réelle, CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, LaserGoal, SUMMON_COOLDOWN, VexGoal (+9 more)

### Community 34 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 35 - "ai-merveilles.js"
Cohesion: 0.07
Nodes (23): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+15 more)

### Community 36 - "voltite-machines.js"
Cohesion: 0.08
Nodes (36): lookFacing(), addToCampfire(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), bulbTick() (+28 more)

### Community 37 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 38 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 39 - "World"
Cohesion: 0.09
Nodes (11): isSolid(), makeMesh(), equalBytes(), World, st(), st(), keyAt(), key() (+3 more)

### Community 40 - "rand"
Cohesion: 0.11
Nodes (29): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+21 more)

### Community 41 - "withState"
Cohesion: 0.09
Nodes (34): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+26 more)

### Community 42 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 43 - "LucineGoal"
Cohesion: 0.07
Nodes (7): airBox(), floorBelow(), HoverGoal, LucineGoal, CloudGoal, hoverHeight(), PaperGoal

### Community 44 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 45 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 46 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 47 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 48 - "profondeurs.js"
Cohesion: 0.08
Nodes (34): supports(), canSpawnNetherAt(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE (+26 more)

### Community 49 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 50 - "heldItem.js"
Cohesion: 0.08
Nodes (33): iconBoxes(), iconCanvas(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem() (+25 more)

### Community 51 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): tintHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+9 more)

### Community 52 - "blocs.test.js"
Cohesion: 0.09
Nodes (24): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+16 more)

### Community 53 - "ai.js"
Cohesion: 0.09
Nodes (25): FUGITIVE_REST, FUGITIVE_RUN, heightOf(), SlimeGoal, widthOf(), blockTop(), DIRS4, IS_LAVA (+17 more)

### Community 54 - "InventoryScreen.js"
Cohesion: 0.12
Nodes (29): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), BUNDLE_CAPACITY (+21 more)

### Community 55 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 56 - "TreeFalls"
Cohesion: 0.15
Nodes (6): getTerrainMaterial(), octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 57 - "BlockEntities.js"
Cohesion: 0.09
Nodes (27): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace(), fuelValue(), SMELT_SECONDS (+19 more)

### Community 58 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 59 - "Menus.js"
Cohesion: 0.12
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 60 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 61 - "explosionFX.js"
Cohesion: 0.11
Nodes (14): Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP, fireColor() (+6 more)

### Community 62 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 63 - "Simulation"
Cohesion: 0.14
Nodes (3): blocked(), posKey(), Simulation

### Community 64 - "AvatarPreview.js"
Cohesion: 0.13
Nodes (20): warmModelTypes(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), removeGlint(), uniforms (+12 more)

### Community 65 - "treeFall.js"
Cohesion: 0.09
Nodes (24): findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH (+16 more)

### Community 66 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 67 - "StationAnimations"
Cohesion: 0.17
Nodes (4): ease(), heatColor(), StationAnimations, hammerAngle()

### Community 68 - "PlayerView"
Cohesion: 0.16
Nodes (6): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow()

### Community 69 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 70 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 71 - "music.js"
Cohesion: 0.13
Nodes (20): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+12 more)

### Community 72 - "fire.js"
Cohesion: 0.15
Nodes (23): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+15 more)

### Community 73 - "mannequin.test.js"
Cohesion: 0.10
Nodes (19): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+11 more)

### Community 74 - "LightEngine"
Cohesion: 0.13
Nodes (7): LightEngine, MiniWorld, stone(), tunnelWorld(), makeField(), place(), place()

### Community 75 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 76 - "enchanting.js"
Cohesion: 0.13
Nodes (23): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), compatible(), countBookshelves(), enchantLevel() (+15 more)

### Community 77 - "mannequins.js"
Cohesion: 0.12
Nodes (20): POSES, applyArmor(), buildWings(), grainTexture(), PIECES, setWings(), tintArmor(), wingTexture() (+12 more)

### Community 78 - "stationAnimations.js"
Cohesion: 0.12
Nodes (19): animatedStation(), ANVIL, _axis, bindStationAnimations(), boxesOf(), buffer(), center(), DIR (+11 more)

### Community 79 - "Vehicle"
Cohesion: 0.11
Nodes (6): clamp(), railExits(), railHeight(), railUp(), Vehicle, wrap()

### Community 80 - ".tick"
Cohesion: 0.09
Nodes (11): fuseLook(), PrimedDynamite, run(), run(), run(), ticks(), run(), run() (+3 more)

### Community 81 - "DayCycle.js"
Cohesion: 0.08
Nodes (12): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+4 more)

### Community 82 - "Mannequins"
Cohesion: 0.18
Nodes (4): isMannequin(), Mannequins, mix(), rnd()

### Community 83 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 84 - "weather.test.js"
Cohesion: 0.12
Nodes (17): SOUND_SPEED, canChannel(), approach(), clamp01(), DRY, DURATIONS, isRainingAt(), PRECIP (+9 more)

### Community 85 - "trident.js"
Cohesion: 0.13
Nodes (18): attachModel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic(), recallTridents(), riptide() (+10 more)

### Community 86 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 87 - "Blokara"
Cohesion: 0.09
Nodes (22): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+14 more)

### Community 88 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 89 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held(), heldItem() (+6 more)

### Community 91 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 92 - "features/vegetation.js"
Cohesion: 0.09
Nodes (21): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, FANS, FLOWERS (+13 more)

### Community 93 - "entity.test.js"
Cohesion: 0.11
Nodes (14): extraOf(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, BIOME_IDS (+6 more)

### Community 94 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 95 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 96 - "Vitals"
Cohesion: 0.15
Nodes (3): Vitals, makePlayer(), player()

### Community 97 - "pyramides.test.js"
Cohesion: 0.12
Nodes (16): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+8 more)

### Community 98 - "blockIndex"
Cohesion: 0.27
Nodes (14): setMachineBlockEntities(), Chunk, blockIndex(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 99 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 100 - "ChestAnimations"
Cohesion: 0.18
Nodes (3): disposeHeldItem(), animatedContainer(), ChestAnimations

### Community 101 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 102 - "Quality.js"
Cohesion: 0.19
Nodes (12): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+4 more)

### Community 103 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 105 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 106 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 107 - "stations.js"
Cohesion: 0.20
Nodes (16): matches(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult(), isStone() (+8 more)

### Community 108 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 109 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 110 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 111 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 112 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 113 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 115 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 116 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 117 - "obtention.test.js"
Cohesion: 0.14
Nodes (11): SEEDS, isShearable(), BREWING, CREATIVE_ONLY, generatedBlocks(), HAVE, LOOT_TABLES, obtainable() (+3 more)

### Community 118 - "Arrow.js"
Cohesion: 0.17
Nodes (6): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO

### Community 119 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 120 - "commands.js"
Cohesion: 0.14
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+5 more)

### Community 123 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 124 - "offline.js"
Cohesion: 0.24
Nodes (12): RECIPES, demonGrowlSound(), demonRoarSound(), echo(), gavelSlamSound(), heartbeatSound(), portalBlastSound(), portalDroneSound() (+4 more)

### Community 125 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 126 - "particles.js"
Cohesion: 0.21
Nodes (10): thrown, bindElytraFX(), SHELL, DEFAULT_CAPACITY, FLAG, SHAPE, bindWeaponFX(), FOAM (+2 more)

### Community 127 - "WeatherState"
Cohesion: 0.15
Nodes (3): WeatherState, Bolt, createPrecipLayer()

### Community 128 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 130 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 131 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 132 - "mobVoices.js"
Cohesion: 0.24
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+3 more)

### Community 133 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 134 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 136 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 138 - "dynamite.test.js"
Cohesion: 0.29
Nodes (7): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, makeWorld(), seeded(), setup()

### Community 145 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 157 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 160 - "enchantFX.test.js"
Cohesion: 0.40
Nodes (5): BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1517 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `items.js`, `simulation-hooks.js`, `audio.test.js`, `blockTextures.js`, `events.js`, `mesher.js`, `dynamite.test.js`, `behaviors.js`, `EntityManager.js`, `TerrainGenerator.js`, `asie.test.js`, `items/icons.js`, `balise.js`, `portal.js`, `voltite.js`, `survie.test.js`, `crafting.js`, `Player.js`, `AchievementsView.js`, `chestAnimations.js`, `PlayerView.js`, `NetherGenerator.js`, `models.js`, `blocks-behaviors.js`, `ai-merveilles.js`, `voltite-machines.js`, `citadelle.js`, `minimap.test.js`, `blockAnimations.test.js`, `t`, `trees.js`, `profondeurs.js`, `heldItem.js`, `workbenchAnimations.js`, `blocs.test.js`, `ai.js`, `InventoryScreen.js`, `merveilles.js`, `BlockEntities.js`, `treeFall.js`, `fire.js`, `mannequin.test.js`, `enchanting.js`, `mannequins.js`, `stationAnimations.js`, `PoleSlideFX`, `fonctionnels.js`, `features/vegetation.js`, `entity.test.js`, `illageois.js`, `pyramides.test.js`, `stations.js`, `morts-vivants.js`, `shellBoxes.js`, `blockDecor.js`, `obtention.test.js`, `offline.js`, `particles.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `items.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04675387596899225 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `items.js`, `main.js`, `simulation-hooks.js`, `audio.test.js`, `elise-ville.test.js`, `events.js`, `mesher.js`, `dynamite.test.js`, `behaviors.js`, `EntityManager.js`, `TerrainGenerator.js`, `asie.test.js`, `Mob.js`, `portal.js`, `voltite.js`, `survie.test.js`, `structures/index.js`, `crafting.js`, `Player.js`, `chestAnimations.js`, `NetherGenerator.js`, `enchantFX.test.js`, `blocks-behaviors.js`, `voltite-machines.js`, `citadelle.js`, `minimap.test.js`, `withState`, `blockAnimations.test.js`, `trees.js`, `profondeurs.js`, `blocs.test.js`, `ai.js`, `merveilles.js`, `treeFall.js`, `fire.js`, `enchanting.js`, `EliseGenerator.js`, `EliseCity.js`, `features/vegetation.js`, `entity.test.js`, `illageois.js`, `pyramides.test.js`, `enchantTable.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 110 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 110 INFERRED edges - model-reasoned connections that need verification._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08977591036414566 - nodes in this community are weakly interconnected._