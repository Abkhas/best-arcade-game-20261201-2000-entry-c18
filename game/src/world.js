// VOID SPLIT — world: the field the comet flies in. Planets, shards,
// rocks and flares, all placed by a seeded shuffle so a run is the same
// every time it is built. Pure data: no canvas, no DOM.

import { CANVAS_W, CANVAS_H, PLANETS, WORLD } from './config.js';

// A tiny seeded random, so the field is identical on every load. The
// screenshots and the live game show the same field.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// The starfield: 420 stars, each with a position, a size and a colour.
// Gold stars are rarer and brighter; most are white or emerald.
export function makeStars(seed = 96240) {
  const rand = seededRandom(seed);
  const stars = [];
  for (let i = 0; i < 420; i++) {
    const roll = rand();
    stars.push({
      x: rand() * CANVAS_W,
      y: rand() * CANVAS_H,
      r: roll < 0.06 ? 2.2 : roll < 0.3 ? 1.5 : 0.9,
      a: 0.35 + rand() * 0.65,
      color: roll < 0.12 ? 'gold' : roll < 0.3 ? 'emerald' : 'white',
    });
  }
  return stars;
}

// Shards lie along the orbit rings, where the slingshot passes run. A
// shard line is the risk made visible: the closer to the planet, the
// richer the line.
export function makeShards(seed = 771) {
  const rand = seededRandom(seed);
  const shards = [];
  for (const p of PLANETS) {
    const ring = p.r + 46;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2 + rand() * 0.3;
      shards.push({
        x: p.x + Math.cos(angle) * ring,
        y: p.y + Math.sin(angle) * ring * 0.72,
        r: WORLD.shardRadius,
        spin: rand() * Math.PI,
      });
    }
  }
  return shards;
}

// Rocks drift across the field on straight lines. A rock on the shard
// line is the choice: fly the rich line and dodge, or fly wide and safe.
export function makeRocks(seed = 240) {
  const rand = seededRandom(seed);
  const rocks = [];
  for (let i = 0; i < 7; i++) {
    rocks.push({
      x: 120 + rand() * (CANVAS_W - 240),
      y: 90 + rand() * (CANVAS_H - 200),
      vx: (rand() - 0.5) * 1.6,
      vy: (rand() - 0.5) * 1.2,
      r: WORLD.rockRadius + rand() * 8,
      spin: rand() * Math.PI * 2,
    });
  }
  return rocks;
}

export function stepRocks(state) {
  for (const rock of state.rocks) {
    rock.x += rock.vx;
    rock.y += rock.vy;
    rock.spin += 0.01;
    if (rock.x < -30) rock.x = CANVAS_W + 30;
    if (rock.x > CANVAS_W + 30) rock.x = -30;
    if (rock.y < -30) rock.y = CANVAS_H + 30;
    if (rock.y > CANVAS_H + 30) rock.y = -30;
  }
}

// The orbit ring of a planet: the slingshot path, drawn as a luminous
// gold ellipse. The ring is where the multiplier is earned.
export function planetRing(planet) {
  return { x: planet.x, y: planet.y, rx: planet.r + 46, ry: (planet.r + 46) * 0.72 };
}

// Where the comet starts a wave: on VERDANT's ring, already moving, so
// the first slingshot pass is one bend away.
export function spawnPoint() {
  const p = PLANETS[0];
  return { x: p.x - (p.r + 46), y: p.y, vx: 0, vy: -2.6 };
}
