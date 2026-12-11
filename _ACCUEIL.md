# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-11)

## Corpus Check
- 401 files · ~921,744 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 6361 nodes · 18352 edges · 191 communities (157 shown, 34 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 864 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4460d77b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- blocks.js
- getItem
- behaviors.js
- synth.js
- audio.test.js
- EntityManager
- main.js
- mesher.js
- items/icons.js
- EntityManager.js
- three
- Player.js
- blockIndex
- crafting.js
- TrialFX
- introWater.js
- ParticleSystem
- survie.test.js
- potions-lot10.test.js
- bannerPatterns.js
- WorldStorage.js
- fonctionnels.js
- TerrainGenerator.js
- blockTextures.js
- structures/index.js
- ai-profondeurs.js
- trees.js
- blockReader.js
- blocs.test.js
- Mob
- passage.js
- voltite.js
- withState
- chestAnimations.js
- StationAnimations
- InventoryScreen
- models.js
- IoannaFX
- fenetresAnimations.js
- buildHeldItem
- ioanna.test.js
- blocks-behaviors.js
- minimap.test.js
- sweepOsc
- noise.js
- rand
- frissons.js
- railing.js
- Vehicle.js
- t
- PotionFX
- harness.js
- beaconBeams.js
- voltite-machines.js
- spritePixels
- creatures-lot6d.test.js
- heldItem.js
- blockAnimations.js
- workbenchAnimations.js
- merveilles.js
- rgb
- treeFall.js
- TreeFalls
- asie.js
- Hud.js
- Menus.js
- NetherGenerator
- Simulation
- pages.yml
- keybinds.js
- PortalOpening
- world/fenetres.js
- fire.js
- vnoise
- balise.js
- enchantTable.js
- steps
- dynamite.test.js
- gameplay/fenetres.js
- weaponAnim.js
- hammerSmash.js
- Mannequins
- Blokara
- FugitiveGoal
- commerce.js
- trident.js
- particles.js
- frame
- PlayerView
- AchievementsView.js
- Achievements
- ioannaPortalOpening.js
- PoleSlideFX
- Options.js
- stationAnimations.js
- NetherGenerator.js
- filter
- EliseGenerator.js
- ioannaModels
- portal.js
- armorModel.js
- EnchantTables
- LightEngine
- ExplosionFX
- Quality.js
- illageois.js
- InventoryScreen.js
- Player
- PlayerView.js
- IoannaGenerator
- retintAll
- Weather
- flowerSprites.js
- TerrainMaterial.js
- texTile
- BubbleColumnFX
- package.json
- Weather.js
- CopperGolemGoal
- headPainter
- iconURL
- .updateActions
- EliseCity.js
- EliseGenerator
- BlockReader
- morts-vivants.js
- Experience
- DayCycle.js
- shellBoxes.js
- TerrainGenerator
- Blast.js
- mul
- BookScreen
- portalOpening.test.js
- ChunkWriter
- surroundings.js
- faune.js
- explosionFX.js
- mix
- commands.js
- .step
- Keybinds
- mannequins.js
- leashes.js
- rampesEscalier.js
- emitPower
- WeatherState
- WeaponFX
- steps
- glow
- Throwables
- explosiveTexture.js
- bardes.js
- .renderEnchant
- potionEffects.js
- WaterMaterial.js
- ItemEntity
- .constructor
- bowModel.js
- elise-ville.test.js
- LucineGoal
- ElytraFX
- MobArmorFX
- weatherSounds.js
- GoHomeGoal
- PostFX
- Chat
- FollowOwnerGoal
- FollowPartnerGoal
- LookAtPlayerGoal
- TemptGoal
- buildingTextures
- Atlas
- .cityColumn
- .landmarkColumn
- .update
- explosives.js
- .update
- hexRgb
- ParticlePool
- .updateTarget
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `withState()` - 146 edges
2. `noise()` - 143 edges
3. `BLOCK_DEFS` - 136 edges
4. `bindSoundEvents()` - 133 edges
5. `EntityManager` - 133 edges
6. `envAD()` - 129 edges
7. `rgb()` - 129 edges
8. `ParticleSystem` - 129 edges
9. `getItem()` - 128 edges
10. `BLOCK` - 121 edges

## Surprising Connections (you probably didn't know these)
- `Faune marine` --references--> `StingGoal`  [INFERRED]
  README.md → src/entity/ai-inventees.js
- `Ελίζ : des raisons d'y aller` --references--> `FugitiveGoal`  [INFERRED]
  README.md → src/entity/ai.js
- `Faune réelle` --references--> `quadAnimal()`  [INFERRED]
  README.md → src/entity/models.js
- `Dragons` --references--> `dragonModel()`  [INFERRED]
  README.md → src/entity/models.js
- `Ελίζ : des raisons d'y aller` --references--> `BossGoal`  [INFERRED]
  README.md → src/entity/ai.js

## Import Cycles
- None detected.

## Communities (191 total, 34 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (71): Ελίζ : des raisons d'y aller, airBox(), BarterGoal, BossGoal, BreedGoal, CounselGoal, EatGrassGoal, floorBelow() (+63 more)

### Community 1 - "blocks.js"
Cohesion: 0.04
Nodes (81): stationOf(), bindBlockAnimations(), meshOne(), meshOne(), buildTreeMesh(), createWaterMaterial(), meshOne(), collisionBoxes() (+73 more)

### Community 2 - "getItem"
Cohesion: 0.03
Nodes (92): canSaddle(), VERDICT, events, listeners, canLeash(), consume(), creative(), LEASH_BREAK (+84 more)

### Community 3 - "behaviors.js"
Cohesion: 0.03
Nodes (94): blockDrops(), addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea() (+86 more)

### Community 4 - "synth.js"
Cohesion: 0.08
Nodes (112): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+104 more)

### Community 5 - "audio.test.js"
Cohesion: 0.03
Nodes (50): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+42 more)

### Community 6 - "EntityManager"
Cohesion: 0.04
Nodes (26): findGround(), carryItems(), setAbsorbed(), sulfurKind(), directionText(), EntityManager, rayBox(), rollBarter() (+18 more)

### Community 7 - "main.js"
Cohesion: 0.02
Nodes (93): removeAchievements(), achievements, achToast, bannerCloth, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+85 more)

### Community 8 - "mesher.js"
Cohesion: 0.03
Nodes (98): PATTERN, texRoleVariant(), AO_LEVELS, aoTmp, at(), AXIS, BARREL_AXIS, BEACON_CORE_VARIANT (+90 more)

### Community 9 - "items/icons.js"
Cohesion: 0.04
Nodes (94): AWN, badgeRows(), BARK, beaconCorePixel(), BEET_LEAF, BEET_LEAF_L, BEET_RED, BEET_RIB (+86 more)

### Community 10 - "EntityManager.js"
Cohesion: 0.04
Nodes (80): TICK, canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, AMBIENT_CAP (+72 more)

### Community 11 - "three"
Cohesion: 0.05
Nodes (67): three, LASER_CHARGE, BARTER, COUNSEL, LOOT, rollLoot(), animateModel(), buildModel() (+59 more)

### Community 12 - "Player.js"
Cohesion: 0.04
Nodes (62): BOOST_SECONDS, canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS (+54 more)

### Community 13 - "blockIndex"
Cohesion: 0.06
Nodes (40): CONTAINER_TYPES, setMachineBlockEntities(), useBlock(), BASES, isSolid(), Chunk, makeMesh(), blockIndex() (+32 more)

### Community 14 - "crafting.js"
Cohesion: 0.03
Nodes (38): findItem(), runCommand(), breakTime(), canHarvest(), findRecipe(), fuelValue(), loot, matches() (+30 more)

### Community 15 - "TrialFX"
Cohesion: 0.05
Nodes (33): MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS (+25 more)

### Community 16 - "introWater.js"
Cohesion: 0.05
Nodes (37): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+29 more)

### Community 18 - "survie.test.js"
Cohesion: 0.05
Nodes (48): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), compatible(), countBookshelves(), enchantLevel() (+40 more)

### Community 19 - "potions-lot10.test.js"
Cohesion: 0.05
Nodes (45): BlockEntities, BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp() (+37 more)

### Community 20 - "bannerPatterns.js"
Cohesion: 0.05
Nodes (46): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), BASIC_PATTERNS, composeBanner(), DYE_HEX (+38 more)

### Community 21 - "WorldStorage.js"
Cohesion: 0.06
Nodes (35): dumpWorlds(), req(), decode(), rleDecode(), rleDecode8(), rleEncode(), downloadSaves(), idb() (+27 more)

### Community 22 - "fonctionnels.js"
Cohesion: 0.04
Nodes (47): smeltResult(), addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop() (+39 more)

### Community 23 - "TerrainGenerator.js"
Cohesion: 0.05
Nodes (60): BIOME_NAMES_FR, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves() (+52 more)

### Community 24 - "blockTextures.js"
Cohesion: 0.08
Nodes (59): alphaCache, baleEnd(), baleSide(), bee(), BUILDING, cache, clamp01(), comb() (+51 more)

### Community 25 - "structures/index.js"
Cohesion: 0.07
Nodes (55): B, mulberry32(), int(), LOOSE, regionSeed(), planTrialHall(), TRIAL_REGION, TRIAL_SPAWNS (+47 more)

### Community 26 - "ai-profondeurs.js"
Cohesion: 0.04
Nodes (21): ChaseGoal, ExplodeGoal, heightOf(), ConjureGoal, VexGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN (+13 more)

### Community 27 - "trees.js"
Cohesion: 0.08
Nodes (51): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), isSoil(), placeTrees() (+43 more)

### Community 28 - "blockReader.js"
Cohesion: 0.05
Nodes (33): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, blockTop(), DIRS4 (+25 more)

### Community 29 - "blocs.test.js"
Cohesion: 0.06
Nodes (39): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+31 more)

### Community 30 - "Mob"
Cohesion: 0.06
Nodes (6): GoalSelector, disposeGear(), Mob, sizesOf(), validVariant(), wearsGold()

### Community 31 - "passage.js"
Cohesion: 0.07
Nodes (32): CRYSTAL, CRYSTAL_BASES, def(), ELISE_BAR, EYE, eyeTarget(), freeAround(), FRUIT_RANGE (+24 more)

### Community 32 - "voltite.js"
Cohesion: 0.08
Nodes (47): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+39 more)

### Community 33 - "withState"
Cohesion: 0.07
Nodes (38): SHEEP_COLORS, EXPLORE_NAMES, isShearable(), defaultMob(), DUNGEON_MOBS, freeSpot(), h(), key() (+30 more)

### Community 34 - "chestAnimations.js"
Cohesion: 0.07
Nodes (25): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+17 more)

### Community 35 - "StationAnimations"
Cohesion: 0.11
Nodes (7): animatedStation(), boxesOf(), center(), ease(), StationAnimations, stationFrame(), hammerAngle()

### Community 36 - "InventoryScreen"
Cohesion: 0.11
Nodes (10): sameExtra(), stackExtra(), fitsSlot(), beaconPyramid(), InventoryScreen, keepContents(), loadList(), same() (+2 more)

### Community 37 - "models.js"
Cohesion: 0.06
Nodes (42): Dragons, animateIoanna(), animateHorse(), AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS (+34 more)

### Community 38 - "IoannaFX"
Cohesion: 0.14
Nodes (15): BEAM_STEP, bindIoannaFX(), FALL_TIME, hexRgb(), IoannaFX, keyColors(), rnd(), cache (+7 more)

### Community 39 - "fenetresAnimations.js"
Cohesion: 0.08
Nodes (20): bindFenetreAnimations(), CLOSE_SPRING, doorKind(), easeInOut(), FenetreAnimations, geometryFrom(), glint(), glintMaterial() (+12 more)

### Community 40 - "buildHeldItem"
Cohesion: 0.10
Nodes (24): warmModelTypes(), buildHeldItem(), disposeHeldItem(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted() (+16 more)

### Community 41 - "ioanna.test.js"
Cohesion: 0.07
Nodes (35): IOANNA_SPAWNS, IOANNA_TYPES, EX_LESSONS, FILLED, filledSocles(), placeKey(), resetIoanna(), say() (+27 more)

### Community 42 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 43 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 44 - "sweepOsc"
Cohesion: 0.11
Nodes (38): breathSound(), creepStepsSound(), curves, distantScreamSound(), distortion(), echo(), fearHeartSound(), scratchSound() (+30 more)

### Community 45 - "noise.js"
Cohesion: 0.15
Nodes (34): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+26 more)

### Community 46 - "rand"
Cohesion: 0.12
Nodes (33): Ambience, BIG_FIRE, birdSong(), bloopSound(), bubblesSound(), caveWhisper(), columnSound(), cricketSound() (+25 more)

### Community 47 - "frissons.js"
Cohesion: 0.12
Nodes (26): sampleFace(), BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf() (+18 more)

### Community 48 - "railing.js"
Cohesion: 0.09
Nodes (34): texSetOf(), pushRailing(), pushRailingBoxes(), railingFaceVariant(), canonicalParts(), cellEdges(), CF, CF_DIRS (+26 more)

### Community 49 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 50 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 51 - "PotionFX"
Cohesion: 0.14
Nodes (12): bindPotionFX(), DROP, ease(), glyphCubes(), hexRgb(), HOURGLASS, PAL, PotionFX (+4 more)

### Community 52 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 53 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 54 - "voltite-machines.js"
Cohesion: 0.08
Nodes (31): lookFacing(), toward(), toward(), lookFacing6(), axisOf(), comparatorOutput(), def(), dispense() (+23 more)

### Community 55 - "spritePixels"
Cohesion: 0.20
Nodes (29): beetSprite(), blades(), blob(), carrotFrond(), carrotSprite(), cropSprite(), curve(), drawRail() (+21 more)

### Community 56 - "creatures-lot6d.test.js"
Cohesion: 0.09
Nodes (32): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+24 more)

### Community 57 - "heldItem.js"
Cohesion: 0.08
Nodes (32): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildTerrainBlock(), faceTexture() (+24 more)

### Community 58 - "blockAnimations.js"
Cohesion: 0.11
Nodes (15): animatable(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key(), LAND_TIME (+7 more)

### Community 59 - "workbenchAnimations.js"
Cohesion: 0.10
Nodes (16): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes(), hammerFrame() (+8 more)

### Community 60 - "merveilles.js"
Cohesion: 0.08
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 61 - "rgb"
Cohesion: 0.10
Nodes (34): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+26 more)

### Community 62 - "treeFall.js"
Cohesion: 0.09
Nodes (27): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+19 more)

### Community 63 - "TreeFalls"
Cohesion: 0.15
Nodes (6): getTerrainMaterial(), octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 64 - "asie.js"
Cohesion: 0.09
Nodes (29): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+21 more)

### Community 65 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 66 - "Menus.js"
Cohesion: 0.11
Nodes (19): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+11 more)

### Community 67 - "NetherGenerator"
Cohesion: 0.13
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 68 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 69 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 70 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 71 - "PortalOpening"
Cohesion: 0.17
Nodes (6): clamp01(), easeOutBack(), phase(), PortalOpening, rnd(), smooth()

### Community 72 - "world/fenetres.js"
Cohesion: 0.14
Nodes (29): blindBoxes(), blindKind(), clamp01(), CURTAIN_FABRICS, curtainBoxes(), fenetreConn(), fenetrePart(), inCell() (+21 more)

### Community 73 - "fire.js"
Cohesion: 0.14
Nodes (24): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+16 more)

### Community 74 - "vnoise"
Cohesion: 0.09
Nodes (29): arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cochon(), cochonGarrigue(), cochonLaineux() (+21 more)

### Community 75 - "balise.js"
Cohesion: 0.12
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 76 - "enchantTable.js"
Cohesion: 0.16
Nodes (26): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+18 more)

### Community 77 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 78 - "dynamite.test.js"
Cohesion: 0.10
Nodes (12): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), PrimedDynamite (+4 more)

### Community 79 - "gameplay/fenetres.js"
Cohesion: 0.13
Nodes (24): rot(), B(), def(), fenetreGroup(), one(), placeCurtain(), placeSill(), rot() (+16 more)

### Community 80 - "weaponAnim.js"
Cohesion: 0.14
Nodes (19): ease(), CAM, COMBO_WINDOW, drawCurve(), FP, holdTremble(), IMPACT_T, impactTime() (+11 more)

### Community 81 - "hammerSmash.js"
Cohesion: 0.12
Nodes (14): bindHammerSmashes(), ECHO_TIME, FLASH_TIME, HammerSmashes, MAX_SMASHES, METAL_TIERS, RIPPLE, rnd() (+6 more)

### Community 82 - "Mannequins"
Cohesion: 0.18
Nodes (4): isMannequin(), Mannequins, mix(), rnd()

### Community 83 - "Blokara"
Cohesion: 0.08
Nodes (25): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+17 more)

### Community 84 - "FugitiveGoal"
Cohesion: 0.11
Nodes (4): AvoidPlayerGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 85 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 86 - "trident.js"
Cohesion: 0.13
Nodes (20): attachModel(), canChannel(), canRiptide(), CHANNEL_DAMAGE, CHARGE_MIN, FORWARD, isAquatic(), recallTridents() (+12 more)

### Community 87 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 88 - "frame"
Cohesion: 0.09
Nodes (12): frame(), openWorld(), quitToTitle(), save(), showLoading(), startWorld(), title, travel() (+4 more)

### Community 89 - "PlayerView"
Cohesion: 0.16
Nodes (6): tintArmor(), isRummaged(), PlayerView, rummageGrab(), smooth(), releaseFollow()

### Community 90 - "AchievementsView.js"
Cohesion: 0.16
Nodes (14): achievementsHtml(), AchievementToast, bricks(), cardHtml(), dateFmt(), easeOut(), escapeHtml(), fmt() (+6 more)

### Community 91 - "Achievements"
Cohesion: 0.13
Nodes (9): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), bus() (+1 more)

### Community 92 - "ioannaPortalOpening.js"
Cohesion: 0.20
Nodes (10): clamp01(), floorRingOrder(), igniteTime(), IOANNA_HIT_STOP, IoannaOpening, ORB_COLORS, orbPosition(), phase() (+2 more)

### Community 93 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 94 - "Options.js"
Cohesion: 0.15
Nodes (10): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+2 more)

### Community 95 - "stationAnimations.js"
Cohesion: 0.11
Nodes (21): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+13 more)

### Community 96 - "NetherGenerator.js"
Cohesion: 0.11
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 97 - "filter"
Cohesion: 0.17
Nodes (21): blindLandSound(), blindSound(), curtainSound(), doorShutSound(), doorSlideSound(), doorSoftCloseSound(), doorSwingSound(), ping() (+13 more)

### Community 98 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 100 - "portal.js"
Cohesion: 0.18
Nodes (22): buildFloorPortal(), buildPortal(), buildPortalInner(), fillFloor(), fillFrame(), findFloorFrameFromBlock(), findFrame(), findNearbyPortal() (+14 more)

### Community 101 - "armorModel.js"
Cohesion: 0.13
Nodes (16): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+8 more)

### Community 102 - "EnchantTables"
Cohesion: 0.16
Nodes (6): clamp01(), easeOut(), EnchantTables, rnd(), shelfPositions(), rune()

### Community 104 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 105 - "ExplosionFX"
Cohesion: 0.13
Nodes (5): Effects, SHAPES, texture(), textures, ExplosionFX

### Community 106 - "Quality.js"
Cohesion: 0.17
Nodes (14): setFireSpread(), applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex() (+6 more)

### Community 107 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 108 - "InventoryScreen.js"
Cohesion: 0.19
Nodes (18): FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut() (+10 more)

### Community 110 - "PlayerView.js"
Cohesion: 0.09
Nodes (21): _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1, GRIP_AT, GRIP_ROT (+13 more)

### Community 111 - "IoannaGenerator"
Cohesion: 0.20
Nodes (4): B(), biomeAngle(), IoannaGenerator, SHRINE_MAT()

### Community 112 - "retintAll"
Cohesion: 0.14
Nodes (21): araignee(), araignee_venimeuse(), bump(), cheval(), cheval_squelette(), cheval_zombie(), dromadaire(), dromadaire_momie() (+13 more)

### Community 114 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 115 - "TerrainMaterial.js"
Cohesion: 0.13
Nodes (19): createSpriteAtlas(), createTerrainMaterial(), LOG_WOOD_COUNT, LOG_WOOD_LIST, PATTERN_DEFINES, weatherUniforms(), TEX_DRAWS, TEX_ROLES (+11 more)

### Community 116 - "texTile"
Cohesion: 0.15
Nodes (12): fenetrePixel(), createBlockTexAtlas(), lum(), rng(), texAlpha(), texAtlasPixels(), texAtlasSize(), texPixel() (+4 more)

### Community 117 - "BubbleColumnFX"
Cohesion: 0.27
Nodes (7): BubbleColumnFX, helix(), riseSpeed(), rnd(), SAND, sign(), SOUL

### Community 118 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 119 - "Weather.js"
Cohesion: 0.18
Nodes (13): SOUND_SPEED, DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE, SNOWY, WEATHER_STATES (+5 more)

### Community 120 - "CopperGolemGoal"
Cohesion: 0.16
Nodes (6): chestsAround(), CopperGolemGoal, insertInto(), isCopperChest(), isTargetChest(), roomFor()

### Community 121 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 122 - "iconURL"
Cohesion: 0.22
Nodes (11): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL() (+3 more)

### Community 124 - "EliseCity.js"
Cohesion: 0.19
Nodes (18): AWNINGS, blockColumn(), boxColumn(), courtyard(), FACADES, FLOWERS, GLASS, haussBuilding() (+10 more)

### Community 127 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 128 - "Experience"
Cohesion: 0.18
Nodes (4): Experience, newSeed(), pointsToNext(), totalForLevel()

### Community 129 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 130 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 131 - "TerrainGenerator"
Cohesion: 0.16
Nodes (5): smooth(), spline(), TerrainGenerator, generator(), chunk()

### Community 132 - "Blast.js"
Cohesion: 0.22
Nodes (9): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+1 more)

### Community 133 - "mul"
Cohesion: 0.13
Nodes (17): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+9 more)

### Community 134 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 135 - "portalOpening.test.js"
Cohesion: 0.15
Nodes (12): PORTAL_TYPES, setPortalOpener(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), ignitionDistances(), planeDistance() (+4 more)

### Community 137 - "surroundings.js"
Cohesion: 0.16
Nodes (11): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_CONDUITS, MAX_FIRES, MAX_FURNACES, MAX_HIVES (+3 more)

### Community 138 - "faune.js"
Cohesion: 0.17
Nodes (14): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+6 more)

### Community 139 - "explosionFX.js"
Cohesion: 0.19
Nodes (13): cubeDir(), dustRing(), FIRE_RAMP, fireball(), KIND, MAX_VOXELS, mushroom(), pick() (+5 more)

### Community 140 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 141 - "commands.js"
Cohesion: 0.14
Nodes (13): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, LOCATE, LOCATE_NAMES (+5 more)

### Community 144 - "mannequins.js"
Cohesion: 0.16
Nodes (12): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), OAK, OAK_DARK (+4 more)

### Community 146 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 147 - "rampesEscalier.js"
Cohesion: 0.31
Nodes (13): B(), def(), faceName(), free(), isSlopeStair(), lateral(), lateralEdges(), nearestEdge() (+5 more)

### Community 148 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 149 - "WeatherState"
Cohesion: 0.15
Nodes (3): WeatherState, Bolt, createPrecipLayer()

### Community 151 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 152 - "glow"
Cohesion: 0.18
Nodes (13): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+5 more)

### Community 153 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 154 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 155 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 156 - ".renderEnchant"
Cohesion: 0.27
Nodes (9): bookCost(), describeEnchants(), enchantLabel(), build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng() (+1 more)

### Community 157 - "potionEffects.js"
Cohesion: 0.23
Nodes (11): deathEffect(), DONE, GUST, gust(), OOZE, ooze(), PENDING, tickPotionEffects() (+3 more)

### Community 158 - "WaterMaterial.js"
Cohesion: 0.23
Nodes (4): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky

### Community 159 - "ItemEntity"
Cohesion: 0.25
Nodes (3): ItemEntity, round2(), tintHeldItem()

### Community 161 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 162 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 166 - "weatherSounds.js"
Cohesion: 0.36
Nodes (4): patterBuffer(), smooth(), thunderSound(), WeatherAudio

### Community 168 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 175 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 177 - ".cityColumn"
Cohesion: 0.33
Nodes (5): districtOf(), floorDiv(), isBoulevard(), streetColumn(), plotsOf()

### Community 179 - ".update"
Cohesion: 0.40
Nodes (3): fireColor(), lerp(), voxelScale()

### Community 180 - "explosives.js"
Cohesion: 0.33
Nodes (4): CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, rayGrid()

### Community 181 - ".update"
Cohesion: 0.33
Nodes (3): approach(), clamp01(), run()

### Community 184 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1856 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `Mob.js`, `getItem`, `behaviors.js`, `Blast.js`, `audio.test.js`, `shellBoxes.js`, `portalOpening.test.js`, `mesher.js`, `items/icons.js`, `EntityManager.js`, `Player.js`, `blockIndex`, `crafting.js`, `TrialFX`, `mannequins.js`, `survie.test.js`, `potions-lot10.test.js`, `rampesEscalier.js`, `bannerPatterns.js`, `fonctionnels.js`, `WorldStorage.js`, `blockTextures.js`, `TerrainGenerator.js`, `structures/index.js`, `trees.js`, `blockReader.js`, `blocs.test.js`, `passage.js`, `voltite.js`, `withState`, `chestAnimations.js`, `models.js`, `IoannaFX`, `fenetresAnimations.js`, `ioanna.test.js`, `blocks-behaviors.js`, `minimap.test.js`, `sweepOsc`, `noise.js`, `railing.js`, `Vehicle.js`, `t`, `voltite-machines.js`, `creatures-lot6d.test.js`, `heldItem.js`, `blockAnimations.js`, `workbenchAnimations.js`, `merveilles.js`, `treeFall.js`, `fire.js`, `balise.js`, `dynamite.test.js`, `gameplay/fenetres.js`, `hammerSmash.js`, `particles.js`, `Achievements`, `PoleSlideFX`, `stationAnimations.js`, `NetherGenerator.js`, `portal.js`, `illageois.js`, `InventoryScreen.js`, `PlayerView.js`, `TerrainMaterial.js`, `Weather.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 130 inferred relationships involving `bindSoundEvents()` (e.g. with `blindLandSound()` and `blindSound()`) actually correct?**
  _`bindSoundEvents()` has 130 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.015049800359791145 - nodes in this community are weakly interconnected._
- **Why does `three` connect `three` to `Mob.js`, `DayCycle.js`, `getItem`, `shellBoxes.js`, `blocks.js`, `audio.test.js`, `main.js`, `portalOpening.test.js`, `EntityManager.js`, `explosionFX.js`, `Player.js`, `crafting.js`, `TrialFX`, `mannequins.js`, `survie.test.js`, `leashes.js`, `bannerPatterns.js`, `potions-lot10.test.js`, `blockReader.js`, `blocs.test.js`, `WaterMaterial.js`, `passage.js`, `bowModel.js`, `chestAnimations.js`, `models.js`, `IoannaFX`, `fenetresAnimations.js`, `buildHeldItem`, `PostFX`, `ioanna.test.js`, `sweepOsc`, `frissons.js`, `PotionFX`, `harness.js`, `beaconBeams.js`, `creatures-lot6d.test.js`, `heldItem.js`, `workbenchAnimations.js`, `treeFall.js`, `enchantTable.js`, `dynamite.test.js`, `hammerSmash.js`, `trident.js`, `particles.js`, `ioannaPortalOpening.js`, `PoleSlideFX`, `stationAnimations.js`, `armorModel.js`, `ExplosionFX`, `PlayerView.js`, `TerrainMaterial.js`, `package.json`, `Weather.js`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03984674329501916 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `Mob.js`, `getItem`, `behaviors.js`, `Blast.js`, `audio.test.js`, `main.js`, `mesher.js`, `portalOpening.test.js`, `EntityManager.js`, `three`, `Player.js`, `blockIndex`, `crafting.js`, `survie.test.js`, `rampesEscalier.js`, `potions-lot10.test.js`, `TerrainGenerator.js`, `structures/index.js`, `trees.js`, `blockReader.js`, `blocs.test.js`, `potionEffects.js`, `passage.js`, `voltite.js`, `withState`, `elise-ville.test.js`, `ioanna.test.js`, `blocks-behaviors.js`, `minimap.test.js`, `noise.js`, `voltite-machines.js`, `creatures-lot6d.test.js`, `merveilles.js`, `treeFall.js`, `asie.js`, `fire.js`, `enchantTable.js`, `dynamite.test.js`, `Achievements`, `NetherGenerator.js`, `EliseGenerator.js`, `portal.js`, `illageois.js`, `Weather.js`, `EliseCity.js`, `morts-vivants.js`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._