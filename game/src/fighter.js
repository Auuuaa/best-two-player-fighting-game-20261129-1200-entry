// One fighter: position, health, meter and a small state machine. The world
// owns the rules (hits, rounds, projectiles); a fighter owns its own body:
// how it moves, what it is doing, and what its attack looks like right now.
import { ARENA, GRAVITY, GROUND_Y } from './config.js';

const IDLE = 'idle';
const WALK = 'walk';
const JUMP = 'jump';
const ATTACK = 'attack';
const BLOCK = 'block';
const HIT = 'hit';
const KO = 'ko';
const WIN = 'win';

export function createFighter(def, side, x) {
  return {
    def,
    side,
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing: side === 0 ? 1 : -1,
    hp: 100,
    meter: 0,
    wins: 0,
    state: IDLE,
    stateT: 0,
    attack: null,
    attackLanded: false,
    onGround: true,
    walkCycle: 0,
  };
}

export function bodyBox(f) {
  return { x: f.x - f.def.width / 2, y: f.y - f.def.height, w: f.def.width, h: f.def.height };
}

function startAttack(f, kind) {
  f.attack = kind;
  f.attackLanded = false;
  f.state = ATTACK;
  f.stateT = 0;
  f.vx = 0;
}

export function strikeBox(f) {
  if (f.state !== ATTACK || !f.attack) return null;
  const move = f.def[f.attack];
  const t = f.stateT;
  if (t < move.startup || t > move.startup + move.active) return null;
  const reach = move.reach;
  const front = f.x + (f.facing * f.def.width) / 2;
  const x = f.facing === 1 ? front : front - reach;
  return { x, y: f.y - f.def.height + 18, w: reach, h: 64 };
}

export function isBlocking(f) {
  return f.state === BLOCK && f.onGround;
}

export function takeHit(f, damage, push, stun, fromX) {
  const dir = f.x < fromX ? -1 : 1;
  if (isBlocking(f) && Math.sign(fromX - f.x) === f.facing) {
    f.hp = Math.max(0, f.hp - damage * 0.1);
    f.vx = dir * push * 0.3;
    f.meter = Math.min(100, f.meter + 4);
    return 'blocked';
  }
  f.hp = Math.max(0, f.hp - damage);
  f.vx = dir * push;
  f.state = f.hp <= 0 ? KO : HIT;
  f.stateT = 0;
  f.hitStun = stun;
  f.attack = null;
  f.meter = Math.min(100, f.meter + 6);
  return f.hp <= 0 ? 'ko' : 'hit';
}

export function updateFighter(f, pad, foe, dt) {
  const def = f.def;
  if (f.state === KO || f.state === WIN) {
    f.vx *= 0.8;
    f.x += f.vx * dt;
    f.x = Math.max(ARENA.left, Math.min(ARENA.right, f.x));
    return;
  }

  if (f.state === HIT) {
    f.stateT += dt;
    f.vx *= Math.pow(0.02, dt);
    if (f.stateT > (f.hitStun ?? 0.3)) {
      f.state = IDLE;
      f.stateT = 0;
    }
  } else if (f.state === ATTACK) {
    f.stateT += dt;
    const move = def[f.attack];
    const total = move.startup + move.active + move.recover;
    if (f.attack === 'bolt' && !f.attackLanded && f.stateT >= move.startup) {
      f.attackLanded = true;
      f.boltReady = true;
    }
    if (f.stateT >= total) {
      f.state = IDLE;
      f.stateT = 0;
      f.attack = null;
    }
  } else {
    f.facing = foe.x >= f.x ? 1 : -1;
    const wantBlock = pad.block && f.onGround;
    if (wantBlock) {
      f.state = BLOCK;
      f.vx = 0;
    } else if (pad.punch) {
      startAttack(f, 'punch');
    } else if (pad.kick) {
      startAttack(f, 'kick');
    } else if (pad.bolt && f.meter >= def.bolt.cost) {
      f.meter -= def.bolt.cost;
      startAttack(f, 'bolt');
    } else {
      const axis = (pad.right ? 1 : 0) - (pad.left ? 1 : 0);
      f.vx = axis * def.speed;
      f.state = axis !== 0 ? WALK : IDLE;
      if (axis !== 0) f.walkCycle += dt * 10;
      if (pad.jump && f.onGround) {
        f.vy = -def.jump;
        f.onGround = false;
        f.state = JUMP;
      }
    }
  }

  if (!f.onGround) {
    f.vy += GRAVITY * dt;
    f.y += f.vy * dt;
    if (f.y >= GROUND_Y) {
      f.y = GROUND_Y;
      f.vy = 0;
      f.onGround = true;
      if (f.state === JUMP) {
        f.state = IDLE;
        f.stateT = 0;
      }
    }
  }
  f.x += f.vx * dt;
  f.x = Math.max(ARENA.left, Math.min(ARENA.right, f.x));
}
