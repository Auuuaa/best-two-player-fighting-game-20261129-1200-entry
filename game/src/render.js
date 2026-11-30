// Everything the eye sees: the dusk arena, two fighters drawn as distinct
// silhouettes, ember bolts and hit sparks, the health bars and timer, and
// the title, pause and match screens. All of it is canvas paths — no images.
import { GROUND_Y, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#241640');
  sky.addColorStop(0.55, '#7a2d52');
  sky.addColorStop(0.85, '#e2603a');
  sky.addColorStop(1, '#ffb347');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 4);

  // Low sun, breathing slowly.
  const pulse = 1 + Math.sin(time * 0.8) * 0.02;
  const sun = ctx.createRadialGradient(640, 470, 10, 640, 470, 150 * pulse);
  sun.addColorStop(0, '#fff3c4');
  sun.addColorStop(0.4, '#ffb347');
  sun.addColorStop(1, 'rgba(255, 122, 60, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(440, 300, 400, 340);

  // Far mountains, then near ones.
  ctx.fillStyle = '#3a2350';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(180, 420);
  ctx.lineTo(360, 540);
  ctx.lineTo(560, 400);
  ctx.lineTo(760, 545);
  ctx.lineTo(980, 415);
  ctx.lineTo(1280, 560);
  ctx.lineTo(1280, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1a3e';
  ctx.beginPath();
  ctx.moveTo(0, 580);
  ctx.lineTo(240, 490);
  ctx.lineTo(480, 570);
  ctx.lineTo(720, 480);
  ctx.lineTo(960, 575);
  ctx.lineTo(1280, 495);
  ctx.lineTo(1280, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();

  // A torii gate standing behind the fighters.
  ctx.fillStyle = '#8c2f2a';
  ctx.fillRect(588, 300, 16, 240);
  ctx.fillRect(676, 300, 16, 240);
  ctx.fillRect(560, 292, 160, 16);
  ctx.fillRect(572, 322, 136, 10);
  ctx.fillStyle = '#6e2320';
  ctx.fillRect(572, 322, 136, 4);

  // Stone lanterns with a warm glow, one each side.
  for (const lx of [150, 1130]) {
    const glow = ctx.createRadialGradient(lx, 470, 4, lx, 470, 70);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 70, 400, 140, 140);
    ctx.fillStyle = '#4a4a58';
    ctx.fillRect(lx - 22, 470, 44, 18);
    ctx.fillRect(lx - 14, 488, 28, 70);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(lx - 16, 452, 32, 18);
    ctx.fillStyle = '#2e2e3a';
    ctx.fillRect(lx - 20, 440, 40, 12);
  }

  // Stone floor with perspective seams.
  const floor = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW.height);
  floor.addColorStop(0, '#5b4a68');
  floor.addColorStop(1, '#332a40');
  ctx.fillStyle = floor;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i += 1) {
    const x = (i / 8) * VIEW.width;
    ctx.beginPath();
    ctx.moveTo(640 + (x - 640) * 0.4, GROUND_Y);
    ctx.lineTo(x, VIEW.height);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 660);
  ctx.lineTo(VIEW.width, 660);
  ctx.stroke();
}

function drawFighter(ctx, f, time) {
  const d = f.def;
  const bob = f.state === 'idle' ? Math.sin(time * 3 + f.side * 2) * 2 : 0;
  const h = d.height;
  const w = d.width;

  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 10, w * 0.55, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(f.x, f.y + bob);
  ctx.scale(f.facing, 1);

  if (f.state === 'ko') {
    ctx.rotate(-Math.PI / 2.4);
    ctx.translate(0, -h * 0.32);
  } else if (f.state === 'hit') {
    ctx.rotate(-0.18);
  } else if (f.state === 'attack' && f.attack === 'kick') {
    ctx.rotate(0.06);
  }

  const legSwing = f.state === 'walk' ? Math.sin(f.walkCycle) * 10 : 0;
  const crouch = f.state === 'block' ? 10 : 0;

  // Legs.
  ctx.fillStyle = d.dark;
  if (f.state === 'attack' && f.attack === 'kick') {
    ctx.fillRect(2, -52, 58, 14);
    ctx.fillRect(-26, -46, 16, 46);
  } else {
    ctx.fillRect(-24 + legSwing, -50, 16, 50);
    ctx.fillRect(6 - legSwing, -50, 16, 50);
  }
  // Tail for Kira, sash for Bram.
  if (d.id === 'kira') {
    ctx.fillStyle = d.trim;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 4, -96);
    ctx.quadraticCurveTo(-w / 2 - 26, -80 + legSwing * 0.4, -w / 2 - 8, -58);
    ctx.quadraticCurveTo(-w / 2 + 2, -72, -w / 2 + 4, -96);
    ctx.fill();
  }
  // Torso.
  ctx.fillStyle = d.body;
  roundRect(ctx, -w / 2 + 2, -118 + crouch, w - 4, 72, 12);
  ctx.fill();
  ctx.fillStyle = d.trim;
  ctx.fillRect(-w / 2 + 2, -58 + crouch, w - 4, 8);
  // Belt knot.
  ctx.fillStyle = d.light;
  ctx.fillRect(-4, -60 + crouch, 8, 10);

  // Arms — pose by state.
  ctx.fillStyle = d.body;
  if (f.state === 'attack' && f.attack === 'punch') {
    ctx.fillRect(4, -106, 56, 14);
    ctx.fillStyle = d.light;
    ctx.beginPath();
    ctx.arc(64, -99, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.body;
    ctx.fillRect(-w / 2 - 2, -108, 14, 40);
  } else if (f.state === 'attack' && f.attack === 'bolt') {
    ctx.fillRect(2, -108, 46, 13);
    ctx.fillRect(2, -92, 40, 13);
    const glow = ctx.createRadialGradient(58, -100, 2, 58, -100, 26);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.4, d.trim);
    glow.addColorStop(1, 'rgba(255, 120, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(58, -100, 26, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === 'block') {
    ctx.fillRect(6, -112, 14, 52);
    ctx.fillRect(20, -104, 14, 44);
  } else if (f.state === 'win') {
    ctx.fillRect(10, -160, 13, 52);
    ctx.fillStyle = d.light;
    ctx.beginPath();
    ctx.arc(16, -164, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.body;
    ctx.fillRect(-w / 2 - 2, -108, 14, 40);
  } else if (f.state === 'hit') {
    ctx.fillRect(-w / 2 - 16, -116, 14, 44);
    ctx.fillRect(4, -104, 14, 40);
  } else {
    ctx.fillRect(-w / 2 - 4, -108, 14, 44);
    ctx.fillRect(2, -104, 14, 42);
  }

  // Head with ears (Kira) or horns (Bram).
  ctx.fillStyle = d.body;
  ctx.beginPath();
  ctx.arc(2, -134, 21, 0, Math.PI * 2);
  ctx.fill();
  if (d.id === 'kira') {
    ctx.fillStyle = d.body;
    ctx.beginPath();
    ctx.moveTo(-14, -148);
    ctx.lineTo(-20, -172);
    ctx.lineTo(-2, -154);
    ctx.closePath();
    ctx.moveTo(6, -152);
    ctx.lineTo(14, -172);
    ctx.lineTo(20, -150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.beginPath();
    ctx.moveTo(-14, -152);
    ctx.lineTo(-18, -166);
    ctx.lineTo(-7, -155);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = d.light;
    ctx.beginPath();
    ctx.moveTo(-16, -148);
    ctx.quadraticCurveTo(-30, -166, -22, -176);
    ctx.quadraticCurveTo(-12, -164, -8, -152);
    ctx.closePath();
    ctx.moveTo(12, -150);
    ctx.quadraticCurveTo(28, -166, 20, -176);
    ctx.quadraticCurveTo(10, -164, 6, -152);
    ctx.closePath();
    ctx.fill();
  }
  // Headband.
  ctx.fillStyle = d.trim;
  ctx.fillRect(-19, -142, 42, 6);
  // Eye.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(12, -136, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a22';
  ctx.beginPath();
  ctx.arc(14, -136, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBolt(ctx, bolt, time) {
  const glow = ctx.createRadialGradient(bolt.x, bolt.y, 2, bolt.x, bolt.y, bolt.size * 2.2);
  glow.addColorStop(0, '#ffffff');
  glow.addColorStop(0.35, bolt.color);
  glow.addColorStop(1, 'rgba(255, 90, 40, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(bolt.x, bolt.y, bolt.size * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(bolt.x, bolt.y, bolt.size * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    const a = Math.max(0, s.life / s.max);
    ctx.globalAlpha = a;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.size * 0.6;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawBar(ctx, x, y, w, h, frac, color, flip) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 6);
  ctx.fill();
  ctx.fillStyle = '#3a0d0d';
  ctx.fillRect(x, y, w, h);
  const fw = Math.max(0, w * frac);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#ffffff');
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - fw, y, fw, h);
  else ctx.fillRect(x, y, fw, h);
  ctx.strokeStyle = '#f5e9d0';
  ctx.lineWidth = 2;
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 6);
  ctx.stroke();
}

function drawHud(ctx, world) {
  const [a, b] = world.fighters;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // Names and round pips.
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(a.def.name, 44, 46);
  ctx.fillText(a.def.title, 44, 72);
  ctx.textAlign = 'right';
  ctx.fillText(b.def.name, 1236, 46);
  ctx.fillText(b.def.title, 1236, 72);
  ctx.textAlign = 'left';
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < a.wins ? a.def.trim : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(52 + i * 26, 88, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < b.wins ? b.def.trim : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1228 - i * 26, 88, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Health bars.
  drawBar(ctx, 40, 100, 500, 24, a.hp / 100, a.def.body, false);
  drawBar(ctx, 740, 100, 500, 24, b.hp / 100, b.def.body, true);
  // Meter bars.
  drawBar(ctx, 40, 132, 500, 10, a.meter / 100, a.def.trim, false);
  drawBar(ctx, 740, 132, 500, 10, b.meter / 100, b.def.trim, true);
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('EMBER', 44, 160);
  ctx.textAlign = 'right';
  ctx.fillText('EMBER', 1236, 160);
  ctx.textAlign = 'left';
  // Timer.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.beginPath();
  ctx.arc(640, 116, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f5e9d0';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(world.timer)), 640, 130);
  ctx.textAlign = 'left';
}

function banner(ctx, text, sub) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(20, 8, 20, 0.85)';
  ctx.strokeText(text, 640, 330);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(text, 640, 330);
  if (sub) {
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(sub, 640, 384);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sub, 640, 384);
  }
  ctx.textAlign = 'left';
}

function drawTitle(ctx, world, time) {
  ctx.fillStyle = 'rgba(16, 8, 28, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 110px system-ui, sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(20, 8, 20, 0.9)';
  ctx.strokeText('EMBER CLASH', 640, 190);
  const grad = ctx.createLinearGradient(0, 110, 0, 200);
  grad.addColorStop(0, '#ffd166');
  grad.addColorStop(1, '#e5484d');
  ctx.fillStyle = grad;
  ctx.fillText('EMBER CLASH', 640, 190);
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('A two-player fighting game — one keyboard, one arena', 640, 238);
  // The two fighters facing off.
  const [a, b] = world.fighters;
  const saveA = { ...a, x: 480, y: GROUND_Y, facing: 1, state: 'idle', stateT: 0 };
  const saveB = { ...b, x: 800, y: GROUND_Y, facing: -1, state: 'idle', stateT: 0 };
  drawFighter(ctx, saveA, time);
  drawFighter(ctx, saveB, time);
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffb347';
  ctx.fillText('VS', 640, 540);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText('P1 — KIRA, the Ember Fox', 120, 600);
  ctx.fillText('Move A / D · Jump W · Block S', 120, 632);
  ctx.fillText('Punch F · Kick G · Bolt H', 120, 664);
  ctx.textAlign = 'right';
  ctx.fillText('P2 — BRAM, the Stone Boar', 1160, 600);
  ctx.fillText('Move ← / → · Jump ↑ · Block ↓', 1160, 632);
  ctx.fillText('Punch K · Kick L · Bolt ;', 1160, 664);
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = Math.sin(time * 4) > 0 ? '#ffd166' : '#ffffff';
  ctx.fillText('PRESS ENTER OR CLICK TO START', 640, 706);
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(world, screen, time) {
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      drawBackground(ctx, time);
      if (screen === SCREEN_TITLE) {
        drawTitle(ctx, world, time);
        return;
      }
      for (const bolt of world.bolts) drawBolt(ctx, bolt, time);
      for (const f of world.fighters) drawFighter(ctx, f, time);
      drawSparks(ctx, world.sparks);
      drawHud(ctx, world);
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(10, 6, 18, 0.55)';
        ctx.fillRect(0, 0, VIEW.width, VIEW.height);
        banner(ctx, 'PAUSED', 'P to resume');
      } else if (world.phase === 'intro' && world.banner) {
        banner(ctx, world.banner);
      } else if (world.phase === 'roundEnd' && world.banner) {
        const sub = world.roundWinner ? `${world.roundWinner.def.name} takes the round` : 'A drawn round';
        banner(ctx, world.banner, sub);
      } else if (world.phase === 'matchEnd' && world.banner) {
        banner(ctx, world.banner, 'Press Enter for a rematch');
      }
    },
  };
}
