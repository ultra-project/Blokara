# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 347 files · ~764,497 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5485 nodes · 15721 edges · 168 communities (140 shown, 28 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 754 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `25630057`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- synth.js
- three
- EntityManager
- BLOCK_DEFS
- main.js
- items.js
- audio.test.js
- EntityManager.js
- ParticleSystem
- Player
- getItem
- mesher.js
- heldItem.js
- portalOpening.js
- items/icons.js
- constants.js
- blockTextures.js
- survie.test.js
- Goal
- TerrainGenerator.js
- Weather
- transport.test.js
- Mob
- simulation-hooks.js
- structures/index.js
- NetherGenerator.js
- LucineGoal
- voltite.js
- blockIndex
- chestAnimations.js
- treeFall.js
- rand
- ai-merveilles.js
- models.js
- Keybinds
- withState
- trident.js
- bannerPatterns.js
- stations.js
- Player.js
- blocks-behaviors.js
- discFX.js
- citadelle.js
- Vehicle.js
- fonctionnels.test.js
- blocs.test.js
- blockAnimations.test.js
- merveilles.js
- voltite-machines.js
- music.js
- t
- frissons.js
- Menus.js
- introWater.js
- rgb
- beaconBeams.js
- workbenchAnimations.js
- InventoryScreen
- trees.js
- Hud.js
- PlayerView
- stationAnimations.js
- asie.test.js
- InventoryScreen.js
- biomes.test.js
- Simulation
- pages.yml
- FugitiveGoal
- StationAnimations
- EliseGenerator
- blocks.js
- simulation.test.js
- world.test.js
- vnoise
- weaponAnim.js
- steps
- AchievementsView.js
- fire.js
- commands.js
- Mannequins
- commerce.js
- BLOCK
- particles.js
- enchantTable.js
- Blokara
- PoleSlideFX
- offline.js
- ExplosionFX
- balise.js
- PlayerView.js
- EnchantTables
- EliseGenerator.js
- Blast.js
- abattage.js
- Vitals
- EliseCity.js
- features/vegetation.js
- LightEngine
- mul
- potions.js
- profondeurs.js
- Options.js
- Fireball
- flowerSprites.js
- Quality.js
- TerrainMaterial.js
- package.json
- src_lang_en
- ItemEntity.js
- explosionFX.js
- mobArmorModel.js
- headPainter
- retintAll
- spritePixels
- buildChunkMesh
- mobilier.js
- morts-vivants.js
- armorModel.js
- DayCycle.js
- shellBoxes.js
- tridentModel.js
- BlockReader
- Achievements
- blockDecor.js
- ChunkWriter
- BookScreen
- mannequins.js
- mix
- WorldMap
- obtention.test.js
- itemName
- BannerCloth
- WeaponFX
- steps
- bardes.js
- Throwables
- explosiveTexture.js
- elise-ville.test.js
- faune.js
- texTile
- .renderEnchant
- ElytraFX
- MobArmorFX
- .shatter
- FlyGoal
- GoHomeGoal
- emitPower
- PostFX
- Minimap
- WorkerPool
- FollowOwnerGoal
- TemptGoal
- sampleFace
- nether-behaviors.js
- Preparation
- hexRgb
- ParticlePool
- ease
- Stats
- Spring
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `noise()` - 127 edges
4. `EntityManager` - 127 edges
5. `bindSoundEvents()` - 123 edges
6. `withState()` - 117 edges
7. `getItem()` - 116 edges
8. `BLOCK_DEFS` - 116 edges
9. `envAD()` - 114 edges
10. `rnd()` - 111 edges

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

## Communities (168 total, 28 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.02
Nodes (66): BarterGoal, ChaseGoal, CounselGoal, ExplodeGoal, FollowParentGoal, FUGITIVE_REST, FUGITIVE_RUN, heightOf() (+58 more)

### Community 1 - "synth.js"
Cohesion: 0.08
Nodes (132): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+124 more)

### Community 2 - "three"
Cohesion: 0.03
Nodes (89): three, ARROW_GRAVITY, FORWARD, TIP_GEO, hit, TICK, LARGE_FIREBALL, PAPER_BALL (+81 more)

### Community 3 - "EntityManager"
Cohesion: 0.03
Nodes (27): findGround(), WanderGoal, directionText(), EntityManager, chainFuse(), canSpawnBatAt(), canSpawnInWaterAt(), chunkRoll() (+19 more)

### Community 4 - "BLOCK_DEFS"
Cohesion: 0.04
Nodes (66): CONTAINER_TYPES, RECIPES, dressMannequin(), lowerOf(), nextPose(), slotAtHeight(), slotFor(), snapYaw() (+58 more)

### Community 5 - "main.js"
Cohesion: 0.02
Nodes (94): removeAchievements(), findNearbyPortal(), findPortalSite(), portalTypeOf(), achievements, achToast, bannerCloth, beaconBeams (+86 more)

### Community 6 - "items.js"
Cohesion: 0.04
Nodes (55): events, listeners, EXPLORE_NAMES, nearestPlace(), SEARCH_RADII, useExplorationMap(), BOOST_SECONDS, CHEST (+47 more)

### Community 7 - "audio.test.js"
Cohesion: 0.04
Nodes (34): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+26 more)

### Community 8 - "EntityManager.js"
Cohesion: 0.04
Nodes (73): ARROW_SPEED, rayBox(), AMBIENT_CAP, BAT_MAX_Y, BIOME_IDS, biomeSpawns(), canSpawnEliseAt(), canSpawnHostileAt() (+65 more)

### Community 10 - "Player"
Cohesion: 0.06
Nodes (11): wearElytra(), ignoresWear(), miningMultiplier(), drinkPotion(), stationOf(), itemKeyForBlock(), doubleChest(), Player (+3 more)

### Community 11 - "getItem"
Cohesion: 0.04
Nodes (26): BUBBLE, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace(), blockDrops() (+18 more)

### Community 12 - "mesher.js"
Cohesion: 0.04
Nodes (68): rot(), PATTERN, AO_LEVELS, aoTmp, AXIS, B(), BARREL_AXIS, BEACON_CORE_VARIANT (+60 more)

### Community 13 - "heldItem.js"
Cohesion: 0.06
Nodes (38): ItemEntity, warmModelTypes(), iconBoxes(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem() (+30 more)

### Community 14 - "portalOpening.js"
Cohesion: 0.08
Nodes (33): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), isAnyPortal(), isFillable(), lightByPlayer(), MAX_INNER (+25 more)

### Community 15 - "items/icons.js"
Cohesion: 0.07
Nodes (61): BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+53 more)

### Community 16 - "constants.js"
Cohesion: 0.07
Nodes (46): createSpriteAtlas(), createTerrainMaterial(), weatherUniforms(), createWaterMaterial(), IS_WATER, STOPS, CANOPY, canPreview() (+38 more)

### Community 17 - "blockTextures.js"
Cohesion: 0.09
Nodes (56): baleEnd(), baleSide(), bee(), cache, comb(), coral(), CORAL_KEYS, coralTones (+48 more)

### Community 18 - "survie.test.js"
Cohesion: 0.06
Nodes (29): randomBook(), COMPOST_READY, BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum() (+21 more)

### Community 19 - "Goal"
Cohesion: 0.04
Nodes (8): BreedGoal, EatGrassGoal, FollowPartnerGoal, Goal, IdleLookGoal, LookAtPlayerGoal, SulfurGoal, StriderGoal

### Community 20 - "TerrainGenerator.js"
Cohesion: 0.06
Nodes (37): decorateDeep(), decorateSulfur(), AQUIFER_CELL, aquiferAt(), blockIndexOffset, cavernBoost(), cellLevel(), decorateLakes() (+29 more)

### Community 21 - "Weather"
Cohesion: 0.06
Nodes (19): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE (+11 more)

### Community 22 - "transport.test.js"
Cohesion: 0.06
Nodes (43): BOX, box(), buildLabel(), buildSaddle(), canSaddle(), IRON, LEATHER, LEATHER_DARK (+35 more)

### Community 23 - "Mob"
Cohesion: 0.06
Nodes (8): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), saddleTop(), Mob, effectiveSkyLight(), sizesOf()

### Community 24 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (39): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+31 more)

### Community 25 - "structures/index.js"
Cohesion: 0.09
Nodes (47): SEA_LEVEL, mulberry32(), int(), LOOSE, regionSeed(), KINDS, recorded, SURFACE_KINDS (+39 more)

### Community 26 - "NetherGenerator.js"
Cohesion: 0.07
Nodes (17): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+9 more)

### Community 27 - "LucineGoal"
Cohesion: 0.05
Nodes (9): airBox(), floorBelow(), GhastGoal, HoverGoal, LucineGoal, SwoopGoal, CloudGoal, hoverHeight() (+1 more)

### Community 28 - "voltite.js"
Cohesion: 0.08
Nodes (51): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+43 more)

### Community 29 - "blockIndex"
Cohesion: 0.10
Nodes (20): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), World, makeWorld(), flatWorld() (+12 more)

### Community 30 - "chestAnimations.js"
Cohesion: 0.07
Nodes (26): animatedContainer(), _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, ChestAnimations (+18 more)

### Community 31 - "treeFall.js"
Cohesion: 0.09
Nodes (19): getTerrainMaterial(), terrainGeometry(), bindTreeFalls(), CREAK_TIME, FELL_DISTANCE, MAX_ANGLE, MAX_FALLS, MAX_FRAGMENTS (+11 more)

### Community 32 - "rand"
Cohesion: 0.11
Nodes (36): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+28 more)

### Community 33 - "ai-merveilles.js"
Cohesion: 0.06
Nodes (24): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+16 more)

### Community 34 - "models.js"
Cohesion: 0.06
Nodes (43): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+35 more)

### Community 35 - "Keybinds"
Cohesion: 0.08
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, createRoot() (+4 more)

### Community 36 - "withState"
Cohesion: 0.08
Nodes (39): stateKeyOf(), withState(), decorateCaves(), placeVegetation(), upper(), bambooClump(), HANGING_LANTERN, pagoda() (+31 more)

### Community 37 - "trident.js"
Cohesion: 0.08
Nodes (31): armorEnchantReduction(), bonusDamage(), enchantLevel(), isSmash(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus() (+23 more)

### Community 38 - "bannerPatterns.js"
Cohesion: 0.10
Nodes (34): trimAt(), BANNER_H, BANNER_TO_DYE, BANNER_W, bannerSig(), composeBanner(), DYE_HEX, DYE_NAMES (+26 more)

### Community 39 - "stations.js"
Cohesion: 0.08
Nodes (38): canGlide(), wearsElytra(), applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), countBookshelves() (+30 more)

### Community 40 - "Player.js"
Cohesion: 0.07
Nodes (32): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+24 more)

### Community 41 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (34): boxesOf(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+26 more)

### Community 42 - "discFX.js"
Cohesion: 0.08
Nodes (25): MASKS_OBJETS, SHERD_MOTIFS, bandLevels(), BANDS, bassLevel(), BeatDetector, clamp01(), DISC_COLORS (+17 more)

### Community 43 - "citadelle.js"
Cohesion: 0.15
Nodes (34): GRAD3, BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf() (+26 more)

### Community 44 - "Vehicle.js"
Cohesion: 0.07
Nodes (14): PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 45 - "fonctionnels.test.js"
Cohesion: 0.07
Nodes (21): BlockEntities, addToCampfire(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop() (+13 more)

### Community 46 - "blocs.test.js"
Cohesion: 0.08
Nodes (31): currentWorld(), absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6 (+23 more)

### Community 47 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (17): isFlatBlockIcon(), animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP (+9 more)

### Community 48 - "merveilles.js"
Cohesion: 0.08
Nodes (34): guardSpot(), ENTITY_RENDERERS, ENTITY_TICKERS, BLUE_SKULL_SPEED, consume(), COPPER_BASE, creative(), DIRS6 (+26 more)

### Community 49 - "voltite-machines.js"
Cohesion: 0.08
Nodes (33): axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS, extractSlots() (+25 more)

### Community 50 - "music.js"
Cohesion: 0.10
Nodes (25): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+17 more)

### Community 51 - "t"
Cohesion: 0.09
Nodes (16): NAME_CHARS, LEVEL_KEYS, blockName(), lang, nav, t(), debugLines(), NameTagEditor (+8 more)

### Community 52 - "frissons.js"
Cohesion: 0.12
Nodes (25): BEHIND_COS, buildEyes(), cellNoise(), clamp(), eyeClusters(), faceCache, faceOf(), FACING_COS (+17 more)

### Community 53 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 54 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 55 - "rgb"
Cohesion: 0.10
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), cheval(), cheval_squelette() (+28 more)

### Community 56 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 57 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes() (+9 more)

### Community 58 - "InventoryScreen"
Cohesion: 0.15
Nodes (4): InventoryScreen, loadList(), saveList(), stackSig()

### Community 59 - "trees.js"
Cohesion: 0.15
Nodes (34): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+26 more)

### Community 60 - "Hud.js"
Cohesion: 0.08
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 61 - "PlayerView"
Cohesion: 0.13
Nodes (11): tintArmor(), tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve() (+3 more)

### Community 62 - "stationAnimations.js"
Cohesion: 0.09
Nodes (24): ANVIL, _axis, BELL, bellAngle(), bindStationAnimations(), BREW, buffer(), DIR (+16 more)

### Community 63 - "asie.test.js"
Cohesion: 0.08
Nodes (22): dropsOf(), iconMask(), LOOT_TABLES, at(), cache, census(), chunk(), g (+14 more)

### Community 64 - "InventoryScreen.js"
Cohesion: 0.12
Nodes (24): MAX_LEVEL, PAYMENTS, POWERS, SECONDARY, takeFurnaceXp(), BUNDLE_CAPACITY, bundleFill(), bundleWeight() (+16 more)

### Community 65 - "biomes.test.js"
Cohesion: 0.09
Nodes (24): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), B, BIOME_NAMES_FR (+16 more)

### Community 66 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 67 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 68 - "FugitiveGoal"
Cohesion: 0.09
Nodes (6): Élise : des raisons d'y aller, AvoidPlayerGoal, BossGoal, fleeFrom(), FugitiveGoal, PanicGoal

### Community 70 - "EliseGenerator"
Cohesion: 0.12
Nodes (6): EliseGenerator, hash3(), textPixel(), textWidth(), reader(), plotsOf()

### Community 71 - "blocks.js"
Cohesion: 0.10
Nodes (19): CHAIN_FUSE, DYNAMITE_FUSE, DYNAMITE_POWER, FLASH_GEO, fuseLook(), LED_GEO, ledOn(), MAX_VOXELS (+11 more)

### Community 72 - "simulation.test.js"
Cohesion: 0.09
Nodes (24): CROPS, isMoist(), trample(), BLOCKED, DEFAULT_SIM_DISTANCE, DX, DZ, FLUID (+16 more)

### Community 73 - "world.test.js"
Cohesion: 0.14
Nodes (13): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+5 more)

### Community 74 - "vnoise"
Cohesion: 0.10
Nodes (28): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), bourrasque() (+20 more)

### Community 75 - "weaponAnim.js"
Cohesion: 0.14
Nodes (24): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+16 more)

### Community 76 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 77 - "AchievementsView.js"
Cohesion: 0.15
Nodes (15): ACH_BY_ID, achievementsHtml(), AchievementToast, bricks(), cardHtml(), dateFmt(), easeOut(), escapeHtml() (+7 more)

### Community 78 - "fire.js"
Cohesion: 0.15
Nodes (23): canSurvive(), AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE (+15 more)

### Community 79 - "commands.js"
Cohesion: 0.10
Nodes (17): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+9 more)

### Community 80 - "Mannequins"
Cohesion: 0.18
Nodes (4): isMannequin(), Mannequins, mix(), rnd()

### Community 81 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 82 - "BLOCK"
Cohesion: 0.12
Nodes (23): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+15 more)

### Community 83 - "particles.js"
Cohesion: 0.12
Nodes (16): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, bindParticleEvents(), DEFAULT_CAPACITY, FLAG (+8 more)

### Community 84 - "enchantTable.js"
Cohesion: 0.17
Nodes (24): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+16 more)

### Community 85 - "Blokara"
Cohesion: 0.08
Nodes (24): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+16 more)

### Community 86 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 87 - "offline.js"
Cohesion: 0.12
Nodes (22): ALIASES, clack(), defaultVoice(), hash01(), hiss(), KNOWN_VOICES, mobVoice(), shape() (+14 more)

### Community 88 - "ExplosionFX"
Cohesion: 0.12
Nodes (6): Effects, SHAPES, texture(), textures, ExplosionFX, shadedCube()

### Community 89 - "balise.js"
Cohesion: 0.16
Nodes (22): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+14 more)

### Community 90 - "PlayerView.js"
Cohesion: 0.08
Nodes (23): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+15 more)

### Community 91 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 92 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 93 - "Blast.js"
Cohesion: 0.15
Nodes (13): Blast, BURNT, burntOf(), keyOf(), now(), RING_CACHE, ringColumns(), vitrified() (+5 more)

### Community 94 - "abattage.js"
Cohesion: 0.14
Nodes (17): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+9 more)

### Community 95 - "Vitals"
Cohesion: 0.14
Nodes (3): Vitals, makePlayer(), player()

### Community 97 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 98 - "features/vegetation.js"
Cohesion: 0.09
Nodes (21): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, FANS, FLOWERS (+13 more)

### Community 99 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 100 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 101 - "potions.js"
Cohesion: 0.13
Nodes (17): BREW_SECONDS, BREWING, brewResult(), canBrew(), DRINK_TIME, EFFECT_INFO, FUEL_BREWS, hasteFactor() (+9 more)

### Community 102 - "profondeurs.js"
Cohesion: 0.13
Nodes (21): ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, crumble(), LEVITATION_SECONDS, MITE_CHANCE, pendingShots() (+13 more)

### Community 103 - "Options.js"
Cohesion: 0.15
Nodes (10): RESERVED, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions() (+2 more)

### Community 104 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 105 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 106 - "Quality.js"
Cohesion: 0.19
Nodes (12): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+4 more)

### Community 107 - "TerrainMaterial.js"
Cohesion: 0.14
Nodes (11): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), PATTERN_DEFINES, BLOCK_COUNT, PATTERNS (+3 more)

### Community 108 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 109 - "src_lang_en"
Cohesion: 0.15
Nodes (13): blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory(), MECHANISM_MODELS, MECHANISMS, MINERAL (+5 more)

### Community 110 - "ItemEntity.js"
Cohesion: 0.15
Nodes (10): Body, canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2() (+2 more)

### Community 111 - "explosionFX.js"
Cohesion: 0.17
Nodes (14): cubeDir(), dustRing(), FIRE_RAMP, fireball(), fireColor(), KIND, lerp(), mushroom() (+6 more)

### Community 112 - "mobArmorModel.js"
Cohesion: 0.17
Nodes (17): buildPieces(), clamp(), crackedScale(), disposeArmor(), disposePieces(), hashN(), HORSE_PIECES, lookOf() (+9 more)

### Community 113 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 114 - "retintAll"
Cohesion: 0.16
Nodes (19): araignee(), araignee_venimeuse(), cheval_zombie(), dromadaire_momie(), groinard_barbare(), lepisme(), lum(), mite_ombre() (+11 more)

### Community 115 - "spritePixels"
Cohesion: 0.27
Nodes (13): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+5 more)

### Community 116 - "buildChunkMesh"
Cohesion: 0.22
Nodes (19): meshOne(), meshOne(), buildTreeMesh(), meshOne(), at(), buildChunkMesh(), cornerLight(), lightAt() (+11 more)

### Community 117 - "mobilier.js"
Cohesion: 0.15
Nodes (15): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+7 more)

### Community 118 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 119 - "armorModel.js"
Cohesion: 0.18
Nodes (14): TRIM_KEYS, TRIM_MATERIALS, trimLabel(), trimPixels(), TRIMS, applyArmor(), buildWings(), grainTexture() (+6 more)

### Community 120 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 121 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 122 - "tridentModel.js"
Cohesion: 0.12
Nodes (16): BRONZE, BRONZE_L, cache, LEATHER, LEATHER_L, material(), mix(), paintTexture() (+8 more)

### Community 124 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 125 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 127 - "BookScreen"
Cohesion: 0.25
Nodes (5): TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 128 - "mannequins.js"
Cohesion: 0.15
Nodes (13): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), OAK (+5 more)

### Community 129 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 132 - "obtention.test.js"
Cohesion: 0.15
Nodes (11): SHEEP_COLORS, isShearable(), LOOT_BLOCKS, CREATIVE_ONLY, generatedBlocks(), HAVE, LOOT_TABLES, obtainable() (+3 more)

### Community 133 - "itemName"
Cohesion: 0.32
Nodes (8): bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), escapeHtml(), itemName()

### Community 136 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 137 - "bardes.js"
Cohesion: 0.19
Nodes (10): MOB_INTERACTIONS, absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE (+2 more)

### Community 138 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 139 - "explosiveTexture.js"
Cohesion: 0.21
Nodes (12): BLACK, CASE, EXPLOSIVE_GLSL, explosivePixel(), FILM, fract(), hash2(), IRON (+4 more)

### Community 140 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 141 - "faune.js"
Cohesion: 0.23
Nodes (11): biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor(), metamorphose(), PUFF_HOLD, PUFF_RANGE (+3 more)

### Community 142 - "texTile"
Cohesion: 0.23
Nodes (7): clamp01(), lum(), rng(), texPixel(), texTile(), Tile, W()

### Community 143 - ".renderEnchant"
Cohesion: 0.33
Nodes (8): describeEnchants(), enchantLabel(), build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 146 - ".shatter"
Cohesion: 0.24
Nodes (4): animatedStation(), boxesOf(), center(), stationFrame()

### Community 149 - "emitPower"
Cohesion: 0.44
Nodes (9): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), neighbor(), powerFrom(), strongPower() (+1 more)

### Community 150 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 155 - "sampleFace"
Cohesion: 0.36
Nodes (4): Atlas, paintedBox(), prepare(), sampleFace()

### Community 156 - "nether-behaviors.js"
Cohesion: 0.32
Nodes (7): igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), PORTAL_TYPES, registerBreak(), registerRandomTick()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1609 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `Mob.js`, `mannequins.js`, `three`, `obtention.test.js`, `items.js`, `audio.test.js`, `EntityManager.js`, `getItem`, `mesher.js`, `heldItem.js`, `portalOpening.js`, `items/icons.js`, `constants.js`, `blockTextures.js`, `survie.test.js`, `TerrainGenerator.js`, `transport.test.js`, `simulation-hooks.js`, `structures/index.js`, `NetherGenerator.js`, `nether-behaviors.js`, `voltite.js`, `chestAnimations.js`, `treeFall.js`, `blockIndex`, `ai-merveilles.js`, `models.js`, `bannerPatterns.js`, `stations.js`, `Player.js`, `blocks-behaviors.js`, `citadelle.js`, `Vehicle.js`, `fonctionnels.test.js`, `blocs.test.js`, `blockAnimations.test.js`, `merveilles.js`, `voltite-machines.js`, `t`, `workbenchAnimations.js`, `trees.js`, `stationAnimations.js`, `asie.test.js`, `InventoryScreen.js`, `biomes.test.js`, `blocks.js`, `simulation.test.js`, `world.test.js`, `fire.js`, `BLOCK`, `particles.js`, `PoleSlideFX`, `balise.js`, `PlayerView.js`, `Blast.js`, `abattage.js`, `features/vegetation.js`, `profondeurs.js`, `src_lang_en`, `ItemEntity.js`, `mobilier.js`, `morts-vivants.js`, `shellBoxes.js`, `blockDecor.js`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.021843825249398006 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `BLOCK` to `Mob.js`, `three`, `BLOCK_DEFS`, `main.js`, `items.js`, `audio.test.js`, `EntityManager.js`, `getItem`, `mesher.js`, `elise-ville.test.js`, `portalOpening.js`, `constants.js`, `blockTextures.js`, `survie.test.js`, `TerrainGenerator.js`, `transport.test.js`, `simulation-hooks.js`, `structures/index.js`, `NetherGenerator.js`, `voltite.js`, `nether-behaviors.js`, `chestAnimations.js`, `treeFall.js`, `blockIndex`, `withState`, `stations.js`, `Player.js`, `blocks-behaviors.js`, `citadelle.js`, `fonctionnels.test.js`, `blocs.test.js`, `blockAnimations.test.js`, `merveilles.js`, `voltite-machines.js`, `trees.js`, `stationAnimations.js`, `asie.test.js`, `biomes.test.js`, `blocks.js`, `simulation.test.js`, `world.test.js`, `fire.js`, `enchantTable.js`, `EliseGenerator.js`, `Blast.js`, `abattage.js`, `EliseCity.js`, `features/vegetation.js`, `profondeurs.js`, `src_lang_en`, `morts-vivants.js`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 120 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 120 INFERRED edges - model-reasoned connections that need verification._
- **Should `synth.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07990124565144203 - nodes in this community are weakly interconnected._