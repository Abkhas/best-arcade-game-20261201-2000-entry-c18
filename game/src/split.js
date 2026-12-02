// VOID SPLIT — split: the interlock. SPLIT divides the comet in two;
// JOIN banks the haul; BURST and ORBIT LOCK are the family priced systems.
// Each one is a separate layer with its own cost and its own payout —
// the sim asserts every price, so the HUD can never lie about one.

import { COSTS, SPLIT, WORLD } from './config.js';
import { canAfford, spendShards, endSplit, loseTwin } from './state.js';

// [S] SPLIT: 20 shards, and the comet becomes two for 8 seconds. Both
// collect shards, so the haul doubles — but both must survive. The twin
// starts offset from the comet, on a mirrored velocity, so the two fly
// apart and haul different lines.
export function trySplit(state) {
  if (state.split.active) return { ok: false, why: 'ALREADY SPLIT' };
  if (state.split.twinsUsed >= state.split.twinsTotal) {
    return { ok: false, why: 'NO TWINS LEFT' };
  }
  if (!spendShards(state, COSTS.split)) return { ok: false, why: 'NEED 20 SHARDS' };
  state.split.active = true;
  state.split.secondsLeft = SPLIT.durationSeconds;
  state.split.twinsUsed += 1;
  state.split.haul = 0;
  state.twin = {
    x: state.comet.x + 44,
    y: state.comet.y - 30,
    vx: -state.comet.vx * 0.8,
    vy: -state.comet.vy * 0.8,
    r: WORLD.twinRadius,
  };
  return { ok: true, why: '' };
}

// [J] JOIN: bring the twins back together and bank the haul x1.5. Free
// to press; the payout is the bank. Joining early banks less; holding
// the split banks more but risks losing half the score.
export function tryJoin(state) {
  if (!state.split.active) return { ok: false, banked: 0 };
  const banked = endSplit(state, true);
  return { ok: true, banked };
}

// [B] BURST: 10 shards, and every rock within 190px shatters. The burst
// is the panic button: it costs shards, so it is never free, and it pays
// 200 score per rock shattered, times the multiplier.
export function tryBurst(state) {
  if (!spendShards(state, COSTS.burst)) return { ok: false, cleared: 0 };
  const R = 190;
  let cleared = 0;
  state.rocks = state.rocks.filter((rock) => {
    const d = Math.hypot(rock.x - state.comet.x, rock.y - state.comet.y);
    if (d < R) {
      cleared += 1;
      state.score += 200 * state.multiplier;
      return false;
    }
    return true;
  });
  return { ok: true, cleared };
}

// [O] ORBIT LOCK: 5 shards, and the comet holds its ring for 4 seconds —
// the gravity pull steadies, the multiplier stops decaying, and the next
// slingshot pass pays double. A small price for a safe window.
export function tryLock(state) {
  if (state.locked) return { ok: false, why: 'ALREADY LOCKED' };
  if (!spendShards(state, COSTS.lock)) return { ok: false, why: 'NEED 5 SHARDS' };
  state.locked = true;
  state.lockSeconds = 4;
  return { ok: true, why: '' };
}

export function tickLock(state) {
  if (!state.locked) return;
  state.lockSeconds -= 1 / 60;
  if (state.lockSeconds <= 0) state.locked = false;
}

// A rock hits a twin: the twin dies, the split ends, and HALF the score
// is lost. This is the price printed on the split itself.
export function twinHit(state) {
  return loseTwin(state);
}

// The split HUD line, one line, one system: timer + haul while split,
// the price when ready. Twins are their own rail cell.
export function splitHud(state) {
  if (!state.split.active) {
    return `SPLIT READY · ${COSTS.split} SHARDS`;
  }
  return `SPLIT ${state.split.secondsLeft.toFixed(1)}s · HAUL ${state.split.haul.toLocaleString('en-US')}`;
}
