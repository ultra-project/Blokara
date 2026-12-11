# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 401 files · ~926,960 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6378 nodes · 18403 edges · 182 communities (151 shown, 31 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 865 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5fa13766`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- ref_node_assert
- blocks.js
- synth.js
- ParticleSystem
- audio.test.js
- survie.test.js
- getItem
- TerrainGenerator.js
- structures/index.js
- EntityManager
- main.js
- BLOCK_DEFS
- EntityManager.js
- items/icons.js
- mesher.js
- world.test.js
- asie.test.js
- fonctionnels.js
- introWater.js
- blockTextures.js
- Blast.js
- blockIndex
- ai-profondeurs.js
- treeFall.js
- NetherGenerator.js
- Mob
- ai-merveilles.js
- PlayerView.js
- ai-inventees.js
- crafting.js
- chestAnimations.js
- constants.js
- InventoryScreen.js
- railing.js
- passage.js
- fenetresAnimations.js
- voltite.js
- StationAnimations
- models.js
- buildChunkMesh
- InventoryScreen
- mannequins.js
- explosionFX.js
- rgb
- withState
- Weather.js
- TrialFX
- blocks-behaviors.js
- world/fenetres.js
- Vehicle.js
- blockAnimations.test.js
- t
- discFX.js
- PotionFX
- harness.js
- beaconBeams.js
- spritePixels
- heldItem.js
- stationAnimations.js
- trees.js
- AchievementsView.js
- voltite-machines.js
- workbenchAnimations.js
- merveilles.js
- AvatarPreview.js
- bannerPatterns.js
- Hud.js
- simulation.test.js
- Menus.js
- rand
- IoannaFX
- mix
- LightEngine
- Simulation
- pages.yml
- FugitiveGoal
- stations.js
- Fireball.js
- balise.js
- ioanna.test.js
- particles.js
- PlayerView
- TerrainMaterial.js
- PortalOpening
- fire.js
- gameplay/fenetres.js
- simulation-hooks.js
- enchantTable.js
- steps
- vnoise
- gameplay/epreuves.js
- ioannaPortalOpening.js
- hammerSmash.js
- IoannaGenerator.js
- commerce.js
- Blokara
- sleep.js
- trident.js
- bubble-columns.test.js
- PoleSlideFX
- Options.js
- EliseGenerator
- EliseGenerator.js
- frissons.js
- portal.js
- IoannaGenerator
- filter
- ioannaModels
- Quality.js
- Inventory
- frame
- EnchantTables
- EliseCity.js
- illageois.js
- profondeurs.js
- Player
- envASR
- mul
- flowerSprites.js
- Achievements
- Weather
- package.json
- headPainter
- shellBoxes.js
- faune.js
- morts-vivants.js
- portalOpening.test.js
- keybinds.js
- armorModel.js
- Vitals
- blockDecor.js
- ChunkWriter
- enchantGlint.js
- BookScreen
- mobilier.js
- emitPower
- Keybinds
- leashes.js
- BannerCloth
- WeaponFX
- steps
- elise-ville.test.js
- .update
- Throwables
- Experience
- explosiveTexture.js
- ioannaVoxels.js
- Tutorial
- texTile
- mobVoices.js
- grain
- bardes.js
- potionEffects.js
- .renderEnchant
- iconURL
- .constructor
- DayCycle.js
- ElytraFX
- MobArmorFX
- weatherSounds.js
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- Minimap
- FollowOwnerGoal
- TemptGoal
- buildingTextures
- .get
- ParticlePool
- Sheet
- .updateTarget
- Stats
- .institutionTower
- CLAUDE.md
- graphify-hook.sh
- SurvivalHud
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `withState()` - 147 edges
2. `noise()` - 143 edges
3. `BLOCK_DEFS` - 136 edges
4. `bindSoundEvents()` - 133 edges
5. `EntityManager` - 133 edges
6. `envAD()` - 129 edges
7. `rgb()` - 129 edges
8. `getItem()` - 129 edges
9. `ParticleSystem` - 129 edges
10. `BLOCK` - 121 edges

## Surprising Connections (you probably didn't know these)
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (182 total, 31 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (51): BarterGoal, BreedGoal, CounselGoal, EatGrassGoal, FollowParentGoal, FollowPartnerGoal, FUGITIVE_REST, FUGITIVE_RUN (+43 more)

### Community 1 - "ref_node_assert"
Cohesion: 0.04
Nodes (84): three, ARROW_GRAVITY, FORWARD, TIP_GEO, TICK, canSaddle(), BARTER, COUNSEL (+76 more)

### Community 2 - "blocks.js"
Cohesion: 0.03
Nodes (83): CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, events, listeners, canLeash(), consume() (+75 more)

### Community 3 - "synth.js"
Cohesion: 0.08
Nodes (126): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+118 more)

### Community 4 - "ParticleSystem"
Cohesion: 0.05
Nodes (3): hexRgb(), ParticleSystem, rnd()

### Community 5 - "audio.test.js"
Cohesion: 0.03
Nodes (60): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+52 more)

### Community 6 - "survie.test.js"
Cohesion: 0.03
Nodes (82): fellTree(), holdsAxe(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS, MAX_REACH, MIN_LEAVES, N6 (+74 more)

### Community 7 - "getItem"
Cohesion: 0.04
Nodes (78): hit, BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit() (+70 more)

### Community 8 - "TerrainGenerator.js"
Cohesion: 0.03
Nodes (81): SEA_LEVEL, B, BIOME_NAMES_FR, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+73 more)

### Community 9 - "structures/index.js"
Cohesion: 0.05
Nodes (86): GRAD3, mulberry32(), int(), LOOSE, regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS (+78 more)

### Community 10 - "EntityManager"
Cohesion: 0.04
Nodes (25): findGround(), directionText(), EntityManager, herdSize(), woolItem(), run(), makeManager(), run() (+17 more)

### Community 11 - "main.js"
Cohesion: 0.02
Nodes (95): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+87 more)

### Community 12 - "BLOCK_DEFS"
Cohesion: 0.04
Nodes (62): CONTAINER_TYPES, findRecipe(), shapedMatch(), trim(), CAMPFIRE_COOK_TICKS, dressMannequin(), lowerOf(), nextPose() (+54 more)

### Community 13 - "EntityManager.js"
Cohesion: 0.04
Nodes (90): ARROW_SPEED, supports(), rayBox(), MERGE_RADIUS, PICKUP_DELAY_DEFAULT, AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS (+82 more)

### Community 14 - "items/icons.js"
Cohesion: 0.04
Nodes (89): AWN, badgeRows(), BARK, beaconCorePixel(), BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB (+81 more)

### Community 15 - "mesher.js"
Cohesion: 0.03
Nodes (84): drawStationIcon(), stationPixel(), PATTERN, texRoleVariant(), AO_LEVELS, aoTmp, AXIS, BARREL_AXIS (+76 more)

### Community 16 - "world.test.js"
Cohesion: 0.06
Nodes (37): title, dumpWorlds(), req(), decode(), rleDecode(), rleDecode8(), rleEncode(), downloadSaves() (+29 more)

### Community 17 - "asie.test.js"
Cohesion: 0.04
Nodes (56): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+48 more)

### Community 18 - "fonctionnels.js"
Cohesion: 0.04
Nodes (48): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+40 more)

### Community 19 - "introWater.js"
Cohesion: 0.06
Nodes (36): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+28 more)

### Community 20 - "blockTextures.js"
Cohesion: 0.08
Nodes (58): alphaCache, baleEnd(), baleSide(), bee(), BUILDING, cache, clamp01(), comb() (+50 more)

### Community 21 - "Blast.js"
Cohesion: 0.05
Nodes (24): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+16 more)

### Community 22 - "blockIndex"
Cohesion: 0.08
Nodes (26): setMachineBlockEntities(), isSolid(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), World, makeWorld() (+18 more)

### Community 23 - "ai-profondeurs.js"
Cohesion: 0.04
Nodes (19): ChaseGoal, ExplodeGoal, ConjureGoal, VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal (+11 more)

### Community 24 - "treeFall.js"
Cohesion: 0.08
Nodes (24): findTree(), isTreeLeaf(), isTreeLog(), getTerrainMaterial(), terrainGeometry(), bindTreeFalls(), buildTreeMesh(), CREAK_TIME (+16 more)

### Community 25 - "NetherGenerator.js"
Cohesion: 0.07
Nodes (17): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+9 more)

### Community 26 - "Mob"
Cohesion: 0.06
Nodes (9): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, effectiveSkyLight(), sizesOf(), validVariant() (+1 more)

### Community 27 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (25): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+17 more)

### Community 28 - "PlayerView.js"
Cohesion: 0.06
Nodes (47): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+39 more)

### Community 29 - "ai-inventees.js"
Cohesion: 0.05
Nodes (15): Faune marine, Faune réelle, airBox(), floorBelow(), HoverGoal, carryItems(), LucineGoal, LurkGoal (+7 more)

### Community 30 - "crafting.js"
Cohesion: 0.05
Nodes (15): breakTime(), canHarvest(), loot, miningType(), TIER_LEVEL, faceAxis(), hammerSquare(), hammerTakes() (+7 more)

### Community 31 - "chestAnimations.js"
Cohesion: 0.07
Nodes (27): tintHeldItem(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+19 more)

### Community 32 - "constants.js"
Cohesion: 0.08
Nodes (30): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+22 more)

### Community 33 - "InventoryScreen.js"
Cohesion: 0.09
Nodes (38): insertInto(), canMergeStacks(), ITEM_LIFETIME, mergeStacks(), PICKUP_DELAY_PLAYER, takeFurnaceXp(), BOOK_PAGES, cleanPages() (+30 more)

### Community 34 - "railing.js"
Cohesion: 0.07
Nodes (47): B(), def(), faceName(), free(), isSlopeStair(), lateral(), lateralEdges(), nearestEdge() (+39 more)

### Community 35 - "passage.js"
Cohesion: 0.07
Nodes (31): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+23 more)

### Community 36 - "fenetresAnimations.js"
Cohesion: 0.07
Nodes (25): bindFenetreAnimations(), CLOSE_SPRING, doorKind(), easeInOut(), FenetreAnimations, geometryFrom(), glint(), glintMaterial() (+17 more)

### Community 37 - "voltite.js"
Cohesion: 0.09
Nodes (46): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+38 more)

### Community 38 - "StationAnimations"
Cohesion: 0.11
Nodes (7): animatedStation(), boxesOf(), center(), ease(), StationAnimations, stationFrame(), hammerAngle()

### Community 39 - "models.js"
Cohesion: 0.06
Nodes (44): animateIoanna(), animateHorse(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache (+36 more)

### Community 40 - "buildChunkMesh"
Cohesion: 0.08
Nodes (41): meshOne(), meshOne(), meshOne(), TEX_DRAWS, TEX_FRONT, TEX_ROLE, TEX_SET, TEXTURED_KEYS (+33 more)

### Community 41 - "InventoryScreen"
Cohesion: 0.12
Nodes (7): beaconPyramid(), escapeHtml(), InventoryScreen, itemName(), loadList(), saveList(), stackSig()

### Community 42 - "mannequins.js"
Cohesion: 0.10
Nodes (18): POSES, tintArmor(), bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic() (+10 more)

### Community 43 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 44 - "rgb"
Cohesion: 0.08
Nodes (42): abeille(), ane(), axolotl(), baudroie(), biped(), bonhomme_givre(), boule_feu(), cerf() (+34 more)

### Community 45 - "withState"
Cohesion: 0.08
Nodes (37): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+29 more)

### Community 46 - "Weather.js"
Cohesion: 0.08
Nodes (21): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, isRainingAt(), PRECIP, precipitationFor() (+13 more)

### Community 47 - "TrialFX"
Cohesion: 0.13
Nodes (8): bindTrialFX(), FACING_N, keyPalette(), keyVoxels(), rnd(), TINTS, TrialFX, UNLOCK

### Community 48 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+26 more)

### Community 49 - "world/fenetres.js"
Cohesion: 0.10
Nodes (38): rot(), blindBoxes(), blindKind(), clamp01(), CURTAIN_FABRICS, curtainBoxes(), fenetreConn(), fenetrePart() (+30 more)

### Community 50 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 51 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 52 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, LANGS, nav, t(), NameTagEditor (+8 more)

### Community 53 - "discFX.js"
Cohesion: 0.08
Nodes (23): bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS, DISC_PIXELS, DiscFX (+15 more)

### Community 54 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 55 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 56 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 57 - "spritePixels"
Cohesion: 0.20
Nodes (29): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+21 more)

### Community 58 - "heldItem.js"
Cohesion: 0.08
Nodes (32): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+24 more)

### Community 59 - "stationAnimations.js"
Cohesion: 0.08
Nodes (27): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+19 more)

### Community 60 - "trees.js"
Cohesion: 0.15
Nodes (34): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+26 more)

### Community 61 - "AchievementsView.js"
Cohesion: 0.11
Nodes (22): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, COLLECTORS, CORE, DISTANCE, HAVE, IOANNA_KEYS (+14 more)

### Community 62 - "voltite-machines.js"
Cohesion: 0.09
Nodes (30): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+22 more)

### Community 63 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 64 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 65 - "AvatarPreview.js"
Cohesion: 0.12
Nodes (16): warmModelTypes(), disposeHeldItem(), placeInHand(), guardShaders(), ready(), keep, lightStamp(), linked (+8 more)

### Community 66 - "bannerPatterns.js"
Cohesion: 0.11
Nodes (27): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, BASIC_PATTERNS, composeBanner(), DYE_HEX, DYE_NAMES (+19 more)

### Community 67 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 68 - "simulation.test.js"
Cohesion: 0.08
Nodes (28): CROPS, isMoist(), isRainWatered(), isWatered(), RAIN_WATERING, trample(), registerRandomTick(), BLOCKED (+20 more)

### Community 69 - "Menus.js"
Cohesion: 0.12
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+12 more)

### Community 70 - "rand"
Cohesion: 0.16
Nodes (26): Ambience, BIG_FIRE, birdSong(), bloopSound(), bubblesSound(), caveWhisper(), columnSound(), cricketSound() (+18 more)

### Community 71 - "IoannaFX"
Cohesion: 0.25
Nodes (4): ioannaChimeSound(), IoannaFX, keyColors(), rnd()

### Community 72 - "mix"
Cohesion: 0.10
Nodes (32): araignee(), araignee_venimeuse(), bump(), calmar_luisant(), cheval(), cheval_squelette(), cheval_zombie(), groinard() (+24 more)

### Community 73 - "LightEngine"
Cohesion: 0.11
Nodes (5): LightEngine, WorkerPool, MiniWorld, stone(), tunnelWorld()

### Community 74 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 75 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 76 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Ελίζ : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 77 - "stations.js"
Cohesion: 0.10
Nodes (23): matches(), bookCost(), anvilResult(), cutCache, directCuts(), durability(), dyeOf(), grindstoneResult() (+15 more)

### Community 78 - "Fireball.js"
Cohesion: 0.08
Nodes (12): aimArrow(), Arrow, aimFireball(), Fireball, LARGE_FIREBALL, MUSIC_NOTE, PAPER_BALL, SMALL_FIREBALL (+4 more)

### Community 79 - "balise.js"
Cohesion: 0.11
Nodes (28): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+20 more)

### Community 80 - "ioanna.test.js"
Cohesion: 0.11
Nodes (21): IOANNA_SPAWNS, EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say(), socleAt() (+13 more)

### Community 81 - "particles.js"
Cohesion: 0.11
Nodes (18): thrown, SAND, SOUL, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents() (+10 more)

### Community 82 - "PlayerView"
Cohesion: 0.16
Nodes (8): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 83 - "TerrainMaterial.js"
Cohesion: 0.10
Nodes (19): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT (+11 more)

### Community 84 - "PortalOpening"
Cohesion: 0.18
Nodes (5): clamp01(), phase(), PortalOpening, rnd(), smooth()

### Community 85 - "fire.js"
Cohesion: 0.14
Nodes (23): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 86 - "gameplay/fenetres.js"
Cohesion: 0.12
Nodes (21): lookFacing(), B(), def(), fenetreGroup(), one(), placeCurtain(), placeSill(), rot() (+13 more)

### Community 87 - "simulation-hooks.js"
Cohesion: 0.10
Nodes (23): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), context, dropsOf() (+15 more)

### Community 88 - "enchantTable.js"
Cohesion: 0.16
Nodes (26): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+18 more)

### Community 89 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 90 - "vnoise"
Cohesion: 0.09
Nodes (27): arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cochon(), cochonGarrigue(), cochonLaineux() (+19 more)

### Community 91 - "gameplay/epreuves.js"
Cohesion: 0.14
Nodes (20): EXPLORE_NAMES, defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE, openVault() (+12 more)

### Community 92 - "ioannaPortalOpening.js"
Cohesion: 0.17
Nodes (12): FLOOR_RING, clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IOANNA_TIMES, IoannaOpening, ORB_COLORS (+4 more)

### Community 93 - "hammerSmash.js"
Cohesion: 0.12
Nodes (14): bindHammerSmashes(), ECHO_TIME, FLASH_TIME, HammerSmashes, MAX_SMASHES, METAL_TIERS, RIPPLE, rnd() (+6 more)

### Community 94 - "IoannaGenerator.js"
Cohesion: 0.08
Nodes (23): BEAM_STEP, bindIoannaFX(), bright(), FALL_TIME, hexRgb(), ARRIVAL_PORTAL, B(), clamp01() (+15 more)

### Community 95 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 96 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 97 - "sleep.js"
Cohesion: 0.12
Nodes (17): canSleepAt(), dayTicks(), MONSTER_RANGE, monsterNear(), nextMorning(), plantLight(), say(), useBed() (+9 more)

### Community 98 - "trident.js"
Cohesion: 0.13
Nodes (19): attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic(), recallTridents() (+11 more)

### Community 99 - "bubble-columns.test.js"
Cohesion: 0.18
Nodes (5): BubbleColumnFX, helix(), riseSpeed(), rnd(), sign()

### Community 100 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 101 - "Options.js"
Cohesion: 0.15
Nodes (10): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 102 - "EliseGenerator"
Cohesion: 0.15
Nodes (3): EliseGenerator, hash3(), reader()

### Community 103 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (22): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+14 more)

### Community 104 - "frissons.js"
Cohesion: 0.15
Nodes (20): BEHIND_COS, buildEyes(), cellNoise(), eyeClusters(), faceCache, faceOf(), FACING_COS, haloTexture() (+12 more)

### Community 105 - "portal.js"
Cohesion: 0.17
Nodes (23): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+15 more)

### Community 107 - "filter"
Cohesion: 0.21
Nodes (21): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+13 more)

### Community 109 - "Quality.js"
Cohesion: 0.16
Nodes (15): setFireSpread(), applyQuality(), applyRenderDistance(), debugLines(), options, qualityLevel(), detectLevel(), levelById() (+7 more)

### Community 110 - "Inventory"
Cohesion: 0.15
Nodes (10): clearShots(), stationOf(), Inventory, doubleChest(), makeManager(), makeManager(), makeManager(), makePlayer() (+2 more)

### Community 111 - "frame"
Cohesion: 0.09
Nodes (8): frame(), showLoading(), startWorld(), updateFog(), updateNightVision(), DayCycle, updateGlint(), Preparation

### Community 112 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 113 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 114 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 115 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 117 - "envASR"
Cohesion: 0.14
Nodes (20): bigExplosionSound(), brushSound(), cureBeatSound(), demonGrowlSound(), demonRoarSound(), echo(), envASR(), featherSound() (+12 more)

### Community 118 - "mul"
Cohesion: 0.11
Nodes (21): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), dromadaire(), dromadaire_momie(), earOf() (+13 more)

### Community 119 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 120 - "Achievements"
Cohesion: 0.16
Nodes (3): Achievements, blockKey(), isHostile()

### Community 122 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 123 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 124 - "shellBoxes.js"
Cohesion: 0.18
Nodes (10): shellPixel(), bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd() (+2 more)

### Community 125 - "faune.js"
Cohesion: 0.16
Nodes (16): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, climateOf(), pickVariant(), biomeUnder(), DIM_TICKS, FROG_COLOR (+8 more)

### Community 126 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 127 - "portalOpening.test.js"
Cohesion: 0.14
Nodes (13): PORTAL_TYPES, setPortalOpener(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), ignitionDistances() (+5 more)

### Community 128 - "keybinds.js"
Cohesion: 0.16
Nodes (11): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+3 more)

### Community 129 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 130 - "Vitals"
Cohesion: 0.20
Nodes (5): Vitals, makePlayer(), makeManager(), makeWorld(), player()

### Community 131 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 133 - "enchantGlint.js"
Cohesion: 0.18
Nodes (8): ItemEntity, round2(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), removeGlint(), uniforms

### Community 134 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 135 - "mobilier.js"
Cohesion: 0.18
Nodes (12): boxes(), consume(), def(), drop(), face6(), held(), paintingMotif(), showcase() (+4 more)

### Community 136 - "emitPower"
Cohesion: 0.27
Nodes (15): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+7 more)

### Community 138 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 142 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 143 - "elise-ville.test.js"
Cohesion: 0.17
Nodes (12): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+4 more)

### Community 144 - ".update"
Cohesion: 0.32
Nodes (5): clamp(), Frissons, rand(), smooth(), threatLevel()

### Community 145 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 146 - "Experience"
Cohesion: 0.27
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 147 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 148 - "ioannaVoxels.js"
Cohesion: 0.29
Nodes (10): MASKS_OBJETS, SHERD_MOTIFS, cache, hexRgb(), ioannaItemGeometry(), keyVoxelGeometry(), mix(), mul() (+2 more)

### Community 150 - "texTile"
Cohesion: 0.24
Nodes (6): lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 151 - "mobVoices.js"
Cohesion: 0.24
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+3 more)

### Community 152 - "grain"
Cohesion: 0.23
Nodes (8): Atlas, fletrisseur(), gelisoufre(), golem_cuivre(), grain(), paintedBox(), prepare(), sampleFace()

### Community 153 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 154 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 155 - ".renderEnchant"
Cohesion: 0.29
Nodes (8): describeEnchants(), enchantLabel(), build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 156 - "iconURL"
Cohesion: 0.35
Nodes (9): bannerSig(), iconCanvas(), iconURL(), cache, canvas32(), stackIconCanvas(), stackIconSig(), stackIconURL() (+1 more)

### Community 158 - "DayCycle.js"
Cohesion: 0.18
Nodes (10): DAY_LENGTH, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET, ZENITH_DAY (+2 more)

### Community 161 - "weatherSounds.js"
Cohesion: 0.36
Nodes (4): patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 164 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 173 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1864 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `Mob.js`, `ref_node_assert`, `blocks.js`, `blockDecor.js`, `audio.test.js`, `survie.test.js`, `getItem`, `mobilier.js`, `TerrainGenerator.js`, `structures/index.js`, `EntityManager.js`, `items/icons.js`, `mesher.js`, `world.test.js`, `asie.test.js`, `fonctionnels.js`, `blockTextures.js`, `Blast.js`, `treeFall.js`, `NetherGenerator.js`, `ai-merveilles.js`, `iconURL`, `PlayerView.js`, `crafting.js`, `chestAnimations.js`, `constants.js`, `InventoryScreen.js`, `railing.js`, `passage.js`, `fenetresAnimations.js`, `voltite.js`, `models.js`, `buildChunkMesh`, `mannequins.js`, `Weather.js`, `TrialFX`, `blocks-behaviors.js`, `Vehicle.js`, `blockAnimations.test.js`, `t`, `heldItem.js`, `stationAnimations.js`, `trees.js`, `AchievementsView.js`, `voltite-machines.js`, `workbenchAnimations.js`, `merveilles.js`, `bannerPatterns.js`, `simulation.test.js`, `stations.js`, `balise.js`, `ioanna.test.js`, `particles.js`, `fire.js`, `gameplay/fenetres.js`, `simulation-hooks.js`, `gameplay/epreuves.js`, `hammerSmash.js`, `IoannaGenerator.js`, `sleep.js`, `PoleSlideFX`, `portal.js`, `illageois.js`, `profondeurs.js`, `envASR`, `shellBoxes.js`, `morts-vivants.js`, `portalOpening.test.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 130 inferred relationships involving `bindSoundEvents()` (e.g. with `blindLandSound()` and `blindSound()`) actually correct?**
  _`bindSoundEvents()` has 130 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.019857561793045663 - nodes in this community are weakly interconnected._
- **Why does `three` connect `ref_node_assert` to `Mob.js`, `armorModel.js`, `blocks.js`, `blockDecor.js`, `audio.test.js`, `survie.test.js`, `getItem`, `enchantGlint.js`, `leashes.js`, `main.js`, `BLOCK_DEFS`, `EntityManager.js`, `fonctionnels.js`, `ioannaVoxels.js`, `Blast.js`, `treeFall.js`, `PlayerView.js`, `DayCycle.js`, `chestAnimations.js`, `crafting.js`, `InventoryScreen.js`, `passage.js`, `fenetresAnimations.js`, `PostFX`, `models.js`, `mannequins.js`, `explosionFX.js`, `Weather.js`, `TrialFX`, `blockAnimations.test.js`, `discFX.js`, `PotionFX`, `harness.js`, `beaconBeams.js`, `heldItem.js`, `stationAnimations.js`, `workbenchAnimations.js`, `AvatarPreview.js`, `bannerPatterns.js`, `stations.js`, `Fireball.js`, `ioanna.test.js`, `particles.js`, `TerrainMaterial.js`, `enchantTable.js`, `ioannaPortalOpening.js`, `hammerSmash.js`, `IoannaGenerator.js`, `trident.js`, `PoleSlideFX`, `frissons.js`, `envASR`, `package.json`, `shellBoxes.js`, `portalOpening.test.js`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `ref_node_assert` be split into smaller, more focused modules?**
  _Cohesion score 0.040184994861253855 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `Mob.js`, `ref_node_assert`, `audio.test.js`, `survie.test.js`, `getItem`, `TerrainGenerator.js`, `structures/index.js`, `main.js`, `BLOCK_DEFS`, `EntityManager.js`, `mesher.js`, `elise-ville.test.js`, `asie.test.js`, `fonctionnels.js`, `world.test.js`, `Blast.js`, `treeFall.js`, `NetherGenerator.js`, `potionEffects.js`, `crafting.js`, `chestAnimations.js`, `constants.js`, `railing.js`, `passage.js`, `voltite.js`, `buildChunkMesh`, `withState`, `Weather.js`, `blocks-behaviors.js`, `blockAnimations.test.js`, `stationAnimations.js`, `trees.js`, `voltite-machines.js`, `merveilles.js`, `simulation.test.js`, `ioanna.test.js`, `fire.js`, `simulation-hooks.js`, `enchantTable.js`, `gameplay/epreuves.js`, `IoannaGenerator.js`, `bubble-columns.test.js`, `EliseGenerator.js`, `portal.js`, `EliseCity.js`, `illageois.js`, `profondeurs.js`, `morts-vivants.js`, `portalOpening.test.js`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._