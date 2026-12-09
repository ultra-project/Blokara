# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 360 files · ~809,880 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5717 nodes · 16448 edges · 170 communities (139 shown, 31 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 757 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `634d7b2f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- blocks.js
- synth.js
- audio.test.js
- main.js
- getItem
- three
- simulation-hooks.js
- EntityManager
- events.js
- mesher.js
- crafting.js
- EntityManager.js
- TrialFX
- ParticleSystem
- survie.test.js
- TerrainGenerator.js
- behaviors.js
- treeFall.js
- Keybinds
- structures/index.js
- portal.js
- items/icons.js
- PlayerView.js
- InventoryScreen
- LucineGoal
- blockTextures.js
- NetherGenerator.js
- voltite.js
- introWater.js
- buildHeldItem
- frissons.js
- creatures-lot6d.test.js
- blockReader.js
- chestAnimations.js
- StationAnimations
- ai-merveilles.js
- models.js
- explosionFX.js
- mannequins.js
- Player.js
- bannerPatterns.js
- blocks-behaviors.js
- minimap.test.js
- Blast.js
- passage.test.js
- noise.js
- withState
- Menus.js
- workbenchAnimations.js
- PotionFX
- trees.js
- rgb
- balise.test.js
- beaconBeams.js
- voltite-machines.js
- dynamite.test.js
- EliseGenerator.js
- merveilles.js
- t
- heldItem.js
- Hud.js
- Blokara
- offline.js
- gameplay/epreuves.js
- Simulation
- pages.yml
- Vehicle.js
- PlayerView
- Mob
- EliseGenerator
- fire.js
- Player
- world.test.js
- vnoise
- enchantTable.js
- World
- steps
- commands.js
- commerce.js
- particles.js
- AchievementsView.js
- Achievements
- trident.js
- PoleSlideFX
- stationAnimations.js
- blocs.js
- fonctionnels.js
- nature.test.js
- blockIndex
- EnchantTables
- EliseCity.js
- spritePixels
- LightEngine
- mul
- illageois.js
- BlockAnimations
- Inventory
- flowerSprites.js
- Quality.js
- TerrainMaterial.js
- Weather.js
- attelage.js
- Weather
- package.json
- pyramides.test.js
- headPainter
- retintAll
- buildChunkMesh
- ChunkWriter
- TerrainGenerator
- mobArmorModel.js
- morts-vivants.js
- armorModel.js
- DayCycle.js
- shellBoxes.js
- AvoidPlayerGoal
- harness.js
- Experience
- blockDecor.js
- creatures-lot6e.test.js
- faune.js
- BookScreen
- blockAnimations.test.js
- PassageFX
- mix
- isLiquid
- elytres.js
- WeatherState
- BannerCloth
- WeaponFX
- steps
- Throwables
- explosiveTexture.js
- mobVoices.js
- bardes.js
- potionEffects.js
- weatherSounds.js
- .simulate
- emitPower
- ElytraFX
- MobArmorFX
- texTile
- FlyGoal
- GoalSelector
- GoHomeGoal
- PostFX
- water.test.js
- EatGrassGoal
- FollowOwnerGoal
- LookAtPlayerGoal
- TemptGoal
- sampleFace
- enchantFX.js
- .update
- hexRgb
- ParticlePool
- .updateTarget
- Stats
- lookFacing
- CLAUDE.md
- graphify-hook.sh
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
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Élise : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Élise : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (170 total, 31 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (64): Faune marine, Faune réelle, Élise : des raisons d'y aller, BarterGoal, BossGoal, BreedGoal, ChaseGoal, CounselGoal (+56 more)

### Community 1 - "blocks.js"
Cohesion: 0.04
Nodes (78): CONTAINER_TYPES, findRecipe(), stationOf(), lang, nav, blockDef(), CATEGORIES, FUNCTIONAL (+70 more)

### Community 2 - "synth.js"
Cohesion: 0.08
Nodes (140): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+132 more)

### Community 3 - "audio.test.js"
Cohesion: 0.03
Nodes (60): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+52 more)

### Community 4 - "main.js"
Cohesion: 0.02
Nodes (97): removeAchievements(), findNearbyPortal(), findPortalSite(), portalTypeOf(), achievements, achToast, bannerCloth, beaconBeams (+89 more)

### Community 5 - "getItem"
Cohesion: 0.04
Nodes (88): BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+80 more)

### Community 6 - "three"
Cohesion: 0.05
Nodes (72): three, canSaddle(), BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel() (+64 more)

### Community 7 - "simulation-hooks.js"
Cohesion: 0.03
Nodes (75): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), lookedAtLiquid() (+67 more)

### Community 8 - "EntityManager"
Cohesion: 0.04
Nodes (22): directionText(), EntityManager, rayBox(), rollBarter(), rollCounsel(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt() (+14 more)

### Community 9 - "events.js"
Cohesion: 0.04
Nodes (56): events, listeners, nearestPlace(), SEARCH_RADII, useExplorationMap(), byKey, byKind, DEATH_SAVERS (+48 more)

### Community 10 - "mesher.js"
Cohesion: 0.04
Nodes (90): rot(), drawStationIcon(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B() (+82 more)

### Community 11 - "crafting.js"
Cohesion: 0.03
Nodes (37): VERDICT, SHEEP_COLORS, blockDrops(), breakTime(), canHarvest(), harvestDrops(), isShearable(), loot (+29 more)

### Community 12 - "EntityManager.js"
Cohesion: 0.05
Nodes (69): TICK, canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, AMBIENT_CAP (+61 more)

### Community 13 - "TrialFX"
Cohesion: 0.05
Nodes (33): MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS (+25 more)

### Community 15 - "survie.test.js"
Cohesion: 0.05
Nodes (51): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), compatible(), countBookshelves(), enchantLevel() (+43 more)

### Community 16 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (65): B, BIOME_NAMES_FR, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt() (+57 more)

### Community 17 - "behaviors.js"
Cohesion: 0.04
Nodes (52): dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw(), undressMannequin(), YAW_STEP (+44 more)

### Community 18 - "treeFall.js"
Cohesion: 0.06
Nodes (34): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+26 more)

### Community 19 - "Keybinds"
Cohesion: 0.06
Nodes (22): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+14 more)

### Community 20 - "structures/index.js"
Cohesion: 0.08
Nodes (54): SEA_LEVEL, mulberry32(), TEMPLE_EXTENT, TEMPLE_REGION, int(), LOOSE, regionSeed(), planTrialHall() (+46 more)

### Community 21 - "portal.js"
Cohesion: 0.07
Nodes (32): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+24 more)

### Community 22 - "items/icons.js"
Cohesion: 0.07
Nodes (60): badgeRows(), BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+52 more)

### Community 23 - "PlayerView.js"
Cohesion: 0.06
Nodes (48): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+40 more)

### Community 24 - "InventoryScreen"
Cohesion: 0.09
Nodes (13): describeEnchants(), enchantLabel(), iconURL(), beaconPyramid(), escapeHtml(), InventoryScreen, itemName(), loadList() (+5 more)

### Community 25 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 26 - "blockTextures.js"
Cohesion: 0.10
Nodes (50): baleEnd(), baleSide(), bee(), cache, clamp01(), comb(), coral(), CORAL_KEYS (+42 more)

### Community 27 - "NetherGenerator.js"
Cohesion: 0.07
Nodes (17): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+9 more)

### Community 28 - "voltite.js"
Cohesion: 0.08
Nodes (50): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+42 more)

### Community 29 - "introWater.js"
Cohesion: 0.08
Nodes (25): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+17 more)

### Community 30 - "buildHeldItem"
Cohesion: 0.08
Nodes (25): ItemEntity, round2(), warmModelTypes(), buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial() (+17 more)

### Community 31 - "frissons.js"
Cohesion: 0.10
Nodes (37): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+29 more)

### Community 32 - "creatures-lot6d.test.js"
Cohesion: 0.07
Nodes (38): findGround(), FollowPartnerGoal, canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE (+30 more)

### Community 33 - "blockReader.js"
Cohesion: 0.06
Nodes (26): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4 (+18 more)

### Community 34 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 35 - "StationAnimations"
Cohesion: 0.11
Nodes (7): animatedStation(), boxesOf(), center(), ease(), StationAnimations, stationFrame(), hammerAngle()

### Community 36 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (23): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+15 more)

### Community 37 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+35 more)

### Community 38 - "explosionFX.js"
Cohesion: 0.08
Nodes (21): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+13 more)

### Community 39 - "mannequins.js"
Cohesion: 0.10
Nodes (18): POSES, tintArmor(), bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic() (+10 more)

### Community 40 - "Player.js"
Cohesion: 0.06
Nodes (30): isSmash(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), DRINK_TIME, hugPoint() (+22 more)

### Community 41 - "bannerPatterns.js"
Cohesion: 0.10
Nodes (35): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+27 more)

### Community 42 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 43 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 44 - "Blast.js"
Cohesion: 0.09
Nodes (16): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+8 more)

### Community 45 - "passage.test.js"
Cohesion: 0.10
Nodes (32): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+24 more)

### Community 46 - "noise.js"
Cohesion: 0.15
Nodes (34): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+26 more)

### Community 47 - "withState"
Cohesion: 0.09
Nodes (34): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+26 more)

### Community 48 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 49 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (18): tintHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+10 more)

### Community 50 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 51 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 52 - "rgb"
Cohesion: 0.10
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+28 more)

### Community 53 - "balise.test.js"
Cohesion: 0.11
Nodes (33): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+25 more)

### Community 54 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 55 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): axisOf(), blockEntities(), bulbTick(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 56 - "dynamite.test.js"
Cohesion: 0.08
Nodes (13): Body, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn() (+5 more)

### Community 57 - "EliseGenerator.js"
Cohesion: 0.07
Nodes (31): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid (+23 more)

### Community 58 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 59 - "t"
Cohesion: 0.09
Nodes (14): NAME_CHARS, LEVEL_KEYS, blockName(), t(), debugLines(), NameTagEditor, SIGN_CHARS, SIGN_LINES (+6 more)

### Community 60 - "heldItem.js"
Cohesion: 0.08
Nodes (30): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), faceTexture(), faceTextures (+22 more)

### Community 61 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 62 - "Blokara"
Cohesion: 0.07
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 63 - "offline.js"
Cohesion: 0.12
Nodes (25): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+17 more)

### Community 64 - "gameplay/epreuves.js"
Cohesion: 0.11
Nodes (25): EXPLORE_NAMES, defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key(), LIVE, openVault() (+17 more)

### Community 65 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 66 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 67 - "Vehicle.js"
Cohesion: 0.10
Nodes (14): IS_WATER, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 68 - "PlayerView"
Cohesion: 0.14
Nodes (9): ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), holdTremble(), releaseFollow() (+1 more)

### Community 70 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 71 - "fire.js"
Cohesion: 0.13
Nodes (25): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+17 more)

### Community 73 - "world.test.js"
Cohesion: 0.14
Nodes (13): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+5 more)

### Community 74 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+20 more)

### Community 75 - "enchantTable.js"
Cohesion: 0.15
Nodes (26): removeGlint(), bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture() (+18 more)

### Community 76 - "World"
Cohesion: 0.15
Nodes (5): equalBytes(), World, makeField(), place(), place()

### Community 77 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 78 - "commands.js"
Cohesion: 0.10
Nodes (16): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+8 more)

### Community 79 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 80 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 81 - "AchievementsView.js"
Cohesion: 0.16
Nodes (14): achievementsHtml(), AchievementToast, bricks(), cardHtml(), dateFmt(), easeOut(), escapeHtml(), fmt() (+6 more)

### Community 82 - "Achievements"
Cohesion: 0.13
Nodes (9): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), bus() (+1 more)

### Community 83 - "trident.js"
Cohesion: 0.13
Nodes (19): attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic(), recallTridents() (+11 more)

### Community 84 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 85 - "stationAnimations.js"
Cohesion: 0.11
Nodes (22): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+14 more)

### Community 86 - "blocs.js"
Cohesion: 0.13
Nodes (19): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+11 more)

### Community 87 - "fonctionnels.js"
Cohesion: 0.11
Nodes (15): addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held() (+7 more)

### Community 88 - "nature.test.js"
Cohesion: 0.12
Nodes (17): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), growTree(), LEAVES (+9 more)

### Community 89 - "blockIndex"
Cohesion: 0.22
Nodes (14): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), makeWorld(), flatWorld(), makeWorld() (+6 more)

### Community 90 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 91 - "EliseCity.js"
Cohesion: 0.15
Nodes (23): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+15 more)

### Community 92 - "spritePixels"
Cohesion: 0.20
Nodes (17): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+9 more)

### Community 94 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 95 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 96 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 97 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 98 - "Inventory"
Cohesion: 0.16
Nodes (7): ignoresWear(), Inventory, createCrack(), makePlayer(), fakePlayer(), selectedStack(), archer()

### Community 99 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 100 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 101 - "TerrainMaterial.js"
Cohesion: 0.14
Nodes (12): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+4 more)

### Community 102 - "Weather.js"
Cohesion: 0.17
Nodes (15): SOUND_SPEED, DRY, DURATIONS, isRainingAt(), PRECIP, precipitationFor(), SNOW_LINE, SNOW_TEMPERATURE (+7 more)

### Community 103 - "attelage.js"
Cohesion: 0.16
Nodes (15): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+7 more)

### Community 105 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 106 - "pyramides.test.js"
Cohesion: 0.13
Nodes (12): runCommand(), at(), cache, chunk(), g, key(), all, at() (+4 more)

### Community 107 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 108 - "retintAll"
Cohesion: 0.16
Nodes (19): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lepisme(), lum(), mite_ombre() (+11 more)

### Community 109 - "buildChunkMesh"
Cohesion: 0.16
Nodes (18): meshOne(), TEX_DRAWS, TEX_FRONT, TEX_ROLE, TEX_ROLES, TEX_SET, TEX_VARIANT, TEXTURED_KEYS (+10 more)

### Community 111 - "TerrainGenerator"
Cohesion: 0.15
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 112 - "mobArmorModel.js"
Cohesion: 0.18
Nodes (16): buildPieces(), clamp(), crackedScale(), disposePieces(), hashN(), HORSE_PIECES, lookOf(), MAT_OF (+8 more)

### Community 113 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 114 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 115 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 116 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 117 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 118 - "harness.js"
Cohesion: 0.16
Nodes (13): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+5 more)

### Community 119 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 120 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 121 - "creatures-lot6e.test.js"
Cohesion: 0.17
Nodes (6): insertInto(), BlockEntities, clearSkulls(), newBrewingStand(), LOT6E, makeManager()

### Community 122 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 123 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 124 - "blockAnimations.test.js"
Cohesion: 0.19
Nodes (13): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+5 more)

### Community 126 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 127 - "isLiquid"
Cohesion: 0.22
Nodes (3): rayBox(), raycastVoxels(), isLiquid()

### Community 129 - "elytres.js"
Cohesion: 0.20
Nodes (10): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+2 more)

### Community 130 - "WeatherState"
Cohesion: 0.15
Nodes (3): WeatherState, Bolt, createPrecipLayer()

### Community 133 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 134 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 135 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 136 - "mobVoices.js"
Cohesion: 0.24
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+3 more)

### Community 137 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 138 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 139 - "weatherSounds.js"
Cohesion: 0.29
Nodes (6): noiseBuffer(), shared(), patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 142 - "emitPower"
Cohesion: 0.40
Nodes (10): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+2 more)

### Community 145 - "texTile"
Cohesion: 0.27
Nodes (5): lum(), rng(), texPixel(), texTile(), Tile

### Community 150 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 151 - "water.test.js"
Cohesion: 0.25
Nodes (8): LAVA_FALLING, WATER_FALLING, WATER_FALL_FLAG, WATER_FOAM_FLAG, blockAt(), cache, chunk(), g

### Community 156 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 157 - "enchantFX.js"
Cohesion: 0.43
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 158 - ".update"
Cohesion: 0.33
Nodes (3): approach(), clamp01(), run()

### Community 162 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 164 - "lookFacing"
Cohesion: 0.50
Nodes (4): lookFacing(), toward(), toward(), lookFacing6()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1663 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `audio.test.js`, `getItem`, `simulation-hooks.js`, `events.js`, `mesher.js`, `crafting.js`, `EntityManager.js`, `TrialFX`, `survie.test.js`, `TerrainGenerator.js`, `behaviors.js`, `treeFall.js`, `structures/index.js`, `portal.js`, `items/icons.js`, `PlayerView.js`, `blockTextures.js`, `NetherGenerator.js`, `voltite.js`, `creatures-lot6d.test.js`, `blockReader.js`, `chestAnimations.js`, `ai-merveilles.js`, `models.js`, `mannequins.js`, `Player.js`, `bannerPatterns.js`, `blocks-behaviors.js`, `minimap.test.js`, `Blast.js`, `passage.test.js`, `noise.js`, `workbenchAnimations.js`, `trees.js`, `balise.test.js`, `voltite-machines.js`, `dynamite.test.js`, `merveilles.js`, `heldItem.js`, `offline.js`, `gameplay/epreuves.js`, `Vehicle.js`, `fire.js`, `world.test.js`, `particles.js`, `Achievements`, `PoleSlideFX`, `stationAnimations.js`, `blocs.js`, `fonctionnels.js`, `nature.test.js`, `illageois.js`, `Weather.js`, `attelage.js`, `pyramides.test.js`, `buildChunkMesh`, `morts-vivants.js`, `shellBoxes.js`, `blockDecor.js`, `creatures-lot6e.test.js`, `blockAnimations.test.js`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.017204301075268817 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `Mob.js`, `audio.test.js`, `main.js`, `getItem`, `three`, `simulation-hooks.js`, `events.js`, `potionEffects.js`, `mesher.js`, `EntityManager.js`, `crafting.js`, `survie.test.js`, `TerrainGenerator.js`, `behaviors.js`, `treeFall.js`, `structures/index.js`, `portal.js`, `water.test.js`, `NetherGenerator.js`, `voltite.js`, `creatures-lot6d.test.js`, `blockReader.js`, `Player.js`, `blocks-behaviors.js`, `minimap.test.js`, `Blast.js`, `passage.test.js`, `noise.js`, `withState`, `trees.js`, `voltite-machines.js`, `dynamite.test.js`, `EliseGenerator.js`, `merveilles.js`, `gameplay/epreuves.js`, `fire.js`, `world.test.js`, `enchantTable.js`, `Achievements`, `blocs.js`, `nature.test.js`, `EliseCity.js`, `illageois.js`, `Weather.js`, `pyramides.test.js`, `buildChunkMesh`, `morts-vivants.js`, `creatures-lot6e.test.js`, `blockAnimations.test.js`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.042624521072796934 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `Mob.js`, `blocks.js`, `audio.test.js`, `main.js`, `getItem`, `events.js`, `crafting.js`, `EntityManager.js`, `TrialFX`, `survie.test.js`, `treeFall.js`, `portal.js`, `PostFX`, `PlayerView.js`, `buildHeldItem`, `frissons.js`, `creatures-lot6d.test.js`, `blockReader.js`, `chestAnimations.js`, `models.js`, `explosionFX.js`, `mannequins.js`, `Player.js`, `bannerPatterns.js`, `passage.test.js`, `workbenchAnimations.js`, `PotionFX`, `beaconBeams.js`, `dynamite.test.js`, `heldItem.js`, `offline.js`, `enchantTable.js`, `particles.js`, `trident.js`, `PoleSlideFX`, `stationAnimations.js`, `TerrainMaterial.js`, `Weather.js`, `attelage.js`, `package.json`, `mobArmorModel.js`, `armorModel.js`, `DayCycle.js`, `shellBoxes.js`, `harness.js`, `blockDecor.js`, `creatures-lot6e.test.js`, `blockAnimations.test.js`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._