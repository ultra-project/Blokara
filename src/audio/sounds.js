// Branchement des bruitages sur le bus d'événements (src/events.js) : chaque événement du jeu
// déclenche la recette de synthèse qui lui correspond, dans la bonne catégorie de volume, et en
// 3D quand l'événement a une position dans le monde.
import { vibrationSound, sniffSound, guetteurRoarSound, sonicChargeSound, sonicBoomSound, windSound, creakSound, crumbleSound, shellShotSound, shellPopSound, fangSound, castSound, vexSound, laserChargeSound, laserFireSound, roarSound, shockSound, dashSound, curseSound, emergeSound, cureBeatSound, curedSound, zombifySound, lepismeSound, tradeSound, levelUpSound, vanishSound, traderBellSound, puffSound, metamorphSound, spawnLaidSound, inkSound, sporeSound, bundleSound, bundleEmptySound, pageSound, signSound, tippedHitSound, nameSound, ropeSound, snapSound, saddleSound, mountSound, glassSound, rocketSound, fireworkSound, brushSound, treasureSound, talismanSound, enchantSound, hornSound, blockSound, jumpSound, hurtSound, deathSound, eatSound, swingSound, splashSound, pickupSound,
  clickSound, thwackSound, explosionSound, fuseSound, noteSound, pistonSound, chestOpenSound, chestSlamSound, workbenchHitSound, workbenchCraftSound, craftTakeSound, forgeHitSound, forgeDunkSound, forgeQuenchSound, quillSound, mapMarkSound, featherSound, arrowWhooshSound, shuttleSound, loomBeatSound, anvilClangSound, anvilShatterSound, grindSound, disenchantSound, sawSpinSound, sawCutSound, bubblingSound, brewPopSound, brewDripSound, brewSparkleSound, compostFillSound, compostReadySound, fireWhooshSound, fireHissSound, needleDropSound, treeCreakSound, treeCrashSound, poleGrabSound, poleRubSound, poleLandSound,
  shellOpenSound, shellCloseSound, mannequinSound, elytraSound, tridentSound, maceSound, bardeSound, beaconActivateSound, beaconDeactivateSound, beaconPulseSound, beaconPowerSound, gurgleSound, cloudBirthSound, cloudCooSound, harnessSound, golemBuildSound, golemClankSound, copperSound, jellySound, witherSound } from './synth.js';
import { bigExplosionSound, armedSound, sirenSound, hammerSmashSound } from './synth.js'; // gros explosifs (entity/explosives.js)
import { mobVoice } from './mobVoices.js';
import { doorSwingSound, doorShutSound, doorSlideSound, doorSoftCloseSound, curtainSound, blindSound, blindLandSound, plantSound } from './fenetresSounds.js';

/** Priorités : en cas de polyphonie pleine, les sons les moins importants cèdent leur voix. */
const P = { ambient: 0, low: 1, normal: 2, high: 3, vital: 5 };

/**
 * @param events    bus d'événements
 * @param engine    AudioEngine
 * @param materials table numéro de bloc → matériau sonore (buildMaterialTable)
 * @returns fonction de désabonnement
 */
export function bindSoundEvents(events, engine, materials) {
  const block = (name, action, e, priority, intensity = 1) => {
    const material = materials[e.num];
    if (!material) return;
    engine.play(name, blockSound, { material, action, intensity }, {
      category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority, burst: BLOCK_BURST,
    });
  };
  const mob = (kind, e, priority) => {
    engine.play(`mob:${kind}`, mobVoice, { type: e.type ?? e.mob?.type, kind }, {
      category: 'creatures', x: e.x, y: e.y + 0.8, z: e.z, priority, maxDistance: kind === 'ambient' ? 20 : 24,
    });
  };

  const off = [
    // Blocs.
    events.on('block:break', (e) => {
      if (e.by === 'ignite') return; // dynamite allumée : la mèche a son propre son
      const byPlayer = (e.by === 'player' || e.by === undefined) && !e.hammer;
      block('block:break', 'break', e, byPlayer ? P.high : P.low, byPlayer ? 1 : 0.7);
    }),
    events.on('block:place', (e) => block('block:place', 'place', e, P.normal)),
    events.on('block:hit', (e) => block('block:hit', 'hit', e, P.normal)),
    // Abattage (render/treeFall.js) : l'arbre craque, s'écrase, puis se brise bloc par bloc.
    events.on('tree:creak', (e) => engine.play('tree:creak', treeCreakSound, { size: e.size }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.high, maxDistance: 48 })),
    events.on('tree:crash', (e) => engine.play('tree:crash', treeCrashSound, { size: e.size }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.high, maxDistance: 64 })),
    // Marteau : un seul gros choc pour tout le carré (les casses des voisins restent discrètes).
    events.on('hammer:smash', (e) => engine.play('hammer:smash', hammerSmashSound, { count: 1 + (e.blocks?.length ?? 0), metal: e.tier !== 'bois' && e.tier !== 'pierre' },
      { category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.high, maxDistance: 40 })),
    events.on('tree:shatter', (e) => block('tree:shatter', 'break', e, P.low, 0.75)),

    // Joueur : sons « dans la tête », sans position.
    events.on('player:step', (e) => {
      const material = materials[e.num];
      if (!material) return;
      engine.play('player:step', blockSound, { material, action: 'step', intensity: e.sprint ? 1.2 : 1 },
        { category: 'joueur', priority: P.low });
    }),
    events.on('player:jump', () => engine.play('player:jump', jumpSound, null, { category: 'joueur', priority: P.low })),
    events.on('player:land', (e) => {
      const fall = e.fall ?? 0;
      if (fall < 0.4) return; // simple descente d'une marche
      const intensity = Math.min(2.2, 0.6 + fall * 0.2); // plus fort si la chute est haute
      engine.play('player:land', blockSound, { material: materials[e.num] ?? 'pierre', action: 'land', intensity },
        { category: 'joueur', priority: fall > 3 ? P.high : P.normal });
    }),
    events.on('player:hurt', () => engine.play('player:hurt', hurtSound, null, { category: 'joueur', priority: P.vital, burst: ONCE })),
    events.on('player:death', () => engine.play('player:death', deathSound, null, { category: 'joueur', priority: P.vital, burst: ONCE })),
    events.on('player:eat', () => engine.play('player:eat', eatSound, null, { category: 'joueur', priority: P.normal })),
    events.on('player:swing', () => engine.play('player:swing', swingSound, null, { category: 'joueur', priority: P.low, gain: 0.8 })),
    events.on('player:splash', (e) => engine.play('player:splash', splashSound, null, {
      category: 'joueur', priority: P.high, x: e.x, y: e.y, z: e.z,
    })),
    events.on('item:pickup', () => engine.play('item:pickup', pickupSound, null, { category: 'joueur', priority: P.normal, burst: PICKUP_BURST })),
    events.on('ui:click', () => engine.play('ui:click', clickSound, null, { category: 'joueur', priority: P.high, burst: ONCE })),

    // Créatures.
    events.on('mob:ambient', (e) => mob('ambient', e, P.low)),
    events.on('mob:hurt', (e) => {
      engine.play('mob:impact', thwackSound, null, { category: 'creatures', x: e.x, y: e.y + 0.8, z: e.z, priority: P.normal });
      mob('hurt', e, P.normal);
    }),
    events.on('mob:death', (e) => mob('death', e, P.high)),
    // Mèche d'un rampeur (si l'événement est publié un jour) : { x, y, z, duration }.
    events.on('mob:fuse', (e) => engine.play('mob:fuse', fuseSound, { duration: e.duration ?? 1.5 }, {
      category: 'creatures', x: e.x, y: e.y + 0.8, z: e.z, priority: P.high,
    })),

    // Voltite : levier, bouton, plaque, répéteur ; pistons ; bloc musical.
    events.on('voltite:click', (e) => engine.play('voltite:click', clickSound, null, {
      category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.normal, burst: BLOCK_BURST,
    })),
    events.on('piston:move', (e) => engine.play('piston:move', pistonSound, { extended: e.extended }, {
      category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.normal, burst: BLOCK_BURST,
    })),
    // Distributeur et lanceur : un déclic pour chaque objet envoyé.
    events.on('dispenser:drop', (e) => engine.play('voltite:click', clickSound, null, {
      category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.normal, burst: BLOCK_BURST,
    })),
    events.on('dispenser:shoot', (e) => engine.play('voltite:click', clickSound, null, {
      category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.normal, burst: BLOCK_BURST,
    })),
    events.on('note:play', (e) => engine.play('note:play', noteSound, { note: e.note, instrument: e.instrument }, {
      category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.high, maxDistance: 48, burst: [4, 0.02],
    })),

    // Explosion : s'entend de loin.
    events.on('archeo:brush', (e) => engine.play('archeo:brush', brushSound, null, { category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.normal })),
    events.on('archeo:found', (e) => engine.play('archeo:found', treasureSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('player:enchant', (e) => engine.play('player:enchant', enchantSound, { power: Math.min(1, (e?.cost ?? 10) / 30) }, {
      category: 'joueur', priority: P.high, burst: ONCE,
    })),
    events.on('talisman:use', () => engine.play('talisman:use', talismanSound, null, { category: 'joueur', priority: P.vital, burst: ONCE })),
    events.on('potion:splash', (e) => engine.play('potion:splash', glassSound, null, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('firework:launch-sound', (e) => engine.play('firework:launch', rocketSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('firework:burst', (e) => engine.play('firework:burst', fireworkSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.high, maxDistance: 120 })),
    events.on('trade:done', (e) => engine.play('trade:done', tradeSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('trade:levelup', (e) => engine.play('trade:levelup', levelUpSound, null, { category: 'joueur', priority: P.vital })),
    events.on('achievement:unlock', (e) => engine.play('achievement:unlock', e.tier === 'normal' ? levelUpSound : treasureSound, null, { category: 'joueur', priority: P.vital })),
    events.on('achievement:unlock', (e) => { if (e.tier !== 'normal') engine.play('achievement:fanfare', levelUpSound, null, { category: 'joueur', priority: P.vital }); }),
    events.on('trader:leave', (e) => engine.play('trader:leave', vanishSound, null, { category: 'creatures', x: e.x, y: e.y + 1, z: e.z, priority: P.normal })),
    events.on('trader:arrive', (e) => engine.play('trader:arrive', traderBellSound, null, { category: 'creatures', x: e.x, y: e.y + 1, z: e.z, priority: P.high, maxDistance: 64 })),
    events.on('mob:puff', (e) => engine.play('mob:puff', puffSound, { inflate: e.inflate }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('mob:metamorph', (e) => engine.play('mob:metamorph', metamorphSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('guetteur:sense', (e) => engine.play('guetteur:sense', vibrationSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('guetteur:sniff', (e) => engine.play('guetteur:sniff', sniffSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('guetteur:roar', (e) => engine.play('guetteur:roar', guetteurRoarSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.vital })),
    events.on('sonic:start', (e) => engine.play('sonic:start', sonicChargeSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.vital })),
    events.on('spectre:hydrate', (e) => engine.play('spectre:hydrate', gurgleSound, { stage: e.stage }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('nuageonnet:birth', (e) => engine.play('nuageonnet:birth', cloudBirthSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('nuageon:grow', (e) => engine.play('nuageon:grow', cloudCooSound, { grow: true }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('nuageon:feed', (e) => engine.play('nuageon:feed', cloudCooSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('nuageon:harness', (e) => engine.play('nuageon:harness', harnessSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('nuageon:unharness', (e) => engine.play('nuageon:unharness', harnessSound, { off: true }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('golem:build', (e) => engine.play('golem:build', golemBuildSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('golem:take', (e) => engine.play('golem:take', golemClankSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.low })),
    events.on('golem:give', (e) => engine.play('golem:give', golemClankSound, { give: true }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.low })),
    events.on('golem:oxidize', (e) => engine.play('golem:oxidize', copperSound, { kind: 'oxidize' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.low })),
    events.on('golem:statue', (e) => engine.play('golem:statue', copperSound, { kind: 'statue' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('golem:scrape', (e) => engine.play('golem:scrape', copperSound, { kind: 'scrape' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('golem:wax', (e) => engine.play('golem:wax', copperSound, { kind: 'wax' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('gelisoufre:hop', (e) => engine.play('gelisoufre:hop', jellySound, { kind: 'hop', heavy: e.kind === 'lourd' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.low })),
    events.on('gelisoufre:land', (e) => engine.play('gelisoufre:land', jellySound, { kind: 'land', heavy: e.kind === 'lourd' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.low })),
    events.on('gelisoufre:kick', (e) => engine.play('gelisoufre:kick', jellySound, { kind: 'kick' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('gelisoufre:absorb', (e) => engine.play('gelisoufre:absorb', jellySound, { kind: 'gulp' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('gelisoufre:eject', (e) => engine.play('gelisoufre:eject', jellySound, { kind: 'plop' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('fletri:summon', (e) => engine.play('fletri:summon', witherSound, { kind: 'summon' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.vital })),
    events.on('fletri:birth', (e) => engine.play('fletri:birth', witherSound, { kind: 'birth' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.vital })),
    events.on('fletri:shoot', (e) => engine.play('fletri:shoot', witherSound, { blue: e.blue }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('fletri:armor', (e) => engine.play('fletri:armor', witherSound, { kind: 'armor' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.vital })),
    events.on('barde:equip', (e) => engine.play('barde:equip', bardeSound, { kind: e.kind }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('barde:remove', (e) => engine.play('barde:remove', bardeSound, { kind: 'remove' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('loup:armorhit', (e) => engine.play('loup:armorhit', bardeSound, { kind: 'hit' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('loup:armorbreak', (e) => engine.play('loup:armorbreak', bardeSound, { kind: 'break' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('loup:armorrepair', (e) => engine.play('loup:armorrepair', bardeSound, { kind: 'repair' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('tatou:brush', (e) => engine.play('tatou:brush', brushSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('trident:throw', (e) => engine.play('trident:throw', tridentSound, { kind: 'throw' }, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('trident:hit', (e) => engine.play('trident:hit', tridentSound, { kind: 'hit' }, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('trident:stuck', (e) => engine.play('trident:stuck', tridentSound, { kind: 'stuck' }, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('trident:return', (e) => engine.play('trident:return', tridentSound, { kind: 'return' }, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('trident:catch', (e) => engine.play('trident:catch', tridentSound, { kind: 'catch' }, { category: 'joueur', priority: P.normal })),
    events.on('trident:riptide', (e) => engine.play('trident:riptide', tridentSound, { kind: 'riptide', level: e.level }, { category: 'joueur', priority: P.high })),
    events.on('masse:smash', (e) => engine.play('masse:smash', maceSound, { fall: e.fall, burst: e.burst }, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('elytres:open', (e) => engine.play('elytres:open', elytraSound, { kind: 'open' }, { category: 'joueur', priority: P.high })),
    events.on('elytres:wind', (e) => engine.play('elytres:wind', elytraSound, { kind: 'wind', speed: e.speed }, { category: 'joueur', priority: P.low })),
    events.on('elytres:boost', (e) => engine.play('elytres:boost', elytraSound, { kind: 'boost' }, { category: 'joueur', priority: P.high })),
    events.on('elytres:crash', (e) => engine.play('elytres:crash', elytraSound, { kind: 'crash' }, { category: 'joueur', priority: P.high })),
    events.on('elytres:close', (e) => { if (e.reason === 'ground') engine.play('elytres:close', elytraSound, { kind: 'land' }, { category: 'joueur', priority: P.normal }); }),
    ...['place', 'hit', 'dress', 'undress', 'pose', 'break'].map((kind) => events.on(`mannequin:${kind}`, (e) => engine.play(`mannequin:${kind}`, mannequinSound, { kind, metal: e.metal },
      { category: 'blocs', x: e.x + 0.5, y: e.y + 1, z: e.z + 0.5, priority: kind === 'break' ? P.high : P.normal }))),
    events.on('clapet:open', (e) => engine.play('clapet:open', shellOpenSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('clapet:close', (e) => engine.play('clapet:close', shellCloseSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('beacon:activate', (e) => engine.play('beacon:activate', beaconActivateSound, { level: e.level }, { category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.vital })),
    events.on('beacon:deactivate', (e) => engine.play('beacon:deactivate', beaconDeactivateSound, null, { category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.high })),
    events.on('beacon:pulse', (e) => engine.play('beacon:pulse', beaconPulseSound, { hit: e.hit }, { category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.low })),
    events.on('beacon:choose', (e) => { if (e.relit) engine.play('beacon:choose', beaconPowerSound, null, { category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.high }); }),
    events.on('fletri:dash', (e) => engine.play('fletri:dash', witherSound, { kind: 'dash' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('fletri:deflect', (e) => engine.play('fletri:deflect', witherSound, { kind: 'deflect' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('fletri:death', (e) => engine.play('fletri:death', witherSound, { kind: 'death' }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.vital })),
    events.on('fletri:charge', (e) => { if (e.mob.spawnTicks % 10 === 0) engine.play('fletri:charge', witherSound, { kind: 'charge', t: e.t }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high }); }),
    events.on('sonic:boom', (e) => engine.play('sonic:boom', sonicBoomSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.vital })),
    events.on('wind:shoot', (e) => engine.play('wind:shoot', windSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('wind:throw', (e) => engine.play('wind:throw', windSound, null, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('wind:burst', (e) => engine.play('wind:burst', windSound, { burst: true }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('souche:creak', (e) => engine.play('souche:creak', creakSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.low })),
    events.on('souche:freeze', (e) => engine.play('souche:freeze', creakSound, { long: true }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('souche:shrug', (e) => engine.play('souche:shrug', creakSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('souche:crumble', (e) => engine.play('souche:crumble', crumbleSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('clapet:fire', (e) => engine.play('clapet:fire', shellShotSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('bullet:pop', (e) => engine.play('bullet:pop', shellPopSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('clapet:teleport', (e) => engine.play('clapet:teleport', shellPopSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('fang:rise', (e) => engine.play('fang:rise', fangSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('mob:cast', (e) => engine.play('mob:cast', castSound, { spell: e.spell }, { category: 'creatures', x: e.x, y: e.y + 1.5, z: e.z, priority: P.high })),
    events.on('vex:summoned', (e) => engine.play('vex:summoned', vexSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('laser:charge', (e) => { if (e.mob.chargeTicks % 8 === 0) engine.play('laser:charge', laserChargeSound, { t: e.t }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high }); }),
    events.on('laser:fire', (e) => engine.play('laser:fire', laserFireSound, null, { category: 'creatures', x: e.tx, y: e.ty, z: e.tz, priority: P.high })),
    events.on('mob:roar-start', (e) => engine.play('mob:roar-start', roarSound, null, { category: 'creatures', x: e.x, y: e.y + 1.5, z: e.z, priority: P.high })),
    events.on('mob:roar', (e) => engine.play('mob:roar', shockSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('mount:dash', (e) => engine.play('mount:dash', dashSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('veilleur:curse', () => engine.play('veilleur:curse', curseSound, null, { category: 'creatures', priority: P.vital })),
    events.on('mob:emerge', (e) => engine.play('mob:emerge', emergeSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('mob:cure-pulse', (e) => engine.play('mob:cure-pulse', cureBeatSound, { t: e.t }, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('mob:cured', (e) => engine.play('mob:cured', curedSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('mob:zombified', (e) => engine.play('mob:zombified', zombifySound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('lepisme:out', (e) => engine.play('lepisme:out', lepismeSound, null, { category: 'creatures', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.normal })),
    events.on('mob:spawnlaid', (e) => engine.play('mob:spawnlaid', spawnLaidSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('mob:ink', (e) => engine.play('mob:ink', inkSound, null, { category: 'creatures', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('mob:unshroom', (e) => engine.play('mob:unshroom', sporeSound, null, { category: 'creatures', x: e.x, y: e.y + 1, z: e.z, priority: P.normal })),
    events.on('bundle:insert', () => engine.play('bundle:insert', bundleSound, {}, { category: 'joueur', priority: P.normal })),
    events.on('bundle:remove', () => engine.play('bundle:remove', bundleSound, { out: true }, { category: 'joueur', priority: P.normal })),
    events.on('bundle:empty', (e) => engine.play('bundle:empty', bundleEmptySound, null, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    // Coffres (render/chestAnimations.js) : ouverture, couvercle qui claque, objets pris ou rangés.
    events.on('chest:open', (e) => engine.play('chest:open', chestOpenSound, { style: e.style }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('chest:slam', (e) => engine.play('chest:slam', chestSlamSound, { style: e.style, force: e.force }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    // Portes, rideaux, stores et jardinières (render/fenetresAnimations.js, gameplay/fenetres.js).
    events.on('door:swing', (e) => engine.play('door:swing', doorSwingSound, { kind: e.kind, open: e.open }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('door:shut', (e) => engine.play('door:shut', doorShutSound, { kind: e.kind, force: e.force }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('door:slide', (e) => engine.play('door:slide', doorSlideSound, { kind: e.kind }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('door:softclose', (e) => engine.play('door:softclose', doorSoftCloseSound, { open: e.open }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('curtain:draw', (e) => engine.play('curtain:draw', curtainSound, { fabric: e.fabric, size: e.size }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('blind:move', (e) => engine.play('blind:move', blindSound, { kind: e.kind, open: e.open }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('blind:land', (e) => engine.play('blind:land', blindLandSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.low })),
    events.on('planter:plant', (e) => engine.play('planter:plant', plantSound, null, { category: 'blocs', x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, priority: P.low })),
    events.on('forge:hit', (e) => engine.play('forge:hit', forgeHitSound, { force: e.force }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('forge:dunk', (e) => engine.play('forge:dunk', forgeDunkSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('forge:quench', (e) => engine.play('forge:quench', forgeQuenchSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('carto:scratch', () => engine.play('carto:scratch', quillSound, null, { category: 'blocs', priority: P.low })),
    events.on('carto:mark', (e) => engine.play('carto:mark', mapMarkSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('fletch:feathers', (e) => engine.play('fletch:feathers', featherSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('fletch:shoot', (e) => engine.play('fletch:shoot', arrowWhooshSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('loom:shuttle', (e) => engine.play('loom:shuttle', shuttleSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('loom:beat', (e) => engine.play('loom:beat', loomBeatSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('anvil:clang', (e) => engine.play('anvil:clang', anvilClangSound, { force: e.force }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('anvil:shatter', (e) => engine.play('anvil:shatter', anvilShatterSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('grind:spin', (e) => engine.play('grind:spin', grindSound, { dur: e.dur }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('grind:runes', (e) => engine.play('grind:runes', disenchantSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('saw:spin', (e) => engine.play('saw:spin', sawSpinSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('brew:boil', (e) => engine.play('brew:boil', bubblingSound, { n: 9, dur: 0.9 }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('brew:bubbling', (e) => engine.play('brew:bubbling', bubblingSound, { n: 3, dur: 0.5 }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.low })),
    events.on('brew:pop', (e) => engine.play('brew:pop', brewPopSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('brew:drip', (e) => engine.play('brew:drip', brewDripSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('brew:sparkle', (e) => engine.play('brew:sparkle', brewSparkleSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('campfire:whoosh', (e) => engine.play('campfire:whoosh', fireWhooshSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('jukebox:needle', (e) => engine.play('jukebox:needle', needleDropSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('campfire:hiss', (e) => engine.play('campfire:hiss', fireHissSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('compost:fill', (e) => engine.play('compost:fill', compostFillSound, { result: e.result }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('compost:ready', (e) => engine.play('compost:ready', compostReadySound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('compost:empty', (e) => engine.play('compost:empty', compostReadySound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('saw:cut', (e) => engine.play('saw:cut', sawCutSound, { dur: e.dur }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('workbench:hit', (e) => engine.play('workbench:hit', workbenchHitSound, { force: e.force }, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('workbench:craft', (e) => engine.play('workbench:craft', workbenchCraftSound, null, { category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('craft:make', () => engine.play('craft:make', craftTakeSound, null, { category: 'joueur', priority: P.normal })),
    events.on('chest:rummage', (e) => engine.play('chest:rummage', bundleSound, { out: !!e.taking }, { category: 'joueur', priority: P.low, gain: 0.7 })),
    events.on('book:page', () => engine.play('book:page', pageSound, null, { category: 'joueur', priority: P.normal })),
    events.on('book:signed', () => engine.play('book:signed', signSound, null, { category: 'joueur', priority: P.high })),
    events.on('arrow:effect', (e) => engine.play('arrow:effect', tippedHitSound, null, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('mob:named', (e) => engine.play('mob:named', nameSound, null, { category: 'joueur', x: e.x, y: e.y + 1, z: e.z, priority: P.high })),
    events.on('leash:attach', (e) => engine.play('leash:attach', ropeSound, null, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('leash:detach', (e) => engine.play('leash:detach', ropeSound, null, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.normal })),
    events.on('leash:knot', (e) => engine.play('leash:knot', ropeSound, null, { category: 'blocs', x: e.x + 0.5, y: e.y + 0.7, z: e.z + 0.5, priority: P.normal })),
    events.on('leash:untie', (e) => engine.play('leash:untie', ropeSound, null, { category: 'blocs', x: e.x + 0.5, y: e.y + 0.7, z: e.z + 0.5, priority: P.normal })),
    events.on('leash:snap', (e) => engine.play('leash:snap', snapSound, null, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('mob:saddle', (e) => engine.play('mob:saddle', saddleSound, null, { category: 'joueur', x: e.x, y: e.y + 1, z: e.z, priority: P.high })),
    events.on('mount:ride', (e) => engine.play('mount:ride', mountSound, null, { category: 'joueur', x: e.x, y: e.y, z: e.z, priority: P.high })),
    events.on('horn:blow', (e) => engine.play('horn:blow', hornSound, null, { category: 'joueur', x: e.x, y: e.y + 1.5, z: e.z, priority: P.vital, maxDistance: 96 })),
    // Rampes de fer : prise, frottement (grains émis par render/poleSlideFX.js), arrivée.
    events.on('pole:grab', () => engine.play('pole:grab', poleGrabSound, null, { category: 'joueur', priority: P.high })),
    events.on('pole:rub', (e) => engine.play('pole:rub', poleRubSound, { speed: e.speed, braking: e.braking }, { category: 'joueur', priority: P.low, burst: [2, 0.05] })),
    events.on('pole:land', (e) => engine.play('pole:land', poleLandSound, { speed: e.speed }, { category: 'joueur', priority: P.high })),
    events.on('explosion', (e) => engine.play('explosion', (e.power ?? 4) >= 6 ? bigExplosionSound : explosionSound, { power: e.power ?? 4 }, {
      category: 'blocs', x: e.x, y: e.y, z: e.z, priority: P.vital, maxDistance: 16 + Math.min(20, e.power ?? 4) * 12, burst: EXPLOSION_BURST,
    })),
    // Gros explosifs : bips de la charge de plastic armée, sirène de la bombe atomique.
    events.on('explosive:armed', (e) => engine.play('explosive:armed', armedSound, { duration: e.duration ?? 5 }, {
      category: 'blocs', x: e.x, y: e.y + 0.5, z: e.z, priority: P.high, maxDistance: 40,
    })),
    events.on('explosive:siren', (e) => engine.play('explosive:siren', sirenSound, { duration: e.duration ?? 10 }, {
      category: 'blocs', x: e.x, y: e.y + 0.5, z: e.z, priority: P.vital, maxDistance: 160,
    })),
  ];
  return () => off.forEach((fn) => fn());
}

const BLOCK_BURST = [3, 0.08];
const PICKUP_BURST = [2, 0.07];
const EXPLOSION_BURST = [2, 0.1];
const ONCE = [1, 0.08];
