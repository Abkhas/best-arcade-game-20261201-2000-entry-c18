// VOID SPLIT — state: the whole run in one object, built from the frozen
// save. Nothing here touches the DOM or the canvas; the sim runs it in Node
// and the game loop runs it in the browser, the same code both ways.

import { SAVE, COSTS, SPLIT, BOSS, WORLD } from './config.js';

// A fresh run, starting from the frozen save. The screenshots show this
// state at the moment the comet is split and hauling.
export function createState() {
  return {
    wave: SAVE.wave,
    waveTotal: SAVE.waveTotal,
    waveName: SAVE.waveName,
    score: SAVE.score,
    best: SAVE.best,
    runs: SAVE.runs,
    lives: SAVE.lives,
    shards: SAVE.shards,
    hull: SAVE.hull,
    multiplier: SAVE.multiplier,
    timerSeconds: 45,
    // The comet and its twin. The twin exists while split — the frozen
    // save shows the run mid-split, so the twin is here from the start.
    comet: { x: 640, y: 360, vx: 2.4, vy: -1.8, r: WORLD.cometRadius },
    twin: { x: 684, y: 330, vx: -1.9, vy: 1.4, r: WORLD.twinRadius },
    split: {
      active: true,
      secondsLeft: SAVE.splitSeconds,
      twinsUsed: SAVE.twinsUsed,
      twinsTotal: SAVE.twinsTotal,
      haul: 15300, // the twin haul banked so far this split (TWIN HAUL)
    },
    boss: { name: BOSS.name, hp: BOSS.hp, hpMax: BOSS.hpMax, next: BOSS.next },
    flares: { incoming: BOSS.flaresIncoming, seconds: BOSS.flareSeconds },
    rocks: [],
    shardsOnField: [],
    phase: 'playing', // playing | pick | gameover
    deaths: 0,
    restarts: 0,
    frames: 0,
    over: false,
    overReason: '',
  };
}

// Reset to a new run after game over. The best score carries over; the
// run counter goes up by one, exactly like an arcade cabinet.
export function resetRun(state) {
  const best = Math.max(state.best, state.score);
  const fresh = createState();
  fresh.best = best;
  fresh.runs = state.runs + 1;
  fresh.score = 0;
  fresh.shards = 0;
  fresh.lives = 3;
  fresh.split.active = false;
  fresh.split.secondsLeft = 0;
  fresh.split.haul = 0;
  return fresh;
}

// One frame of the clock. The split timer counts down; the wave timer
// counts down; when the split timer hits zero the twins rejoin on their
// own, without the JOIN payout.
export function tickClock(state) {
  state.frames += 1;
  if (state.timerSeconds > 0 && state.frames % 60 === 0) state.timerSeconds -= 1;
  if (state.split.active) {
    state.split.secondsLeft = Math.max(0, state.split.secondsLeft - 1 / 60);
    if (state.split.secondsLeft <= 0) endSplit(state, false);
  }
}

// The split ends. JOIN banks the haul x1.5; a timeout just ends it.
export function endSplit(state, joined) {
  if (!state.split.active) return 0;
  state.split.active = false;
  state.twin = null;
  if (!joined) return 0;
  const banked = Math.round(state.split.haul * SPLIT.joinPayout);
  state.score += banked;
  state.split.haul = 0;
  return banked;
}

// Losing one twin: the split ends and HALF the score is lost. This is the
// price of the double haul, and it is shown on screen before you split.
export function loseTwin(state) {
  if (!state.split.active) return 0;
  const lost = Math.floor(state.score * SPLIT.halfScoreLoss);
  state.score -= lost;
  state.split.active = false;
  state.twin = null;
  state.split.haul = 0;
  state.lives -= 1;
  state.deaths += 1;
  if (state.lives <= 0) gameOver(state, 'TWIN DOWN');
  return lost;
}

export function gameOver(state, reason) {
  state.over = true;
  state.phase = 'gameover';
  state.overReason = reason;
}

// Hull damage. A rock hit costs 15 hull and resets the multiplier to x1;
// a planet touch ends the run. The multiplier is the score engine, so
// losing it hurts more than losing hull.
export function damageHull(state, amount) {
  state.hull = Math.max(0, state.hull - amount);
  state.multiplier = 1;
  if (state.hull <= 0) {
    state.lives -= 1;
    if (state.lives <= 0) gameOver(state, 'HULL DOWN');
    else state.hull = 100;
  }
}

export function canAfford(state, cost) {
  return state.shards >= cost;
}

export function spendShards(state, cost) {
  if (!canAfford(state, cost)) return false;
  state.shards -= cost;
  return true;
}

export { COSTS };
