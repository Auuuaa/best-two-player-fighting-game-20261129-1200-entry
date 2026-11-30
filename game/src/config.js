// Ember Clash — tuning constants. One place for every number the fight
// balances on, so a round can be retuned without touching the rules.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const STEP = 1 / 60;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const GRAVITY = 2600;
export const ARENA = { left: 56, right: 1224 };

export const FIGHTERS = [
  {
    id: 'kira',
    name: 'KIRA',
    title: 'Ember Fox',
    body: '#e5484d',
    trim: '#ffb347',
    dark: '#7a1f24',
    light: '#ffd9a0',
    speed: 360,
    jump: 1020,
    width: 62,
    height: 132,
    punch: { damage: 6, reach: 72, startup: 0.07, active: 0.07, recover: 0.16, push: 130, stun: 0.28 },
    kick: { damage: 12, reach: 102, startup: 0.13, active: 0.09, recover: 0.26, push: 280, stun: 0.42 },
    bolt: { damage: 9, cost: 35, startup: 0.24, speed: 560, size: 18 },
  },
  {
    id: 'bram',
    name: 'BRAM',
    title: 'Stone Boar',
    body: '#2f9e8f',
    trim: '#8ef0d2',
    dark: '#14524a',
    light: '#c8fff0',
    speed: 272,
    jump: 920,
    width: 80,
    height: 148,
    punch: { damage: 8, reach: 80, startup: 0.09, active: 0.07, recover: 0.2, push: 180, stun: 0.32 },
    kick: { damage: 14, reach: 114, startup: 0.16, active: 0.1, recover: 0.3, push: 360, stun: 0.48 },
    bolt: { damage: 11, cost: 35, startup: 0.28, speed: 470, size: 22 },
  },
];

export const CONTROLS = [
  { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG', bolt: 'KeyH' },
  { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL', bolt: 'Semicolon' },
];

// Bit flags the world hands back each step, so the page can announce hits.
export const EVENT_HIT = 1;
export const EVENT_KO = 2;
export const EVENT_ROUND = 4;
export const EVENT_MATCH = 8;
