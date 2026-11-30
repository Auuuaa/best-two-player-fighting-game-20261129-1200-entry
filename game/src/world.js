// The match: two fighters, a round timer, best-of-three rounds, ember bolts
// and hit sparks. The world steps both fighters, resolves every strike and
// decides when a round — and then the match — is over.
import { EVENT_HIT, EVENT_KO, EVENT_MATCH, EVENT_ROUND, FIGHTERS, ROUNDS_TO_WIN, ROUND_TIME, STEP, VIEW } from './config.js';
import { bodyBox, createFighter, strikeBox, takeHit, updateFighter } from './fighter.js';
import { range } from './random.js';

const INTRO_TIME = 2.1;
const ROUND_END_TIME = 2.4;

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function createWorld(random) {
  const world = {
    random,
    fighters: [],
    timer: ROUND_TIME,
    round: 1,
    phase: 'intro',
    phaseT: 0,
    bolts: [],
    sparks: [],
    banner: '',
    winner: null,
    roundWinner: null,
  };
  resetMatch(world);
  return world;
}

export function resetMatch(world) {
  world.fighters = [
    createFighter(FIGHTERS[0], 0, 420),
    createFighter(FIGHTERS[1], 1, 860),
  ];
  world.timer = ROUND_TIME;
  world.round = 1;
  world.phase = 'intro';
  world.phaseT = 0;
  world.bolts = [];
  world.sparks = [];
  world.banner = `ROUND ${world.round}`;
  world.winner = null;
  world.roundWinner = null;
}

function resetRound(world) {
  const [a, b] = world.fighters;
  for (const [f, x] of [[a, 420], [b, 860]]) {
    f.x = x;
    f.y = 600;
    f.vx = 0;
    f.vy = 0;
    f.hp = 100;
    f.meter = Math.min(f.meter, 100);
    f.state = 'idle';
    f.stateT = 0;
    f.attack = null;
    f.onGround = true;
  }
  world.timer = ROUND_TIME;
  world.phase = 'intro';
  world.phaseT = 0;
  world.bolts = [];
  world.banner = `ROUND ${world.round}`;
  world.roundWinner = null;
}

function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i += 1) {
    const angle = world.random() * Math.PI * 2;
    const v = range(world.random, speed * 0.4, speed);
    world.sparks.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 120,
      life: range(world.random, 0.25, 0.55),
      max: 0.55,
      color,
      size: range(world.random, 2, 5),
    });
  }
}

function spawnBolt(world, f) {
  const move = f.def.bolt;
  const x = f.x + f.facing * (f.def.width / 2 + move.size);
  world.bolts.push({
    x,
    y: f.y - f.def.height * 0.62,
    vx: f.facing * move.speed,
    owner: f.side,
    damage: move.damage,
    size: move.size,
    color: f.def.trim,
  });
}

function resolveStrikes(world) {
  const [a, b] = world.fighters;
  let events = 0;
  for (const [attacker, foe] of [[a, b], [b, a]]) {
    if (attacker.state !== 'attack' || !attacker.attack || attacker.attackLanded) continue;
    if (attacker.attack === 'bolt') continue;
    const box = strikeBox(attacker);
    if (!box) continue;
    if (overlap(box, bodyBox(foe))) {
      const move = attacker.def[attacker.attack];
      attacker.attackLanded = true;
      attacker.meter = Math.min(100, attacker.meter + 12);
      const result = takeHit(foe, move.damage, move.push, move.stun, attacker.x);
      const hx = foe.x - foe.facing * foe.def.width * 0.3;
      burst(world, hx, foe.y - foe.def.height * 0.6, result === 'blocked' ? '#9fd8ff' : attacker.def.trim, result === 'blocked' ? 6 : 14, 420);
      events |= EVENT_HIT;
      if (result === 'ko') events |= EVENT_KO;
    }
  }
  return events;
}

function stepBolts(world, dt) {
  const [a, b] = world.fighters;
  let events = 0;
  for (const bolt of world.bolts) {
    bolt.x += bolt.vx * dt;
    if (bolt.x < -40 || bolt.x > VIEW.width + 40) {
      bolt.dead = true;
      continue;
    }
    const foe = world.fighters[1 - bolt.owner];
    if (foe.state !== 'ko' && overlap({ x: bolt.x - bolt.size, y: bolt.y - bolt.size, w: bolt.size * 2, h: bolt.size * 2 }, bodyBox(foe))) {
      bolt.dead = true;
      const result = takeHit(foe, bolt.damage, 220, 0.34, bolt.x - bolt.vx * 0.01);
      burst(world, bolt.x, bolt.y, bolt.color, result === 'blocked' ? 6 : 12, 380);
      events |= EVENT_HIT;
      if (result === 'ko') events |= EVENT_KO;
    }
  }
  world.bolts = world.bolts.filter((bolt) => !bolt.dead);
  return events;
}

function stepSparks(world, dt) {
  for (const s of world.sparks) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 900 * dt;
    s.life -= dt;
  }
  world.sparks = world.sparks.filter((s) => s.life > 0);
}

function keepApart(world) {
  const [a, b] = world.fighters;
  const minGap = (a.def.width + b.def.width) / 2 - 6;
  const gap = b.x - a.x;
  if (Math.abs(gap) < minGap && a.state !== 'ko' && b.state !== 'ko') {
    const push = (minGap - Math.abs(gap)) / 2;
    const dir = gap >= 0 ? 1 : -1;
    a.x -= dir * push;
    b.x += dir * push;
  }
}

function endRound(world, winner, reason) {
  world.phase = 'roundEnd';
  world.phaseT = 0;
  world.roundWinner = winner;
  world.banner = reason === 'time' ? 'TIME UP' : 'K.O.!';
  if (winner) {
    winner.wins += 1;
    winner.state = 'win';
    winner.stateT = 0;
  }
  return EVENT_ROUND;
}

export function stepWorld(world, pads, dt = STEP) {
  let events = 0;
  if (world.phase === 'intro') {
    world.phaseT += dt;
    world.banner = world.phaseT < 1.1 ? `ROUND ${world.round}` : 'FIGHT!';
    if (world.phaseT >= INTRO_TIME) {
      world.phase = 'fight';
      world.phaseT = 0;
      world.banner = '';
    }
    return events;
  }
  if (world.phase === 'roundEnd') {
    world.phaseT += dt;
    stepSparks(world, dt);
    if (world.phaseT >= ROUND_END_TIME) {
      if (world.roundWinner && world.roundWinner.wins >= ROUNDS_TO_WIN) {
        world.phase = 'matchEnd';
        world.phaseT = 0;
        world.winner = world.roundWinner;
        world.banner = `${world.winner.def.name} WINS`;
        return EVENT_MATCH;
      }
      world.round += 1;
      resetRound(world);
    }
    return events;
  }
  if (world.phase === 'matchEnd') {
    world.phaseT += dt;
    stepSparks(world, dt);
    return events;
  }

  // phase === 'fight'
  world.timer -= dt;
  const [a, b] = world.fighters;
  updateFighter(a, pads[0], b, dt);
  updateFighter(b, pads[1], a, dt);
  for (const f of world.fighters) {
    if (f.boltReady) {
      f.boltReady = false;
      spawnBolt(world, f);
    }
  }
  keepApart(world);
  events |= resolveStrikes(world);
  events |= stepBolts(world, dt);
  stepSparks(world, dt);

  const dead = world.fighters.find((f) => f.hp <= 0);
  if (dead) {
    const winner = world.fighters[1 - dead.side];
    return events | endRound(world, winner, 'ko');
  }
  if (world.timer <= 0) {
    world.timer = 0;
    const [x, y] = world.fighters;
    const winner = x.hp === y.hp ? null : x.hp > y.hp ? x : y;
    if (winner) {
      return events | endRound(world, winner, 'time');
    }
    world.round += 1;
    resetRound(world);
    return events | EVENT_ROUND;
  }
  return events;
}
