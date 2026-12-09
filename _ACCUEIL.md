# Blokara : carte du code

Coffre généré par `npm run obsidian` à partir du graphe Graphify.
Ouvre la **vue graphe** (Ctrl/Cmd+G) : chaque couleur est un grand ensemble du code.
Les notes `_COMMUNITY_…` listent les membres de chaque ensemble ; `graph.canvas` en donne une vue d'ensemble.

# Graph Report - Blokara  (2026-12-09)

## Corpus Check
- 252 files · ~484,361 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 3604 nodes · 9995 edges · 142 communities (106 shown, 36 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 477 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `828d06be`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Player.js
- audio.test.js
- elise-entities.test.js
- crafting.js
- behaviors.js
- mesher.js
- EntityManager
- main.js
- TerrainGenerator.js
- synth.js
- BLOCK_DEFS
- EntityManager.js
- voltite.js
- NetherGenerator
- Mob.js
- structures/index.js
- InventoryScreen
- blockIndex
- portalOpening.js
- gameplay/index.js
- survie.test.js
- BlockReader
- asie.test.js
- ParticleSystem
- items.js
- items/icons.js
- blocks-behaviors.js
- trees.js
- voltite-machines.js
- citadelle.js
- buildModel
- Menus.js
- entity.test.js
- simulation-hooks.js
- Keybinds
- Hud.js
- Mob
- Simulation
- pages.yml
- models.js
- Vehicle.js
- music.js
- vnoise
- rgb
- mobilier.js
- PlayerView
- withState
- steps
- HoverGoal
- portal.js
- .tick
- Blokara
- fonctionnels.js
- EliseCity.js
- EliseGenerator
- blocks.js
- EliseGenerator.js
- i18n.js
- LightEngine
- ItemPreview.js
- PlayerView.js
- Vitals
- BlockAnimations
- attelage.js
- fishing.js
- weaponAnim.js
- Options.js
- treePlacement.js
- Quality.js
- package.json
- buildGoals
- blocs.js
- spritePixels
- BLOCK
- Goal
- heldItem.js
- DayCycle.js
- obtention.test.js
- mul
- survival.js
- Experience
- blockDecor.js
- nether.test.js
- harness.js
- commands.js
- WorldStorage
- ChaseGoal
- headPainter
- transport.test.js
- pyramid.js
- FugitiveGoal
- steps
- Throwables
- Tutorial
- WorldMap
- mobVoices.js
- shaderLib.js
- isSolid
- bowModel.js
- elise-ville.test.js
- specials.js
- ItemPreview
- AvoidPlayerGoal
- FlyGoal
- GoHomeGoal
- SlimeGoal
- LucineGoal
- attelage.test.js
- ItemEntity
- player.test.js
- PostFX
- Chat
- Minimap
- WorkerPool
- Surroundings
- EatGrassGoal
- FollowOwnerGoal
- FollowPartnerGoal
- GhastGoal
- LookAtPlayerGoal
- TemptGoal
- Atlas
- BlockEntities
- sleep.js
- SleepController
- BreedGoal
- IdleLookGoal
- PanicGoal
- StriderGoal
- momie
- Preparation
- Ambience
- CounselGoal
- Sheet
- .sample
- Stats
- .landmarkColumn
- CLAUDE.md
- graphify-hook.sh
- graphify-session.sh

## God Nodes (most connected - your core abstractions)
1. `EntityManager` - 110 edges
2. `withState()` - 96 edges
3. `rgb()` - 87 edges
4. `getItem()` - 84 edges
5. `BLOCK` - 83 edges
6. `BLOCK_DEFS` - 80 edges
7. `blockIndex()` - 72 edges
8. `Player` - 61 edges
9. `vnoise()` - 57 edges
10. `hash2D()` - 52 edges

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

## Communities (142 total, 36 thin omitted)

### Community 0 - "Player.js"
Cohesion: 0.05
Nodes (29): bonusDamage(), ignoresWear(), DRINK_TIME, jumpFactor(), speedFactor(), strengthBonus(), bedRespawnSpot(), stationOf() (+21 more)

### Community 1 - "audio.test.js"
Cohesion: 0.04
Nodes (32): AudioEngine, buildOutputChain(), DEFAULT_BURST, HEARING_DISTANCE, NO_PARAMS, softClipCurve(), initAudioAndParticles(), safeLocalStorage() (+24 more)

### Community 2 - "elise-entities.test.js"
Cohesion: 0.05
Nodes (61): FUGITIVE_RUN, BARTER, COUNSEL, LOOT, rollBarter(), rollCounsel(), rollLoot(), VERDICT (+53 more)

### Community 3 - "crafting.js"
Cohesion: 0.04
Nodes (38): CONTAINER_KEYS, CONTAINER_SIZE, FURNACE_KINDS, SHARED, takeFurnaceXp(), tickFurnace(), blockDrops(), breakTime() (+30 more)

### Community 4 - "behaviors.js"
Cohesion: 0.04
Nodes (65): CAN_CAPACITY, COMPOST_FULL, WATER_GROW_CHANCE, waterArea(), CROPS, dropsOf(), growCrop(), isMature() (+57 more)

### Community 5 - "mesher.js"
Cohesion: 0.04
Nodes (74): rot(), terrainGeometry(), createSpriteAtlas(), createTerrainMaterial(), PATTERN_DEFINES, BLOCK_COUNT, PATTERNS, AO_LEVELS (+66 more)

### Community 6 - "EntityManager"
Cohesion: 0.06
Nodes (5): findGround(), directionText(), EntityManager, rollVerdict(), herdSize()

### Community 7 - "main.js"
Cohesion: 0.03
Nodes (67): findNearbyPortal(), findPortalSite(), portalTypeOf(), BIOME_NAMES, blockAnims, blockDecor, blockEntities, camera (+59 more)

### Community 8 - "TerrainGenerator.js"
Cohesion: 0.04
Nodes (61): B, BIOME_NAMES_FR, BIOMES, AMETHYST, BERRY_BIOMES, CAVE_ROCK, CLOVER_BIOMES, CORALS (+53 more)

### Community 9 - "synth.js"
Cohesion: 0.14
Nodes (64): birdSong(), bubblesSound(), caveWhisper(), cricketSound(), dripSound(), lavaSound(), rumbleSound(), smooth() (+56 more)

### Community 10 - "BLOCK_DEFS"
Cohesion: 0.09
Nodes (34): collisionBoxes(), placementFor(), useBlock(), BASES, BLOCK_DEFS, CHUNK_HEIGHT, CHUNK_SIZE, MAX_Y (+26 more)

### Community 11 - "EntityManager.js"
Cohesion: 0.06
Nodes (58): rayBox(), AMBIENT_CAP, BAT_MAX_Y, biomeSpawns(), canSpawnBatAt(), canSpawnEliseAt(), canSpawnHostileAt(), canSpawnInWaterAt() (+50 more)

### Community 12 - "voltite.js"
Cohesion: 0.08
Nodes (57): AROUND, attachSide(), boxesOf(), breakWithDrops(), BUTTON_TICKS, BUTTONS, buttonTicks(), clip() (+49 more)

### Community 13 - "NetherGenerator"
Cohesion: 0.07
Nodes (7): bilerp(), NetherGenerator, SimplexNoise, ChunkWriter, Structures, NetherStructures, chunk()

### Community 14 - "Mob.js"
Cohesion: 0.06
Nodes (34): fleeFrom(), FUGITIVE_REST, GoalSelector, LOOK, MeleeGoal, MOVE, SeekShadeGoal, WanderGoal (+26 more)

### Community 15 - "structures/index.js"
Cohesion: 0.08
Nodes (46): GRAD3, mulberry32(), torii(), int(), regionSeed(), KINDS, recorded, STRUCTURE_CHESTS (+38 more)

### Community 16 - "InventoryScreen"
Cohesion: 0.10
Nodes (12): dropsItself(), iconURL(), maxStack(), escapeHtml(), InventoryScreen, itemName(), loadList(), same() (+4 more)

### Community 17 - "blockIndex"
Cohesion: 0.10
Nodes (20): setMachineBlockEntities(), createWaterMaterial(), Chunk, makeMesh(), blockIndex(), computeChunkLight(), floodLocal(), equalBytes() (+12 more)

### Community 18 - "portalOpening.js"
Cohesion: 0.10
Nodes (20): PORTAL_TYPES, setPortalOpener(), clamp01(), easeOutBack(), ELISE_TIMES, FOURNAISE_TIMES, frameBasis(), frameRing() (+12 more)

### Community 19 - "gameplay/index.js"
Cohesion: 0.07
Nodes (29): CONTAINER_TYPES, byKey, byKind, DEATH_SAVERS, lookedAtLiquid(), registerItemUse(), useItem(), ARCHEO_ITEMS (+21 more)

### Community 20 - "survie.test.js"
Cohesion: 0.09
Nodes (41): applicableEnchants(), applyBook(), applyOffer(), armorEnchantReduction(), bookCost(), compatible(), countBookshelves(), describeEnchants() (+33 more)

### Community 21 - "BlockReader"
Cohesion: 0.07
Nodes (16): BlockReader, Effects, SHAPES, texture(), textures, cubeDir(), ExplosionFX, FIRE_RAMP (+8 more)

### Community 22 - "asie.test.js"
Cohesion: 0.06
Nodes (27): runCommand(), BLOCK_STYLE, SEA_LEVEL, LOOT_TABLES, TerrainGenerator, at(), cache, census() (+19 more)

### Community 23 - "ParticleSystem"
Cohesion: 0.12
Nodes (4): hexRgb(), ParticlePool, ParticleSystem, rnd()

### Community 24 - "items.js"
Cohesion: 0.08
Nodes (30): bookItems(), craftingSteps(), droppedBy(), ingredientItems(), recipesFor(), blockDef(), CATEGORIES, FUNCTIONAL (+22 more)

### Community 25 - "items/icons.js"
Cohesion: 0.08
Nodes (40): MASKS_OBJETS, SHERD_MOTIFS, BARK, blockFacePixels(), blockPixel(), cache, doorWindow(), drawBlock() (+32 more)

### Community 26 - "blocks-behaviors.js"
Cohesion: 0.09
Nodes (35): boxesOf(), canSurvive(), connectedState(), CONNECTING, currentPlayer(), def(), freeAt(), HANGING (+27 more)

### Community 27 - "trees.js"
Cohesion: 0.14
Nodes (36): acacia(), acajou(), acajouGeant(), beeNest(), blob(), bouleau(), buisson(), cerisier() (+28 more)

### Community 28 - "voltite-machines.js"
Cohesion: 0.09
Nodes (32): addToCampfire(), axisOf(), blockEntities(), comparatorOutput(), containerAt(), def(), dispense(), DISPENSE_ACTIONS (+24 more)

### Community 29 - "citadelle.js"
Cohesion: 0.15
Nodes (31): BASTION_EXTENT, BASTION_REGION, column(), wallBlock(), balcony(), blazeRoom(), boxOf(), bridge() (+23 more)

### Community 30 - "buildModel"
Cohesion: 0.08
Nodes (14): aimArrow(), Arrow, ARROW_GRAVITY, ARROW_SPEED, FORWARD, TIP_GEO, aimFireball(), Fireball (+6 more)

### Community 31 - "Menus.js"
Cohesion: 0.11
Nodes (20): quitToTitle(), showPause(), clockText(), decorate(), icon(), UI_ICONS, ago(), controlsHtml() (+12 more)

### Community 32 - "entity.test.js"
Cohesion: 0.09
Nodes (22): three, TICK, canMergeStacks(), ITEM_LIFETIME, MERGE_RADIUS, mergeStacks(), PICKUP_DELAY_DEFAULT, PICKUP_DELAY_PLAYER (+14 more)

### Community 33 - "simulation-hooks.js"
Cohesion: 0.08
Nodes (28): BAMBOO_SOILS, bambooCanStay(), CACTUS_SOILS, cactusCanStay(), CANE_SOILS, caneCanStay(), canSleepAt(), context (+20 more)

### Community 34 - "Keybinds"
Cohesion: 0.10
Nodes (12): ACTIONS, BY_ID, defaultBindings(), Keybinds, keybinds, load(), NAMES, RESERVED (+4 more)

### Community 35 - "Hud.js"
Cohesion: 0.09
Nodes (16): MAX_AIR, MAX_HEALTH, MAX_HUNGER, bar(), CARDINALS, headingOf(), Hud, ICONS (+8 more)

### Community 37 - "Simulation"
Cohesion: 0.13
Nodes (3): blocked(), posKey(), Simulation

### Community 38 - "pages.yml"
Cohesion: 0.07
Nodes (30): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+22 more)

### Community 39 - "models.js"
Cohesion: 0.08
Nodes (29): AXOLOTL_SKINS, BAO_COLORS, BOAT_WOODS, BUTTERFLY_WINGS, cache, CAT_COATS, DEFS, dragon_braise() (+21 more)

### Community 40 - "Vehicle.js"
Cohesion: 0.09
Nodes (9): Body, BOAT_SPEED, BOAT_TURN, CART_MAX, CART_PUSH, RAIL_DIRS, railExits(), SPECS (+1 more)

### Community 41 - "music.js"
Cohesion: 0.13
Nodes (22): bell(), composePiece(), createMusicBus(), drone(), FIRST_DELAY, LENGTHS, midiToFreq(), MOODS (+14 more)

### Community 42 - "vnoise"
Cohesion: 0.10
Nodes (29): arpenteur(), baleine(), baudroie(), beluga(), biped(), bonhomme_givre(), boule_feu(), calmar() (+21 more)

### Community 43 - "rgb"
Cohesion: 0.12
Nodes (28): abeille(), ane(), araignee(), axolotl(), chat(), chauve_souris(), cheval(), chevre() (+20 more)

### Community 44 - "mobilier.js"
Cohesion: 0.10
Nodes (21): lookFacing(), boxes(), consume(), def(), drop(), face6(), held(), paintingMotif() (+13 more)

### Community 45 - "PlayerView"
Cohesion: 0.13
Nodes (9): tintArmor(), tintHeldItem(), ease(), PlayerView, smooth(), drawCurve(), holdTremble(), releaseFollow() (+1 more)

### Community 46 - "withState"
Cohesion: 0.10
Nodes (26): stateKeyOf(), withState(), bambooClump(), HANGING_LANTERN, pagoda(), planTemple(), platform(), pond() (+18 more)

### Community 47 - "steps"
Cohesion: 0.07
Nodes (25): concurrency, cancel-in-progress, group, REMOTE, jobs, vault, name, on (+17 more)

### Community 48 - "HoverGoal"
Cohesion: 0.10
Nodes (5): airBox(), floorBelow(), HoverGoal, SwoopGoal, PaperGoal

### Community 49 - "portal.js"
Cohesion: 0.12
Nodes (22): berryHarvest(), ETERNAL, igniteAt(), useIgniter(), WART_GROWTH_CHANCE, wearIgniter(), buildPortal(), buildPortalInner() (+14 more)

### Community 50 - ".tick"
Cohesion: 0.09
Nodes (8): carryItems(), PrimedDynamite, run(), run(), run(), run(), run(), run()

### Community 51 - "Blokara"
Cohesion: 0.08
Nodes (23): Architecture, Blocs génériques, Blocs inventés, Blokara, Carrières et puits de mine, Contenu « nature », Contrôles (§7.1), Créatures inventées (+15 more)

### Community 52 - "fonctionnels.js"
Cohesion: 0.11
Nodes (15): currentWorld(), BOOKSHELF_SLOTS, CAMPFIRE_COOK_TICKS, campfireResult(), cauldronUse(), def(), drop(), held() (+7 more)

### Community 53 - "EliseCity.js"
Cohesion: 0.16
Nodes (22): AWNINGS, blockColumn(), boxColumn(), courtyard(), districtOf(), FACADES, floorDiv(), FLOWERS (+14 more)

### Community 54 - "EliseGenerator"
Cohesion: 0.14
Nodes (4): EliseGenerator, hash3(), reader(), plotsOf()

### Community 55 - "blocks.js"
Cohesion: 0.17
Nodes (14): decode(), rleDecode(), rleDecode8(), rleEncode(), decodeChunk(), encodeChunk(), BASE_PATTERNS, BLOCK_BY_KEY (+6 more)

### Community 56 - "EliseGenerator.js"
Cohesion: 0.09
Nodes (21): WALK, ALL_CELLS, ARCHIVE_CHESTS, ARCHIVE_FLOOR, centroid, COURT_CHEST, distToLine(), DOOR (+13 more)

### Community 57 - "i18n.js"
Cohesion: 0.13
Nodes (10): NAME_CHARS, blockName(), lang, nav, t(), debugLines(), NameTagEditor, SIGN_CHARS (+2 more)

### Community 58 - "LightEngine"
Cohesion: 0.16
Nodes (4): LightEngine, MiniWorld, stone(), tunnelWorld()

### Community 59 - "ItemPreview.js"
Cohesion: 0.19
Nodes (12): ALL_TYPES, buildHeldItem(), disposeHeldItem(), placeInHand(), guardShaders(), keep, lightStamp(), warmUp() (+4 more)

### Community 60 - "PlayerView.js"
Cohesion: 0.09
Nodes (21): BOW_FULL, CROSSBOW_LOAD, _a, _b, BOW3_AIM_Q, BOW3_REST_Q, _c, e1 (+13 more)

### Community 62 - "BlockAnimations"
Cohesion: 0.21
Nodes (3): animatable(), BlockAnimations, key()

### Community 63 - "attelage.js"
Cohesion: 0.16
Nodes (15): ENTITY_TICKERS, MOB_INTERACTIONS, collarPoint(), consume(), creative(), drop(), holderPoint(), LEASH_SLACK (+7 more)

### Community 64 - "fishing.js"
Cohesion: 0.14
Nodes (12): randomBook(), BITE_WINDOW, biteDelay(), catchCategory(), FISH, Fishing, isWaterNum(), JUNK (+4 more)

### Community 65 - "weaponAnim.js"
Cohesion: 0.17
Nodes (15): CAM, COMBO_WINDOW, FP, IMPACT_T, impactTime(), sampleTrack(), Spring, SWING_KIND (+7 more)

### Community 66 - "Options.js"
Cohesion: 0.16
Nodes (9): DEFAULT_OPTIONS, DIFFICULTIES, escapeHtml(), FORMATS, loadOptions(), Options, saveOptions(), TABS (+1 more)

### Community 67 - "treePlacement.js"
Cohesion: 0.14
Nodes (16): findSquare(), growSapling(), hasRoom(), SAPLINGS, SOILS, sameBase(), isSoil(), placeTrees() (+8 more)

### Community 68 - "Quality.js"
Cohesion: 0.19
Nodes (13): applyQuality(), applyRenderDistance(), options, qualityLevel(), detectLevel(), levelById(), levelIndex(), pixelRatioFor() (+5 more)

### Community 69 - "package.json"
Cohesion: 0.11
Nodes (16): dependencies, three@^0.170.0, devDependencies, vite@^6.0.0, name, private, scripts, build (+8 more)

### Community 70 - "buildGoals"
Cohesion: 0.13
Nodes (6): BarterGoal, LurkGoal, offset(), StingGoal, SwimGoal, buildGoals()

### Community 71 - "blocs.js"
Cohesion: 0.17
Nodes (18): absorbWater(), axeResult(), chainBox(), COPPER_AGE_CHANCE, def(), isWater(), N6, PHARE_BASE (+10 more)

### Community 72 - "spritePixels"
Cohesion: 0.33
Nodes (12): blades(), cropSprite(), drawFlower(), drawRail(), drawVegetation(), hex(), leaf(), Px (+4 more)

### Community 73 - "BLOCK"
Cohesion: 0.22
Nodes (14): CANOPY, canPreview(), PREVIEW_BLOCKS, previewPixels(), AIR_COLOR, chunkPixels(), columnColor(), MINIMAP_SIZES (+6 more)

### Community 74 - "Goal"
Cohesion: 0.12
Nodes (3): FollowParentGoal, Goal, SitGoal

### Community 75 - "heldItem.js"
Cohesion: 0.16
Nodes (17): drawMask(), iconBoxes(), iconCanvas(), isFlatBlockIcon(), prepareIcon(), shade(), blockGeometries(), blockGeos (+9 more)

### Community 76 - "DayCycle.js"
Cohesion: 0.11
Nodes (11): DAY_LENGTH, DayCycle, HORIZON_DAY, HORIZON_NIGHT, HORIZON_SUNSET, MOON, SUN_DAY, SUN_SUNSET (+3 more)

### Community 77 - "obtention.test.js"
Cohesion: 0.12
Nodes (13): SHEEP_COLORS, isShearable(), ENCHANTMENTS, ARCHEO, BREWING, CREATIVE_ONLY, generatedBlocks(), HAVE (+5 more)

### Community 78 - "mul"
Cohesion: 0.15
Nodes (17): bateau(), boulette_papier(), canard(), cerf(), hippocampe(), joueur(), lapin(), mix() (+9 more)

### Community 79 - "survival.js"
Cohesion: 0.20
Nodes (9): setFishing(), drinkMessage(), initSurvival(), mobXp(), oreXp(), orbTexture(), SIZES, splitXp() (+1 more)

### Community 80 - "Experience"
Cohesion: 0.20
Nodes (6): Experience, newSeed(), ORE_XP, pointsToNext(), SMELT_XP, totalForLevel()

### Community 81 - "blockDecor.js"
Cohesion: 0.18
Nodes (11): BlockDecor, DECOR_MODELS, frontOf(), MOTIFS, paintingCanvas(), plane(), rng(), signCanvas() (+3 more)

### Community 82 - "nether.test.js"
Cohesion: 0.14
Nodes (13): BIOME_POINTS, HOST, LAVA_FALL, LAVA_LEVEL, N4, NETHER_BIOME_NAMES_FR, NETHER_BIOMES, NETHER_CEILING (+5 more)

### Community 83 - "harness.js"
Cohesion: 0.17
Nodes (12): BOX, box(), buildLabel(), buildSaddle(), IRON, LEATHER, LEATHER_DARK, nameTexture() (+4 more)

### Community 84 - "commands.js"
Cohesion: 0.15
Nodes (14): ALIASES, CommandError, COMMANDS, coord(), DIFF_ALIASES, DIFFICULTIES, findItem(), LOCATE (+6 more)

### Community 85 - "WorldStorage"
Cohesion: 0.19
Nodes (6): deleteWorld(), title, done(), req(), WorldStorage, removeStats()

### Community 86 - "ChaseGoal"
Cohesion: 0.15
Nodes (3): ChaseGoal, ExplodeGoal, RangedGoal

### Community 87 - "headPainter"
Cohesion: 0.32
Nodes (15): agent_antiterroriste(), armPainter(), avocat(), brigand(), citoyen(), gendarme(), greffier(), headPainter() (+7 more)

### Community 88 - "transport.test.js"
Cohesion: 0.23
Nodes (12): arrowPayload(), arrowSlot(), BOW_MIN, bowDamage(), CROSSBOW_DAMAGE, fire(), hasArrow(), isArrow() (+4 more)

### Community 89 - "pyramid.js"
Cohesion: 0.18
Nodes (13): LOOSE, crowded(), CRYPT, desertCandidates(), desertSite(), facingBlock(), miniPiece(), planPyramid() (+5 more)

### Community 90 - "FugitiveGoal"
Cohesion: 0.19
Nodes (3): Élise : des raisons d'y aller, BossGoal, FugitiveGoal

### Community 91 - "steps"
Cohesion: 0.15
Nodes (12): jobs, tests, name, on, pull_request, run, uses, with (+4 more)

### Community 92 - "Throwables"
Cohesion: 0.27
Nodes (3): solidAt(), Throwables, run()

### Community 95 - "mobVoices.js"
Cohesion: 0.29
Nodes (11): ALIASES, clack(), defaultVoice(), hash01(), hiss(), mobVoice(), shape(), vocal() (+3 more)

### Community 96 - "shaderLib.js"
Cohesion: 0.23
Nodes (4): Clouds, GLSL_LIGHT, GLSL_NOISE, Sky

### Community 97 - "isSolid"
Cohesion: 0.21
Nodes (8): isSolid(), st(), st(), keyAt(), key(), st(), key(), st()

### Community 98 - "bowModel.js"
Cohesion: 0.31
Nodes (10): box(), buildBow(), lookQuat(), placeStrand(), update(), COLORS, DRAW_LENGTH, limbPoints() (+2 more)

### Community 99 - "elise-ville.test.js"
Cohesion: 0.20
Nodes (10): CELL, DISTRICT_BIOME, DISTRICTS, ROAD, ELISE_BIOME_NAMES_FR, GROUND, cache, gen (+2 more)

### Community 100 - "specials.js"
Cohesion: 0.27
Nodes (9): DIG_CHANCE, isMovable(), MOVABLE, MOVABLE_KEYS, MOVE_CHANCE, moveBlock(), SEEDS, specialTick() (+1 more)

### Community 105 - "SlimeGoal"
Cohesion: 0.25
Nodes (3): heightOf(), SlimeGoal, widthOf()

### Community 107 - "attelage.test.js"
Cohesion: 0.25
Nodes (7): canSaddle(), RIDEABLE, canLeash(), LEASH_BREAK, EFFECTS, makeManager(), makeWorld()

### Community 109 - "player.test.js"
Cohesion: 0.31
Nodes (5): applyArmor(), grainTexture(), PIECES, makePlayer(), platform()

### Community 110 - "PostFX"
Cohesion: 0.22
Nodes (3): GradeShader, PostFX, SanitizeShader

### Community 114 - "Surroundings"
Cohesion: 0.36
Nodes (3): buildKindTable(), MAX_TORCHES, Surroundings

### Community 122 - "Atlas"
Cohesion: 0.36
Nodes (4): Atlas, grain(), paintedBox(), prepare()

### Community 124 - "sleep.js"
Cohesion: 0.25
Nodes (7): MONSTER_RANGE, FACING, FALL_ASLEEP, isBed(), RESTED_SECONDS, standable(), WAKE_FADE

### Community 130 - "momie"
Cohesion: 0.33
Nodes (7): lum(), momie(), noye(), retint(), squelette(), squelette_givre(), zombie()

### Community 132 - "Ambience"
Cohesion: 0.40
Nodes (3): Ambience, noiseBuffer(), shared()

## Knowledge Gaps
- **1 isolated node(s):** `PATH`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1120 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BLOCK` connect `BLOCK` to `Player.js`, `audio.test.js`, `elise-entities.test.js`, `crafting.js`, `behaviors.js`, `mesher.js`, `main.js`, `TerrainGenerator.js`, `BLOCK_DEFS`, `EntityManager.js`, `voltite.js`, `Mob.js`, `structures/index.js`, `portalOpening.js`, `gameplay/index.js`, `survie.test.js`, `asie.test.js`, `items.js`, `blocks-behaviors.js`, `trees.js`, `voltite-machines.js`, `citadelle.js`, `entity.test.js`, `simulation-hooks.js`, `withState`, `portal.js`, `EliseCity.js`, `blocks.js`, `EliseGenerator.js`, `treePlacement.js`, `blocs.js`, `nether.test.js`, `transport.test.js`, `pyramid.js`, `elise-ville.test.js`, `specials.js`, `attelage.test.js`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `rgb()` (e.g. with `papillon()` and `perroquet()`) actually correct?**
  _`rgb()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PATH` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Player.js` be split into smaller, more focused modules?**
  _Cohesion score 0.048501487073896135 - nodes in this community are weakly interconnected._
- **Why does `EntityManager` connect `EntityManager` to `entity.test.js`, `elise-entities.test.js`, `main.js`, `Vehicle.js`, `EntityManager.js`, `attelage.test.js`, `.tick`, `BlockReader`, `.die`, `items.js`, `transport.test.js`, `buildModel`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `audio.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04201680672268908 - nodes in this community are weakly interconnected._
- **Why does `BLOCK_DEFS` connect `BLOCK_DEFS` to `Player.js`, `audio.test.js`, `elise-entities.test.js`, `crafting.js`, `behaviors.js`, `mesher.js`, `TerrainGenerator.js`, `EntityManager.js`, `voltite.js`, `Mob.js`, `portalOpening.js`, `gameplay/index.js`, `survie.test.js`, `asie.test.js`, `items.js`, `items/icons.js`, `blocks-behaviors.js`, `trees.js`, `voltite-machines.js`, `citadelle.js`, `entity.test.js`, `simulation-hooks.js`, `Vehicle.js`, `mobilier.js`, `portal.js`, `fonctionnels.js`, `blocks.js`, `i18n.js`, `PlayerView.js`, `attelage.js`, `fishing.js`, `treePlacement.js`, `blocs.js`, `BLOCK`, `heldItem.js`, `obtention.test.js`, `blockDecor.js`, `nether.test.js`, `transport.test.js`, `sleep.js`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._