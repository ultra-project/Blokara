# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 339 files · ~749,450 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5373 nodes · 15402 edges · 156 communities (130 shown, 26 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 743 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b4800732`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- constants.js
- synth.js
- BLOCK_DEFS
- EntityManager
- behaviors.js
- main.js
- EntityManager.js
- simulation-hooks.js
- blockTextures.js
- three
- audio.test.js
- structures/index.js
- Player.js
- mesher.js
- ParticleSystem
- Mob
- portalOpening.js
- treeFall.js
- Keybinds
- merveilles.js
- items/icons.js
- InventoryScreen
- PlayerView.js
- EliseGenerator.js
- Vehicle.js
- crafting.js
- ai-merveilles.js
- fonctionnels.js
- voltite.js
- AchievementsView.js
- chestAnimations.js
- enchantTable.js
- dynamite.test.js
- blockReader.js
- blocks.js
- models.js
- mannequins.js
- StationAnimations
- blocks-behaviors.js
- Blast.js
- citadelle.js
- voltite-machines.js
- minimap.test.js
- withState
- getItem
- trees.js
- obtention.test.js
- rand
- vnoise
- bannerPatterns.js
- introWater.js
- rgb
- beaconBeams.js
- Menus.js
- workbenchAnimations.js
- t
- Hud.js
- hash2D
- Simulation
- pages.yml
- PlayerView
- Player
- particles.js
- music.js
- AvatarPreview.js
- World
- EliseGenerator
- ChunkWriter
- steps
- fire.js
- balise.js
- trident.js
- FugitiveGoal
- commerce.js
- stationAnimations.js
- Blokara
- enchanting.js
- PoleSlideFX
- WorldStorage.js
- InventoryScreen.js
- Chunk
- LightEngine
- mul
- Inventory
- illageois.js
- profondeurs.js
- spritePixels
- buildHeldItem
- BlockAnimations
- flowerSprites.js
- Quality.js
- attelage.js
- WeatherState
- Weather
- package.json
- Weather.js
- mobArmorModel.js
- headPainter
- shellBoxes.js
- buildChunkMesh
- sacs-livres.test.js
- morts-vivants.js
- armorModel.js
- DayCycle.js
- commands.js
- nature.test.js
- Vitals
- blockDecor.js
- faune.js
- Experience
- BannerCloth
- blockAnimations.test.js
- mix
- surroundings.js
- WeaponFX
- steps
- Throwables
- explosiveTexture.js
- heldItem.js
- NetherGenerator.js
- glow
- elytres.js
- trident-masse.test.js
- .step
- isLiquid
- tir.js
- weatherSounds.js
- emitPower
- ElytraFX
- MobArmorFX
- WorkerPool
- GoHomeGoal
- ItemEntity
- PostFX
- Chat
- ItemPreview
- SignEditor
- FollowOwnerGoal
- NameTagEditor
- .constructor
- Atlas
- Preparation
- hexRgb
- ParticlePool
- EFFECT_INFO
- Stats
- demonRoarSound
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
7. `getItem()` - 116 edges
8. `BLOCK_DEFS` - 116 edges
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

## Communities (156 total, 26 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.01
Nodes (69): Élise : des raisons d'y aller, airBox(), BarterGoal, BossGoal, BreedGoal, ChaseGoal, CounselGoal, EatGrassGoal (+61 more)

### Community 1 - "constants.js"
Cohesion: 0.03
Nodes (97): MAX_BAMBOO_HEIGHT, iconMask(), createWaterMaterial(), BLOCK_BY_KEY, PATTERNS, blockIndex(), CHUNK_HEIGHT, CHUNK_SIZE (+89 more)

### Community 2 - "synth.js"
Cohesion: 0.08
Nodes (129): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+121 more)

### Community 3 - "BLOCK_DEFS"
Cohesion: 0.05
Nodes (52): CONTAINER_TYPES, findRecipe(), useItem(), nav, blockDef(), CATEGORIES, FUNCTIONAL, itemCategory() (+44 more)

### Community 4 - "EntityManager"
Cohesion: 0.04
Nodes (28): carryItems(), directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt() (+20 more)

### Community 5 - "behaviors.js"
Cohesion: 0.03
Nodes (71): events, listeners, dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw() (+63 more)

### Community 6 - "main.js"
Cohesion: 0.02
Nodes (91): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+83 more)

### Community 7 - "EntityManager.js"
Cohesion: 0.04
Nodes (79): TICK, canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, MODEL_TYPES (+71 more)

### Community 8 - "simulation-hooks.js"
Cohesion: 0.03
Nodes (75): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), BAMBOO_SOILS (+67 more)

### Community 9 - "blockTextures.js"
Cohesion: 0.05
Nodes (71): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+63 more)

### Community 10 - "three"
Cohesion: 0.05
Nodes (63): three, CLOUD_GROW_TICKS, FLETRI_SPAWN, SULFUR_KINDS, canSaddle(), BARTER, COUNSEL, LOOT (+55 more)

### Community 11 - "audio.test.js"
Cohesion: 0.04
Nodes (36): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+28 more)

### Community 12 - "structures/index.js"
Cohesion: 0.06
Nodes (70): B, mulberry32(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+62 more)

### Community 13 - "Player.js"
Cohesion: 0.05
Nodes (52): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace() (+44 more)

### Community 14 - "mesher.js"
Cohesion: 0.04
Nodes (75): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BEACON_CORE_VARIANT (+67 more)

### Community 16 - "Mob"
Cohesion: 0.04
Nodes (21): GoalSelector, sulfurAfterStep(), sulfurPhysics(), BOX, box(), buildLabel(), buildSaddle(), disposeGear() (+13 more)

### Community 17 - "portalOpening.js"
Cohesion: 0.07
Nodes (37): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+29 more)

### Community 18 - "treeFall.js"
Cohesion: 0.06
Nodes (33): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+25 more)

### Community 19 - "Keybinds"
Cohesion: 0.05
Nodes (23): lang, ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES (+15 more)

### Community 20 - "merveilles.js"
Cohesion: 0.05
Nodes (45): findGround(), FlyGoal, FollowPartnerGoal, guardSpot(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE (+37 more)

### Community 21 - "items/icons.js"
Cohesion: 0.06
Nodes (60): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+52 more)

### Community 22 - "InventoryScreen"
Cohesion: 0.10
Nodes (16): takeFurnaceXp(), fuelValue(), itemsInCategory(), iconURL(), maxStack(), sameExtra(), stackExtra(), icon() (+8 more)

### Community 23 - "PlayerView.js"
Cohesion: 0.06
Nodes (51): BOW_FULL, CROSSBOW_LOAD, tintArmor(), box(), buildBow(), lookQuat(), placeStrand(), update() (+43 more)

### Community 24 - "EliseGenerator.js"
Cohesion: 0.06
Nodes (54): AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf(), DISTRICTS (+46 more)

### Community 25 - "Vehicle.js"
Cohesion: 0.05
Nodes (23): IS_WATER, Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO (+15 more)

### Community 26 - "crafting.js"
Cohesion: 0.04
Nodes (15): VERDICT, runCommand(), blockDrops(), breakTime(), canHarvest(), loot, RECIPES, TIER_LEVEL (+7 more)

### Community 27 - "ai-merveilles.js"
Cohesion: 0.05
Nodes (23): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+15 more)

### Community 28 - "fonctionnels.js"
Cohesion: 0.06
Nodes (38): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+30 more)

### Community 29 - "voltite.js"
Cohesion: 0.08
Nodes (50): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+42 more)

### Community 30 - "AchievementsView.js"
Cohesion: 0.07
Nodes (23): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+15 more)

### Community 31 - "chestAnimations.js"
Cohesion: 0.07
Nodes (28): disposeHeldItem(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE (+20 more)

### Community 32 - "enchantTable.js"
Cohesion: 0.09
Nodes (32): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+24 more)

### Community 33 - "dynamite.test.js"
Cohesion: 0.07
Nodes (25): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+17 more)

### Community 34 - "blockReader.js"
Cohesion: 0.06
Nodes (25): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4 (+17 more)

### Community 35 - "blocks.js"
Cohesion: 0.06
Nodes (31): BOOST_SECONDS, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), ARCHEO, ARCHEO_ITEMS (+23 more)

### Community 36 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 37 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 38 - "StationAnimations"
Cohesion: 0.13
Nodes (4): animatedStation(), ease(), StationAnimations, hammerAngle()

### Community 39 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 40 - "Blast.js"
Cohesion: 0.09
Nodes (16): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+8 more)

### Community 41 - "citadelle.js"
Cohesion: 0.14
Nodes (35): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+27 more)

### Community 42 - "voltite-machines.js"
Cohesion: 0.08
Nodes (35): lookFacing(), toward(), toward(), lookFacing6(), axisOf(), blockEntities(), comparatorOutput(), containerAt() (+27 more)

### Community 43 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 44 - "withState"
Cohesion: 0.06
Nodes (38): stateKeyOf(), withState(), AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS (+30 more)

### Community 45 - "getItem"
Cohesion: 0.09
Nodes (32): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+24 more)

### Community 46 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 47 - "obtention.test.js"
Cohesion: 0.07
Nodes (24): SHEEP_COLORS, isShearable(), ENCHANTMENTS, randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH (+16 more)

### Community 48 - "rand"
Cohesion: 0.13
Nodes (31): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+23 more)

### Community 49 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 50 - "bannerPatterns.js"
Cohesion: 0.11
Nodes (30): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+22 more)

### Community 51 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 52 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 53 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 54 - "Menus.js"
Cohesion: 0.10
Nodes (19): showPause(), clockText(), decorate(), UI_ICONS, ago(), controlsHtml(), creditsHtml(), escapeHtml() (+11 more)

### Community 55 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 56 - "t"
Cohesion: 0.11
Nodes (15): LEVEL_KEYS, PAGE_CHARS, TITLE_CHARS, blockName(), t(), debugLines(), BookScreen, leatherTexture() (+7 more)

### Community 57 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 58 - "hash2D"
Cohesion: 0.14
Nodes (5): bilerp(), NetherGenerator, hash2D(), SimplexNoise, chunk()

### Community 59 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 60 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 61 - "PlayerView"
Cohesion: 0.15
Nodes (8): tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow(), stringVibration()

### Community 63 - "particles.js"
Cohesion: 0.10
Nodes (19): thrown, bindBannerCloth(), ROT, WEAVE, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS (+11 more)

### Community 64 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 65 - "AvatarPreview.js"
Cohesion: 0.14
Nodes (19): warmModelTypes(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), uniforms, guardShaders() (+11 more)

### Community 66 - "World"
Cohesion: 0.14
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 67 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), textPixel(), textWidth()

### Community 68 - "ChunkWriter"
Cohesion: 0.12
Nodes (3): ChunkWriter, Structures, NetherStructures

### Community 69 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 70 - "fire.js"
Cohesion: 0.15
Nodes (23): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 71 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 72 - "trident.js"
Cohesion: 0.13
Nodes (21): enchantLevel(), attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic() (+13 more)

### Community 73 - "FugitiveGoal"
Cohesion: 0.11
Nodes (4): AvoidPlayerGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 74 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 75 - "stationAnimations.js"
Cohesion: 0.10
Nodes (23): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), boxesOf(), BREW, buffer() (+15 more)

### Community 76 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 77 - "enchanting.js"
Cohesion: 0.16
Nodes (21): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+13 more)

### Community 78 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 79 - "WorldStorage.js"
Cohesion: 0.16
Nodes (12): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+4 more)

### Community 80 - "InventoryScreen.js"
Cohesion: 0.15
Nodes (19): LOOT_BLOCKS, countBookshelves(), FUEL_BREWS, bookItems(), craftingSteps(), droppedBy(), ingredientItems(), recipesFor() (+11 more)

### Community 81 - "Chunk"
Cohesion: 0.20
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), computeChunkLight(), floodLocal(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 83 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 84 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 85 - "Inventory"
Cohesion: 0.14
Nodes (10): ignoresWear(), clearShots(), Inventory, makeManager(), makeManager(), makeManager(), makePlayer(), fakePlayer() (+2 more)

### Community 86 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 87 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 88 - "spritePixels"
Cohesion: 0.22
Nodes (16): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+8 more)

### Community 89 - "buildHeldItem"
Cohesion: 0.11
Nodes (20): buildHeldItem(), flatGeometry(), BRONZE, BRONZE_L, buildTrident(), cache, disposeTrident(), LEATHER (+12 more)

### Community 90 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 91 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 92 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 93 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 94 - "WeatherState"
Cohesion: 0.11
Nodes (6): approach(), clamp01(), WeatherState, Bolt, createPrecipLayer(), run()

### Community 96 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 97 - "Weather.js"
Cohesion: 0.18
Nodes (14): SOUND_SPEED, DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE, SNOWY (+6 more)

### Community 98 - "mobArmorModel.js"
Cohesion: 0.17
Nodes (17): buildPieces(), clamp(), crackedScale(), disposeArmor(), disposePieces(), hashN(), HORSE_PIECES, lookOf() (+9 more)

### Community 99 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 100 - "shellBoxes.js"
Cohesion: 0.18
Nodes (10): shellPixel(), bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd() (+2 more)

### Community 101 - "buildChunkMesh"
Cohesion: 0.22
Nodes (19): terrainGeometry(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh(), cornerLight() (+11 more)

### Community 102 - "sacs-livres.test.js"
Cohesion: 0.26
Nodes (14): BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+6 more)

### Community 103 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 104 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 105 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 106 - "commands.js"
Cohesion: 0.14
Nodes (15): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+7 more)

### Community 107 - "nature.test.js"
Cohesion: 0.18
Nodes (13): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree(), TREES (+5 more)

### Community 108 - "Vitals"
Cohesion: 0.21
Nodes (3): Vitals, makePlayer(), player()

### Community 109 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 110 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 111 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 112 - "BannerCloth"
Cohesion: 0.23
Nodes (3): BannerCloth, clothRect(), rowsAt()

### Community 113 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 114 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 116 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 118 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 119 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 120 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 121 - "heldItem.js"
Cohesion: 0.23
Nodes (12): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+4 more)

### Community 122 - "NetherGenerator.js"
Cohesion: 0.15
Nodes (12): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+4 more)

### Community 123 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 124 - "elytres.js"
Cohesion: 0.24
Nodes (9): canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS, wearElytra() (+1 more)

### Community 125 - "trident-masse.test.js"
Cohesion: 0.21
Nodes (7): SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), setup(), solid()

### Community 126 - ".step"
Cohesion: 0.20
Nodes (3): hugPoint(), slideVelocity(), pointInBoxes()

### Community 127 - "isLiquid"
Cohesion: 0.27
Nodes (3): rayBox(), raycastVoxels(), isLiquid()

### Community 128 - "tir.js"
Cohesion: 0.31
Nodes (10): arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow(), isArrow() (+2 more)

### Community 129 - "weatherSounds.js"
Cohesion: 0.31
Nodes (5): noiseBuffer(), shared(), patterBuffer(), smooth(), WeatherAudio

### Community 130 - "emitPower"
Cohesion: 0.40
Nodes (10): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+2 more)

### Community 136 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 139 - "SignEditor"
Cohesion: 0.28
Nodes (3): SIGN_CHARS, SIGN_LINES, SignEditor

### Community 142 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 143 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 150 - "demonRoarSound"
Cohesion: 0.50
Nodes (4): demonRoarSound(), echo(), gavelSlamSound(), portalBlastSound()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1576 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `constants.js`, `behaviors.js`, `EntityManager.js`, `simulation-hooks.js`, `blockTextures.js`, `three`, `audio.test.js`, `structures/index.js`, `Player.js`, `mesher.js`, `portalOpening.js`, `treeFall.js`, `merveilles.js`, `items/icons.js`, `PlayerView.js`, `Vehicle.js`, `crafting.js`, `ai-merveilles.js`, `fonctionnels.js`, `voltite.js`, `AchievementsView.js`, `chestAnimations.js`, `dynamite.test.js`, `blockReader.js`, `blocks.js`, `models.js`, `mannequins.js`, `blocks-behaviors.js`, `Blast.js`, `citadelle.js`, `voltite-machines.js`, `minimap.test.js`, `withState`, `getItem`, `trees.js`, `obtention.test.js`, `bannerPatterns.js`, `workbenchAnimations.js`, `particles.js`, `fire.js`, `balise.js`, `stationAnimations.js`, `enchanting.js`, `PoleSlideFX`, `WorldStorage.js`, `InventoryScreen.js`, `illageois.js`, `profondeurs.js`, `attelage.js`, `Weather.js`, `shellBoxes.js`, `morts-vivants.js`, `nature.test.js`, `blockDecor.js`, `blockAnimations.test.js`, `heldItem.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.01335379391406556 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK_DEFS` to `Mob.js`, `constants.js`, `behaviors.js`, `main.js`, `EntityManager.js`, `simulation-hooks.js`, `three`, `audio.test.js`, `structures/index.js`, `Player.js`, `mesher.js`, `portalOpening.js`, `treeFall.js`, `merveilles.js`, `EliseGenerator.js`, `Vehicle.js`, `crafting.js`, `fonctionnels.js`, `voltite.js`, `AchievementsView.js`, `enchantTable.js`, `dynamite.test.js`, `blockReader.js`, `blocks.js`, `blocks-behaviors.js`, `Blast.js`, `citadelle.js`, `voltite-machines.js`, `minimap.test.js`, `withState`, `trees.js`, `fire.js`, `enchanting.js`, `illageois.js`, `profondeurs.js`, `Weather.js`, `morts-vivants.js`, `nature.test.js`, `blockAnimations.test.js`, `NetherGenerator.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 120 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 120 INFERRED edges - model-reasoned connections that need verification._
- **Should `constants.js` be split into smaller, more focused modules?**
  _Cohesion score 0.033022533022533024 - nodes in this community are weakly interconnected._