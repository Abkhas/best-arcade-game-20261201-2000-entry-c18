// VOID SPLIT — physics: the orbit slingshot. The comet is pulled by the
// nearest planet; flying close bends the path and raises the multiplier.
// Pure functions over plain objects, so the sim can run them in Node.

import { WORLD, PLANETS } from './config.js';

export function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

// The nearest planet to a body, with its distance.
export function nearestPlanet(body) {
  let best = null;
  let bestD = Infinity;
  for (const p of PLANETS) {
    const d = distance(body, p);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return { planet: best, distance: bestD };
}

// One gravity step: the nearest planet pulls the body toward it. The pull
// grows as the body gets closer, so a close pass is a fast bend.
export function gravityStep(body, dt = 1) {
  const { planet, distance: d } = nearestPlanet(body);
  if (!planet) return;
  const pull = WORLD.gravity * (planet.r / Math.max(d, planet.r * 0.6));
  const dx = (planet.x - body.x) / d;
  const dy = (planet.y - body.y) / d;
  body.vx += dx * pull * dt;
  body.vy += dy * pull * dt;
}

export function moveBody(body, dt = 1) {
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}

// A slingshot pass: the comet crosses a planet's ring close and fast.
// The multiplier climbs by 1 per pass, up to x20. The pass is the score
// engine: risk (flying close to a planet) pays in multiplier.
export function slingshotPass(body, state) {
  const { planet, distance: d } = nearestPlanet(body);
  if (!planet) return false;
  const ring = planet.r + 46;
  if (Math.abs(d - ring) < 14 && Math.hypot(body.vx, body.vy) > 2.2) {
    state.multiplier = Math.min(20, state.multiplier + 1);
    return true;
  }
  return false;
}

// A shard is collected when the comet or the twin touches it. While split,
// both bodies collect, so the haul doubles — that is the whole point of
// splitting. Each shard pays its value times the multiplier.
export function collectShards(state) {
  const bodies = state.twin ? [state.comet, state.twin] : [state.comet];
  let gained = 0;
  state.shardsOnField = state.shardsOnField.filter((shard) => {
    for (const body of bodies) {
      if (distance(body, shard) < body.r + WORLD.shardRadius + 4) {
        const value = 100 * state.multiplier;
        gained += value;
        state.shards += 1;
        if (state.split.active) state.split.haul += value;
        return false;
      }
    }
    return true;
  });
  state.score += gained;
  return gained;
}

// A rock hit: the comet or a twin touches a rock. A twin hit kills the
// twin (and halves the score); a comet hit costs hull and the multiplier.
export function rockHits(state) {
  const hits = [];
  for (const rock of state.rocks) {
    if (distance(state.comet, rock) < state.comet.r + WORLD.rockRadius) {
      hits.push({ body: 'comet', rock });
    }
    if (state.twin && distance(state.twin, rock) < state.twin.r + WORLD.rockRadius) {
      hits.push({ body: 'twin', rock });
    }
  }
  return hits;
}

// A planet touch ends the run outright — the planets are the walls.
export function planetTouch(state) {
  for (const body of [state.comet, state.twin].filter(Boolean)) {
    const { planet, distance: d } = nearestPlanet(body);
    if (planet && d < planet.r + body.r * 0.5) return planet;
  }
  return null;
}

// Keep a body inside the field: the edge bounces it back gently, so the
// comet never leaves the screen.
export function bounceEdge(body, w, h) {
  if (body.x < body.r) { body.x = body.r; body.vx = Math.abs(body.vx); }
  if (body.x > w - body.r) { body.x = w - body.r; body.vx = -Math.abs(body.vx); }
  if (body.y < body.r) { body.y = body.r; body.vy = Math.abs(body.vy); }
  if (body.y > h - body.r) { body.y = h - body.r; body.vy = -Math.abs(body.vy); }
}
