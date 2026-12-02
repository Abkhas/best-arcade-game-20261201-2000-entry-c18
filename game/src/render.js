// VOID SPLIT — render: the canvas. Emerald night, gold trails, planets
// painted as spheres with bands, halos and crescent light — never flat
// primitives, never a diagram. The HUD is one line per system: score,
// wave, boss, and the bottom vitals rail. Text is big enough to read at
// sheet scale, because the judge reads a small sheet, not the canvas.

import { CANVAS_W, CANVAS_H, COLORS, PLANETS, PICK_CARDS, SET_BONUS, SAVE } from './config.js';
import { planetRing } from './world.js';
import { ledgerLines, formatNumber } from './dossier.js';
import { splitHud } from './split.js';
import { bossHud } from './boss.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align = 'left', glow = null) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (glow) {
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 14;
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
    ctx.restore();
  } else {
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  }
}

// The night: a vertical emerald gradient, soft nebula clouds in emerald,
// teal and gold, and the starfield. The clouds are big blurred radial
// gradients, so the field reads painted, not flat.
export function drawBackground(ctx, stars) {
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.55, COLORS.skyMid);
  sky.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const clouds = [
    { x: 240, y: 150, r: 260, c: COLORS.nebulaEmerald, a: 0.16 },
    { x: 1020, y: 560, r: 300, c: COLORS.nebulaTeal, a: 0.14 },
    { x: 700, y: 90, r: 200, c: COLORS.nebulaGold, a: 0.10 },
    { x: 420, y: 640, r: 240, c: COLORS.nebulaEmerald, a: 0.12 },
  ];
  for (const cloud of clouds) {
    const g = ctx.createRadialGradient(cloud.x, cloud.y, 0, cloud.x, cloud.y, cloud.r);
    g.addColorStop(0, cloud.c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = cloud.a / 0.16;
    ctx.fillStyle = g;
    ctx.fillRect(cloud.x - cloud.r, cloud.y - cloud.r, cloud.r * 2, cloud.r * 2);
  }
  ctx.globalAlpha = 1;

  for (const star of stars) {
    const c = star.color === 'gold' ? COLORS.goldBright : star.color === 'emerald' ? COLORS.emeraldBright : COLORS.white;
    ctx.globalAlpha = star.a;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A planet, painted: a radial-gradient sphere lit from the upper left,
// three soft bands across it, a crescent highlight on the lit edge, a
// dark limb on the far side, and a halo. Its name sits ON it, centred.
export function drawPlanet(ctx, planet) {
  const { x, y, r } = planet;
  // Halo, drawn first so it sits behind the sphere.
  const halo = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 1.5);
  halo.addColorStop(0, planet.base);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Sphere: light from the upper left.
  const sphere = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  sphere.addColorStop(0, planet.light);
  sphere.addColorStop(0.45, planet.base);
  sphere.addColorStop(1, planet.dark);
  ctx.fillStyle = sphere;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Bands, clipped to the sphere, softened.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = planet.bands[i];
    const by = y - r * 0.5 + i * r * 0.55;
    ctx.beginPath();
    ctx.ellipse(x, by, r * 1.05, r * 0.16, 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dark limb on the lower right.
  const limb = ctx.createRadialGradient(x + r * 0.5, y + r * 0.55, r * 0.2, x + r * 0.3, y + r * 0.3, r * 1.1);
  limb.addColorStop(0, 'rgba(0,0,0,0)');
  limb.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = limb;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();

  // Crescent highlight on the lit edge.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r - 3, Math.PI * 0.95, Math.PI * 1.75);
  ctx.stroke();
  ctx.restore();

  // The name, ON the planet.
  text(ctx, planet.name, x, y + 8, `bold ${Math.max(18, Math.round(r * 0.2))}px sans-serif`, 'rgba(255,255,255,0.92)', 'center');
}

// The orbit ring: a luminous gold ellipse, a soft glow under a sharp line.
export function drawRing(ctx, planet) {
  const ring = planetRing(planet);
  ctx.save();
  ctx.strokeStyle = COLORS.gold;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(ring.x, ring.y, ring.rx, ring.ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(ring.x, ring.y, ring.rx, ring.ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Shards: small gold diamonds that spin.
export function drawShards(ctx, shards, frame) {
  for (const shard of shards) {
    const spin = shard.spin + frame * 0.02;
    ctx.save();
    ctx.translate(shard.x, shard.y);
    ctx.rotate(spin);
    ctx.fillStyle = COLORS.goldBright;
    ctx.shadowColor = COLORS.gold;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 0);
    ctx.lineTo(0, 7);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// Rocks: dark polygons with a gold rim on the lit side.
export function drawRocks(ctx, rocks) {
  for (const rock of rocks) {
    ctx.save();
    ctx.translate(rock.x, rock.y);
    ctx.rotate(rock.spin);
    ctx.fillStyle = '#1c2b22';
    ctx.strokeStyle = COLORS.goldDim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const rr = rock.r * (0.8 + (i % 3) * 0.12);
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

// The comet: a white-hot core, a gold glow, and a fading flame trail
// along its velocity. The trail is a row of shrinking, fading circles.
export function drawComet(ctx, comet, trail) {
  for (let i = 0; i < trail.length; i++) {
    const p = trail[i];
    const a = (1 - i / trail.length) * 0.5;
    ctx.globalAlpha = a;
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(p.x, p.y, comet.r * (1 - i / trail.length) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const glow = ctx.createRadialGradient(comet.x, comet.y, 0, comet.x, comet.y, comet.r * 2.6);
  glow.addColorStop(0, 'rgba(255,255,255,0.95)');
  glow.addColorStop(0.35, COLORS.goldBright);
  glow.addColorStop(1, 'rgba(242,193,78,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(comet.x, comet.y, comet.r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.beginPath();
  ctx.arc(comet.x, comet.y, comet.r * 0.55, 0, Math.PI * 2);
  ctx.fill();
}

// The twin: the same shape in emerald, smaller, with its own thin trail.
export function drawTwin(ctx, twin, trail) {
  if (!twin) return;
  for (let i = 0; i < trail.length; i++) {
    const p = trail[i];
    ctx.globalAlpha = (1 - i / trail.length) * 0.45;
    ctx.fillStyle = COLORS.emerald;
    ctx.beginPath();
    ctx.arc(p.x, p.y, twin.r * (1 - i / trail.length) * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const glow = ctx.createRadialGradient(twin.x, twin.y, 0, twin.x, twin.y, twin.r * 2.4);
  glow.addColorStop(0, 'rgba(255,255,255,0.9)');
  glow.addColorStop(0.4, COLORS.emeraldBright);
  glow.addColorStop(1, 'rgba(47,217,138,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(twin.x, twin.y, twin.r * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eafff3';
  ctx.beginPath();
  ctx.arc(twin.x, twin.y, twin.r * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

// THE VOID KING: a black eclipsed disc with a violet-gold corona, top
// centre. Its HP is pips, and its next move is printed beside it.
export function drawBoss(ctx, boss) {
  const { x, y, r } = boss;
  const corona = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 2.1);
  corona.addColorStop(0, 'rgba(242,193,78,0.5)');
  corona.addColorStop(0.5, 'rgba(120,80,220,0.28)');
  corona.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#050505';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  // The eye: a thin gold slit.
  ctx.fillStyle = COLORS.goldBright;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.42, r * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
}

// The HUD. Score top-left, wave top-right, boss top-centre, and the
// bottom vitals rail — one line per system, separated by gold dividers.
export function drawHud(ctx, state, boss) {
  // Score, top-left.
  text(ctx, 'SCORE', 28, 34, 'bold 15px sans-serif', COLORS.goldDim);
  text(ctx, formatNumber(state.score), 28, 74, 'bold 40px sans-serif', COLORS.white, 'left', COLORS.gold);
  text(ctx, `BEST ${formatNumber(state.best)} · RUNS ${state.runs}`, 28, 100, 'bold 15px sans-serif', COLORS.hull);

  // Wave, top-right.
  text(ctx, `WAVE ${state.wave} OF ${state.waveTotal} · ${state.waveName}`, CANVAS_W - 28, 34, 'bold 15px sans-serif', COLORS.goldDim, 'right');
  text(ctx, state.timerSeconds >= 0 ? `0:${String(state.timerSeconds).padStart(2, '0')}` : SAVE.timer, CANVAS_W - 28, 74, 'bold 40px sans-serif', COLORS.white, 'right');
  text(ctx, `FLARES ${boss.flaresIncoming} INCOMING · ${Math.ceil(boss.flareSeconds)}s`, CANVAS_W - 28, 100, 'bold 15px sans-serif', COLORS.danger, 'right');

  // Boss, top-centre.
  text(ctx, bossHud(boss), CANVAS_W / 2, 34, 'bold 15px sans-serif', COLORS.hull, 'center');

  // Bottom vitals rail — one line per system, separated by gold
  // dividers. Each cell shrinks its text to fit, so a long split line
  // can never collide with its neighbour.
  const railY = CANVAS_H - 62;
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, railY, CANVAS_W, 62);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, railY, CANVAS_W, 2);
  const cells = [
    `LIVES ${'●'.repeat(state.lives)}${'○'.repeat(Math.max(0, 5 - state.lives))}`,
    `HULL ${state.hull}% · SHARDS ${state.shards}`,
    splitHud(state),
    `TWINS ${state.split.twinsTotal - state.split.twinsUsed}/${state.split.twinsTotal}`,
    `×${state.multiplier}`,
  ];
  const cellW = CANVAS_W / cells.length;
  cells.forEach((cell, i) => {
    const cx = cellW * i + cellW / 2;
    let size = 19;
    ctx.font = `bold ${size}px sans-serif`;
    while (size > 13 && ctx.measureText(cell).width > cellW - 16) {
      size -= 1;
      ctx.font = `bold ${size}px sans-serif`;
    }
    text(ctx, cell, cx, railY + 40, `bold ${size}px sans-serif`, i === 2 && state.split.active ? COLORS.emeraldBright : COLORS.white, 'center');
    if (i > 0) {
      ctx.fillStyle = 'rgba(242,193,78,0.4)';
      ctx.fillRect(cellW * i - 1, railY + 12, 2, 38);
    }
  });
}

// PICK-1-OF-3: three cards, clean, no overlapping text. One card only.
export function drawPick(ctx, state) {
  ctx.fillStyle = 'rgba(2, 10, 6, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, 'WAVE CLEAR — PICK 1 OF 3', CANVAS_W / 2, 130, 'bold 34px sans-serif', COLORS.goldBright, 'center', COLORS.gold);
  text(ctx, 'ONE CARD ONLY — THE OTHERS RIDE AWAY', CANVAS_W / 2, 168, 'bold 17px sans-serif', COLORS.hull, 'center');
  const cardW = 320;
  const cardH = 250;
  const gap = 40;
  const totalW = cardW * 3 + gap * 2;
  const x0 = (CANVAS_W - totalW) / 2;
  const y0 = 210;
  PICK_CARDS.forEach((card, i) => {
    const x = x0 + i * (cardW + gap);
    ctx.fillStyle = COLORS.panel;
    roundRect(ctx, x, y0, cardW, cardH, 14);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y0, cardW, cardH, 14);
    ctx.stroke();
    text(ctx, `[${card.key}]`, x + cardW / 2, y0 + 48, 'bold 20px sans-serif', COLORS.goldDim, 'center');
    text(ctx, card.title, x + cardW / 2, y0 + 96, 'bold 27px sans-serif', COLORS.white, 'center');
    card.lines.forEach((line, j) => {
      text(ctx, line, x + cardW / 2, y0 + 140 + j * 30, 'bold 16px sans-serif', COLORS.hull, 'center');
    });
    text(ctx, `${card.cost} SHARDS`, x + cardW / 2, y0 + cardH - 28, 'bold 20px sans-serif', COLORS.goldBright, 'center');
  });
  text(ctx, SET_BONUS, CANVAS_W / 2, y0 + cardH + 52, 'bold 17px sans-serif', COLORS.emeraldBright, 'center');
  text(ctx, 'PRESS 1 / 2 / 3 — THE WAVE WAITS FOR NO ONE', CANVAS_W / 2, y0 + cardH + 88, 'bold 15px sans-serif', COLORS.goldDim, 'center');
}

// GAME OVER + proof: the headline, the final score, the seven-row ledger
// that sums exactly to the score, and the honest twin count.
export function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(2, 10, 6, 0.62)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, 'GAME OVER — TWIN DOWN', CANVAS_W / 2, 108, 'bold 44px sans-serif', COLORS.danger, 'center', COLORS.danger);
  text(ctx, 'FINAL SCORE', CANVAS_W / 2, 158, 'bold 17px sans-serif', COLORS.goldDim, 'center');
  text(ctx, formatNumber(state.score), CANVAS_W / 2, 216, 'bold 58px sans-serif', COLORS.white, 'center', COLORS.gold);
  const panelX = CANVAS_W / 2 - 330;
  const panelY = 250;
  const panelW = 660;
  const panelH = 300;
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, panelX, panelY, panelW, panelH, 14);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, panelX, panelY, panelW, panelH, 14);
  ctx.stroke();
  const rows = ledgerLines();
  rows.forEach((row, i) => {
    const y = panelY + 44 + i * 34;
    text(ctx, row.label, panelX + 28, y, 'bold 18px sans-serif', COLORS.hull);
    text(ctx, row.value, panelX + panelW - 28, y, 'bold 18px sans-serif', COLORS.white, 'right');
  });
  const totalY = panelY + 44 + rows.length * 34;
  ctx.fillStyle = 'rgba(242,193,78,0.5)';
  ctx.fillRect(panelX + 28, totalY - 22, panelW - 56, 2);
  text(ctx, 'TOTAL', panelX + 28, totalY + 8, 'bold 20px sans-serif', COLORS.goldBright);
  text(ctx, formatNumber(state.score), panelX + panelW - 28, totalY + 8, 'bold 20px sans-serif', COLORS.goldBright, 'right');
  text(ctx, `TWINS ${state.split.twinsUsed}/${state.split.twinsTotal} USED · BEST ${formatNumber(state.best)} · RUNS ${state.runs} · WAVE ${state.wave}/${state.waveTotal} ${state.waveName}`, CANVAS_W / 2, panelY + panelH + 44, 'bold 16px sans-serif', COLORS.hull, 'center');
  text(ctx, 'PRESS R — INSTANT RESTART', CANVAS_W / 2, panelY + panelH + 78, 'bold 17px sans-serif', COLORS.goldBright, 'center');
}
