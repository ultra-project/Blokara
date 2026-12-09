# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 342 files · ~752,404 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5389 nodes · 15452 edges · 186 communities (146 shown, 40 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 744 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `19c637a4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- EntityManager.js
- synth.js
- Player.js
- main.js
- audio.test.js
- mesher.js
- TerrainGenerator.js
- survie.test.js
- creatures-lot6e.test.js
- blocks.js
- BLOCK_DEFS
- ParticleSystem
- buildGoals
- getItem
- ai-profondeurs.js
- portalOpening.js
- items/icons.js
- stationAnimations.js
- behaviors.js
- blockIndex
- structures/index.js
- chestAnimations.js
- voltite.js
- NetherGenerator.js
- simulation-hooks.js
- Mob
- AchievementsView.js
- InventoryScreen
- ai-merveilles.js
- voltite-machines.js
- ai-inventees.js
- explosionFX.js
- models.js
- blocks-behaviors.js
- EntityManager
- stations.js
- mannequins.js
- minimap.test.js
- workbenchAnimations.js
- withState
- StationAnimations
- Player
- citadelle.js
- rand
- vnoise
- Menus.js
- introWater.js
- trees.js
- harness.js
- rgb
- events.js
- beaconBeams.js
- merveilles.js
- Hud.js
- t
- trident.js
- TreeFalls
- Mob.js
- Simulation
- pages.yml
- keybinds.js
- EliseGenerator
- biomes.test.js
- weather.test.js
- balise.js
- Weather
- steps
- findGround
- nature.test.js
- PlayerView
- Vehicle
- explosifs.test.js
- commands.js
- commerce.js
- creatures-lot6d.test.js
- patternIcons.js
- Blokara
- enchanting.js
- Options.js
- DayCycle.js
- PoleSlideFX
- PlayerView.js
- EnchantTables
- EliseGenerator.js
- fonctionnels.js
- EliseCity.js
- LightEngine
- FugitiveGoal
- mul
- abattage.js
- illageois.js
- balise.test.js
- BlockAnimations
- music.js
- attelage.js
- .damage
- InventoryScreen.js
- flowerSprites.js
- AvatarPreview.js
- treeFall.js
- blockTextures.js
- fire.js
- WeaponFX
- Quality.js
- enchantTable.js
- package.json
- headPainter
- mobilier.js
- Blast.js
- .tick
- gameplay/vegetation.js
- morts-vivants.js
- armorModel.js
- spritePixels
- weaponAnim.js
- shellBoxes.js
- tridentModel.js
- BlockReader
- blockAnimations.test.js
- blockDecor.js
- ChunkWriter
- ItemPreview.js
- Experience
- Vitals
- bardes.js
- mix
- rampes.js
- Keybinds
- surroundings.js
- itemName
- WorldStorage
- BannerCloth
- ramp
- steps
- .interact
- faune.js
- elytres.js
- .constructor
- Throwables
- explosiveTexture.js
- WaterMaterial.js
- glow
- elise-ville.test.js
- TerrainMaterial.js
- Tile
- Fireball
- bowModel.js
- weatherSounds.js
- FletriGoal
- Arrow
- PrimedDynamite
- ItemEntity
- ElytraFX
- MobArmorFX
- hex
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- PostFX
- ItemPreview
- SignEditor
- seeds
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- NameTagEditor
- drawStationIcon
- Spring
- StriderGoal
- Atlas
- hexRgb
- ParticlePool
- .updateTarget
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
7. `getItem()` - 116 edges
8. `BLOCK_DEFS` - 116 edges
9. `rnd()` - 111 edges
10. `envAD()` - 109 edges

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

## Communities (186 total, 40 thin omitted)

### Community 0 - "EntityManager.js"
Cohesion: 0.03
Nodes (122): FUGITIVE_REST, FUGITIVE_RUN, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, DIRS4, IS_LAVA (+114 more)

### Community 1 - "synth.js"
Cohesion: 0.08
Nodes (133): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+125 more)

### Community 2 - "Player.js"
Cohesion: 0.04
Nodes (59): three, findRecipe(), trim(), BOOK_PAGES, cleanPages(), PAGE_CHARS, saveDraft(), signBook() (+51 more)

### Community 3 - "main.js"
Cohesion: 0.02
Nodes (99): removeAchievements(), findNearbyPortal(), findPortalSite(), portalTypeOf(), achievements, achToast, bannerCloth, beaconBeams (+91 more)

### Community 4 - "audio.test.js"
Cohesion: 0.04
Nodes (42): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+34 more)

### Community 5 - "mesher.js"
Cohesion: 0.03
Nodes (93): rot(), BLOCK_COUNT, PATTERN, texVariant(), LAVA_FALLING, WATER_FALLING, BURN, CATCH (+85 more)

### Community 6 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (71): B, BIOME_NAMES_FR, BIOMES, isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE (+63 more)

### Community 7 - "survie.test.js"
Cohesion: 0.04
Nodes (61): COUNSEL, SHEEP_COLORS, isShearable(), LOOT_BLOCKS, armorEnchantReduction(), bonusDamage(), ENCHANTMENTS, miningMultiplier() (+53 more)

### Community 8 - "creatures-lot6e.test.js"
Cohesion: 0.05
Nodes (61): canSaddle(), BARTER, LOOT, rollBarter(), rollLoot(), animateModel(), buildModel(), disposeModel() (+53 more)

### Community 9 - "blocks.js"
Cohesion: 0.04
Nodes (57): CONTAINER_TYPES, currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater() (+49 more)

### Community 10 - "BLOCK_DEFS"
Cohesion: 0.07
Nodes (48): IS_WATER, STOPS, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk() (+40 more)

### Community 12 - "buildGoals"
Cohesion: 0.03
Nodes (14): BarterGoal, BreedGoal, CounselGoal, FollowParentGoal, Goal, IdleLookGoal, LaserGoal, LurkGoal (+6 more)

### Community 13 - "getItem"
Cohesion: 0.05
Nodes (26): BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), takeFurnaceXp(), tickFurnace() (+18 more)

### Community 14 - "ai-profondeurs.js"
Cohesion: 0.04
Nodes (24): ChaseGoal, ExplodeGoal, CAST_TICKS, ConjureGoal, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, VexGoal (+16 more)

### Community 15 - "portalOpening.js"
Cohesion: 0.08
Nodes (33): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+25 more)

### Community 16 - "items/icons.js"
Cohesion: 0.07
Nodes (58): MASKS_OBJETS, SHERD_MOTIFS, BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS() (+50 more)

### Community 17 - "stationAnimations.js"
Cohesion: 0.06
Nodes (46): stationOf(), iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem() (+38 more)

### Community 18 - "behaviors.js"
Cohesion: 0.05
Nodes (46): isMoist(), blockBroken(), breaks, collisionBoxes(), collisionCache, hasRandomTick(), lookup(), neighborChanged() (+38 more)

### Community 19 - "blockIndex"
Cohesion: 0.09
Nodes (21): setMachineBlockEntities(), isSolid(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), equalBytes() (+13 more)

### Community 20 - "structures/index.js"
Cohesion: 0.08
Nodes (48): GRAD3, mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, SURFACE_KINDS (+40 more)

### Community 21 - "chestAnimations.js"
Cohesion: 0.07
Nodes (30): getTerrainMaterial(), tintHeldItem(), animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), buffer(), CHEST_DISTANCE (+22 more)

### Community 22 - "voltite.js"
Cohesion: 0.08
Nodes (53): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+45 more)

### Community 23 - "NetherGenerator.js"
Cohesion: 0.07
Nodes (17): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+9 more)

### Community 24 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (40): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+32 more)

### Community 25 - "Mob"
Cohesion: 0.07
Nodes (5): sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, wearsGold()

### Community 26 - "AchievementsView.js"
Cohesion: 0.08
Nodes (21): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, Achievements, blockKey(), HAVE, isHostile(), achievementsHtml() (+13 more)

### Community 27 - "InventoryScreen"
Cohesion: 0.11
Nodes (11): countBookshelves(), maxStack(), sameExtra(), stackExtra(), beaconPyramid(), InventoryScreen, keepContents(), loadList() (+3 more)

### Community 28 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (24): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CloudGoal, CopperGolemGoal, FLETRI_BIRTH_POWER (+16 more)

### Community 29 - "voltite-machines.js"
Cohesion: 0.08
Nodes (40): addToCampfire(), attachSide(), conductorPower(), emitPower(), isConductor(), axisOf(), blockEntities(), comparatorOutput() (+32 more)

### Community 30 - "ai-inventees.js"
Cohesion: 0.07
Nodes (10): airBox(), floorBelow(), HoverGoal, carryItems(), LucineGoal, offset(), StingGoal, SwoopGoal (+2 more)

### Community 31 - "explosionFX.js"
Cohesion: 0.08
Nodes (20): Effects, SHAPES, texture(), textures, cubeDir(), dustRing(), ExplosionFX, FIRE_RAMP (+12 more)

### Community 32 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 33 - "blocks-behaviors.js"
Cohesion: 0.08
Nodes (37): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+29 more)

### Community 34 - "EntityManager"
Cohesion: 0.07
Nodes (8): EntityManager, rayBox(), makeManager(), makeManager(), makeManager(), makeManager(), makeManager(), makeManager()

### Community 35 - "stations.js"
Cohesion: 0.08
Nodes (35): matches(), shapedMatch(), ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), dyeOf() (+27 more)

### Community 36 - "mannequins.js"
Cohesion: 0.10
Nodes (16): bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin(), Mannequins (+8 more)

### Community 37 - "minimap.test.js"
Cohesion: 0.09
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 38 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (20): _axis, buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes(), hammerFrame() (+12 more)

### Community 39 - "withState"
Cohesion: 0.08
Nodes (36): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+28 more)

### Community 40 - "StationAnimations"
Cohesion: 0.14
Nodes (3): animatedStation(), ease(), StationAnimations

### Community 41 - "Player"
Cohesion: 0.09
Nodes (3): doubleChest(), Player, pointInBoxes()

### Community 42 - "citadelle.js"
Cohesion: 0.16
Nodes (33): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+25 more)

### Community 43 - "rand"
Cohesion: 0.13
Nodes (31): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+23 more)

### Community 44 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 45 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 46 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 47 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 48 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 49 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 50 - "events.js"
Cohesion: 0.08
Nodes (21): events, listeners, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), dressMannequin(), lowerOf() (+13 more)

### Community 51 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 52 - "merveilles.js"
Cohesion: 0.09
Nodes (31): guardSpot(), BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6, findWitherFrame(), freezeGolem() (+23 more)

### Community 53 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 54 - "t"
Cohesion: 0.12
Nodes (14): LEVEL_KEYS, TITLE_CHARS, blockName(), t(), debugLines(), BookScreen, leatherTexture(), paperTexture() (+6 more)

### Community 55 - "trident.js"
Cohesion: 0.11
Nodes (26): enchantLevel(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), attachModel(), canChannel() (+18 more)

### Community 56 - "TreeFalls"
Cohesion: 0.15
Nodes (5): octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 57 - "Mob.js"
Cohesion: 0.09
Nodes (20): GoalSelector, blockTop(), Body, COLD_TINT, CURE_TINT, FIRE_TINT, FLAME_GEO, FLAME_MAT_A (+12 more)

### Community 58 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 59 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 60 - "keybinds.js"
Cohesion: 0.12
Nodes (12): ACTIONS, BY_ID, defaultBindings(), keybinds, load(), NAMES, RESERVED, createRoot() (+4 more)

### Community 61 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 62 - "biomes.test.js"
Cohesion: 0.09
Nodes (18): SEA_LEVEL, LEAVES, LOGS, LOOT_TABLES, STRUCTURE_CHESTS, generator(), gens, at() (+10 more)

### Community 63 - "weather.test.js"
Cohesion: 0.10
Nodes (15): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, PRECIP, SNOW_LINE, SNOW_TEMPERATURE (+7 more)

### Community 64 - "balise.js"
Cohesion: 0.13
Nodes (26): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+18 more)

### Community 65 - "Weather"
Cohesion: 0.12
Nodes (4): precipitationFor(), Bolt, createPrecipLayer(), Weather

### Community 66 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 68 - "nature.test.js"
Cohesion: 0.11
Nodes (20): berryHarvest(), igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), findSquare(), growSapling(), hasRoom() (+12 more)

### Community 69 - "PlayerView"
Cohesion: 0.17
Nodes (8): tintArmor(), ease(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow(), stringVibration()

### Community 70 - "Vehicle"
Cohesion: 0.11
Nodes (6): clamp(), railExits(), railHeight(), railUp(), Vehicle, wrap()

### Community 71 - "explosifs.test.js"
Cohesion: 0.12
Nodes (18): CREATIVE_EXPLOSIVES, EXPLOSIVE_BLOCKS, EXPLOSIVES, CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook() (+10 more)

### Community 72 - "commands.js"
Cohesion: 0.11
Nodes (16): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+8 more)

### Community 73 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 74 - "creatures-lot6d.test.js"
Cohesion: 0.13
Nodes (24): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, clearShots(), crumble(), LEVITATION_SECONDS, MITE_CHANCE (+16 more)

### Community 75 - "patternIcons.js"
Cohesion: 0.18
Nodes (22): trimAt(), bannerSig(), composeBanner(), hexRGB(), patternAt(), iconCanvas(), iconURL(), drawBannerIcon() (+14 more)

### Community 76 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 77 - "enchanting.js"
Cohesion: 0.16
Nodes (21): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+13 more)

### Community 78 - "Options.js"
Cohesion: 0.13
Nodes (12): lang, LANGS, nav, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions() (+4 more)

### Community 79 - "DayCycle.js"
Cohesion: 0.08
Nodes (12): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+4 more)

### Community 80 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 81 - "PlayerView.js"
Cohesion: 0.08
Nodes (23): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+15 more)

### Community 82 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 83 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 84 - "fonctionnels.js"
Cohesion: 0.11
Nodes (14): BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held(), heldItem() (+6 more)

### Community 86 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 87 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 88 - "FugitiveGoal"
Cohesion: 0.12
Nodes (5): Élise : des raisons d'y aller, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 89 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 90 - "abattage.js"
Cohesion: 0.14
Nodes (16): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+8 more)

### Community 91 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 92 - "balise.test.js"
Cohesion: 0.15
Nodes (17): BREW_SECONDS, BREWING, brewResult(), canBrew(), DRINK_TIME, EFFECT_INFO, hasteFactor(), INGREDIENTS (+9 more)

### Community 93 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 94 - "music.js"
Cohesion: 0.16
Nodes (20): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+12 more)

### Community 95 - "attelage.js"
Cohesion: 0.15
Nodes (16): ENTITY_TICKERS, canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK (+8 more)

### Community 97 - "InventoryScreen.js"
Cohesion: 0.19
Nodes (17): FUEL_BREWS, BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto(), isBundle(), plain(), takeOut() (+9 more)

### Community 98 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 99 - "AvatarPreview.js"
Cohesion: 0.16
Nodes (14): placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), removeGlint(), uniforms, updateGlint() (+6 more)

### Community 100 - "treeFall.js"
Cohesion: 0.13
Nodes (16): SHELL, COLORS, DEFAULT_CAPACITY, FLAG, SHAPE, buildTreeMesh(), CREAK_TIME, FELL_DISTANCE (+8 more)

### Community 101 - "blockTextures.js"
Cohesion: 0.11
Nodes (18): cache, clamp01(), CORAL_KEYS, coralTones, DEFS, HAY, lum(), REF (+10 more)

### Community 102 - "fire.js"
Cohesion: 0.21
Nodes (19): chainFuse(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+11 more)

### Community 103 - "WeaponFX"
Cohesion: 0.18
Nodes (7): thrown, bindWeaponFX(), FOAM, LOYAL, rnd(), STEEL, WeaponFX

### Community 104 - "Quality.js"
Cohesion: 0.19
Nodes (12): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+4 more)

### Community 105 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 106 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 107 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 108 - "mobilier.js"
Cohesion: 0.14
Nodes (16): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+8 more)

### Community 109 - "Blast.js"
Cohesion: 0.20
Nodes (10): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+2 more)

### Community 110 - ".tick"
Cohesion: 0.11
Nodes (10): run(), run(), run(), ticks(), run(), run(), run(), ticks() (+2 more)

### Community 111 - "gameplay/vegetation.js"
Cohesion: 0.14
Nodes (7): BlockEntities, AMETHYST_STAGES, boxes(), BUD_CHANCE, def(), registerPlacement(), OPPOSITE

### Community 112 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 113 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimPixels(), TRIMS, ARMOR_SLOTS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 114 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 115 - "weaponAnim.js"
Cohesion: 0.22
Nodes (15): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), SWING_KIND (+7 more)

### Community 116 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 117 - "tridentModel.js"
Cohesion: 0.12
Nodes (16): BRONZE, BRONZE_L, cache, LEATHER, LEATHER_L, material(), mix(), paintTexture() (+8 more)

### Community 119 - "blockAnimations.test.js"
Cohesion: 0.18
Nodes (14): bindBlockAnimations(), BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, LAND_TIME, MAX_FALLING, MAX_POPS (+6 more)

### Community 120 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 122 - "ItemPreview.js"
Cohesion: 0.23
Nodes (12): warmModelTypes(), guardShaders(), ready(), keep, lightStamp(), linked, linkProgram(), nextFrame() (+4 more)

### Community 123 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 124 - "Vitals"
Cohesion: 0.23
Nodes (3): Vitals, makePlayer(), player()

### Community 125 - "bardes.js"
Cohesion: 0.17
Nodes (11): ENTITY_RENDERERS, MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give() (+3 more)

### Community 126 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 127 - "rampes.js"
Cohesion: 0.16
Nodes (12): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+4 more)

### Community 130 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 131 - "itemName"
Cohesion: 0.32
Nodes (8): bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), escapeHtml(), itemName()

### Community 132 - "WorldStorage"
Cohesion: 0.23
Nodes (4): title, done(), req(), WorldStorage

### Community 134 - "ramp"
Cohesion: 0.30
Nodes (14): baleEnd(), baleSide(), deadCoral(), fbm(), fineRock(), hiveTop(), jelly(), marble() (+6 more)

### Community 135 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 137 - "faune.js"
Cohesion: 0.22
Nodes (12): climateOf(), biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose(), PUFF_HOLD (+4 more)

### Community 138 - "elytres.js"
Cohesion: 0.22
Nodes (9): canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS, wearElytra() (+1 more)

### Community 140 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 141 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 142 - "WaterMaterial.js"
Cohesion: 0.21
Nodes (5): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createWaterMaterial()

### Community 143 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 144 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 145 - "TerrainMaterial.js"
Cohesion: 0.23
Nodes (11): createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, weatherUniforms(), TEX_DRAWS, TEX_ROLES, TEX_VARIANT (+3 more)

### Community 146 - "Tile"
Cohesion: 0.23
Nodes (7): coral(), hashI(), kelpEnd(), kelpSide(), Tile, tileNoiseBase(), W()

### Community 148 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 149 - "weatherSounds.js"
Cohesion: 0.31
Nodes (5): noiseBuffer(), shared(), patterBuffer(), smooth(), WeatherAudio

### Community 156 - "hex"
Cohesion: 0.33
Nodes (10): bee(), comb(), hex(), hiveBody(), hiveBottom(), nestBottom(), nestFront(), nestPaper() (+2 more)

### Community 160 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 161 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 163 - "SignEditor"
Cohesion: 0.28
Nodes (3): SIGN_CHARS, SIGN_LINES, SignEditor

### Community 164 - "seeds"
Cohesion: 0.33
Nodes (9): crystalline(), facets(), nearest(), nuggets(), reefStone(), seeds(), torus(), wrapD() (+1 more)

### Community 173 - "drawStationIcon"
Cohesion: 0.36
Nodes (8): drawStationIcon(), stationPixel(), boxStyleColor(), pushStation(), pushStyledBox(), stationEndsX(), stationOffset(), stationRole()

### Community 176 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 179 - ".updateTarget"
Cohesion: 0.50
Nodes (4): createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1583 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **40 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `EntityManager.js`, `Player.js`, `audio.test.js`, `mesher.js`, `TerrainGenerator.js`, `survie.test.js`, `creatures-lot6e.test.js`, `blocks.js`, `getItem`, `portalOpening.js`, `items/icons.js`, `stationAnimations.js`, `behaviors.js`, `structures/index.js`, `chestAnimations.js`, `voltite.js`, `NetherGenerator.js`, `simulation-hooks.js`, `AchievementsView.js`, `ai-merveilles.js`, `voltite-machines.js`, `models.js`, `blocks-behaviors.js`, `stations.js`, `mannequins.js`, `minimap.test.js`, `workbenchAnimations.js`, `citadelle.js`, `trees.js`, `events.js`, `merveilles.js`, `biomes.test.js`, `balise.js`, `nature.test.js`, `explosifs.test.js`, `creatures-lot6d.test.js`, `patternIcons.js`, `enchanting.js`, `Options.js`, `PoleSlideFX`, `PlayerView.js`, `fonctionnels.js`, `abattage.js`, `illageois.js`, `balise.test.js`, `attelage.js`, `InventoryScreen.js`, `treeFall.js`, `blockTextures.js`, `fire.js`, `mobilier.js`, `Blast.js`, `gameplay/vegetation.js`, `morts-vivants.js`, `shellBoxes.js`, `blockAnimations.test.js`, `blockDecor.js`, `rampes.js`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `EntityManager.js` be split into smaller, more focused modules?**
  _Cohesion score 0.027490448234088156 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `EntityManager.js`, `Player.js`, `main.js`, `audio.test.js`, `mesher.js`, `TerrainGenerator.js`, `survie.test.js`, `creatures-lot6e.test.js`, `BLOCK_DEFS`, `getItem`, `portalOpening.js`, `elise-ville.test.js`, `stationAnimations.js`, `behaviors.js`, `structures/index.js`, `chestAnimations.js`, `voltite.js`, `NetherGenerator.js`, `simulation-hooks.js`, `voltite-machines.js`, `blocks-behaviors.js`, `minimap.test.js`, `workbenchAnimations.js`, `withState`, `citadelle.js`, `trees.js`, `events.js`, `merveilles.js`, `Mob.js`, `biomes.test.js`, `nature.test.js`, `explosifs.test.js`, `creatures-lot6d.test.js`, `enchanting.js`, `EliseGenerator.js`, `EliseCity.js`, `abattage.js`, `illageois.js`, `AvatarPreview.js`, `treeFall.js`, `fire.js`, `enchantTable.js`, `Blast.js`, `morts-vivants.js`, `blockAnimations.test.js`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 120 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 120 INFERRED edges - model-reasoned connections that need verification._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07915975677169707 - nodes in this community are weakly interconnected._