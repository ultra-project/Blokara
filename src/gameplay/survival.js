// Survie approfondie : point d'entrée qui branche l'expérience, l'enchantement, les potions, la pêche,
// l'agriculture et le sommeil sur le jeu. main.js appelle `initSurvival({ scene, world, player, entities,
// cycle, hud, t })` une fois le jeu construit ; ce module crée les orbes, la pêche et le sommeil, et
// s'abonne aux événements qui donnent de l'expérience.
import { events } from '../events.js';
import { registerUse } from '../world/behaviors.js';
import { BASES } from '../world/blocks.js';
import { XpOrbs } from './xpOrbs.js';
import { Fishing, setFishing } from './fishing.js';
import { SleepController } from './sleep.js';
import { setSimulationContext } from './simulation-hooks.js';
import { oreXp, mobXp } from './xp.js';
import { drinkMessage } from './potions.js';
import './farming.js';

// Table d'enchantement : ouvre l'écran d'enchantement (les objets reviennent à la fermeture).
if (BASES.table_enchantement) {
  registerUse('table_enchantement', ({ player, x, y, z }) => {
    player?.onOpenScreen?.('enchantement', { type: 'enchantement', x, y, z });
    return true;
  });
}

/** Branche la survie sur le jeu. Rend { orbs, fishing, sleep, update(dt) }. */
export function initSurvival({ scene, world, player, entities, cycle, hud }) {
  const orbs = new XpOrbs({ scene, world, player });
  const fishing = new Fishing({ scene, world, player, entities, orbs });
  setFishing(fishing);
  const say = (text, kind = 'info', icon) => hud?.toast?.(text, kind, icon);
  player.onMessage = (text) => say(text);
  const sleep = new SleepController({ cycle, entities, onMessage: (text) => say(text, 'ok', 'sparkle') });
  setSimulationContext({ sleep });

  const offs = [
    // Créatures tuées par le joueur.
    events.on('mob:death', ({ mob, x, y, z }) => {
      if (!mob?.hitByPlayer) return;
      const xp = mobXp(mob);
      if (xp > 0) orbs.spawn(x, y + 0.5, z, xp);
    }),
    // Minerais cassés (avec le bon outil : il y a eu un butin).
    events.on('block:harvested', ({ x, y, z, key }) => {
      const xp = oreXp(key);
      if (xp > 0) orbs.spawn(x + 0.5, y + 0.5, z + 0.5, xp);
    }),
    // Sortie du fourneau.
    events.on('furnace:take', ({ xp }) => {
      if (xp > 0) orbs.spawn(player.position.x, player.position.y + 0.5, player.position.z, xp);
    }),
    // Naissance d'un petit.
    events.on('mob:breed', ({ x, y, z }) => orbs.spawn(x, y + 0.5, z, 1 + Math.floor(Math.random() * 7))),
    // Mort du joueur : une partie de l'expérience reste sur place.
    events.on('player:death', () => {
      const p = player.position;
      const xp = player.xp.dropOnDeath();
      if (xp > 0) orbs.spawn(p.x, p.y + 0.5, p.z, xp);
      fishing.cancel();
    }),
    // Potion bue : l'effet est annoncé, et quelques étincelles de sa couleur.
    events.on('player:drink', ({ id }) => {
      const text = drinkMessage(id);
      if (text) say(text, 'ok', 'sparkle');
      const p = player.position;
      entities?.particles?.('spark', p.x, p.y + 1.2, p.z, 8, { spread: 0.5, speed: 1, size: 0.14 });
    }),
    events.on('player:bed-missing', () => say('Ton lit a disparu ou est bloqué : retour au point de départ', 'warn')),
  ];
  let lastLevel = player.xp.level;

  return {
    orbs, fishing, sleep,
    update(dt) {
      orbs.update(dt);
      fishing.update(dt);
      sleep.update(dt);
      if (player.xp.level > lastLevel && lastLevel >= 0) {
        say(`Niveau ${player.xp.level} !`, 'ok', 'sparkle');
        events.emit('player:levelup', { level: player.xp.level });
      }
      lastLevel = player.xp.level;
    },
    dispose() { for (const off of offs) off(); },
  };
}
