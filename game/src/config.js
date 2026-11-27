// Turkey Run — Gobble or Bust: tuning, stages and palette.
// One clear job: every number the game balances on lives here.

export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const GROUND_Y = 470;
export const TURKEY_X = 220;
export const ESCAPE_DISTANCE = 1200;
export const START_LIVES = 3;
export const BASE_SPEED = 230; // world scroll, pixels per second
export const MAX_SPEED = 420;
export const METRES_PER_PIXEL = 1 / 18; // 18 px of running = 1 m toward freedom
export const GRAVITY = 0.75;
export const JUMP_VELOCITY = -14.5;

// The run crosses three places on the way to freedom, each harder than the last.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    to: 400,
    sky: ['#ffd9a0', '#ffb36b'],
    ground: '#c98f4e',
    grass: '#7fae4c',
    spawnGap: 320,
    knives: false,
    ovens: false,
    tagline: 'Dawn breaks. The farmer is up — and so is the oven.',
  },
  {
    name: 'THE BARN',
    from: 400,
    to: 800,
    sky: ['#f7a56b', '#c96a4e'],
    ground: '#a06a3c',
    grass: '#5d8a3c',
    spawnGap: 270,
    knives: true,
    ovens: false,
    tagline: 'Dusk in the barn. Knives glint between the hay bales.',
  },
  {
    name: 'THE KITCHEN',
    from: 800,
    to: 1200,
    sky: ['#8a4a6b', '#3c2a4e'],
    ground: '#6b4a3c',
    grass: '#4a6b3c',
    spawnGap: 240,
    knives: true,
    ovens: true,
    tagline: 'Night in the kitchen. The oven roars. Run, Giblet, run!',
  },
];

export function stageFor(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function speedFor(distance) {
  // Scroll speed in px/s: the run gets faster the further Giblet gets.
  return Math.min(MAX_SPEED, BASE_SPEED + distance * 0.45);
}
