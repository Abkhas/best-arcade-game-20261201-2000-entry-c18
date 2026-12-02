# VOID SPLIT

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c18/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c18/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

One comet becomes two. **VOID SPLIT** is an orbit/gravity slingshot arcade
game: fly the rings, slingshot the planets, haul the shards — and when the
haul gets rich, split.

- **[S] SPLIT (20 shards)** — the comet divides into TWO for 8 seconds.
  Both collect shards, so the haul doubles. But BOTH must survive: lose
  one twin and the split ends and **HALF the score is lost**.
- **[J] JOIN** — bring the twins back together and bank the haul **×1.5**.
  Join early and bank less; hold the split and bank more, at the risk of
  losing half the score.
- **[B] BURST (10 shards)** — shatter every rock within 190px.
- **[O] ORBIT LOCK (5 shards)** — hold the ring for 4 seconds.

THE VOID KING waits at the top of the field, pulling the comet toward it
and telegraphing its next move (NEXT: PULL / HOLD / DEVOUR). FLARES arrive
on a timer — 2 INCOMING, 5s — and the rocks can kill a twin.

## The run in the screenshots

WAVE 8 OF 12 "SPLIT" · SCORE 96,240 · BEST 99,800 · RUNS 71 · LIVES 5 ·
SHARDS 77 · HULL 65% · SPLIT 5.4s · TWINS 2/3 · ×11 · BOSS HP 2/8 · 0:45

Game over ledger (sums exactly to 96,240): SLINGSHOT CHAIN 24,100 +
STAR SHARDS 18,600 + TWIN HAUL 15,300 + PERFECT JOINS 11,200 +
WAVE CLEARS 9,800 + BOSS DAMAGE 8,900 + FLARE DODGES 8,340.

## Source

- `config.js` — every number the game runs on: save, ledger, costs, world
- `state.js` — the run in one object: score, hull, split, boss, clock
- `physics.js` — the orbit slingshot: gravity, passes, shards, rocks
- `world.js` — the field: stars, shard lines, rocks, spawn point
- `split.js` — the interlock: SPLIT, JOIN, BURST, ORBIT LOCK
- `boss.js` — THE VOID KING: pull, hold, devour, flares
- `render.js` — the canvas: field, planets, comet, twin, HUD, cards
- `input.js` — the keys: split, join, burst, lock, restart
- `sim.js` — the headless run: every price and sum asserted
- `dossier.js` — the run record: ledger, save line, outline
- `main.js` — the loop: tick, draw, frame

Play it: open `game/index.html` in a desktop browser (no network needed),
or serve the folder and open http://localhost:8080. Press R for instant
restart.
