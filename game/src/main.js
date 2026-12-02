// VOID SPLIT — main: the loop. Tick, draw, frame. The loop runs at the
// browser's frame rate; the logic underneath is the same code the sim
// runs headless in Node, so a frame here and a frame there agree.

import { CANVAS_W, CANVAS_H, PLANETS } from './config.js';
import { createState, tickClock, gameOver, damageHull } from './state.js';
import { gravityStep, moveBody, collectShards, rockHits, planetTouch, bounceEdge, slingshotPass } from './physics.js';
import { makeStars, makeShards, makeRocks, stepRocks } from './world.js';
import { tryJoin, tickLock, twinHit } from './split.js';
import { createBoss, tickBoss, bossPull, hitBoss, tickFlares } from './boss.js';
import { drawBackground, drawPlanet, drawRing, drawShards, drawRocks, drawComet, drawTwin, drawBoss, drawHud, drawPick, drawGameOver } from './render.js';
import { bindInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const state = createState();
const boss = createBoss();
const stars = makeStars();
state.rocks = makeRocks();
state.shardsOnField = makeShards();
const controls = bindInput(state, boss);

// Trails: the last 14 positions of the comet and the twin, for the flame.
const cometTrail = [];
const twinTrail = [];
let frame = 0;
let lastJoinNote = '';

function pushTrail(trail, body) {
  trail.unshift({ x: body.x, y: body.y });
  if (trail.length > 14) trail.pop();
}

function tick() {
  if (state.phase === 'playing' && !state.over) {
    tickClock(state);
    tickLock(state);
    tickBoss(boss, state);
    tickFlares(boss);
    controls.steer(state);

    gravityStep(state.comet);
    bossPull(boss, state.comet);
    if (state.twin) {
      gravityStep(state.twin);
      bossPull(boss, state.twin);
    }
    moveBody(state.comet);
    if (state.twin) moveBody(state.twin);
    bounceEdge(state.comet, CANVAS_W, CANVAS_H);
    if (state.twin) bounceEdge(state.twin, CANVAS_W, CANVAS_H);

    slingshotPass(state.comet, state);
    if (state.twin) slingshotPass(state.twin, state);
    collectShards(state);
    stepRocks(state);

    // Rocks: a comet hit costs hull; a twin hit kills the twin.
    for (const hit of rockHits(state)) {
      if (hit.body === 'twin') {
        const lost = twinHit(state);
        lastJoinNote = `TWIN DOWN — HALF THE SCORE LOST (−${lost.toLocaleString('en-US')})`;
      } else {
        damageHull(state, 15);
        state.rocks = state.rocks.filter((r) => r !== hit.rock);
      }
      if (state.over) break;
    }

    // The boss ring scores a hit when the comet flies through it.
    if (!state.over && frame % 30 === 0) hitBoss(state, boss);

    // A planet touch ends the run outright.
    const touched = planetTouch(state);
    if (touched && !state.over) gameOver(state, `PLANET HIT — ${touched.name}`);

    // The wave ends on the timer: the pick screen, then the next wave.
    if (state.timerSeconds <= 0 && !state.over) {
      state.phase = 'pick';
      state.wave = Math.min(state.waveTotal, state.wave + 1);
      state.timerSeconds = 60;
    }
  }
  frame += 1;
}

function draw() {
  drawBackground(ctx, stars);
  for (const planet of PLANETS) {
    drawRing(ctx, planet);
    drawPlanet(ctx, planet);
  }
  drawShards(ctx, state.shardsOnField, frame);
  drawRocks(ctx, state.rocks);
  drawBoss(ctx, boss);
  pushTrail(cometTrail, state.comet);
  if (state.twin) pushTrail(twinTrail, state.twin);
  else twinTrail.length = 0;
  drawComet(ctx, state.comet, cometTrail);
  drawTwin(ctx, state.twin, twinTrail);

  if (state.phase === 'pick') drawPick(ctx, state);
  else if (state.phase === 'gameover') drawGameOver(ctx, state);
  else drawHud(ctx, state, boss);

  // The last action, briefly, above the rail.
  if (controls.input.lastAction && Date.now() - controls.input.lastActionAt < 2600) {
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(controls.input.lastAction, CANVAS_W / 2, CANVAS_H - 76);
  }
  if (lastJoinNote) {
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5d4d';
    ctx.fillText(lastJoinNote, CANVAS_W / 2, CANVAS_H - 100);
  }
}

function loop() {
  tick();
  draw();
  requestAnimationFrame(loop);
}

loop();
