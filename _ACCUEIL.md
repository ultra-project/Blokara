# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 387 files · ~886,214 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6144 nodes · 17646 edges · 186 communities (156 shown, 30 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 849 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8424f31a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- blocks.js
- getItem
- synth.js
- EntityManager.js
- behaviors.js
- audio.test.js
- main.js
- mesher.js
- EntityManager
- crafting.js
- events.js
- TrialFX
- TerrainGenerator.js
- introWater.js
- ParticleSystem
- WorldStorage.js
- structures/index.js
- Goal
- Body.js
- species.js
- fishing.js
- voltite.js
- PlayerView.js
- items/icons.js
- Player.js
- weather.js
- Mob
- ai-merveilles.js
- hash2D
- passage.js
- noise
- InventoryScreen
- World
- obtention.test.js
- AchievementsView.js
- chestAnimations.js
- models.js
- blocks-behaviors.js
- mannequins.js
- minimap.test.js
- bannerPatterns.js
- noise.js
- t
- Player
- Vehicle.js
- frissons.js
- voltite-machines.js
- InventoryScreen.js
- PotionFX
- trees.js
- harness.js
- buildModel
- beaconBeams.js
- drawBlockIcon
- spritePixels
- Menus.js
- workbenchAnimations.js
- railing.js
- heldItem.js
- blockAnimations.js
- rgb
- TreeFalls
- Hud.js
- treeFall.js
- asie.js
- merveilles.js
- fire.js
- blockTextures.js
- NetherGenerator
- Simulation
- pages.yml
- FugitiveGoal
- three
- keybinds.js
- PlayerView
- ioanna.test.js
- vnoise
- mobilier.js
- IoannaFX
- PortalOpening
- ramp
- balise.js
- steps
- ioannaPortalOpening.js
- stations.js
- enchantTable.js
- trident.js
- ItemEntity.js
- commerce.js
- PoleSlideFX
- StationAnimations
- Blokara
- EliseGenerator.js
- portal.js
- buildChunkMesh
- EnchantTables
- Options.js
- EliseCity.js
- NetherGenerator.js
- ioannaModels
- mannequin.js
- stationAnimations.js
- IoannaGenerator
- LightEngine
- ExplosionFX
- mul
- illageois.js
- profondeurs.js
- offline.js
- blocs.js
- fonctionnels.js
- flowerSprites.js
- Quality.js
- IoannaGenerator.js
- EliseGenerator
- mix
- enchanting.js
- .damage
- WeaponFX
- package.json
- headPainter
- shellBoxes.js
- Blast.js
- morts-vivants.js
- portalOpening.test.js
- frame
- DayCycle.js
- TerrainGenerator
- BlockReader
- commands.js
- blockDecor.js
- ChunkWriter
- surroundings.js
- retintAll
- armorModel.js
- .constructor
- explosionFX.js
- potionEffects.js
- trident-masse.test.js
- Keybinds
- BannerCloth
- leashes.js
- TradeScreen.js
- elytres.js
- FLAG
- SHAPE
- particles.js
- texTile
- steps
- bardes.js
- rampesEscalier.js
- Throwables
- explosiveTexture.js
- faune.js
- weatherSounds.js
- .shatter
- elise-ville.test.js
- mobVoices.js
- ioannaVoxels.js
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- logWoods.js
- FollowOwnerGoal
- TemptGoal
- WaterfallFX
- buildingTextures
- StriderGoal
- Atlas
- .play
- enchantFX.js
- .landmarkColumn
- .update
- SurvivalHud.js
- ease
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `withState()` - 137 edges
2. `EntityManager` - 133 edges
3. `noise()` - 131 edges
4. `BLOCK_DEFS` - 130 edges
5. `rgb()` - 129 edges
6. `ParticleSystem` - 129 edges
7. `getItem()` - 127 edges
8. `bindSoundEvents()` - 124 edges
9. `BLOCK` - 119 edges
10. `envAD()` - 117 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (186 total, 30 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (62): Faune marine, Faune réelle, airBox(), BarterGoal, ChaseGoal, CounselGoal, ExplodeGoal, floorBelow() (+54 more)

### Community 1 - "blocks.js"
Cohesion: 0.04
Nodes (79): DIRS4, LAVA, WATER, CONTAINER_TYPES, cauldronUse(), hydrateTick(), smithingResult(), stationOf() (+71 more)

### Community 2 - "getItem"
Cohesion: 0.05
Nodes (68): canSaddle(), LOOT, animateModel(), disposeModel(), SPECIES, VARIANTS, findRecipe(), useItem() (+60 more)

### Community 3 - "synth.js"
Cohesion: 0.08
Nodes (119): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+111 more)

### Community 4 - "EntityManager.js"
Cohesion: 0.04
Nodes (92): findGround(), supports(), canMergeStacks(), mergeStacks(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns() (+84 more)

### Community 5 - "behaviors.js"
Cohesion: 0.03
Nodes (95): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), BAMBOO_SOILS (+87 more)

### Community 6 - "audio.test.js"
Cohesion: 0.03
Nodes (51): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+43 more)

### Community 7 - "main.js"
Cohesion: 0.02
Nodes (93): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+85 more)

### Community 8 - "mesher.js"
Cohesion: 0.03
Nodes (96): rot(), drawStationIcon(), stationPixel(), PATTERN, texRoleVariant(), AO_LEVELS, aoTmp, AXIS (+88 more)

### Community 9 - "EntityManager"
Cohesion: 0.04
Nodes (21): setAbsorbed(), sulfurKind(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), PrimedDynamite (+13 more)

### Community 10 - "crafting.js"
Cohesion: 0.03
Nodes (39): VERDICT, BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit() (+31 more)

### Community 11 - "events.js"
Cohesion: 0.04
Nodes (57): events, listeners, canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, EXPLORE_NAMES (+49 more)

### Community 12 - "TrialFX"
Cohesion: 0.05
Nodes (33): MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS (+25 more)

### Community 13 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (59): runCommand(), findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, MAX_BAMBOO_HEIGHT, registerRandomTick() (+51 more)

### Community 14 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 16 - "WorldStorage.js"
Cohesion: 0.06
Nodes (35): dumpWorlds(), req(), decode(), rleDecode(), rleDecode8(), rleEncode(), downloadSaves(), idb() (+27 more)

### Community 17 - "structures/index.js"
Cohesion: 0.07
Nodes (55): mulberry32(), int(), LOOSE, regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS, KINDS (+47 more)

### Community 18 - "Goal"
Cohesion: 0.04
Nodes (9): BreedGoal, EatGrassGoal, FollowPartnerGoal, Goal, IdleLookGoal, DivaGoal, LookAtPlayerGoal, SeekShadeGoal (+1 more)

### Community 19 - "Body.js"
Cohesion: 0.05
Nodes (37): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), IS_LAVA (+29 more)

### Community 20 - "species.js"
Cohesion: 0.05
Nodes (47): BARTER, COUNSEL, rollLoot(), rollVerdict(), MODEL_TYPES, BIOME_SPAWNS, ELISE_BIOME_IDS, ELISE_CIVIL_CAP (+39 more)

### Community 21 - "fishing.js"
Cohesion: 0.06
Nodes (27): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+19 more)

### Community 22 - "voltite.js"
Cohesion: 0.08
Nodes (56): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+48 more)

### Community 23 - "PlayerView.js"
Cohesion: 0.06
Nodes (49): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+41 more)

### Community 24 - "items/icons.js"
Cohesion: 0.04
Nodes (55): AWN, badgeRows(), BARK, BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB, BEET_VEIN (+47 more)

### Community 25 - "Player.js"
Cohesion: 0.06
Nodes (46): armorEnchantReduction(), bonusDamage(), miningMultiplier(), BREW_SECONDS, BREWED, BREWING, brewKind(), brewResult() (+38 more)

### Community 26 - "weather.js"
Cohesion: 0.06
Nodes (18): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE (+10 more)

### Community 27 - "Mob"
Cohesion: 0.06
Nodes (7): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, sizesOf(), validVariant()

### Community 28 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (24): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+16 more)

### Community 29 - "hash2D"
Cohesion: 0.06
Nodes (47): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+39 more)

### Community 30 - "passage.js"
Cohesion: 0.07
Nodes (31): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+23 more)

### Community 31 - "noise"
Cohesion: 0.10
Nodes (48): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+40 more)

### Community 32 - "InventoryScreen"
Cohesion: 0.11
Nodes (10): iconURL(), stackExtra(), escapeHtml(), InventoryScreen, itemName(), keepContents(), loadList(), saveList() (+2 more)

### Community 33 - "World"
Cohesion: 0.08
Nodes (19): useBlock(), isSolid(), makeMesh(), equalBytes(), World, st(), use(), st() (+11 more)

### Community 34 - "obtention.test.js"
Cohesion: 0.07
Nodes (35): JOB_TRADES, isShearable(), defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE (+27 more)

### Community 35 - "AchievementsView.js"
Cohesion: 0.08
Nodes (21): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+13 more)

### Community 36 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 37 - "models.js"
Cohesion: 0.06
Nodes (43): Dragons, animateIoanna(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache (+35 more)

### Community 38 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (39): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+31 more)

### Community 39 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 40 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 41 - "bannerPatterns.js"
Cohesion: 0.10
Nodes (33): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, BASIC_PATTERNS, composeBanner(), DYE_HEX, DYE_NAMES (+25 more)

### Community 42 - "noise.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 43 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, PAGE_CHARS, TITLE_CHARS, blockName(), lang, nav, t(), debugLines() (+8 more)

### Community 44 - "Player"
Cohesion: 0.09
Nodes (4): hugPoint(), slideVelocity(), Player, pointInBoxes()

### Community 45 - "Vehicle.js"
Cohesion: 0.08
Nodes (15): IS_WATER, Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS (+7 more)

### Community 46 - "frissons.js"
Cohesion: 0.11
Nodes (27): sampleFace(), BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf() (+19 more)

### Community 47 - "voltite-machines.js"
Cohesion: 0.09
Nodes (34): doorTick(), inputPower(), isConductor(), axisOf(), bulbTick(), comparatorOutput(), comparatorRear(), def() (+26 more)

### Community 48 - "InventoryScreen.js"
Cohesion: 0.11
Nodes (29): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), BUNDLE_CAPACITY (+21 more)

### Community 49 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 50 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 51 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 52 - "buildModel"
Cohesion: 0.12
Nodes (18): buildModel(), warmModelTypes(), renderSkulls(), disposeHeldItem(), placeInHand(), guardShaders(), ready(), keep (+10 more)

### Community 53 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 54 - "drawBlockIcon"
Cohesion: 0.10
Nodes (36): beaconCorePixel(), blockFacePixels(), blockPixel(), CHEST_KINDS(), chestPixel(), doorWindow(), drawBeaconIcon(), drawBlock() (+28 more)

### Community 55 - "spritePixels"
Cohesion: 0.20
Nodes (29): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+21 more)

### Community 56 - "Menus.js"
Cohesion: 0.11
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 57 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes() (+9 more)

### Community 58 - "railing.js"
Cohesion: 0.08
Nodes (32): texSetOf(), pushRailing(), pushRailingBoxes(), railingFaceVariant(), canonicalParts(), CF, CF_DIRS, decodeRailing() (+24 more)

### Community 59 - "heldItem.js"
Cohesion: 0.08
Nodes (32): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+24 more)

### Community 60 - "blockAnimations.js"
Cohesion: 0.11
Nodes (15): animatable(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key(), LAND_TIME (+7 more)

### Community 61 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 62 - "TreeFalls"
Cohesion: 0.15
Nodes (6): getTerrainMaterial(), octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 63 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 64 - "treeFall.js"
Cohesion: 0.09
Nodes (26): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+18 more)

### Community 65 - "asie.js"
Cohesion: 0.09
Nodes (28): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+20 more)

### Community 66 - "merveilles.js"
Cohesion: 0.09
Nodes (29): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+21 more)

### Community 67 - "fire.js"
Cohesion: 0.11
Nodes (26): chainFuse(), CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, AGES, agesOf(), catchAt(), consume() (+18 more)

### Community 68 - "blockTextures.js"
Cohesion: 0.09
Nodes (27): alphaCache, BUILDING, cache, coral(), CORAL_KEYS, coralTones, crystalline(), DEFS (+19 more)

### Community 69 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 70 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 71 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 72 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Ελίζ : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 73 - "three"
Cohesion: 0.10
Nodes (21): three, Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial() (+13 more)

### Community 74 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 75 - "PlayerView"
Cohesion: 0.14
Nodes (9): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow() (+1 more)

### Community 76 - "ioanna.test.js"
Cohesion: 0.10
Nodes (23): AXIS_Y, DIVA_MINIONS, WHISTLE_DAMAGE, WHISTLE_RADIUS, WHISTLE_WINDUP, IOANNA_SPAWNS, EX_LESSONS, FILLED (+15 more)

### Community 77 - "vnoise"
Cohesion: 0.09
Nodes (30): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+22 more)

### Community 78 - "mobilier.js"
Cohesion: 0.10
Nodes (22): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+14 more)

### Community 80 - "PortalOpening"
Cohesion: 0.18
Nodes (5): clamp01(), phase(), PortalOpening, rnd(), smooth()

### Community 81 - "ramp"
Cohesion: 0.18
Nodes (29): baleEnd(), baleSide(), bee(), comb(), deadCoral(), fbm(), fineRock(), hashI() (+21 more)

### Community 82 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 83 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 84 - "ioannaPortalOpening.js"
Cohesion: 0.17
Nodes (12): FLOOR_RING, clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening, ORB_COLORS (+4 more)

### Community 85 - "stations.js"
Cohesion: 0.12
Nodes (22): ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), dyeOf(), grindstoneResult(), isSmithingTemplate() (+14 more)

### Community 86 - "enchantTable.js"
Cohesion: 0.16
Nodes (25): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+17 more)

### Community 87 - "trident.js"
Cohesion: 0.14
Nodes (20): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+12 more)

### Community 88 - "ItemEntity.js"
Cohesion: 0.12
Nodes (14): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2(), tintHeldItem(), addGlint() (+6 more)

### Community 89 - "commerce.js"
Cohesion: 0.14
Nodes (22): canAfford(), canTrade(), doTrade(), LEVEL_XP, levelOf(), offersFor(), pickN(), removeItems() (+14 more)

### Community 90 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 92 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 93 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 94 - "portal.js"
Cohesion: 0.17
Nodes (23): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+15 more)

### Community 95 - "buildChunkMesh"
Cohesion: 0.17
Nodes (24): terrainGeometry(), meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh() (+16 more)

### Community 96 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 97 - "Options.js"
Cohesion: 0.16
Nodes (9): DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS, timeOf() (+1 more)

### Community 98 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 99 - "NetherGenerator.js"
Cohesion: 0.11
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 101 - "mannequin.js"
Cohesion: 0.10
Nodes (17): lowerOf(), nextPose(), slotAtHeight(), snapYaw(), undressMannequin(), YAW_STEP, isPole(), POLE_ACCEL (+9 more)

### Community 103 - "stationAnimations.js"
Cohesion: 0.11
Nodes (20): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+12 more)

### Community 104 - "IoannaGenerator"
Cohesion: 0.18
Nodes (6): biomeAngle(), clamp01(), IoannaGenerator, SHRINES, smooth(), SOCLES

### Community 105 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 106 - "ExplosionFX"
Cohesion: 0.13
Nodes (5): Effects, SHAPES, texture(), textures, ExplosionFX

### Community 107 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 108 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 109 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 110 - "offline.js"
Cohesion: 0.19
Nodes (15): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+7 more)

### Community 111 - "blocs.js"
Cohesion: 0.15
Nodes (20): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+12 more)

### Community 112 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 113 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 114 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 115 - "IoannaGenerator.js"
Cohesion: 0.11
Nodes (17): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), keyColors(), ARRIVAL_PORTAL, B(), FEATURES (+9 more)

### Community 117 - "mix"
Cohesion: 0.12
Nodes (20): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+12 more)

### Community 118 - "enchanting.js"
Cohesion: 0.19
Nodes (17): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves(), describeEnchants(), enchantLabel() (+9 more)

### Community 120 - "WeaponFX"
Cohesion: 0.18
Nodes (7): thrown, bindWeaponFX(), FOAM, LOYAL, rnd(), STEEL, WeaponFX

### Community 121 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 122 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 123 - "shellBoxes.js"
Cohesion: 0.18
Nodes (10): shellPixel(), bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd() (+2 more)

### Community 124 - "Blast.js"
Cohesion: 0.20
Nodes (10): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+2 more)

### Community 125 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 126 - "portalOpening.test.js"
Cohesion: 0.14
Nodes (13): PORTAL_TYPES, setPortalOpener(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), ignitionDistances() (+5 more)

### Community 127 - "frame"
Cohesion: 0.12
Nodes (8): frame(), openWorld(), quitToTitle(), save(), travel(), updateFog(), updateNightVision(), Preparation

### Community 128 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 129 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 131 - "commands.js"
Cohesion: 0.14
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 132 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 134 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 135 - "retintAll"
Cohesion: 0.19
Nodes (16): araignee(), araignee_venimeuse(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie(), lepisme() (+8 more)

### Community 136 - "armorModel.js"
Cohesion: 0.20
Nodes (12): trimPixels(), applyArmor(), buildWings(), grainTexture(), PIECES, setWings(), trimMaterial(), trimTexture() (+4 more)

### Community 137 - ".constructor"
Cohesion: 0.16
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 138 - "explosionFX.js"
Cohesion: 0.19
Nodes (13): cubeDir(), dustRing(), FIRE_RAMP, fireball(), KIND, MAX_VOXELS, mushroom(), pick() (+5 more)

### Community 139 - "potionEffects.js"
Cohesion: 0.18
Nodes (13): ENTITY_RENDERERS, ENTITY_TICKERS, deathEffect(), DONE, GUST, gust(), OOZE, ooze() (+5 more)

### Community 140 - "trident-masse.test.js"
Cohesion: 0.17
Nodes (8): isSmash(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), setup(), solid()

### Community 144 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 145 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 146 - "elytres.js"
Cohesion: 0.20
Nodes (10): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+2 more)

### Community 147 - "FLAG"
Cohesion: 0.26
Nodes (5): bindElytraFX(), ElytraFX, rnd(), SHELL, FLAG

### Community 148 - "SHAPE"
Cohesion: 0.27
Nodes (5): bindMobArmorFX(), COLORS, MobArmorFX, rnd(), SHAPE

### Community 149 - "particles.js"
Cohesion: 0.15
Nodes (3): DEFAULT_CAPACITY, hexRgb(), ParticlePool

### Community 150 - "texTile"
Cohesion: 0.22
Nodes (7): clamp01(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 151 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 152 - "bardes.js"
Cohesion: 0.19
Nodes (10): MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE (+2 more)

### Community 153 - "rampesEscalier.js"
Cohesion: 0.31
Nodes (12): B(), def(), faceName(), free(), isSlopeStair(), lateral(), lateralEdges(), nearestEdge() (+4 more)

### Community 154 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 155 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 156 - "faune.js"
Cohesion: 0.23
Nodes (11): biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose(), PUFF_HOLD, PUFF_RANGE (+3 more)

### Community 157 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 158 - ".shatter"
Cohesion: 0.25
Nodes (3): boxesOf(), center(), stationFrame()

### Community 159 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 160 - "mobVoices.js"
Cohesion: 0.29
Nodes (9): ALIASES, clack(), defaultVoice(), hash01(), KNOWN_VOICES, mobVoice(), shape(), voiceKeyFor() (+1 more)

### Community 161 - "ioannaVoxels.js"
Cohesion: 0.42
Nodes (8): cache, hexRgb(), ioannaItemGeometry(), keyVoxelGeometry(), mix(), mul(), voxelGeometry(), wandVoxelGeometry()

### Community 165 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 167 - "logWoods.js"
Cohesion: 0.33
Nodes (8): BARK, entryFor(), INDEX, LOG_WOODS, logIndexOf(), logKind(), logVariant(), STYLE_OF

### Community 173 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 175 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 176 - ".landmarkColumn"
Cohesion: 0.38
Nodes (3): hash3(), textPixel(), textWidth()

### Community 177 - ".update"
Cohesion: 0.40
Nodes (3): fireColor(), lerp(), voxelScale()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1800 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `getItem`, `EntityManager.js`, `behaviors.js`, `audio.test.js`, `blockDecor.js`, `mesher.js`, `crafting.js`, `events.js`, `TrialFX`, `TerrainGenerator.js`, `WorldStorage.js`, `structures/index.js`, `Body.js`, `fishing.js`, `voltite.js`, `PlayerView.js`, `items/icons.js`, `rampesEscalier.js`, `Player.js`, `particles.js`, `ai-merveilles.js`, `hash2D`, `passage.js`, `noise`, `obtention.test.js`, `AchievementsView.js`, `chestAnimations.js`, `models.js`, `blocks-behaviors.js`, `mannequins.js`, `minimap.test.js`, `bannerPatterns.js`, `logWoods.js`, `t`, `noise.js`, `Vehicle.js`, `voltite-machines.js`, `InventoryScreen.js`, `trees.js`, `workbenchAnimations.js`, `railing.js`, `heldItem.js`, `blockAnimations.js`, `treeFall.js`, `merveilles.js`, `fire.js`, `blockTextures.js`, `ioanna.test.js`, `mobilier.js`, `balise.js`, `stations.js`, `ItemEntity.js`, `PoleSlideFX`, `portal.js`, `NetherGenerator.js`, `mannequin.js`, `stationAnimations.js`, `illageois.js`, `profondeurs.js`, `blocs.js`, `fonctionnels.js`, `IoannaGenerator.js`, `enchanting.js`, `shellBoxes.js`, `Blast.js`, `morts-vivants.js`, `portalOpening.test.js`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `rgb()` (e.g. with `models.js` and `papillon()`) actually correct?**
  _`rgb()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.017849553761155972 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `Mob.js`, `getItem`, `EntityManager.js`, `behaviors.js`, `audio.test.js`, `main.js`, `mesher.js`, `crafting.js`, `events.js`, `potionEffects.js`, `TerrainGenerator.js`, `structures/index.js`, `Body.js`, `species.js`, `voltite.js`, `rampesEscalier.js`, `Player.js`, `hash2D`, `passage.js`, `elise-ville.test.js`, `obtention.test.js`, `blocks-behaviors.js`, `minimap.test.js`, `noise.js`, `voltite-machines.js`, `trees.js`, `treeFall.js`, `asie.js`, `merveilles.js`, `fire.js`, `ioanna.test.js`, `enchantTable.js`, `EliseGenerator.js`, `portal.js`, `EliseCity.js`, `NetherGenerator.js`, `illageois.js`, `profondeurs.js`, `blocs.js`, `IoannaGenerator.js`, `enchanting.js`, `Blast.js`, `morts-vivants.js`, `portalOpening.test.js`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04392790308283266 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `Mob.js`, `DayCycle.js`, `blocks.js`, `getItem`, `EntityManager.js`, `blockDecor.js`, `audio.test.js`, `main.js`, `armorModel.js`, `explosionFX.js`, `events.js`, `TrialFX`, `crafting.js`, `trident-masse.test.js`, `leashes.js`, `Body.js`, `species.js`, `fishing.js`, `particles.js`, `PlayerView.js`, `Player.js`, `passage.js`, `noise`, `ioannaVoxels.js`, `chestAnimations.js`, `models.js`, `PostFX`, `mannequins.js`, `bannerPatterns.js`, `frissons.js`, `PotionFX`, `harness.js`, `buildModel`, `beaconBeams.js`, `workbenchAnimations.js`, `heldItem.js`, `treeFall.js`, `ioanna.test.js`, `ioannaPortalOpening.js`, `enchantTable.js`, `trident.js`, `ItemEntity.js`, `PoleSlideFX`, `stationAnimations.js`, `ExplosionFX`, `IoannaGenerator.js`, `package.json`, `shellBoxes.js`, `portalOpening.test.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._