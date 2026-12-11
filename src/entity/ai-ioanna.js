// Comportement de la Grande Diva, boss d'Ιωάννα (src/gameplay/ioanna.js la fait entrer en scène quand les
// neuf clés sont posées). Trois numéros, de plus en plus rapprochés quand elle « monte d'une octave »
// (phase 2, sous la moitié de ses points de vie) :
//   - note sifflée : elle lève le micro (1,2 s d'élan), puis une onde de choc repousse et blesse tout ce
//     qui est à moins de WHISTLE_RADIUS blocs ; l'effet visuel est dessiné par render/ioannaFX.js ;
//   - volée de croches : un éventail de notes lumineuses (projectiles 'note') tiré vers la cible ;
//   - rappel des neuf biomes : deux ou trois hostiles des biomes surgissent autour d'elle.
import * as THREE from 'three';
import { Goal } from './ai.js';
import { events } from '../events.js';

export const WHISTLE_RADIUS = 9;
export const WHISTLE_WINDUP = 24;     // ticks d'élan avant l'onde
export const WHISTLE_DAMAGE = 7;
export const DIVA_MINIONS = [
  'disque_raye', 'comete_errante', 'lapin_masque', 'nuage_en_pleurs', 'livre_rancunier', 'effaceur_lacuna', 'singe_aile', 'epine_froide',
];
const AXIS_Y = new THREE.Vector3(0, 1, 0);

export class DivaGoal extends Goal {
  constructor(mob) {
    super(mob, 0, 0);
    this.timer = 0;
    this.volley = 0;
    this.fan = 0;
    this.call = 0;
  }

  canStart() { return !!this.mob.target && this.mob.alive; }

  tick() {
    const m = this.mob, ctx = m.ctx, t = m.target;
    this.timer++;
    if (!m.enraged && m.hp <= m.maxHp / 2) {
      m.enraged = true;
      m.spec.attackInterval = m.base.attackInterval * 0.7;
      m.spec.runSpeed = m.base.runSpeed * 1.25;
      m.spec.speed = m.base.speed * 1.25;
      m.whistleTicks = WHISTLE_WINDUP; // elle ouvre la phase 2 par une note
      events.emit('ioanna:boss', { mob: m, phase: 2 });
    }
    // Note sifflée : élan, puis onde.
    if (m.whistleTicks > 0) {
      m.faceToward?.(t.position.x - m.position.x, t.position.z - m.position.z);
      if (--m.whistleTicks === 0) this.whistle();
      return;
    }
    const whistleEvery = m.enraged ? 150 : 220;
    const dist = Math.hypot(t.position.x - m.position.x, t.position.z - m.position.z);
    if (this.timer % whistleEvery === 90 && dist < WHISTLE_RADIUS + 4) {
      m.whistleTicks = WHISTLE_WINDUP;
      events.emit('ioanna:windup', { mob: m, x: m.position.x, y: m.position.y, z: m.position.z });
      return;
    }
    // Rappel des biomes.
    const callEvery = m.enraged ? 200 : 300;
    if (this.timer % callEvery === 150) {
      const type = DIVA_MINIONS[this.call++ % DIVA_MINIONS.length];
      const out = ctx.summonMinions?.(m, type, m.enraged ? 3 : 2) ?? [];
      if (out.length) events.emit('ioanna:call', { mob: m, type, minions: out });
    }
    // Volée de croches en éventail.
    if (this.timer % (m.enraged ? 60 : 90) === 0 && m.canSeeTarget && dist > 3 && dist < 26) {
      this.volley = m.enraged ? 7 : 5;
      this.fan = 0;
    }
    if (this.volley > 0 && this.timer % 3 === 0) {
      const n = m.enraged ? 7 : 5;
      const k = this.fan++ - (n - 1) / 2;
      this.volley--;
      const ball = ctx.shootFireball?.(m, t, 'note');
      if (ball) ball.velocity.applyAxisAngle(AXIS_Y, k * 0.16);
      m.attackAnim = 1;
    }
  }

  /** L'onde de la note sifflée : repousse et blesse le joueur et les créatures proches (pas ses renforts). */
  whistle() {
    const m = this.mob, ctx = m.ctx, p = m.position;
    events.emit('ioanna:whistle', { mob: m, x: p.x, y: p.y, z: p.z, radius: WHISTLE_RADIUS, enraged: !!m.enraged });
    const pl = ctx.player;
    if (pl && !pl.dead) {
      const dx = pl.position.x - p.x, dz = pl.position.z - p.z, d = Math.hypot(dx, dz);
      if (d < WHISTLE_RADIUS && Math.abs(pl.position.y - p.y) < 6) {
        const k = 1 - d / WHISTLE_RADIUS;
        const hit = ctx.hurtPlayer?.(m, Math.round(WHISTLE_DAMAGE * (0.5 + k * 0.5)), 'mob', dx, dz);
        if (hit && pl.velocity) {
          const len = d || 1, push = 7 + k * 6;
          pl.velocity.x += dx / len * push;
          pl.velocity.z += dz / len * push;
          pl.velocity.y = Math.max(pl.velocity.y, 6 + k * 3);
          pl.onGround = false;
        }
      }
    }
    for (const o of ctx.mobs ?? []) {
      if (o === m || !o.alive || o.base.ioanna) continue;
      const dx = o.position.x - p.x, dz = o.position.z - p.z, d = Math.hypot(dx, dz);
      if (d < WHISTLE_RADIUS) o.hurt(WHISTLE_DAMAGE, { x: dx, z: dz }, { attacker: m, knockback: 1.6 });
    }
  }
}
