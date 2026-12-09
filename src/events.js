// Bus d'événements du jeu : les systèmes publient ce qui se passe (bloc cassé, pas, coup…),
// les sons, particules et statistiques s'y abonnent sans dépendre de qui publie.
//
// Événements publiés (données entre accolades) :
//   block:break  { x, y, z, num, by, world } bloc cassé (par 'player', 'explosion', 'physics'…)
//   block:place  { x, y, z, num, by, world } bloc posé
//   block:hit    { x, y, z, num, progress }  coup de pioche pendant le minage (~4 par seconde)
//   block:fall   { x, y, z, num }            bloc soumis à la gravité descendu de (x, y, z) à (x, y − 1, z)
//   block:settle { x, y, z, num }            bloc soumis à la gravité qui ne peut plus descendre
//   block:use    { x, y, z, num, open }      porte, trappe ou portillon ouvert/fermé
//   player:step  { x, y, z, num, sprint }    pas du joueur (num = bloc sous les pieds)
//   player:jump  { x, y, z }
//   player:land  { x, y, z, num, fall }      atterrissage (fall = blocs de chute)
//   player:hurt  { amount, source }
//   player:death { cause }
//   player:eat   { id }
//   player:swing { hit? }                     coup dans le vide ou sur une créature (hit : touchée)
//   player:splash { x, y, z }                 entrée dans l'eau
//   item:pickup  { id, count }
//   mob:hurt     { mob, x, y, z, type }
//   mob:death    { mob, x, y, z, type }
//   mob:ambient  { mob, x, y, z, type }       cri spontané d'une créature
//   mob:breed    { x, y, z, type, baby }     naissance d'un petit
//   explosion    { x, y, z, power }
//   mob:shoot    { mob, x, y, z, type, kind } tir d'une boule de feu
//   ui:click     {}
//   world:ready  {}
//   achievement:unlock { id, tier }        succès débloqué (gameplay/achievements.js)
const listeners = new Map();

export const events = {
  on(name, fn) {
    if (!listeners.has(name)) listeners.set(name, new Set());
    listeners.get(name).add(fn);
    return () => listeners.get(name).delete(fn);
  },
  emit(name, data = {}) {
    const set = listeners.get(name);
    if (!set) return;
    for (const fn of set) {
      try { fn(data); } catch (err) { console.error(`Erreur dans un abonné à « ${name} »`, err); }
    }
  },
  clear() {
    listeners.clear();
  },
};
