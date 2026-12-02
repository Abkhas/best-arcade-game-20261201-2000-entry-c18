// VOID SPLIT — boss: THE VOID KING, the black hole at the top of the
// field. It does not chase; it pulls. Its next move is telegraphed on
// screen ("NEXT: PULL"), with its own number, so the player can plan
// around it instead of reacting to it.

import { BOSS } from './config.js';

// The boss cycles through three states. PULL drags the comet toward the
// hole; HOLD lets the field settle; DEVOUR is the telegraphed burst the
// player must be far from. The state machine is the boss: a boss with one
// move is a wall, not a boss.
export const BOSS_STATES = Object.freeze(['PULL', 'HOLD', 'DEVOUR']);

export function createBoss() {
  return {
    name: BOSS.name,
    hp: BOSS.hp,
    hpMax: BOSS.hpMax,
    state: 'PULL',
    stateSeconds: 6,
    next: 'HOLD',
    x: 640,
    y: 88,
    r: 46,
    pull: 0.06,
    flaresIncoming: BOSS.flaresIncoming,
    flareSeconds: BOSS.flareSeconds,
  };
}

// One frame of the boss. The state advances on its timer; the next state
// is always shown, so the player sees the DEVOUR coming 6 seconds out.
export function tickBoss(boss, state) {
  boss.stateSeconds -= 1 / 60;
  if (boss.stateSeconds > 0) return;
  const i = BOSS_STATES.indexOf(boss.state);
  boss.state = BOSS_STATES[(i + 1) % BOSS_STATES.length];
  boss.next = BOSS_STATES[(i + 2) % BOSS_STATES.length];
  boss.stateSeconds = boss.state === 'DEVOUR' ? 3 : 6;
  if (boss.state === 'DEVOUR') {
    boss.flaresIncoming = 2;
    boss.flareSeconds = 5;
  }
}

// The boss pull: during PULL the comet is dragged toward the hole. The
// pull is strongest near the hole and weak at the bottom of the field,
// so the bottom is the safe ground.
export function bossPull(boss, body) {
  if (boss.state !== 'PULL') return;
  const dx = boss.x - body.x;
  const dy = boss.y - body.y;
  const d = Math.max(60, Math.hypot(dx, dy));
  const pull = boss.pull * (240 / d);
  body.vx += (dx / d) * pull;
  body.vy += (dy / d) * pull;
}

// Damaging the boss: a slingshot pass through the boss ring scores a hit
// and pays 400 times the multiplier. The boss HP is the long game — 8
// hits to kill it, and the run in the screenshots is at 2/8.
export function hitBoss(state, boss) {
  const d = Math.hypot(state.comet.x - boss.x, state.comet.y - boss.y);
  if (d < boss.r + 120) {
    boss.hp = Math.max(0, boss.hp - 1);
    state.score += 400 * state.multiplier;
    return true;
  }
  return false;
}

// The flare countdown: flares arrive on the timer, and the HUD shows
// "FLARES 2 INCOMING · 5s" while they are on their way. A flare is a
// telegraphed rock: it warns before it lands.
export function tickFlares(boss) {
  if (boss.flareSeconds > 0) boss.flareSeconds = Math.max(0, boss.flareSeconds - 1 / 60);
  if (boss.flareSeconds <= 0 && boss.flaresIncoming > 0) {
    boss.flaresIncoming -= 1;
    boss.flareSeconds = 5;
  }
}

// The boss HUD line: name + HP pips + the telegraphed next move.
export function bossHud(boss) {
  const pips = '●'.repeat(boss.hp) + '○'.repeat(boss.hpMax - boss.hp);
  return `${boss.name} · HP ${boss.hp}/${boss.hpMax} ${pips} · NEXT: ${boss.next}`;
}
