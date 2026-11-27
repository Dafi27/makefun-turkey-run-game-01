// Every pixel of Turkey Run: backgrounds, the turkey, the farmer, the dangers and the screens.
// Hand-drawn Canvas 2D shapes only — no images, no fonts fetched, no network.

import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, ESCAPE_DISTANCE, STAGES, stageFor } from './config.js';
import { farmerGap, turkeyBox } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSkyAndGround(ctx, stage, distance) {
  const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(0.72, stage.sky[1]);
  grad.addColorStop(0.72, stage.grass);
  grad.addColorStop(1, stage.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Sun or moon, drifting with the run.
  const sunX = 780 - (distance % 400) * 0.2;
  ctx.fillStyle = stage.name === 'THE KITCHEN' ? '#f5e9c8' : '#fff3c4';
  ctx.beginPath();
  ctx.arc(sunX, 74, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,196,0.35)';
  ctx.beginPath();
  ctx.arc(sunX, 74, 48, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds / chimney smoke.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 340 - distance * 0.35) % 1100 + 1100) % 1100 - 80;
    const cy = 60 + i * 42;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.arc(cx + 24, cy + 4, 18, 0, Math.PI * 2);
    ctx.arc(cx - 24, cy + 5, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant farmhouse and barn silhouettes.
  ctx.fillStyle = 'rgba(120,60,30,0.35)';
  const houseX = ((500 - distance * 0.5) % 1200 + 1200) % 1200 - 120;
  ctx.fillRect(houseX, GROUND_Y - 90, 110, 90);
  ctx.beginPath();
  ctx.moveTo(houseX - 10, GROUND_Y - 90);
  ctx.lineTo(houseX + 55, GROUND_Y - 130);
  ctx.lineTo(houseX + 120, GROUND_Y - 90);
  ctx.closePath();
  ctx.fill();
  const barnX = ((900 - distance * 0.5) % 1200 + 1200) % 1200 - 120;
  ctx.fillRect(barnX, GROUND_Y - 110, 130, 110);
  ctx.beginPath();
  ctx.moveTo(barnX - 8, GROUND_Y - 110);
  ctx.lineTo(barnX + 65, GROUND_Y - 152);
  ctx.lineTo(barnX + 138, GROUND_Y - 110);
  ctx.closePath();
  ctx.fill();

  // Ground stripe and speed lines of grass.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, GROUND_Y, GAME_WIDTH, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const gx = ((i * 97 - distance * 3) % 1100 + 1100) % 1100 - 70;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 18 + (i % 3) * 14);
    ctx.lineTo(gx + 26, GROUND_Y + 18 + (i % 3) * 14);
    ctx.stroke();
  }
}

// The hero: Giblet the turkey, drawn mid-waddle with a fanned tail.
export function drawTurkey(ctx, x, y, phase, sliding, hidden, invulnerable, facingRight) {
  if (hidden) return; // tucked inside the hay — only a feather shows
  if (invulnerable > 0 && Math.floor(invulnerable * 12) % 2 === 0) return; // hurt flash
  ctx.save();
  ctx.translate(x, y);
  if (!facingRight) ctx.scale(-1, 1);
  const bob = sliding ? 0 : Math.sin(phase) * 2;
  const legSwing = sliding ? 0 : Math.sin(phase) * 6;

  // Fanned tail feathers.
  const featherColors = ['#c96a2e', '#e08a3c', '#a34d1e', '#f2b04e', '#8a3d16'];
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate((i * 0.42) - Math.PI / 2);
    ctx.fillStyle = featherColors[i + 2];
    ctx.beginPath();
    ctx.ellipse(0, -34, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7e3b0';
    ctx.beginPath();
    ctx.ellipse(0, -52, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, -14 + bob);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -14 + bob);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -26 + bob, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(4, -22 + bob, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-4, -28 + bob, 14, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();

  if (sliding) {
    // Tucked low, beak forward, feet out — a turkey torpedo.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(10, -14, 24, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head, wattle and beak.
  const hy = sliding ? -18 : -52 + bob;
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.arc(16, hy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e84a35';
  ctx.beginPath();
  ctx.ellipse(20, hy + 10, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a93b';
  ctx.beginPath();
  ctx.moveTo(26, hy - 2);
  ctx.lineTo(38, hy + 2);
  ctx.lineTo(26, hy + 6);
  ctx.closePath();
  ctx.fill();
  // Wide worried eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(19, hy - 4, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(20.5, hy - 4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Farmer Bram: overalls, straw hat, pitchfork, and a very determined walk.
export function drawFarmer(ctx, x, y, stride, searching) {
  ctx.save();
  ctx.translate(x, y);
  const swing = Math.sin(stride) * 7;
  // Legs in blue overalls.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-5, -34);
  ctx.lineTo(-5 + swing, 0);
  ctx.moveTo(5, -34);
  ctx.lineTo(5 - swing, 0);
  ctx.stroke();
  // Body: red checked shirt under overalls.
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, -16, -62, 32, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-13, -56, 26, 22);
  // Head with a big nose and moustache.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(2, -72, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(15, -70, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(6, -66);
  ctx.lineTo(16, -66);
  ctx.stroke();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(6, -76, 2, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(2, -82, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, -96, 22, 14);
  // Pitchfork, held high.
  ctx.strokeStyle = '#8a6a3c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(18, -30);
  ctx.lineTo(30, -96);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 2.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(30 + i * 5, -96);
    ctx.lineTo(30 + i * 7, -110);
    ctx.stroke();
  }
  if (searching) {
    // A big "?" while he hunts for the hidden turkey.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 8, -118);
  }
  ctx.restore();
}

function drawFence(ctx, ob) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(ob.x, ob.y, 6, ob.h);
  ctx.fillRect(ob.x + ob.w - 6, ob.y, 6, ob.h);
  ctx.fillStyle = '#a06a35';
  ctx.fillRect(ob.x - 4, ob.y + 8, ob.w + 8, 8);
  ctx.fillRect(ob.x - 4, ob.y + 26, ob.w + 8, 8);
}

function drawPumpkin(ctx, ob) {
  ctx.save();
  ctx.translate(ob.x + ob.w / 2, ob.y + ob.h / 2);
  ctx.rotate(ob.spin * 0.4);
  ctx.fillStyle = '#e07b2e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c96a1e';
  ctx.beginPath();
  ctx.ellipse(-7, 0, 8, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(7, 0, 8, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d8a3c';
  ctx.fillRect(-2, -20, 4, 8);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(-4, -4);
  ctx.lineTo(-7, 1);
  ctx.closePath();
  ctx.moveTo(4, -4);
  ctx.lineTo(10, -4);
  ctx.lineTo(7, 1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHay(ctx, ob, hiddenTurkey) {
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8862e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2 - 6, (ob.h / 2 - 6) * Math.abs(Math.cos(i * 0.5)), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (hiddenTurkey) {
    // A tail feather pokes out of the hay — the only clue.
    ctx.fillStyle = '#c96a2e';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, ob.y - 6, 5, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOven(ctx, ob) {
  ctx.fillStyle = '#3c3c46';
  roundRect(ctx, ob.x, ob.y, ob.w, ob.h, 8);
  ctx.fill();
  ctx.fillStyle = '#20202a';
  roundRect(ctx, ob.x + 8, ob.y + 30, ob.w - 16, 38, 6);
  ctx.fill();
  // Glowing window: a turkey-shaped roast silhouette inside, for menace.
  ctx.fillStyle = ob.flameOn ? '#ff9a3c' : '#7a4a2e';
  roundRect(ctx, ob.x + 14, ob.y + 36, ob.w - 28, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#2a1a10';
  ctx.beginPath();
  ctx.ellipse(ob.x + ob.w / 2, ob.y + 49, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Dials and a "HOT" sign.
  ctx.fillStyle = '#e8e8e8';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(ob.x + 18 + i * 18, ob.y + 14, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff5a4e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', ob.x + ob.w / 2, ob.y + 80);
  if (ob.flameOn) {
    // The flame jet roars out of the top.
    const flick = Math.sin(Date.now() / 60) * 6;
    const grad = ctx.createLinearGradient(0, ob.y, 0, ob.y - 110);
    grad.addColorStop(0, '#ffdd55');
    grad.addColorStop(0.5, '#ff7b2e');
    grad.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(ob.x + 10, ob.y);
    ctx.quadraticCurveTo(ob.x + ob.w / 2 + flick, ob.y - 118, ob.x + ob.w - 10, ob.y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.rotate(k.spin);
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(-16, -4);
  ctx.lineTo(10, -4);
  ctx.lineTo(18, 0);
  ctx.lineTo(10, 4);
  ctx.lineTo(-16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-26, -5, 12, 10);
  ctx.restore();
}

function drawCorn(ctx, c, time) {
  const bobY = c.y + Math.sin(c.bob) * 4;
  ctx.save();
  ctx.translate(c.x, bobY);
  if (c.golden) {
    ctx.fillStyle = 'rgba(255,217,74,0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = c.golden ? '#ffd94a' : '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 13, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.golden ? '#e8a93b' : '#d9a83c';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.arc(i * 4, -4, 2, 0, Math.PI * 2);
    ctx.arc(i * 4, 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5d8a3c';
  ctx.beginPath();
  ctx.ellipse(0, -14, 8, 4, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHearts(ctx, lives, x, y) {
  for (let i = 0; i < 3; i++) {
    const hx = x + i * 34;
    ctx.fillStyle = i < lives ? '#e84a5a' : 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.moveTo(hx, y + 8);
    ctx.bezierCurveTo(hx - 12, y - 4, hx - 2, y - 12, hx, y - 4);
    ctx.bezierCurveTo(hx + 2, y - 12, hx + 12, y - 4, hx, y + 8);
    ctx.fill();
  }
}

function drawHud(ctx, world) {
  const stage = stageFor(world.distance);
  // Top bar.
  ctx.fillStyle = 'rgba(40,20,10,0.55)';
  roundRect(ctx, 12, 10, GAME_WIDTH - 24, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 28, 40);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#ffe27a';
  ctx.fillText(`DISTANCE ${Math.floor(world.distance)}m / ${ESCAPE_DISTANCE}m`, 28, 62);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stage.name, GAME_WIDTH / 2, 40);
  drawHearts(ctx, world.lives, GAME_WIDTH - 150, 30);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('LIVES', GAME_WIDTH - 98, 62);

  // Farmer proximity: how close Bram is behind you.
  const gap = farmerGap(world);
  const danger = Math.max(0, Math.min(1, 1 - gap / 220));
  ctx.fillStyle = 'rgba(40,20,10,0.55)';
  roundRect(ctx, 12, GAME_HEIGHT - 46, 300, 32, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 24, GAME_HEIGHT - 25);
  ctx.fillStyle = danger > 0.66 ? '#ff5a4e' : danger > 0.33 ? '#ffb13c' : '#7fae4c';
  roundRect(ctx, 96, GAME_HEIGHT - 36, 190 * danger, 12, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText(danger > 0.66 ? 'HE IS RIGHT BEHIND YOU!' : danger > 0.33 ? 'He is gaining…' : 'You are pulling away!', 24, GAME_HEIGHT - 52);

  // Distance progress bar to freedom.
  const prog = Math.min(1, world.distance / ESCAPE_DISTANCE);
  ctx.fillStyle = 'rgba(40,20,10,0.55)';
  roundRect(ctx, GAME_WIDTH - 312, GAME_HEIGHT - 46, 300, 32, 10);
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  roundRect(ctx, GAME_WIDTH - 300, GAME_HEIGHT - 36, 276 * prog, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`FREEDOM ${Math.max(0, ESCAPE_DISTANCE - Math.floor(world.distance))}m`, GAME_WIDTH - 162, GAME_HEIGHT - 25);

  if (world.messageTimer > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, GAME_WIDTH / 2, 120);
  }
}

function drawFloaters(ctx, world) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px sans-serif';
  for (const fl of world.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, fl.life));
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  ctx.globalAlpha = 1;
}

function bigButton(ctx, x, y, w, h, label) {
  ctx.fillStyle = '#e84a35';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 9);
  return { x, y, w, h };
}

export function drawTitle(ctx, world) {
  drawSkyAndGround(ctx, STAGES[0], 0);
  // A welcoming farmyard: fences, hay and corn scattered around the title turkey.
  drawHay(ctx, { x: 60, y: GROUND_Y - 56, w: 64, h: 56 }, false);
  drawHay(ctx, { x: 830, y: GROUND_Y - 56, w: 64, h: 56 }, false);
  drawFence(ctx, { x: 600, y: GROUND_Y - 46, w: 26, h: 46 });
  drawTurkey(ctx, 760, GROUND_Y, world.time * 2, false, false, 0, true);
  drawFarmer(ctx, 130, GROUND_Y, world.time * 2, false);

  ctx.fillStyle = 'rgba(40,20,10,0.45)';
  roundRect(ctx, 150, 36, GAME_WIDTH - 300, 150, 18);
  ctx.fill();
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 58px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', GAME_WIDTH / 2, 96);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Gobble or Bust!', GAME_WIDTH / 2, 134);
  ctx.font = '16px sans-serif';
  ctx.fillText('Thanksgiving is coming. Farmer Bram is sharpening the carving knife.', GAME_WIDTH / 2, 162);

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, 200, 210, GAME_WIDTH - 400, 108, 14);
  ctx.fill();
  ctx.fillStyle = '#3c2a1a';
  ctx.font = '16px sans-serif';
  ctx.fillText('SPACE / CLICK — jump      ↓ / S — slide & hide in hay', GAME_WIDTH / 2, 240);
  ctx.fillText('Grab corn for points. Dodge fences, pumpkins, knives and the oven.', GAME_WIDTH / 2, 266);
  ctx.fillText('Outrun the farmer for 1,200m to escape Thanksgiving dinner!', GAME_WIDTH / 2, 292);

  const btn = bigButton(ctx, GAME_WIDTH / 2 - 130, 350, 260, 56, '▶  START THE RUN');
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText('or press ENTER  •  M mutes the gobbles', GAME_WIDTH / 2, 432);
  ctx.fillText('Best score: ' + Math.floor(world.best), GAME_WIDTH / 2, 456);
  return { startButton: btn };
}

function drawEndScreen(ctx, world, escaped) {
  ctx.fillStyle = escaped ? 'rgba(30,80,30,0.55)' : 'rgba(60,10,10,0.6)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', GAME_WIDTH / 2, 130);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(
    escaped
      ? 'Giblet made it to the woods. Thanksgiving is saved!'
      : 'Farmer Bram got you. The oven was already warm…',
    GAME_WIDTH / 2,
    172,
  );
  if (escaped) {
    drawTurkey(ctx, GAME_WIDTH / 2, 300, 1.2, false, false, 0, true);
  } else {
    drawFarmer(ctx, GAME_WIDTH / 2 - 60, 300, 1.2, false);
    drawTurkey(ctx, GAME_WIDTH / 2 + 80, 300, 0, false, false, 0, false);
  }
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffe27a';
  ctx.fillText(`SCORE ${Math.floor(world.score)}    •    DISTANCE ${Math.floor(world.distance)}m`, GAME_WIDTH / 2, 360);
  ctx.fillStyle = '#fff';
  ctx.font = '18px sans-serif';
  ctx.fillText(`Best score: ${Math.floor(Math.max(world.best, world.score))}`, GAME_WIDTH / 2, 392);
  const btn = bigButton(ctx, GAME_WIDTH / 2 - 130, 420, 260, 56, '↻  RUN AGAIN');
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText('or press R', GAME_WIDTH / 2, 500);
  return { restartButton: btn };
}

export function renderGame(ctx, world) {
  const stage = stageFor(world.distance);
  if (world.state === 'title') {
    return drawTitle(ctx, world);
  }
  if (world.state === 'caught' || world.state === 'escaped') {
    // Keep the last run visible behind the end panel; the panel draws its own
    // turkey and farmer, so the world pair is left out here.
    drawSkyAndGround(ctx, stage, world.distance);
    for (const ob of world.obstacles) {
      if (ob.kind === 'fence') drawFence(ctx, ob);
      if (ob.kind === 'pumpkin') drawPumpkin(ctx, ob);
      if (ob.kind === 'hay') drawHay(ctx, ob, world.turkey.hidden);
      if (ob.kind === 'oven') drawOven(ctx, ob);
    }
    for (const c of world.corns) drawCorn(ctx, c, world.time);
    drawHud(ctx, world);
    return drawEndScreen(ctx, world, world.state === 'escaped');
  }

  drawSkyAndGround(ctx, stage, world.distance);
  for (const ob of world.obstacles) {
    if (ob.kind === 'fence') drawFence(ctx, ob);
    if (ob.kind === 'pumpkin') drawPumpkin(ctx, ob);
    if (ob.kind === 'hay') drawHay(ctx, ob, world.turkey.hidden);
    if (ob.kind === 'oven') drawOven(ctx, ob);
    if (ob.kind === 'knifeThrower') {
      // A kitchen hand hurls knives from behind the counter.
      ctx.fillStyle = '#7a4a2e';
      ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
      ctx.fillStyle = '#f2c89b';
      ctx.beginPath();
      ctx.arc(ob.x + 10, ob.y - 8, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8e8e8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', ob.x + 10, ob.y - 22);
    }
  }
  for (const k of world.knives) drawKnife(ctx, k);
  for (const c of world.corns) drawCorn(ctx, c, world.time);
  drawTurkey(ctx, world.turkey.x, world.turkey.y, world.turkey.runPhase, world.turkey.sliding, world.turkey.hidden, world.turkey.invulnerable, true);
  drawFarmer(ctx, world.farmer.x, GROUND_Y, world.farmer.stride, world.farmer.searching);
  drawFloaters(ctx, world);
  drawHud(ctx, world);
  return {};
}
