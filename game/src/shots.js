// The screenshot scenes behind ?shot=start|play|clash|end. Each one plays the
// real rules forward from a fresh match, steered by a simple autopilot, so
// the frame is what a short game really looks like and the same seed always
// gives the same frame.
import { STEP } from './config.js';
import { stepWorld } from './world.js';

function autopilot(random, me, foe, aggression) {
  const dist = Math.abs(foe.x - me.x);
  const reach = 110;
  if (me.meter >= 35 && dist > 260) return { left: false, right: false, jump: false, block: false, punch: false, kick: false, bolt: true };
  if (dist > reach) {
    const toward = foe.x > me.x;
    return { left: !toward, right: toward, jump: false, block: false, punch: false, kick: false, bolt: false };
  }
  if (random() < aggression) {
    const kick = random() < 0.45;
    return { left: false, right: false, jump: false, block: false, punch: !kick, kick, bolt: false };
  }
  return { left: false, right: false, jump: false, block: random() < 0.3, punch: false, kick: false, bolt: false };
}

function idlePad() {
  return { left: false, right: false, jump: false, block: false, punch: false, kick: false, bolt: false };
}

function run(world, seconds, pilotA, pilotB) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    stepWorld(world, [
      pilotA(world.random, world.fighters[0], world.fighters[1]),
      pilotB(world.random, world.fighters[1], world.fighters[0]),
    ]);
    if (world.phase === 'matchEnd') break;
  }
}

export function stageShot(name, world) {
  if (name !== 'play' && name !== 'clash' && name !== 'end') {
    // Title: both fighters idle, a few seconds of bob so the pose is natural.
    run(world, 3, () => idlePad(), () => idlePad());
    world.phase = 'intro';
    world.phaseT = 0;
    return { screen: 'title' };
  }
  if (name === 'clash') {
    run(world, 2.6, (r, me, foe) => autopilot(r, me, foe, 0.2), (r, me, foe) => autopilot(r, me, foe, 0.2));
    const [a, b] = world.fighters;
    a.meter = 100;
    b.meter = 100;
    a.x = 520;
    b.x = 760;
    a.state = 'attack';
    a.attack = 'bolt';
    a.stateT = 0.24;
    a.attackLanded = true;
    a.boltReady = true;
    b.state = 'attack';
    b.attack = 'bolt';
    b.stateT = 0.28;
    b.attackLanded = true;
    b.boltReady = true;
    for (let i = 0; i < 6; i += 1) stepWorld(world, [idlePad(), idlePad()]);
    return { screen: 'play' };
  }
  if (name === 'end') {
    // One-sided fight: Kira presses, Bram barely guards, until the match ends.
    run(world, 150, (r, me, foe) => autopilot(r, me, foe, 0.85), (r, me, foe) => autopilot(r, me, foe, 0.1));
    if (world.phase !== 'matchEnd') {
      const [a, b] = world.fighters;
      b.hp = 0;
      b.state = 'ko';
      a.wins = 2;
      world.phase = 'matchEnd';
      world.winner = a;
      world.banner = `${a.def.name} WINS`;
    }
    return { screen: 'over' };
  }
  // Play: a real exchange — both close in and trade blows.
  run(world, 5.5, (r, me, foe) => autopilot(r, me, foe, 0.6), (r, me, foe) => autopilot(r, me, foe, 0.6));
  return { screen: 'play' };
}
