// Commandes de jeu (cahier des charges §12, sous-ensemble alpha), en français avec alias anglais.
// Chaque commande reçoit (args, ctx) et rend un texte de réponse (ou lève une erreur lisible).
// ctx = { player, world, cycle, entities, setDifficulty, seed, DAY_LENGTH }.
import { ITEMS, maxStack } from '../items/items.js';
import { itemName } from '../ui/InventoryScreen.js';
import { normalize } from '../items/categories.js';
import { LANGS } from '../i18n.js';

export const DIFFICULTIES = ['paisible', 'facile', 'normal', 'difficile'];

const MODES = { survie: 'survie', s: 'survie', survival: 'survie', 0: 'survie', creatif: 'creatif', c: 'creatif', creative: 'creatif', 1: 'creatif' };
const DIFF_ALIASES = { peaceful: 'paisible', easy: 'facile', hard: 'difficile', 0: 'paisible', 1: 'facile', 2: 'normal', 3: 'difficile' };
// Heures en ticks du cahier : 0 = lever du soleil, 6000 = midi, 12000 = coucher, 18000 = minuit.
const TIMES = { jour: 1000, day: 1000, matin: 0, midi: 6000, noon: 6000, soir: 12000, nuit: 13000, night: 13000, minuit: 18000, midnight: 18000 };

class CommandError extends Error {}

// Structures que /localiser sait trouver (noms acceptés → type de structure).
const LOCATE = {
  carriere: 'carriere', carrieres: 'carriere', quarry: 'carriere',
  puits: 'puits', puits_de_mine: 'puits', shaft: 'puits', mineshaft: 'puits',
  mine: 'mine', village: 'village', donjon: 'donjon', dungeon: 'donjon',
  pyramide: 'pyramide', pyramides: 'pyramide', pyramid: 'pyramide',
  temple: 'temple', pagode: 'temple', sanctuaire: 'temple', pagoda: 'temple', shrine: 'temple',
  tresor: 'tresor', treasure: 'tresor',
  epreuves: 'epreuves', epreuve: 'epreuves', salle_des_epreuves: 'epreuves', trial: 'epreuves', trials: 'epreuves',
};
const LOCATE_NAMES = { carriere: 'Carrière', puits: 'Puits de mine', mine: 'Mine', village: 'Village', donjon: 'Donjon', pyramide: 'Pyramide', temple: 'Temple', tresor: 'Trésor enfoui', epreuves: 'Salle des épreuves' };
const MASC = new Set(['puits', 'village', 'donjon', 'temple', 'tresor']);

/** Retrouve un objet par clé, par nom affiché ou par début de nom (sans accents). */
export function findItem(query) {
  const q = normalize(query).replace(/\s+/g, '_');
  if (ITEMS[q]) return q;
  // Noms affichés en français et en anglais, quelle que soit la langue du jeu.
  const names = (k) => {
    const kind = ITEMS[k].kind === 'block' ? 'block' : 'item';
    return Object.values(LANGS).map((l) => normalize(l[`${kind}.${k}`] ?? '').replace(/\s+/g, '_'));
  };
  const byName = Object.keys(ITEMS).find((k) => names(k).includes(q));
  if (byName) return byName;
  const partial = Object.keys(ITEMS).filter((k) => k.includes(q) || names(k).some((n) => n.includes(q)));
  if (partial.length === 1) return partial[0];
  if (partial.length > 1) throw new CommandError(`Plusieurs objets correspondent : ${partial.slice(0, 6).map(itemName).join(', ')}…`);
  throw new CommandError(`Objet inconnu : ${query}`);
}

/** Coordonnée absolue ou relative (~, ~5). */
function coord(text, base) {
  if (text === undefined) throw new CommandError('Coordonnée manquante');
  if (text.startsWith('~')) return base + (text.length > 1 ? Number(text.slice(1)) : 0);
  const n = Number(text);
  if (!Number.isFinite(n)) throw new CommandError(`Coordonnée invalide : ${text}`);
  return n;
}

const COMMANDS = {
  aide: {
    help: '/aide — liste des commandes',
    run: () => Object.values(COMMANDS).map((c) => c.help).join('\n'),
  },
  gamemode: {
    help: '/gamemode <survie|creatif> — change de mode de jeu',
    run: ([m], { player }) => {
      const mode = MODES[normalize(m ?? '')];
      if (!mode) throw new CommandError('Mode inconnu : survie ou creatif');
      player.setMode(mode);
      return `Mode ${mode === 'creatif' ? 'Créatif' : 'Survie'}`;
    },
  },
  give: {
    help: '/give <objet> [quantité] — donne un objet (nom ou clé : /give pioche_diamant)',
    run: (args, { player }) => {
      if (!args.length) throw new CommandError('Usage : /give <objet> [quantité]');
      let count = 1;
      if (args.length > 1 && /^\d+$/.test(args[args.length - 1])) count = Number(args.pop());
      const id = findItem(args.join(' '));
      count = Math.max(1, Math.min(count, maxStack(id) * 36));
      const left = player.inventory.add(id, count);
      if (left === count) throw new CommandError('Inventaire plein');
      return `${count - left} × ${itemName(id)} donné${count - left > 1 ? 's' : ''}`;
    },
  },
  time: {
    help: '/time set <jour|midi|nuit|minuit|ticks> · /time add <ticks> — règle l’heure',
    run: ([op, value], { cycle, DAY_LENGTH }) => {
      const current = cycle.ticks;
      let ticks;
      if (op === 'set') ticks = TIMES[normalize(value ?? '')] ?? Number(value);
      else if (op === 'add') ticks = current + Number(value);
      else if (op === 'query' || op === undefined) return `Il est ${current} ticks (${cycle.clockText})`;
      else ticks = TIMES[normalize(op)];
      if (!Number.isFinite(ticks)) throw new CommandError('Heure invalide');
      // cycle.time : 0 = minuit ; tick 0 = lever (6 h) → décalage d'un quart de journée.
      const day = Math.floor(cycle.time / DAY_LENGTH);
      const frac = (((ticks / 24000) + 0.25) % 1 + 1) % 1;
      cycle.time = (day + (op === 'add' && frac < (cycle.time / DAY_LENGTH) % 1 ? 1 : 0)) * DAY_LENGTH + frac * DAY_LENGTH;
      return `Heure réglée sur ${cycle.clockText}`;
    },
  },
  tp: {
    help: '/tp <x> <y> <z> — téléporte (~ = position actuelle)',
    run: ([x, y, z], { player }) => {
      const p = player.position;
      const nx = coord(x, p.x), ny = coord(y, p.y), nz = coord(z, p.z);
      player.position.set(nx, ny, nz);
      player.velocity.set(0, 0, 0);
      player.fallDistance = 0;
      player.frozen = true; // attend que le chunk d'arrivée soit chargé
      return `Téléporté en ${nx.toFixed(1)} ${ny.toFixed(1)} ${nz.toFixed(1)}`;
    },
  },
  difficulty: {
    help: '/difficulty <paisible|facile|normal|difficile>',
    run: ([d], { player, setDifficulty }) => {
      if (!d) return `Difficulté : ${player.difficulty}`;
      const diff = DIFF_ALIASES[normalize(d)] ?? normalize(d);
      if (!DIFFICULTIES.includes(diff)) throw new CommandError('Difficulté : paisible, facile, normal ou difficile');
      setDifficulty(diff);
      return `Difficulté : ${diff}`;
    },
  },
  seed: {
    help: '/seed — affiche la seed du monde',
    run: (_, { seed }) => `Seed : ${seed}`,
  },
  kill: {
    help: '/kill — meurt (réapparition)',
    run: (_, { player }) => {
      if (player.creative) throw new CommandError('Impossible en mode Créatif');
      player.vitals.invulnerable = 0;
      player.vitals.damage(1000, 'vide', { bypass: true });
      player.die();
      return 'Tu as été tué.';
    },
  },
  clear: {
    help: '/clear — vide l’inventaire',
    run: (_, { player }) => {
      player.inventory.takeAll();
      return 'Inventaire vidé';
    },
  },
  localiser: {
    help: '/localiser <carriere|puits|mine|village|donjon|pyramide|temple|tresor|epreuves> — position de la plus proche',
    run: ([what], { player, world }) => {
      const kind = LOCATE[normalize(what ?? '')];
      if (!kind) throw new CommandError('Usage : /localiser carriere, puits, mine, village, donjon, pyramide, temple, tresor ou epreuves');
      const structures = world?.generator?.structures;
      if (!structures?.find) throw new CommandError('Rien de tel dans cette dimension');
      const p = player.position;
      // Boîtes de plus en plus grandes autour du joueur : la première qui contient une structure.
      for (const r of [256, 640, 1280, 2560]) {
        const found = structures.find(kind, p.x - r, p.z - r, p.x + r, p.z + r);
        if (!found.length) continue;
        const d = (s) => Math.hypot(s.cx - p.x, s.cz - p.z);
        const best = found.reduce((a, b) => (d(b) < d(a) ? b : a));
        const y = best.top ?? best.cy;
        return `${LOCATE_NAMES[kind]} ${MASC.has(kind) ? 'le' : 'la'} plus proche : ${best.cx} ${y} ${best.cz} (à ${Math.round(d(best))} blocs)`;
      }
      throw new CommandError(`Aucun${MASC.has(kind) ? '' : 'e'} ${LOCATE_NAMES[kind].toLowerCase()} à moins de 2 560 blocs`);
    },
  },
  meteo: {
    help: '/meteo <clair|pluie|orage> [secondes] — change le temps (surface seulement)',
    run: ([kind, secs], { weather }) => {
      if (!weather) throw new CommandError('Pas de météo dans cette dimension');
      if (!kind) return `Météo : ${weather.state.state}`;
      const k = WEATHER_ALIASES[normalize(kind)];
      if (!k) throw new CommandError('Usage : /meteo clair, pluie ou orage [secondes]');
      const seconds = secs === undefined ? undefined : Number(secs);
      if (seconds !== undefined && !(seconds > 0)) throw new CommandError('Durée invalide');
      weather.set(k, seconds);
      return { clair: 'Le ciel se dégage…', pluie: 'Le ciel se couvre, la pluie arrive…', orage: 'L’orage approche…' }[k];
    },
  },
  spawnpoint: {
    help: '/spawnpoint — fixe le point de réapparition ici',
    run: (_, { player }) => {
      const p = player.position;
      player.spawnPoint = { x: p.x, y: p.y, z: p.z };
      return `Point de réapparition : ${Math.floor(p.x)} ${Math.floor(p.y)} ${Math.floor(p.z)}`;
    },
  },
};
const WEATHER_ALIASES = { clair: 'clair', clear: 'clair', soleil: 'clair', beau: 'clair', pluie: 'pluie', rain: 'pluie', neige: 'pluie', orage: 'orage', thunder: 'orage', tempete: 'orage' };
const ALIASES = { weather: 'meteo', temps: 'meteo', help: 'aide', mode: 'gamemode', gm: 'gamemode', donner: 'give', heure: 'time', difficulte: 'difficulty', tuer: 'kill', vider: 'clear', locate: 'localiser' };

/** Exécute une ligne (« /give pain 5 »). Rend { ok, text }. */
export function runCommand(line, ctx) {
  const parts = line.trim().replace(/^\//, '').split(/\s+/).filter(Boolean);
  if (!parts.length) return { ok: false, text: '' };
  const name = normalize(parts.shift());
  const cmd = COMMANDS[ALIASES[name] ?? name];
  if (!cmd) return { ok: false, text: `Commande inconnue : /${name} (tape /aide)` };
  try {
    return { ok: true, text: cmd.run(parts, ctx) };
  } catch (err) {
    if (err instanceof CommandError) return { ok: false, text: err.message };
    throw err;
  }
}

export function commandNames() {
  return Object.keys(COMMANDS);
}
