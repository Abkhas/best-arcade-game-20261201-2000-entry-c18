// VOID SPLIT — input: the keys. Every key answers on the same frame it
// is pressed — criterion 3. The keys are the priced systems: S splits,
// J joins, B bursts, O locks, R restarts instantly. Arrow keys steer;
// the comet otherwise flies its orbit on its own.

import { trySplit, tryJoin, tryBurst, tryLock } from './split.js';
import { resetRun } from './state.js';

// Wire the keys to a state object and a boss object. Returns an object
// with a `detach` that removes the listeners, and a `lastAction` record
// the HUD can show ("SPLIT! −20 SHARDS", "JOIN BANKED ×1.5").
export function bindInput(state, boss) {
  const input = {
    keys: new Set(),
    lastAction: '',
    lastActionAt: 0,
  };

  function note(message) {
    input.lastAction = message;
    input.lastActionAt = Date.now();
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    input.keys.add(key);

    if (state.phase === 'gameover') {
      if (key === 'r') {
        const next = resetRun(state);
        Object.assign(state, next);
        state.restarts += 1;
        note('RESTART — NEW RUN');
      }
      return;
    }
    if (state.phase === 'pick') {
      const pick = ['1', '2', '3'].indexOf(key);
      if (pick >= 0) {
        state.phase = 'playing';
        note(`PICKED CARD ${key}`);
      }
      return;
    }

    if (key === 's') {
      const r = trySplit(state);
      note(r.ok ? 'SPLIT! −20 SHARDS' : `SPLIT FAILED — ${r.why}`);
    } else if (key === 'j') {
      const r = tryJoin(state);
      note(r.ok ? `JOIN BANKED ×1.5 — +${r.banked.toLocaleString('en-US')}` : 'NOT SPLIT');
    } else if (key === 'b') {
      const r = tryBurst(state);
      note(r.ok ? `BURST! ${r.cleared} ROCKS SHATTERED` : 'NEED 10 SHARDS');
    } else if (key === 'o') {
      const r = tryLock(state);
      note(r.ok ? 'ORBIT LOCK — RING HELD 4s' : `LOCK FAILED — ${r.why}`);
    } else if (key === 'r') {
      const next = resetRun(state);
      Object.assign(state, next);
      state.restarts += 1;
      note('RESTART — NEW RUN');
    }
  }

  function onKeyUp(event) {
    input.keys.delete(event.key.toLowerCase());
  }

  // Steering: arrows nudge the comet's velocity, a little each frame.
  // The orbit does the flying; the player does the aiming.
  function steer(state) {
    const push = 0.09;
    if (input.keys.has('arrowleft')) state.comet.vx -= push;
    if (input.keys.has('arrowright')) state.comet.vx += push;
    if (input.keys.has('arrowup')) state.comet.vy -= push;
    if (input.keys.has('arrowdown')) state.comet.vy += push;
  }

  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);

  return {
    input,
    steer,
    detach() {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
    },
  };
}
