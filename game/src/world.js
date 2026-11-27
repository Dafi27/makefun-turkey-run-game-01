// The run itself: the turkey, the chasing farmer, obstacles, corn and collisions.
// Pure game logic — no drawing here; render.js paints whatever this state says.

import { GROUND_Y, TURKEY_X, ESCAPE_DISTANCE, START_LIVES, GRAVITY, JUMP_VELOCITY, METRES_PER_PIXEL, stageFor, speedFor } from './config.js';
import { makeRng, pickFrom, rangeRandom } from './rng.js';
import { playCornSound, playGobbleSound, playHideSound, playHitSound, playJumpSound, playCaughtSound, playEscapeSound } from './audio.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    distance: 0,
    score: 0,
    lives: START_LIVES,
    state: 'title', // title | playing | caught | escaped
    time: 0,
    turkey: {
      x: TURKEY_X,
      y: GROUND_Y,
      vy: 0,
      sliding: false,
      hidden: false,
      hiddenTimer: 0,
      invulnerable: 0,
      runPhase: 0,
      gobbleTimer: 2.5,
    },
    farmer: {
      x: 30,
      speed: 0,
      lunge: 0,
      searching: false,
      searchTimer: 0,
      stride: 0,
    },
    obstacles: [],
    corns: [],
    knives: [],
    floaters: [], // floating score / message popups
    spawnIn: 320,
    best: 0,
    message: '',
    messageTimer: 0,
    escapedAt: 0,
  };
}

export function turkeyBox(world) {
  const t = world.turkey;
  const height = t.sliding ? 30 : 52;
  return { x: t.x - 26, y: t.y - height, w: 52, h: height };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function spawnObstacle(world) {
  const stage = stageFor(world.distance);
  const x = 1000;
  const roll = world.rng();
  let kind = 'fence';
  if (stage.ovens && roll < 0.22) kind = 'oven';
  else if (stage.knives && roll < 0.42) kind = 'knifeThrower';
  else if (roll < 0.58) kind = 'hay';
  else if (roll < 0.76) kind = 'pumpkin';
  else kind = 'fence';

  if (kind === 'fence') {
    world.obstacles.push({ kind, x, y: GROUND_Y - 46, w: 26, h: 46, passed: false });
  } else if (kind === 'pumpkin') {
    world.obstacles.push({ kind, x, y: GROUND_Y - 34, w: 40, h: 34, spin: 0, passed: false });
  } else if (kind === 'hay') {
    world.obstacles.push({ kind, x, y: GROUND_Y - 56, w: 64, h: 56, passed: false });
  } else if (kind === 'oven') {
    world.obstacles.push({ kind, x, y: GROUND_Y - 84, w: 74, h: 84, flameTimer: 1.4, flameOn: false, passed: false });
  } else if (kind === 'knifeThrower') {
    world.obstacles.push({ kind, x, y: GROUND_Y - 60, w: 20, h: 60, throwTimer: 0.9, passed: false });
  }
}

function spawnCornRow(world) {
  const baseY = world.rng() < 0.5 ? GROUND_Y - 30 : GROUND_Y - 120;
  const n = 3 + Math.floor(world.rng() * 3);
  for (let i = 0; i < n; i++) {
    world.corns.push({
      x: 1020 + i * 44,
      y: baseY + (i % 2 === 0 ? 0 : -14),
      golden: world.rng() < 0.12,
      bob: world.rng() * Math.PI * 2,
      taken: false,
    });
  }
}

function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color: color || '#fff', life: 1.1 });
}

function showMessage(world, text, seconds) {
  world.message = text;
  world.messageTimer = seconds;
}

function hurtTurkey(world, reason) {
  const t = world.turkey;
  if (t.invulnerable > 0 || world.state !== 'playing') return;
  world.lives -= 1;
  t.invulnerable = 1.6;
  world.farmer.lunge = 58; // the farmer smells a stumble and closes in
  playHitSound();
  addFloater(world, t.x, t.y - 70, reason, '#ff5a4e');
  if (world.lives <= 0) {
    world.state = 'caught';
    playCaughtSound();
  }
}

export function startRun(world) {
  const fresh = createWorld(world.seed + 1);
  fresh.state = 'playing';
  fresh.best = world.best;
  Object.assign(world, fresh);
  playGobbleSound();
}

export function updateWorld(world, input, dt) {
  world.time += dt;
  const t = world.turkey;
  const f = world.farmer;

  if (world.messageTimer > 0) world.messageTimer -= dt;
  for (const fl of world.floaters) {
    fl.y -= 34 * dt;
    fl.life -= dt;
  }
  world.floaters = world.floaters.filter((fl) => fl.life > 0);

  if (world.state !== 'playing') {
    // The title screen idles: the turkey pecks, the farmer waits by the gate.
    t.runPhase += dt * 3;
    t.gobbleTimer -= dt;
    if (t.gobbleTimer <= 0) {
      t.gobbleTimer = 4 + world.rng() * 3;
      if (world.state === 'title') playGobbleSound();
    }
    return;
  }

  const speed = speedFor(world.distance); // world scroll, px per second
  const metres = speed * METRES_PER_PIXEL * dt;
  world.distance += metres;
  world.score += metres;

  // --- turkey movement ---
  // Standing on a hay bale counts as ground until the turkey runs off it.
  let groundY = GROUND_Y;
  if (t.onHay && t.x + 26 > t.onHay.x && t.x - 26 < t.onHay.x + t.onHay.w) {
    groundY = t.onHay.y;
  } else {
    t.onHay = null;
  }
  t.sliding = input.slideHeld && t.y >= groundY;
  if (input.jumpQueued && t.y >= groundY && !t.sliding) {
    t.vy = JUMP_VELOCITY;
    playJumpSound();
  }
  input.jumpQueued = false;
  t.vy += GRAVITY;
  t.y += t.vy;
  if (t.y >= groundY) {
    t.y = groundY;
    t.vy = 0;
  }
  t.runPhase += dt * (6 + speed);
  if (t.hiddenTimer > 0) {
    t.hiddenTimer -= dt;
    if (t.hiddenTimer <= 0) t.hidden = false;
  }
  if (t.invulnerable > 0) t.invulnerable -= dt;

  // --- the farmer chases, searches and corners ---
  // Clean running pulls away from him (he drifts back off-screen); a stumble
  // lets him lunge forward, and hiding makes him stop and search.
  if (f.searching) {
    f.searchTimer -= dt;
    if (f.searchTimer <= 0) f.searching = false;
  } else {
    f.x += (f.lunge > 0 ? 130 : -16) * dt;
  }
  if (f.lunge > 0) f.lunge = Math.max(0, f.lunge - 140 * dt);
  f.x = Math.max(-40, f.x);
  f.stride += dt * (7 + speed / 40);
  // If the turkey hides, the farmer stops, scratches his head and loses ground.
  if (t.hidden && !f.searching) {
    f.searching = true;
    f.searchTimer = 1.4;
    f.x -= 34;
    showMessage(world, 'HIDDEN! The farmer lost you!', 1.4);
  }
  if (f.x >= t.x - 24) {
    world.state = 'caught';
    playCaughtSound();
    return;
  }

  // --- spawning ---
  world.spawnIn -= speed * dt;
  if (world.spawnIn <= 0) {
    const stage = stageFor(world.distance);
    spawnObstacle(world);
    if (world.rng() < 0.55) spawnCornRow(world);
    world.spawnIn = stage.spawnGap * rangeRandom(world.rng, 0.85, 1.25);
  }

  // --- obstacles move, act and collide ---
  const box = turkeyBox(world);
  for (const ob of world.obstacles) {
    ob.x -= speed * dt;
    if (ob.kind === 'pumpkin') ob.spin += dt * 6;
    if (ob.kind === 'oven') {
      ob.flameTimer -= dt;
      if (ob.flameTimer <= 0) {
        ob.flameOn = !ob.flameOn;
        ob.flameTimer = ob.flameOn ? 0.9 : 1.5;
      }
    }
    if (ob.kind === 'knifeThrower') {
      ob.throwTimer -= dt;
      // Only hurls when the turkey is close enough to dodge fairly, alternating
      // a high knife (slide under it) and a low knife (jump over it).
      if (ob.throwTimer <= 0 && ob.x - t.x < 650 && ob.x > t.x) {
        ob.throwTimer = 2.0 + world.rng() * 0.8;
        ob.throwLow = !ob.throwLow;
        world.knives.push({
          x: ob.x - 10,
          y: ob.throwLow ? GROUND_Y - 34 : GROUND_Y - 96,
          vx: -(speed * 0.9 + 240),
          spin: 0,
          fromThrower: true,
        });
        playHitSound();
      }
    }
    if (!ob.passed && ob.x + ob.w < t.x - 26) {
      ob.passed = true;
      world.score += 5;
    }
    if (t.hidden) continue;
    const obBox = { x: ob.x, y: ob.y, w: ob.w, h: ob.h };
    if (ob.kind === 'hay') {
      // Sliding into a hay bale hides the turkey instead of hurting it, and
      // landing on top of one from a jump is a safe perch, not a crash.
      if (boxesOverlap(box, obBox)) {
        if (t.sliding && t.y >= GROUND_Y - 2) {
          t.hidden = true;
          t.hiddenTimer = 1.6;
          if (!ob.hideUsed) {
            ob.hideUsed = true;
            world.score += 25;
            addFloater(world, t.x, t.y - 80, '+25 HIDDEN!', '#ffe27a');
          }
          playHideSound();
        } else if (t.vy >= 0 && t.y - ob.y < 24) {
          // Falling onto the bale: a safe perch.
          t.y = ob.y;
          t.vy = 0;
          t.onHay = ob;
        } else if (t.y >= GROUND_Y - 2) {
          hurtTurkey(world, 'OOF! Hay bale!');
        }
      }
      continue;
    }
    if (ob.kind === 'oven') {
      const flameBox = { x: ob.x + 8, y: GROUND_Y - 190, w: 58, h: 106 };
      if (ob.flameOn && boxesOverlap(box, flameBox)) hurtTurkey(world, 'HOT! The oven!');
      else if (boxesOverlap(box, obBox)) hurtTurkey(world, 'CLANG! The oven!');
      continue;
    }
    if (boxesOverlap(box, obBox)) hurtTurkey(world, pickFrom(world.rng, ['OUCH!', 'THUD!', 'WHAM!']));
  }
  world.obstacles = world.obstacles.filter((ob) => ob.x + ob.w > -80);

  // --- flying knives ---
  // A high knife is ducked under by sliding; a low knife must be jumped over.
  for (const k of world.knives) {
    k.x += k.vx * dt;
    k.spin += dt * 14;
    const low = k.y > GROUND_Y - 60;
    if (!t.hidden && !(t.sliding && !low) && boxesOverlap(box, { x: k.x - 14, y: k.y - 8, w: 28, h: 16 })) {
      hurtTurkey(world, 'KNIFE! Duck!');
    }
  }
  world.knives = world.knives.filter((k) => k.x > -60);

  // --- corn ---
  for (const c of world.corns) {
    c.x -= speed * dt;
    c.bob += dt * 5;
    if (!c.taken && boxesOverlap(box, { x: c.x - 16, y: c.y - 16, w: 32, h: 32 })) {
      c.taken = true;
      const pts = c.golden ? 50 : 10;
      world.score += pts;
      addFloater(world, c.x, c.y - 20, `+${pts}`, c.golden ? '#ffd94a' : '#ffe27a');
      playCornSound();
    }
  }
  world.corns = world.corns.filter((c) => !c.taken && c.x > -40);

  // --- escape! ---
  if (world.distance >= ESCAPE_DISTANCE) {
    world.state = 'escaped';
    world.escapedAt = world.time;
    world.score += 500;
    playEscapeSound();
  }
}

export function farmerGap(world) {
  return Math.max(0, world.turkey.x - world.farmer.x);
}
