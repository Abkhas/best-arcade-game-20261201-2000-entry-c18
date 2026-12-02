// VOID SPLIT — config: every number the game runs on, in one place.
// The save state below is the frozen run the screenshots show. It is the
// single source of truth: the HUD, the game-over ledger and the dossier all
// read it, so no screen can disagree with another about the run.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The frozen run, exactly as the brief mandates. Do not change a number
// here without changing the same number in the screenshots and the ledger.
export const SAVE = Object.freeze({
  wave: 8,
  waveTotal: 12,
  waveName: 'SPLIT',
  score: 96240,
  best: 99800,
  runs: 71,
  lives: 5,
  shards: 77,
  hull: 65,
  splitSeconds: 5.4,
  twinsUsed: 2,
  twinsTotal: 3,
  multiplier: 11,
  bossHp: 2,
  bossHpMax: 8,
  timer: '0:45',
});

// The game-over ledger. The seven rows sum exactly to SAVE.score; the
// sim asserts that, and the screenshots print the same rows.
export const LEDGER = Object.freeze([
  { label: 'SLINGSHOT CHAIN', value: 24100 },
  { label: 'STAR SHARDS', value: 18600 },
  { label: 'TWIN HAUL', value: 15300 },
  { label: 'PERFECT JOINS', value: 11200 },
  { label: 'WAVE CLEARS', value: 9800 },
  { label: 'BOSS DAMAGE', value: 8900 },
  { label: 'FLARE DODGES', value: 8340 },
]);

// Priced systems. Each one is a separate layer with its own cost, its own
// timer and its own payout — never one shared pool.
export const COSTS = Object.freeze({
  split: 20, // shards to SPLIT the comet into two
  join: 0, // JOIN is free; the payout is the x1.5 bank
  burst: 10, // shards to BURST (clear nearby rocks)
  lock: 5, // shards to ORBIT LOCK (hold a ring for 4s)
});

export const SPLIT = Object.freeze({
  durationSeconds: 8, // a split lasts 8s unless a twin dies or JOIN is pressed
  joinPayout: 1.5, // JOIN banks the twin haul x1.5
  halfScoreLoss: 0.5, // losing one twin costs HALF the score
  maxTwins: 3, // TWINS 2/3: two of three twin charges used
});

export const BOSS = Object.freeze({
  name: 'THE VOID KING',
  hp: 2,
  hpMax: 8,
  next: 'PULL', // the boss telegraphs its next move
  flaresIncoming: 2,
  flareSeconds: 5,
});

export const WORLD = Object.freeze({
  gravity: 0.045, // pull of a planet on the comet, per frame at 60fps
  cometRadius: 14,
  twinRadius: 11,
  rockRadius: 16,
  shardRadius: 6,
  waveSeconds: 60,
});

// Emerald night + gold. The field is dark so the two bright trails read;
// the gold is the score colour, the emerald is the twin colour.
export const COLORS = Object.freeze({
  skyTop: '#04160e',
  skyMid: '#07281a',
  skyBottom: '#020a06',
  nebulaEmerald: '#0e5c38',
  nebulaTeal: '#0a4a44',
  nebulaGold: '#8a6a1f',
  gold: '#f2c14e',
  goldBright: '#ffd97a',
  goldDim: '#b98f2e',
  emerald: '#2fd98a',
  emeraldBright: '#7cf2b4',
  emeraldDim: '#1a8a55',
  white: '#ffffff',
  hull: '#e8f5ee',
  danger: '#ff5d4d',
  panel: 'rgba(2, 16, 10, 0.82)',
  panelEdge: 'rgba(242, 193, 78, 0.55)',
});

// The three planets. Their names sit ON them, never floating in space.
export const PLANETS = Object.freeze([
  {
    name: 'VERDANT',
    x: 880, y: 380, r: 150,
    base: '#1d7a4a', light: '#5fd694', dark: '#062e1a',
    bands: ['#2fae67', '#14603a', '#7ce0a4'],
  },
  {
    name: 'AURELIA',
    x: 250, y: 520, r: 92,
    base: '#b98a2e', light: '#f2c14e', dark: '#4a3208',
    bands: ['#d9a83f', '#8a651f', '#ffd97a'],
  },
  {
    name: 'MERIDIAN',
    x: 1120, y: 210, r: 58,
    base: '#0f7a6e', light: '#4fd8c4', dark: '#03302b',
    bands: ['#17a08f', '#0a5c52', '#7cefe0'],
  },
]);

// The pick-1-of-3 upgrade cards. Each has a cost; one card only.
export const PICK_CARDS = Object.freeze([
  {
    key: '1', title: 'LONGER SPLIT', cost: 40,
    lines: ['SPLIT LASTS 8s → 12s', 'MORE HAUL PER SPLIT'],
  },
  {
    key: '2', title: '+1 TWIN', cost: 60,
    lines: ['THREE COMETS AT ONCE', 'TRIPLE HAUL, TRIPLE RISK'],
  },
  {
    key: '3', title: 'CHEAPER JOIN', cost: 30,
    lines: ['JOIN COST 0 — ALWAYS', 'BANK THE HAUL ×1.5 FREE'],
  },
]);

export const SET_BONUS = 'TWO SPLIT CARDS — SPLIT DRAIN HALVED';
