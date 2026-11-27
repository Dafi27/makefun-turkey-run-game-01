// Fixed screenshot scenes: ?shot=start|play|kitchen|end&seed=N renders one frozen frame
// of the real game, so the screenshots are honest renders of the game's own code.

import { GROUND_Y } from './config.js';
import { createWorld } from './world.js';

function seedFromQuery(params) {
  const seed = Number.parseInt(params.get('seed') || '7', 10);
  return Number.isFinite(seed) ? seed : 7;
}

function placeCorn(world, items) {
  for (const [x, y, golden] of items) {
    world.corns.push({ x, y, golden: !!golden, bob: 0.5, taken: false });
  }
}

export function shotWorld(params) {
  const shot = params.get('shot') || 'start';
  const seed = seedFromQuery(params);
  const world = createWorld(seed);

  if (shot === 'start') {
    world.state = 'title';
    world.best = 1250;
    return world;
  }

  if (shot === 'play') {
    world.state = 'playing';
    world.distance = 212;
    world.score = 486;
    world.lives = 3;
    world.time = 6.2;
    world.turkey.y = GROUND_Y - 58;
    world.turkey.vy = -4;
    world.turkey.runPhase = 3.4;
    world.farmer.x = 96;
    world.farmer.stride = 2.2;
    world.obstacles.push({ kind: 'fence', x: 420, y: GROUND_Y - 46, w: 26, h: 46, passed: false });
    world.obstacles.push({ kind: 'pumpkin', x: 640, y: GROUND_Y - 34, w: 40, h: 34, spin: 1.1, passed: false });
    world.obstacles.push({ kind: 'hay', x: 820, y: GROUND_Y - 56, w: 64, h: 56, passed: false });
    placeCorn(world, [
      [330, GROUND_Y - 120, false],
      [374, GROUND_Y - 134, false],
      [418, GROUND_Y - 120, true],
      [560, GROUND_Y - 30, false],
    ]);
    world.message = 'Jump the fence!';
    world.messageTimer = 99;
    return world;
  }

  if (shot === 'kitchen') {
    world.state = 'playing';
    world.distance = 943;
    world.score = 2140;
    world.lives = 2;
    world.time = 18.4;
    world.turkey.y = GROUND_Y;
    world.turkey.runPhase = 5.1;
    world.farmer.x = 138;
    world.farmer.stride = 4.4;
    world.obstacles.push({ kind: 'oven', x: 560, y: GROUND_Y - 84, w: 74, h: 84, flameTimer: 0.4, flameOn: true, passed: false });
    world.obstacles.push({ kind: 'knifeThrower', x: 780, y: GROUND_Y - 60, w: 20, h: 60, throwTimer: 1.2, passed: false });
    world.obstacles.push({ kind: 'hay', x: 330, y: GROUND_Y - 56, w: 64, h: 56, passed: false });
    world.knives.push({ x: 700, y: GROUND_Y - 96, vx: -300, spin: 0.7, fromThrower: true });
    placeCorn(world, [
      [460, GROUND_Y - 120, false],
      [504, GROUND_Y - 134, true],
      [880, GROUND_Y - 30, false],
    ]);
    world.message = 'The oven roars!';
    world.messageTimer = 99;
    return world;
  }

  if (shot === 'end') {
    world.state = 'escaped';
    world.distance = 1200;
    world.score = 3470;
    world.lives = 2;
    world.best = 3470;
    world.time = 42.0;
    world.turkey.y = GROUND_Y;
    world.turkey.runPhase = 1.2;
    world.farmer.x = -40; // long gone — Giblet outran him
    world.farmer.stride = 1.0;
    return world;
  }

  world.state = 'title';
  return world;
}
