# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 294 files · ~632,650 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 4569 nodes · 13037 edges · 163 communities (120 shown, 43 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 676 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c057862a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- blocks.js
- getItem
- survie.test.js
- synth.js
- main.js
- EntityManager
- EntityManager.js
- audio.test.js
- Mob.js
- ParticleSystem
- events.js
- mesher.js
- treeFall.js
- Keybinds
- Player.js
- voltite.js
- EliseGenerator.js
- items/icons.js
- merveilles.js
- World
- Mob
- elise-defis.test.js
- ai-profondeurs.js
- BlockReader
- blockIndex
- models.js
- fonctionnels.js
- blocks-behaviors.js
- citadelle.js
- behaviors.js
- Body.js
- minimap.test.js
- trees.js
- InventoryScreen
- vnoise
- voltite-machines.js
- blockAnimations.js
- introWater.js
- asie.js
- structures/index.js
- obtention.test.js
- LucineGoal
- Goal
- ai-merveilles.js
- Vehicle.js
- rgb
- crafting.js
- profondeurs.js
- Hud.js
- offline.js
- Simulation
- pages.yml
- PortalOpening
- Menus.js
- PlayerView
- music.js
- AvatarPreview.js
- EliseGenerator
- .tick
- t
- PlayerView.js
- chestAnimations.js
- TerrainGenerator
- steps
- commerce.js
- WorldStorage.js
- water.js
- fire.js
- PoleSlideFX
- NetherGenerator.js
- Blokara
- Player
- EnchantTables
- buildGoals
- blocs.js
- spritePixels
- features/vegetation.js
- LightEngine
- mul
- InventoryScreen.js
- illageois.js
- coffres.test.js
- weaponAnim.js
- flowerSprites.js
- Quality.js
- ChestAnimations
- itemName
- sacs-livres.test.js
- enchantTable.js
- package.json
- headPainter
- TerrainMaterial.js
- workbenchAnimations.js
- enchanting.js
- stations.js
- morts-vivants.js
- blockDecor.js
- DayCycle.js
- WorkbenchAnimations
- pyramid.js
- ChunkWriter
- commands.js
- Experience
- heldItem.js
- mix
- portalOpening.js
- FugitiveGoal
- surroundings.js
- leashes.js
- TradeScreen.js
- .damage
- particles.js
- steps
- Throwables
- useBlock
- glow
- bowModel.js
- NetherStructures
- FletriGoal
- treePlacement.js
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- CloudGoal
- ItemEntity
- saplings.js
- PostFX
- Chat
- ItemPreview
- SignEditor
- WorkerPool
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- .constructor
- BreedGoal
- PanicGoal
- StriderGoal
- Atlas
- enchantFX.test.js
- Preparation
- CounselGoal
- hexRgb
- ParticlePool
- Sheet
- ConjureGoal
- EFFECT_INFO
- Stats
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `rgb()` - 129 edges
2. `ParticleSystem` - 129 edges
3. `EntityManager` - 120 edges
4. `rnd()` - 111 edges
5. `withState()` - 106 edges
6. `getItem()` - 100 edges
7. `BLOCK` - 100 edges
8. `BLOCK_DEFS` - 98 edges
9. `vnoise()` - 93 edges
10. `noise()` - 91 edges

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

## Communities (163 total, 43 thin omitted)

### Community 0 - "blocks.js"
Cohesion: 0.05
Nodes (78): CONTAINER_TYPES, COPPER_AGE_CHANCE, runCommand(), MAX_BAMBOO_HEIGHT, blockDef(), FUNCTIONAL, itemCategory(), MECHANISM_MODELS (+70 more)

### Community 1 - "getItem"
Cohesion: 0.04
Nodes (86): three, voiceKeyFor(), canSaddle(), BARTER, COUNSEL, LOOT, rollCounsel(), rollLoot() (+78 more)

### Community 2 - "survie.test.js"
Cohesion: 0.03
Nodes (86): addCompost(), CAN_CAPACITY, COMPOST_FULL, COMPOST_READY, compostChance(), WATER_GROW_CHANCE, waterArea(), setFishing() (+78 more)

### Community 3 - "synth.js"
Cohesion: 0.11
Nodes (104): bindSoundEvents(), BLOCK_BURST, EXPLOSION_BURST, ONCE, P, PICKUP_BURST, ACTIONS, blockSound() (+96 more)

### Community 4 - "main.js"
Cohesion: 0.03
Nodes (81): findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, bookScreen, camera (+73 more)

### Community 5 - "EntityManager"
Cohesion: 0.05
Nodes (16): directionText(), EntityManager, rayBox(), rollBarter(), rollVerdict(), canSpawnBatAt(), canSpawnInWaterAt(), canSpawnNetherAt() (+8 more)

### Community 6 - "EntityManager.js"
Cohesion: 0.05
Nodes (69): extraOf(), canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER, AMBIENT_CAP (+61 more)

### Community 7 - "audio.test.js"
Cohesion: 0.04
Nodes (33): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+25 more)

### Community 8 - "Mob.js"
Cohesion: 0.04
Nodes (52): fleeFrom(), FUGITIVE_REST, FUGITIVE_RUN, CAST_TICKS, FANG_COOLDOWN, LASER_CHARGE, SUMMON_COOLDOWN, LOOK (+44 more)

### Community 10 - "events.js"
Cohesion: 0.05
Nodes (48): events, listeners, canLeash(), consume(), creative(), LEASH_BREAK, LEASH_SLACK, lookFacing() (+40 more)

### Community 11 - "mesher.js"
Cohesion: 0.04
Nodes (73): rot(), PATTERN, AO_LEVELS, aoTmp, at(), AXIS, B(), BARREL_AXIS (+65 more)

### Community 12 - "treeFall.js"
Cohesion: 0.06
Nodes (33): fellTree(), findTree(), holdsAxe(), isTreeLeaf(), isTreeLog(), LEAF_DISTANCE, MAX_BLOCKS, MAX_LOGS (+25 more)

### Community 13 - "Keybinds"
Cohesion: 0.05
Nodes (23): lang, ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES (+15 more)

### Community 14 - "Player.js"
Cohesion: 0.05
Nodes (49): blockDrops(), breakTime(), canHarvest(), armorEnchantReduction(), bonusDamage(), enchantLevel(), miningMultiplier(), BREW_SECONDS (+41 more)

### Community 15 - "voltite.js"
Cohesion: 0.08
Nodes (58): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+50 more)

### Community 16 - "EliseGenerator.js"
Cohesion: 0.05
Nodes (55): ELISE_SPAWNS, AWNINGS, blockColumn(), boxColumn(), CELL, courtyard(), DISTRICT_BIOME, districtOf() (+47 more)

### Community 17 - "items/icons.js"
Cohesion: 0.07
Nodes (51): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, CHEST_KINDS(), chestPixel() (+43 more)

### Community 18 - "merveilles.js"
Cohesion: 0.06
Nodes (47): guardSpot(), ENTITY_RENDERERS, ENTITY_TICKERS, MOB_INTERACTIONS, climateOf(), pickVariant(), biomeUnder(), DIM_TICKS (+39 more)

### Community 19 - "World"
Cohesion: 0.09
Nodes (17): setMachineBlockEntities(), Chunk, makeMesh(), equalBytes(), World, makeWorld(), flatWorld(), makeWorld() (+9 more)

### Community 20 - "Mob"
Cohesion: 0.07
Nodes (4): GoalSelector, sulfurAfterStep(), sulfurPhysics(), Mob

### Community 21 - "elise-defis.test.js"
Cohesion: 0.06
Nodes (33): VERDICT, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem(), ARCHEO (+25 more)

### Community 22 - "ai-profondeurs.js"
Cohesion: 0.05
Nodes (17): ChaseGoal, ExplodeGoal, MeleeGoal, GuetteurGoal, GUST_COOLDOWN, GustGoal, HOP_COOLDOWN, isWatched() (+9 more)

### Community 23 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 24 - "blockIndex"
Cohesion: 0.10
Nodes (24): blockIndex(), decorateCaves(), decorateDeep(), decorateSulfur(), placeVegetation(), upper(), decorateLakes(), placeCaveFalls() (+16 more)

### Community 25 - "models.js"
Cohesion: 0.06
Nodes (41): AXOLOTL_SKINS, BAO_COLORS, BOAT_RIBS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, CHICKEN_PAL (+33 more)

### Community 26 - "fonctionnels.js"
Cohesion: 0.07
Nodes (25): BlockEntities, CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, syncFurnaceLit(), tickFurnace(), SMELT_SECONDS (+17 more)

### Community 27 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (36): boxesOf(), canSurvive(), chestBox(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt() (+28 more)

### Community 28 - "citadelle.js"
Cohesion: 0.15
Nodes (36): GRAD3, regionSeed(), BASTION_EXTENT, BASTION_REGION, column(), planBastion(), wallBlock(), balcony() (+28 more)

### Community 29 - "behaviors.js"
Cohesion: 0.08
Nodes (33): buildPortal(), buildPortalInner(), fillFrame(), findFrame(), findNearbyPortal(), isAnyPortal(), isFillable(), lightByPlayer() (+25 more)

### Community 30 - "Body.js"
Cohesion: 0.07
Nodes (19): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, SOLID, hit (+11 more)

### Community 31 - "minimap.test.js"
Cohesion: 0.10
Nodes (16): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), Minimap (+8 more)

### Community 32 - "trees.js"
Cohesion: 0.13
Nodes (37): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+29 more)

### Community 33 - "InventoryScreen"
Cohesion: 0.13
Nodes (6): takeFurnaceXp(), icon(), InventoryScreen, loadList(), saveList(), stackSig()

### Community 34 - "vnoise"
Cohesion: 0.10
Nodes (37): araignee(), araignee_venimeuse(), arpenteur(), baleine(), beluga(), bourrasque(), calmar(), cheval() (+29 more)

### Community 35 - "voltite-machines.js"
Cohesion: 0.09
Nodes (32): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 36 - "blockAnimations.js"
Cohesion: 0.10
Nodes (17): animatable(), bindBlockAnimations(), BlockAnimations, BREAK_TIME, cubeLight(), easeOutBack(), FALL_STEP, key() (+9 more)

### Community 37 - "introWater.js"
Cohesion: 0.11
Nodes (20): clamp01(), easeInOut(), Intro, PAD, buildCells(), CELL_EMPTY, CELL_FILL, CELL_OUTLINE (+12 more)

### Community 38 - "asie.js"
Cohesion: 0.08
Nodes (31): B, BIOME_NAMES_FR, BIOMES, bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform() (+23 more)

### Community 39 - "structures/index.js"
Cohesion: 0.11
Nodes (33): mulberry32(), int(), KINDS, recorded, STRUCTURE_CHESTS, SURFACE_KINDS, PYRAMID_EXTENT, PYRAMID_REGION (+25 more)

### Community 40 - "obtention.test.js"
Cohesion: 0.08
Nodes (23): SEEDS, SHEEP_COLORS, isShearable(), randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH (+15 more)

### Community 41 - "LucineGoal"
Cohesion: 0.07
Nodes (6): airBox(), floorBelow(), HoverGoal, LucineGoal, SwoopGoal, PaperGoal

### Community 42 - "Goal"
Cohesion: 0.06
Nodes (6): BarterGoal, FollowParentGoal, Goal, IdleLookGoal, SulfurGoal, SitGoal

### Community 43 - "ai-merveilles.js"
Cohesion: 0.08
Nodes (22): BLUE_SKULL_CHANCE, canAbsorb(), chestsAround(), CLOUD_GROW_TICKS, CLOUD_TEMPT_RANGE, CopperGolemGoal, FLETRI_BIRTH_POWER, FLETRI_DASH_EVERY (+14 more)

### Community 44 - "Vehicle.js"
Cohesion: 0.08
Nodes (14): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, clamp(), RAIL_DIRS, railExits() (+6 more)

### Community 45 - "rgb"
Cohesion: 0.09
Nodes (36): abeille(), ane(), axolotl(), cerf(), chat(), chauve_souris(), chevre(), dauphin() (+28 more)

### Community 46 - "crafting.js"
Cohesion: 0.06
Nodes (6): findRecipe(), loot, matches(), shapedMatch(), TIER_LEVEL, trim()

### Community 47 - "profondeurs.js"
Cohesion: 0.09
Nodes (33): findGround(), canStandAt(), DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock() (+25 more)

### Community 48 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 49 - "offline.js"
Cohesion: 0.12
Nodes (26): Ambience, BIG_FIRE, birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), fireSound() (+18 more)

### Community 50 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 51 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 52 - "PortalOpening"
Cohesion: 0.17
Nodes (7): openFrame(), easeOutBack(), phase(), PortalOpening, rnd(), smooth(), setup()

### Community 53 - "Menus.js"
Cohesion: 0.12
Nodes (18): showPause(), clockText(), decorate(), UI_ICONS, ago(), controlsHtml(), creditsHtml(), escapeHtml() (+10 more)

### Community 54 - "PlayerView"
Cohesion: 0.15
Nodes (9): tintHeldItem(), ease(), isRummaged(), PlayerView, rummageGrab(), smooth(), drawCurve(), releaseFollow() (+1 more)

### Community 55 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 56 - "AvatarPreview.js"
Cohesion: 0.14
Nodes (19): warmModelTypes(), placeInHand(), addGlint(), glintMaterial(), glintWarmObject(), isEnchanted(), uniforms, guardShaders() (+11 more)

### Community 57 - "EliseGenerator"
Cohesion: 0.13
Nodes (5): EliseGenerator, hash3(), textPixel(), textWidth(), reader()

### Community 58 - ".tick"
Cohesion: 0.08
Nodes (11): carryItems(), fuseLook(), PrimedDynamite, run(), run(), run(), ticks(), run() (+3 more)

### Community 59 - "t"
Cohesion: 0.13
Nodes (11): NAME_CHARS, PAGE_CHARS, TITLE_CHARS, blockName(), t(), debugLines(), BookScreen, leatherTexture() (+3 more)

### Community 60 - "PlayerView.js"
Cohesion: 0.08
Nodes (26): BOW_FULL, CROSSBOW_LOAD, applyArmor(), grainTexture(), PIECES, tintArmor(), _a, _b (+18 more)

### Community 61 - "chestAnimations.js"
Cohesion: 0.10
Nodes (23): _axis, BARREL_GLOW, barrelFrame(), bindChestAnimations(), buffer(), CHEST_DISTANCE, CLOSE_SPRING, DIR (+15 more)

### Community 62 - "TerrainGenerator"
Cohesion: 0.11
Nodes (13): smooth(), spline(), TerrainGenerator, at(), chunk(), generator(), at(), chunk() (+5 more)

### Community 63 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 64 - "commerce.js"
Cohesion: 0.13
Nodes (23): canAfford(), canTrade(), doTrade(), JOB_TRADES, LEVEL_XP, levelOf(), offersFor(), pickN() (+15 more)

### Community 65 - "WorldStorage.js"
Cohesion: 0.14
Nodes (14): deleteWorld(), title, decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), done() (+6 more)

### Community 66 - "water.js"
Cohesion: 0.10
Nodes (23): AQUIFER_CELL, aquiferAt(), blockIndexOffset, cavernBoost(), cellLevel(), DX, DZ, floodStructures() (+15 more)

### Community 67 - "fire.js"
Cohesion: 0.16
Nodes (21): AGES, agesOf(), catchAt(), consume(), def(), ETERNAL, FIRE_MAX_AGE, FIRE_TICK (+13 more)

### Community 68 - "PoleSlideFX"
Cohesion: 0.19
Nodes (9): HEAT_RAMP, heatColor(), KIND, lerp(), MAX_POLE_VOXELS, PoleSlideFX, rnd(), shadedCube() (+1 more)

### Community 69 - "NetherGenerator.js"
Cohesion: 0.10
Nodes (14): bilerp(), BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES (+6 more)

### Community 70 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 72 - "EnchantTables"
Cohesion: 0.15
Nodes (7): clamp01(), easeOut(), EnchantTables, poseEnchantBook(), rnd(), shelfPositions(), rune()

### Community 73 - "buildGoals"
Cohesion: 0.11
Nodes (7): LaserGoal, VexGoal, LurkGoal, offset(), StingGoal, SwimGoal, buildGoals()

### Community 74 - "blocs.js"
Cohesion: 0.14
Nodes (19): currentWorld(), absorbWater(), axeResult(), chainBox(), def(), isWater(), N6, PHARE_BASE (+11 more)

### Community 75 - "spritePixels"
Cohesion: 0.20
Nodes (17): blades(), cropSprite(), drawRail(), drawVegetation(), hex(), leaf(), mixc(), Px (+9 more)

### Community 77 - "features/vegetation.js"
Cohesion: 0.09
Nodes (21): AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS, DEAD_PLANTS, FANS, FLOWERS (+13 more)

### Community 78 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 79 - "mul"
Cohesion: 0.11
Nodes (22): bateau(), boulette_papier(), canard(), clapet(), crane_fletrisseur(), earOf(), guetteur(), mouton() (+14 more)

### Community 80 - "InventoryScreen.js"
Cohesion: 0.15
Nodes (17): fuelValue(), countBookshelves(), FUEL_BREWS, CATEGORIES, ARMOR_SLOTS, ARMORED_SOURCES, fitsSlot(), SLOT_LABELS (+9 more)

### Community 81 - "illageois.js"
Cohesion: 0.12
Nodes (20): clearFangs(), CURSE_INTERVAL, CURSE_RANGE, CURSE_SECONDS, FANG_DAMAGE, FANG_SNAP, fangs, ILLAGERS (+12 more)

### Community 82 - "coffres.test.js"
Cohesion: 0.14
Nodes (14): doubleChest(), meshOne(), buildTreeMesh(), meshOne(), blockBroken(), buildChunkMesh(), paddedIndex(), setChestOpenMeshing() (+6 more)

### Community 83 - "weaponAnim.js"
Cohesion: 0.16
Nodes (16): CAM, COMBO_WINDOW, FP, holdTremble(), IMPACT_T, impactTime(), sampleTrack(), Spring (+8 more)

### Community 84 - "flowerSprites.js"
Cohesion: 0.27
Nodes (20): clamp(), dome(), drawBlackRose(), drawFlowerSprite(), drawSunflowerHead(), GLAUQUE, grain(), hex() (+12 more)

### Community 85 - "Quality.js"
Cohesion: 0.18
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 86 - "ChestAnimations"
Cohesion: 0.18
Nodes (3): disposeHeldItem(), animatedContainer(), ChestAnimations

### Community 87 - "itemName"
Cohesion: 0.20
Nodes (12): LOOT_BLOCKS, bookItems(), craftingSteps(), droppedBy(), dropsItself(), ingredientItems(), recipesFor(), itemsInCategory() (+4 more)

### Community 88 - "sacs-livres.test.js"
Cohesion: 0.24
Nodes (15): BOOK_PAGES, cleanPages(), saveDraft(), signBook(), BUNDLE_CAPACITY, bundleFill(), bundleWeight(), insertInto() (+7 more)

### Community 89 - "enchantTable.js"
Cohesion: 0.24
Nodes (19): bindEnchantTables(), bookBox(), buildEnchantBook(), buildFlipPage(), buildLeaf(), canvasTexture(), coverTexture(), edgeTexture() (+11 more)

### Community 90 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 91 - "headPainter"
Cohesion: 0.26
Nodes (19): agent_antiterroriste(), armPainter(), avocat(), bigNose(), brigand(), citoyen(), conjureur(), gendarme() (+11 more)

### Community 92 - "TerrainMaterial.js"
Cohesion: 0.15
Nodes (10): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky, createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, createWaterMaterial() (+2 more)

### Community 93 - "workbenchAnimations.js"
Cohesion: 0.14
Nodes (15): _axis, bindWorkbenchAnimations(), buffer(), geometryFrom(), halo(), haloMaterial(), hammerAngle(), hammerBoxes() (+7 more)

### Community 94 - "enchanting.js"
Cohesion: 0.23
Nodes (15): applicableEnchants(), applyBook(), applyOffer(), bookCost(), compatible(), describeEnchants(), enchantLabel(), enchantOffers() (+7 more)

### Community 95 - "stations.js"
Cohesion: 0.19
Nodes (16): ENCHANTMENTS, ANVIL_WEAR, anvilResult(), cutCache, directCuts(), durability(), grindstoneResult(), isStone() (+8 more)

### Community 96 - "morts-vivants.js"
Cohesion: 0.18
Nodes (16): cure(), CURE_TICKS, EMERGE_TICKS, freeze(), isInfested(), releaseLepisme(), SWARM_MAX, SWARM_RADIUS (+8 more)

### Community 97 - "blockDecor.js"
Cohesion: 0.18
Nodes (12): iconCanvas(), BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng() (+4 more)

### Community 98 - "DayCycle.js"
Cohesion: 0.12
Nodes (10): DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET, ZENITH_DAY (+2 more)

### Community 100 - "pyramid.js"
Cohesion: 0.17
Nodes (14): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), mainPiece(), interior() (+6 more)

### Community 102 - "commands.js"
Cohesion: 0.15
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+6 more)

### Community 103 - "Experience"
Cohesion: 0.18
Nodes (3): Experience, newSeed(), pointsToNext()

### Community 104 - "heldItem.js"
Cohesion: 0.20
Nodes (15): iconBoxes(), isFlatBlockIcon(), blockGeometries(), blockGeos, boxGeometry(), buildBlockMesh(), buildHeldItem(), buildTerrainBlock() (+7 more)

### Community 106 - "mix"
Cohesion: 0.15
Nodes (15): calmar_luisant(), cloudModel(), fletrisseur(), gelisoufre(), golem_cuivre(), grain(), hippocampe(), joueur() (+7 more)

### Community 107 - "portalOpening.js"
Cohesion: 0.17
Nodes (10): setPortalOpener(), clamp01(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing(), HIT_STOP, ignitionDistances() (+2 more)

### Community 109 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 110 - "surroundings.js"
Cohesion: 0.19
Nodes (9): buildKindTable(), FACING_INDEX, FURNACE_KIND, furnaceInfo(), MAX_FIRES, MAX_FURNACES, MAX_LAVA_TOPS, MAX_TORCHES (+1 more)

### Community 111 - "leashes.js"
Cohesion: 0.20
Nodes (10): collarPoint(), drop(), holderPoint(), snapLeash(), tickLeashes(), KNOT, LeashRenderer, ROPE_A (+2 more)

### Community 112 - "TradeScreen.js"
Cohesion: 0.24
Nodes (6): LEVEL_KEYS, LEVEL_NAMES, parchmentTexture(), plankTexture(), rng(), TradeScreen

### Community 114 - "particles.js"
Cohesion: 0.23
Nodes (7): bindParticleEvents(), DEFAULT_CAPACITY, FLAG, mobMid(), SHAPE, rnd(), WaterfallFX

### Community 115 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 116 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 117 - "useBlock"
Cohesion: 0.19
Nodes (12): useBlock(), st(), use(), st(), use(), keyAt(), key(), st() (+4 more)

### Community 118 - "glow"
Cohesion: 0.20
Nodes (12): baudroie(), biped(), bonhomme_givre(), boule_feu(), engoulevent(), flambeur(), glow(), groinard_zombifie() (+4 more)

### Community 119 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 122 - "treePlacement.js"
Cohesion: 0.27
Nodes (8): isSoil(), placeTrees(), SCRATCH, SCRATCH2, TABLE, treeAt(), growTree(), MAX_TREE_RADIUS

### Community 126 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 129 - "saplings.js"
Cohesion: 0.33
Nodes (7): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), worldIO()

### Community 130 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 133 - "SignEditor"
Cohesion: 0.28
Nodes (3): SIGN_CHARS, SIGN_LINES, SignEditor

### Community 141 - ".constructor"
Cohesion: 0.29
Nodes (5): createCrack(), createHighlight(), outlineBoxes(), outlineGeometry(), unionBox()

### Community 146 - "Atlas"
Cohesion: 0.43
Nodes (3): Atlas, paintedBox(), prepare()

### Community 148 - "enchantFX.test.js"
Cohesion: 0.33
Nodes (6): removeGlint(), BURST_TIME, CHARGE_TIME, MAX_RIGS, fakeWorld(), setup()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1374 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **43 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK_DEFS` connect `blocks.js` to `saplings.js`, `survie.test.js`, `getItem`, `EntityManager.js`, `audio.test.js`, `Mob.js`, `events.js`, `mesher.js`, `treeFall.js`, `Player.js`, `voltite.js`, `items/icons.js`, `merveilles.js`, `elise-defis.test.js`, `models.js`, `fonctionnels.js`, `blocks-behaviors.js`, `citadelle.js`, `behaviors.js`, `minimap.test.js`, `trees.js`, `voltite-machines.js`, `blockAnimations.js`, `obtention.test.js`, `ai-merveilles.js`, `Vehicle.js`, `crafting.js`, `profondeurs.js`, `PlayerView.js`, `chestAnimations.js`, `WorldStorage.js`, `water.js`, `fire.js`, `PoleSlideFX`, `NetherGenerator.js`, `blocs.js`, `features/vegetation.js`, `illageois.js`, `coffres.test.js`, `workbenchAnimations.js`, `enchanting.js`, `stations.js`, `morts-vivants.js`, `blockDecor.js`, `pyramid.js`, `heldItem.js`, `portalOpening.js`, `particles.js`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `blocks.js` be split into smaller, more focused modules?**
  _Cohesion score 0.047173689619732784 - nodes in this community are weakly interconnected._
- **Why does `BLOCK` connect `blocks.js` to `saplings.js`, `survie.test.js`, `getItem`, `main.js`, `EntityManager.js`, `audio.test.js`, `Mob.js`, `events.js`, `mesher.js`, `treeFall.js`, `Player.js`, `voltite.js`, `EliseGenerator.js`, `merveilles.js`, `enchantFX.test.js`, `elise-defis.test.js`, `blockIndex`, `blocks-behaviors.js`, `citadelle.js`, `behaviors.js`, `Body.js`, `minimap.test.js`, `trees.js`, `voltite-machines.js`, `asie.js`, `structures/index.js`, `profondeurs.js`, `water.js`, `fire.js`, `NetherGenerator.js`, `blocs.js`, `features/vegetation.js`, `illageois.js`, `coffres.test.js`, `enchantTable.js`, `enchanting.js`, `morts-vivants.js`, `pyramid.js`, `treePlacement.js`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `getItem` be split into smaller, more focused modules?**
  _Cohesion score 0.04154554263565891 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `getItem`, `main.js`, `EntityManager.js`, `events.js`, `Vehicle.js`, `Mob`, `elise-defis.test.js`, `BlockReader`, `.tick`, `Body.js`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._