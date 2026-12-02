// VOID SPLIT — sim: the headless run. Every price, every payout and
// every sum is asserted here, in Node, with no canvas and no DOM. The
// checks.json dossier check runs this file; if any assertion fails, the
// entry is not ready. Run it: node game/src/sim.js

import { SAVE, LEDGER, COSTS, SPLIT } from './config.js';
import { createState, tickClock, endSplit, loseTwin, damageHull, gameOver } from './state.js';
import { gravityStep, moveBody, collectShards, rockHits, planetTouch, bounceEdge, slingshotPass } from './physics.js';
import { makeStars, makeShards, makeRocks, stepRocks } from './world.js';
import { trySplit, tryJoin, tryBurst, tryLock, tickLock } from './split.js';
import { createBoss, tickBoss, bossPull, hitBoss, tickFlares } from './boss.js';
import { ledgerSum, ledgerMatchesSave, saveLine } from './dossier.js';

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  if (!ok) console.error(`FAIL ${name} ${detail}`);
}

function runSim() {
  // The ledger sums exactly to the frozen score.
  check('ledger sums to score', ledgerSum() === SAVE.score, `${ledgerSum()} vs ${SAVE.score}`);
  check('ledger matches save', ledgerMatchesSave());
  check('ledger has 7 rows', LEDGER.length === 7);
  check('save line names the run', saveLine().includes('WAVE 8 OF 12 SPLIT') && saveLine().includes('96,240'));

  // The world is deterministic: the same seed, the same field.
  const starsA = makeStars();
  const starsB = makeStars();
  check('starfield is deterministic', JSON.stringify(starsA) === JSON.stringify(starsB));
  check('starfield has 420 stars', starsA.length === 420);
  const shards = makeShards();
  check('shard lines cover 3 planets', shards.length === 27);
  const rocks = makeRocks();
  check('rocks are 7', rocks.length === 7);

  // SPLIT costs 20 shards and doubles the haul. The frozen save shows
  // the run mid-split, so each test first ends that split, then splits
  // fresh — trySplit rightly refuses while a split is already active.
  const s1 = createState();
  s1.shards = 77;
  endSplit(s1, false);
  s1.shardsOnField = [{ x: s1.comet.x, y: s1.comet.y, r: 6, spin: 0 }];
  const split = trySplit(s1);
  check('split costs 20 shards', split.ok && s1.shards === 57, `shards ${s1.shards}`);
  check('split activates the twin', s1.split.active && s1.twin !== null);
  check('split timer is 8s', s1.split.secondsLeft === SPLIT.durationSeconds);
  check('split uses one twin charge', s1.split.twinsUsed === 3, `twinsUsed ${s1.split.twinsUsed}`);
  const gained = collectShards(s1);
  check('split haul counts the shard', gained > 0 && s1.split.haul === gained);

  // SPLIT with too few shards is refused, and the shards stay.
  const s2 = createState();
  s2.shards = 10;
  endSplit(s2, false);
  const refused = trySplit(s2);
  check('split refused under 20 shards', !refused.ok && s2.shards === 10);

  // JOIN banks the haul x1.5.
  const s3 = createState();
  s3.shards = 77;
  endSplit(s3, false);
  trySplit(s3);
  s3.split.haul = 15300;
  const scoreBefore = s3.score;
  const join = tryJoin(s3);
  check('join banks haul x1.5', join.ok && join.banked === Math.round(15300 * 1.5), `banked ${join.banked}`);
  check('join adds the bank to score', s3.score === scoreBefore + join.banked);
  check('join ends the split', !s3.split.active && s3.twin === null);

  // Losing a twin halves the score.
  const s4 = createState();
  s4.shards = 77;
  endSplit(s4, false);
  trySplit(s4);
  s4.score = 96240;
  const lost = loseTwin(s4);
  check('twin loss halves the score', lost === 48120 && s4.score === 48120, `lost ${lost}`);
  check('twin loss costs a life', s4.lives === SAVE.lives - 1);
  check('twin loss ends the split', !s4.split.active);

  // BURST costs 10 and clears rocks in range.
  const s5 = createState();
  s5.shards = 77;
  s5.rocks = [{ x: s5.comet.x + 50, y: s5.comet.y, vx: 0, vy: 0, r: 16, spin: 0 }];
  const burst = tryBurst(s5);
  check('burst costs 10 shards', burst.ok && s5.shards === 67);
  check('burst clears a rock in range', burst.cleared === 1 && s5.rocks.length === 0);

  // ORBIT LOCK costs 5 and holds the ring.
  const s6 = createState();
  s6.shards = 77;
  const lock = tryLock(s6);
  check('lock costs 5 shards', lock.ok && s6.shards === 72 && s6.locked === true);
  tickLock(s6);
  check('lock ticks down', s6.lockSeconds < 4);

  // Hull damage resets the multiplier; hull at zero costs a life.
  const s7 = createState();
  s7.multiplier = 11;
  damageHull(s7, 15);
  check('hull damage resets multiplier', s7.multiplier === 1 && s7.hull === 50);

  // The boss cycles PULL -> HOLD -> DEVOUR and telegraphs the next move.
  const boss = createBoss();
  check('boss starts PULL', boss.state === 'PULL' && boss.next === 'HOLD');
  check('boss HP is 2/8', boss.hp === 2 && boss.hpMax === 8);
  for (let i = 0; i < 360; i++) tickBoss(boss, createState());
  check('boss advances its state machine', boss.state !== 'PULL' || boss.stateSeconds < 6);
  const pullState = createState();
  const vxBefore = pullState.comet.vx;
  bossPull({ ...boss, state: 'PULL', x: 640, y: 88, pull: 0.06 }, pullState.comet);
  check('boss pull moves the comet', pullState.comet.vx !== vxBefore || pullState.comet.vy !== 0);

  // Physics: gravity bends the path, the comet moves, the edge bounces.
  const p = createState();
  const vyBefore = p.comet.vy;
  gravityStep(p.comet);
  check('gravity bends the comet', p.comet.vy !== vyBefore);
  moveBody(p.comet);
  check('comet moves', p.comet.x !== 640 || p.comet.y !== 360);
  p.comet.x = 5;
  bounceEdge(p.comet, 1280, 720);
  check('edge bounces the comet', p.comet.vx > 0 && p.comet.x >= p.comet.r);

  // A slingshot pass raises the multiplier.
  const s8 = createState();
  s8.comet.x = 880 - 196;
  s8.comet.y = 380;
  s8.comet.vx = 0;
  s8.comet.vy = 3;
  s8.multiplier = 11;
  const passed = slingshotPass(s8.comet, s8);
  check('slingshot pass raises multiplier', passed && s8.multiplier === 12);

  // Rock hits are detected for the comet and the twin.
  const s9 = createState();
  s9.rocks = [{ x: s9.comet.x, y: s9.comet.y, vx: 0, vy: 0, r: 16, spin: 0 }];
  check('rock hit detected', rockHits(s9).length === 1);

  // A planet touch is detected.
  const s10 = createState();
  s10.comet.x = 880;
  s10.comet.y = 380;
  check('planet touch detected', planetTouch(s10) !== null);

  // The clock ticks, the split timer runs out on its own, and 600 frames
  // run finite without throwing.
  const s11 = createState();
  s11.shards = 77;
  endSplit(s11, false);
  trySplit(s11);
  s11.rocks = makeRocks();
  s11.shardsOnField = makeShards();
  const boss11 = createBoss();
  for (let i = 0; i < 600; i++) {
    tickClock(s11);
    gravityStep(s11.comet);
    if (s11.twin) gravityStep(s11.twin);
    moveBody(s11.comet);
    if (s11.twin) moveBody(s11.twin);
    bounceEdge(s11.comet, 1280, 720);
    if (s11.twin) bounceEdge(s11.twin, 1280, 720);
    collectShards(s11);
    stepRocks(s11);
    tickBoss(boss11, s11);
    tickFlares(boss11);
    if (s11.over) break;
  }
  check('600 frames run finite', s11.frames === 600 || s11.over);
  check('split timer expires on its own', !s11.split.active);

  // Game over sets the phase and the reason.
  const s12 = createState();
  gameOver(s12, 'TWIN DOWN');
  check('game over sets phase + reason', s12.over && s12.phase === 'gameover' && s12.overReason === 'TWIN DOWN');

  const passedCount = results.filter((r) => r.ok).length;
  console.log(`sim: ${passedCount}/${results.length} assertions PASS`);
  if (passedCount !== results.length) process.exitCode = 1;
  return { passed: passedCount, total: results.length, results };
}

runSim();
