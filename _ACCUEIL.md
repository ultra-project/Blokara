# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 328 files · ~720,840 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 5215 nodes · 14943 edges · 158 communities (124 shown, 34 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 733 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `98e21da5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Mob.js
- blocks.js
- synth.js
- EntityManager.js
- main.js
- InventoryScreen.js
- getItem
- elise-entities.test.js
- audio.test.js
- blockTextures.js
- merveilles.js
- EntityManager
- mesher.js
- TerrainGenerator.js
- crafting.js
- ParticleSystem
- portal.js
- stationAnimations.js
- behaviors.js
- Weather.js
- PlayerView.js
- items/icons.js
- InventoryScreen
- blockIndex
- Mob
- simulation-hooks.js
- hash2D
- Vehicle.js
- survie.test.js
- AvatarPreview.js
- BlockReader
- voltite.js
- Keybinds
- rand
- models.js
- mannequins.js
- blocks-behaviors.js
- citadelle.js
- Menus.js
- blockAnimations.test.js
- Blokara
- vnoise
- introWater.js
- trees.js
- harness.js
- rgb
- attelage.test.js
- beaconBeams.js
- voltite-machines.js
- workbenchAnimations.js
- morts-vivants.js
- treeFall.js
- itemUse.js
- NetherGenerator
- asie.js
- asie.test.js
- heldItem.js
- Hud.js
- TreeFalls
- structures/index.js
- t
- chestAnimations.js
- Simulation
- pages.yml
- AchievementsView.js
- trident.js
- fishing.js
- fire.js
- steps
- PlayerView
- Player
- three
- events.js
- creatures-lot6d.test.js
- commerce.js
- enchantTable.js
- PoleSlideFX
- EliseGenerator
- Options.js
- WorldStorage.js
- EnchantTables
- EliseGenerator.js
- Experience
- Quality.js
- EliseCity.js
- music.js
- mul
- illageois.js
- Fireball
- fonctionnels.js
- flowerSprites.js
- buildChunkMesh
- ChestAnimations
- LightEngine
- package.json
- headPainter
- mobilier.js
- blocs.js
- blockDecor.js
- spritePixels
- DayCycle.js
- shellBoxes.js
- pyramid.js
- AvoidPlayerGoal
- ai-profondeurs.js
- Achievements
- BookScreen
- particles.js
- Vitals
- ChunkWriter
- mix
- objets-lot5.test.js
- rampes.js
- .constructor
- NetherGenerator.js
- surroundings.js
- ItemEntity.js
- emitPower
- WeaponFX
- steps
- Throwables
- WorldMap
- glow
- elise-ville.test.js
- bardes.js
- NetherStructures
- LucineGoal
- ElytraFX
- MobArmorFX
- portalOpening.js
- FlyGoal
- GoHomeGoal
- PostFX
- Chat
- Minimap
- WorkerPool
- EatGrassGoal
- FollowPartnerGoal
- TemptGoal
- drawIcon
- .sample
- Atlas
- WaterfallFX
- enchantFX.js
- hexRgb
- ParticlePool
- Stats
- .updateTarget
- .institutionTower
- CLAUDE.md
- graphify-hook.sh
- .attackEntity
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `bindSoundEvents()` - 120 edges
4. `EntityManager` - 120 edges
5. `noise()` - 117 edges
6. `withState()` - 117 edges
7. `BLOCK_DEFS` - 112 edges
8. `getItem()` - 111 edges
9. `rnd()` - 111 edges
10. `envAD()` - 107 edges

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

## Communities (158 total, 34 thin omitted)

### Community 0 - "Mob.js"
Cohesion: 0.01
Nodes (54): Faune marine, Faune réelle, airBox(), BarterGoal, BreedGoal, ChaseGoal, CounselGoal, ExplodeGoal (+46 more)

### Community 1 - "blocks.js"
Cohesion: 0.05
Nodes (74): CONTAINER_TYPES, findRecipe(), cauldronUse(), blockDef(), CATEGORIES, FUNCTIONAL, itemCategory(), itemsInCategory() (+66 more)

### Community 2 - "synth.js"
Cohesion: 0.08
Nodes (124): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, anvilClangSound() (+116 more)

### Community 3 - "EntityManager.js"
Cohesion: 0.03
Nodes (94): ARROW_SPEED, blockTop(), DIRS4, IS_LAVA, LAVA, LIQUID, OPAQUE, supports() (+86 more)

### Community 4 - "main.js"
Cohesion: 0.02
Nodes (90): removeAchievements(), setTridentModel(), achievements, achToast, beaconBeams, BIOME_NAMES, blockAnims, blockDecor (+82 more)

### Community 5 - "InventoryScreen.js"
Cohesion: 0.04
Nodes (77): beaconEffects(), beaconRange(), beamColor(), beamPath(), chooseBeaconPowers(), effectSeconds(), inRange(), keyOf() (+69 more)

### Community 6 - "getItem"
Cohesion: 0.04
Nodes (51): canGlide(), CHEST, fallFromSpeed(), glideStep(), lookVector(), wallDamage(), WEAR_SECONDS, wearElytra() (+43 more)

### Community 7 - "elise-entities.test.js"
Cohesion: 0.04
Nodes (71): LASER_CHARGE, BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot(), rollVerdict() (+63 more)

### Community 8 - "audio.test.js"
Cohesion: 0.04
Nodes (40): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+32 more)

### Community 9 - "blockTextures.js"
Cohesion: 0.05
Nodes (74): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createBlockTexAtlas(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES (+66 more)

### Community 10 - "merveilles.js"
Cohesion: 0.04
Nodes (59): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+51 more)

### Community 11 - "EntityManager"
Cohesion: 0.05
Nodes (12): findGround(), carryItems(), EntityManager, herdSize(), run(), run(), run(), run() (+4 more)

### Community 12 - "mesher.js"
Cohesion: 0.03
Nodes (77): rot(), PATTERN, BURN, CATCH, EXTRA, AO_LEVELS, aoTmp, AXIS (+69 more)

### Community 13 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (61): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, CANOPY, canPreview(), PREVIEW_BLOCKS (+53 more)

### Community 14 - "crafting.js"
Cohesion: 0.03
Nodes (35): VERDICT, SEEDS, SHEEP_COLORS, blockDrops(), breakTime(), canHarvest(), fuelValue(), isShearable() (+27 more)

### Community 16 - "portal.js"
Cohesion: 0.07
Nodes (37): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), findPortalSite(), isAnyPortal(), isFillable() (+29 more)

### Community 17 - "stationAnimations.js"
Cohesion: 0.07
Nodes (27): disposeHeldItem(), getTerrainMaterial(), animatedStation(), ANVIL, _axis, bindStationAnimations(), boxesOf(), BREW (+19 more)

### Community 18 - "behaviors.js"
Cohesion: 0.04
Nodes (56): addCompost(), compostChance(), waterArea(), growCrop(), blockBroken(), breaks, collisionCache, hasRandomTick() (+48 more)

### Community 19 - "Weather.js"
Cohesion: 0.06
Nodes (22): SOUND_SPEED, approach(), clamp01(), DRY, DURATIONS, PRECIP, precipitationFor(), SNOW_LINE (+14 more)

### Community 20 - "PlayerView.js"
Cohesion: 0.06
Nodes (52): BOW_FULL, CROSSBOW_LOAD, box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS (+44 more)

### Community 21 - "items/icons.js"
Cohesion: 0.07
Nodes (59): BARK, beaconCorePixel(), blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel(), doorWindow() (+51 more)

### Community 22 - "InventoryScreen"
Cohesion: 0.09
Nodes (15): bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), iconURL(), beaconPyramid() (+7 more)

### Community 23 - "blockIndex"
Cohesion: 0.09
Nodes (24): setMachineBlockEntities(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), equalBytes(), World (+16 more)

### Community 24 - "Mob"
Cohesion: 0.06
Nodes (8): GoalSelector, sulfurAfterStep(), sulfurPhysics(), disposeGear(), Mob, sizesOf(), validVariant(), wearsGold()

### Community 25 - "simulation-hooks.js"
Cohesion: 0.06
Nodes (42): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+34 more)

### Community 26 - "hash2D"
Cohesion: 0.05
Nodes (47): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, decorateCaves(), decorateDeep() (+39 more)

### Community 27 - "Vehicle.js"
Cohesion: 0.06
Nodes (16): IS_WATER, Body, PrimedDynamite, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp() (+8 more)

### Community 28 - "survie.test.js"
Cohesion: 0.07
Nodes (38): matches(), shapedMatch(), applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bonusDamage(), bookCost() (+30 more)

### Community 29 - "AvatarPreview.js"
Cohesion: 0.08
Nodes (28): warmModelTypes(), applyArmor(), buildWings(), grainTexture(), PIECES, setWings(), wingTexture(), placeInHand() (+20 more)

### Community 30 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 31 - "voltite.js"
Cohesion: 0.08
Nodes (44): AROUND, boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip(), def() (+36 more)

### Community 32 - "Keybinds"
Cohesion: 0.08
Nodes (13): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+5 more)

### Community 33 - "rand"
Cohesion: 0.11
Nodes (33): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+25 more)

### Community 34 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 35 - "mannequins.js"
Cohesion: 0.10
Nodes (17): POSES, bindMannequins(), BONES, canvasTexture(), clamp01(), easeOutBack(), easeOutCubic(), isMannequin() (+9 more)

### Community 36 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 37 - "citadelle.js"
Cohesion: 0.15
Nodes (37): int(), regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony() (+29 more)

### Community 38 - "Menus.js"
Cohesion: 0.10
Nodes (20): showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml(), creditsHtml() (+12 more)

### Community 39 - "blockAnimations.test.js"
Cohesion: 0.11
Nodes (16): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+8 more)

### Community 40 - "Blokara"
Cohesion: 0.06
Nodes (25): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+17 more)

### Community 41 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 42 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 43 - "trees.js"
Cohesion: 0.14
Nodes (35): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+27 more)

### Community 44 - "harness.js"
Cohesion: 0.09
Nodes (30): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+22 more)

### Community 45 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 46 - "attelage.test.js"
Cohesion: 0.10
Nodes (28): canLeash(), collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_BREAK, LEASH_SLACK (+20 more)

### Community 47 - "beaconBeams.js"
Cohesion: 0.11
Nodes (18): litBeacons(), BeaconBeams, beamMaterial(), bindBeaconBeams(), clamp01(), COLLAPSE_TIME, COLUMN, CORE_TINT (+10 more)

### Community 48 - "voltite-machines.js"
Cohesion: 0.09
Nodes (31): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+23 more)

### Community 49 - "workbenchAnimations.js"
Cohesion: 0.09
Nodes (17): tintHeldItem(), _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerBoxes() (+9 more)

### Community 50 - "morts-vivants.js"
Cohesion: 0.09
Nodes (30): ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, biomeUnder(), DIM_TICKS, FROG_COLOR, FROG_OF_CLIMATE, frogVariantFor() (+22 more)

### Community 51 - "treeFall.js"
Cohesion: 0.09
Nodes (27): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+19 more)

### Community 52 - "itemUse.js"
Cohesion: 0.08
Nodes (25): absorbWater(), BOOST_SECONDS, CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, WATER_GROW_CHANCE, byKey, byKind (+17 more)

### Community 53 - "NetherGenerator"
Cohesion: 0.12
Nodes (4): bilerp(), NetherGenerator, SimplexNoise, chunk()

### Community 54 - "asie.js"
Cohesion: 0.09
Nodes (29): bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond(), shrine(), slab() (+21 more)

### Community 55 - "asie.test.js"
Cohesion: 0.08
Nodes (27): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+19 more)

### Community 56 - "heldItem.js"
Cohesion: 0.08
Nodes (29): isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock(), faceTextures (+21 more)

### Community 57 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 58 - "TreeFalls"
Cohesion: 0.15
Nodes (5): octant(), octantGeometry(), rnd(), tipModel(), TreeFalls

### Community 59 - "structures/index.js"
Cohesion: 0.12
Nodes (29): mulberry32(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, nearVillage(), planQuarry(), planShaft() (+21 more)

### Community 60 - "t"
Cohesion: 0.10
Nodes (12): NAME_CHARS, LEVEL_KEYS, t(), NameTagEditor, SIGN_CHARS, SIGN_LINES, SignEditor, LEVEL_NAMES (+4 more)

### Community 61 - "chestAnimations.js"
Cohesion: 0.10
Nodes (24): _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+16 more)

### Community 62 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 63 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 64 - "AchievementsView.js"
Cohesion: 0.13
Nodes (18): ACH_BY_ID, ACH_CATEGORIES, ACHIEVEMENTS, HAVE, achievementsHtml(), AchievementToast, bricks(), cardHtml() (+10 more)

### Community 65 - "trident.js"
Cohesion: 0.11
Nodes (24): enchantLevel(), SHOCK_RADIUS, smash(), SMASH_MIN_FALL, smashBonus(), windBurstHeight(), attachModel(), canChannel() (+16 more)

### Community 66 - "fishing.js"
Cohesion: 0.11
Nodes (15): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), Fishing, isWaterNum(), MAX_LINE, pick() (+7 more)

### Community 67 - "fire.js"
Cohesion: 0.13
Nodes (24): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+16 more)

### Community 68 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 69 - "PlayerView"
Cohesion: 0.17
Nodes (6): tintArmor(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth()

### Community 71 - "three"
Cohesion: 0.13
Nodes (19): three, ARROW_GRAVITY, FORWARD, TIP_GEO, SOLID, hit, TICK, LARGE_FIREBALL (+11 more)

### Community 72 - "events.js"
Cohesion: 0.11
Nodes (17): CAST_TICKS, FANG_COOLDOWN, SUMMON_COOLDOWN, events, listeners, BOOK_PAGES, cleanPages(), saveDraft() (+9 more)

### Community 73 - "creatures-lot6d.test.js"
Cohesion: 0.12
Nodes (24): SONIC_CHARGE, ANGER_ATTACK, ANGER_MAX, BULLET_SPEED, BULLET_TICKS, clearShots(), crumble(), LEVITATION_SECONDS (+16 more)

### Community 74 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 75 - "enchantTable.js"
Cohesion: 0.17
Nodes (24): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), BURST_TIME, canvasTexture(), CHARGE_TIME (+16 more)

### Community 76 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 77 - "EliseGenerator"
Cohesion: 0.15
Nodes (3): EliseGenerator, hash3(), plotsOf()

### Community 78 - "Options.js"
Cohesion: 0.14
Nodes (11): lang, nav, DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options (+3 more)

### Community 79 - "WorldStorage.js"
Cohesion: 0.16
Nodes (12): title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done(), encodeChunk() (+4 more)

### Community 80 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 81 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 82 - "Experience"
Cohesion: 0.13
Nodes (8): Experience, mobXp(), newSeed(), ORE_XP, oreXp(), pointsToNext(), SMELT_XP, totalForLevel()

### Community 83 - "Quality.js"
Cohesion: 0.16
Nodes (15): blockName(), applyQuality(), applyRenderDistance(), debugLines(), options, qualityLevel(), detectLevel(), levelById() (+7 more)

### Community 85 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 86 - "music.js"
Cohesion: 0.15
Nodes (21): bell(), composePiece(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS, nearestIndex() (+13 more)

### Community 87 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 88 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 89 - "Fireball"
Cohesion: 0.12
Nodes (4): aimArrow(), Arrow, aimFireball(), Fireball

### Community 90 - "fonctionnels.js"
Cohesion: 0.12
Nodes (12): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, def(), drop(), held(), heldItem(), isCampfire() (+4 more)

### Community 91 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 92 - "buildChunkMesh"
Cohesion: 0.20
Nodes (21): terrainGeometry(), meshOne(), meshOne(), buildTreeMesh(), meshOne(), texVariant(), at(), buildChunkMesh() (+13 more)

### Community 95 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 96 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 97 - "mobilier.js"
Cohesion: 0.14
Nodes (16): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+8 more)

### Community 98 - "blocs.js"
Cohesion: 0.16
Nodes (18): axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE, PHARE_PERIOD (+10 more)

### Community 99 - "blockDecor.js"
Cohesion: 0.16
Nodes (13): iconCanvas(), flatGeometry(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane() (+5 more)

### Community 100 - "spritePixels"
Cohesion: 0.30
Nodes (12): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), Px, sh() (+4 more)

### Community 101 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 102 - "shellBoxes.js"
Cohesion: 0.19
Nodes (9): bindShellBoxes(), CLOSE_TIME, easeIn(), easeOutBack(), isBox(), OPEN_TIME, rnd(), ShellBoxes (+1 more)

### Community 103 - "pyramid.js"
Cohesion: 0.15
Nodes (16): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+8 more)

### Community 104 - "AvoidPlayerGoal"
Cohesion: 0.16
Nodes (3): AvoidPlayerGoal, fleeFrom(), PanicGoal

### Community 105 - "ai-profondeurs.js"
Cohesion: 0.15
Nodes (10): MeleeGoal, GuetteurGoal, GUST_COOLDOWN, HOP_COOLDOWN, isWatched(), lookDir(), SONIC_COOLDOWN, SONIC_RANGE (+2 more)

### Community 106 - "Achievements"
Cohesion: 0.19
Nodes (3): Achievements, blockKey(), isHostile()

### Community 107 - "BookScreen"
Cohesion: 0.23
Nodes (6): PAGE_CHARS, TITLE_CHARS, BookScreen, leatherTexture(), paperTexture(), rng()

### Community 108 - "particles.js"
Cohesion: 0.18
Nodes (12): thrown, bindElytraFX(), SHELL, bindMobArmorFX(), COLORS, DEFAULT_CAPACITY, FLAG, SHAPE (+4 more)

### Community 109 - "Vitals"
Cohesion: 0.20
Nodes (3): Vitals, makePlayer(), player()

### Community 111 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 112 - "objets-lot5.test.js"
Cohesion: 0.20
Nodes (10): DEATH_SAVERS, ARCHEO, ARCHEO_ITEMS, archeoPick(), brush(), BRUSH_STROKES, def(), HORN_COOLDOWN (+2 more)

### Community 113 - "rampes.js"
Cohesion: 0.16
Nodes (12): hugPoint(), isPole(), POLE_ACCEL, POLE_BRAKE_SPEED, POLE_HUG, POLE_MAX_SPEED, POLE_MIN_STACK, POLE_REGRIP (+4 more)

### Community 114 - ".constructor"
Cohesion: 0.16
Nodes (3): createCrack(), createHighlight(), selectedStack()

### Community 116 - "NetherGenerator.js"
Cohesion: 0.13
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 117 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 118 - "ItemEntity.js"
Cohesion: 0.20
Nodes (6): ITEM_LIFETIME, ItemEntity, MERGE_RADIUS, PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, round2()

### Community 119 - "emitPower"
Cohesion: 0.30
Nodes (14): attachSide(), conductorPower(), emitPower(), isConductor(), comparatorRear(), sideInput(), neighbor(), powerFrom() (+6 more)

### Community 121 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 122 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 124 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 125 - "elise-ville.test.js"
Cohesion: 0.18
Nodes (11): ELISE_SPAWNS, CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache (+3 more)

### Community 126 - "bardes.js"
Cohesion: 0.21
Nodes (9): absorbMobArmor(), bardeArmor(), BRUSH_COOLDOWN, creative(), dropAt(), give(), SCUTE, SCUTE_REPAIR (+1 more)

### Community 131 - "portalOpening.js"
Cohesion: 0.22
Nodes (8): demonGrowlSound(), demonRoarSound(), echo(), portalDroneSound(), portalFlameSound(), portalOpenSound(), HIT_STOP, STYLES

### Community 134 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 141 - "drawIcon"
Cohesion: 0.21
Nodes (6): MASKS_OBJETS, SHERD_MOTIFS, drawIcon(), drawMask(), encodeIcons(), shade()

### Community 143 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 146 - "enchantFX.js"
Cohesion: 0.52
Nodes (6): build(), drawGlyph(), enchantBurstUI(), offerRunes(), rng(), runeSheetURL()

### Community 150 - ".updateTarget"
Cohesion: 0.67
Nodes (3): outlineBoxes(), outlineGeometry(), unionBox()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1536 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `EntityManager.js`, `portalOpening.js`, `InventoryScreen.js`, `getItem`, `audio.test.js`, `blockTextures.js`, `merveilles.js`, `mesher.js`, `TerrainGenerator.js`, `crafting.js`, `portal.js`, `stationAnimations.js`, `behaviors.js`, `Weather.js`, `PlayerView.js`, `items/icons.js`, `simulation-hooks.js`, `hash2D`, `Vehicle.js`, `survie.test.js`, `voltite.js`, `models.js`, `mannequins.js`, `blocks-behaviors.js`, `citadelle.js`, `blockAnimations.test.js`, `trees.js`, `attelage.test.js`, `voltite-machines.js`, `workbenchAnimations.js`, `morts-vivants.js`, `treeFall.js`, `itemUse.js`, `asie.test.js`, `heldItem.js`, `chestAnimations.js`, `AchievementsView.js`, `fishing.js`, `fire.js`, `three`, `events.js`, `creatures-lot6d.test.js`, `PoleSlideFX`, `Options.js`, `WorldStorage.js`, `illageois.js`, `fonctionnels.js`, `mobilier.js`, `blocs.js`, `blockDecor.js`, `shellBoxes.js`, `particles.js`, `objets-lot5.test.js`, `rampes.js`, `NetherGenerator.js`, `ItemEntity.js`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Mob.js` be split into smaller, more focused modules?**
  _Cohesion score 0.014748870581982461 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `Mob.js`, `EntityManager.js`, `main.js`, `InventoryScreen.js`, `getItem`, `elise-entities.test.js`, `audio.test.js`, `blockTextures.js`, `merveilles.js`, `mesher.js`, `TerrainGenerator.js`, `crafting.js`, `portal.js`, `behaviors.js`, `Weather.js`, `simulation-hooks.js`, `hash2D`, `survie.test.js`, `voltite.js`, `blocks-behaviors.js`, `citadelle.js`, `blockAnimations.test.js`, `trees.js`, `attelage.test.js`, `voltite-machines.js`, `morts-vivants.js`, `treeFall.js`, `itemUse.js`, `asie.js`, `asie.test.js`, `structures/index.js`, `chestAnimations.js`, `fire.js`, `three`, `events.js`, `creatures-lot6d.test.js`, `enchantTable.js`, `EliseGenerator.js`, `EliseCity.js`, `illageois.js`, `blocs.js`, `pyramid.js`, `objets-lot5.test.js`, `NetherGenerator.js`, `elise-ville.test.js`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 117 inferred relationships involving `bindSoundEvents()` (e.g. with `mobVoice()` and `anvilClangSound()`) actually correct?**
  _`bindSoundEvents()` has 117 INFERRED edges - model-reasoned connections that need verification._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05055724417426545 - nodes in this community are weakly interconnected._