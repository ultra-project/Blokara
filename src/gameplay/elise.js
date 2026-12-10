// Défis de la dimension Élise (clic droit avec un objet) :
//   - mandat d'arrêt : rappelle la distance et la direction du prévenu en fuite poursuivi ;
//   - Recueil du droit sur la barre du tribunal (dans Élise) : fait surgir le Grand Contentieux.
// La délivrance du mandat et la récompense du juge sont dans EntityManager.interact.
import { registerItemUse } from './itemUse.js';
import { BLOCK } from '../world/blocks.js';
import { events } from '../events.js';

const say = (text, kind = 'info') => events.emit('elise:message', { text, kind });

registerItemUse({ key: 'mandat_arret' }, ({ player }) => {
  const info = player.entities?.warrantInfo?.(player);
  if (info) say(`Prévenu en fuite : ${info.distance} blocs, ${info.direction}.`);
  else say('Ce mandat a été exécuté. Apportez un dossier à un juge pour en obtenir un autre.');
  return true;
});

registerItemUse({ key: 'recueil_droit' }, ({ player, target }) => {
  if (!target || target.id !== BLOCK.BARRE_TRIBUNAL) return false;
  if (player.world?.dimension?.id !== 'elise') {
    say('La barre ne répond qu’à Élise : le Recueil du droit n’a de force que là-bas.', 'warn');
    return true;
  }
  const em = player.entities;
  if (!em) return false;
  if (em.boss) { say('Le Grand Contentieux est déjà en séance !', 'warn'); return true; }
  const { x, y, z } = target.pos;
  const boss = em.summonBoss(x, y + 1, z);
  if (!boss) { say('La salle est trop encombrée pour ouvrir la séance.', 'warn'); return true; }
  if (!player.creative && player.mode !== 'creatif') player.inventory?.removeFrom?.(player.selected ?? 0, 1);
  say('L’audience est ouverte : le Grand Contentieux se lève !', 'warn');
  return true;
});
