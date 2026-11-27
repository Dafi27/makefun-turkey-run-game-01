// Turkey Run — Gobble or Bust: the game loop, screen flow and buttons.
// Owns the canvas, the frame clock and the title → playing → caught/escaped states.

import { GAME_WIDTH, GAME_HEIGHT } from './config.js';
import { createInput } from './input.js';
import { createWorld, startRun, updateWorld } from './world.js';
import { renderGame } from './render.js';
import { shotWorld } from './shots.js';
import { playClickSound, toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const input = createInput(canvas);
let world = shotName ? shotWorld(params) : createWorld(20261127);
let buttons = {};
let paused = false;

// Best score survives a reload, best-effort only (some hosts block storage).
// A frozen screenshot scene keeps its own staged best score.
if (!shotName) {
  try {
    world.best = Number(localStorage.getItem('turkey-run-best') || 0);
  } catch {
    world.best = 0;
  }
}

function saveBest() {
  const best = Math.max(world.best, Math.floor(world.score));
  world.best = best;
  try {
    localStorage.setItem('turkey-run-best', String(best));
  } catch {
    // Storage unavailable — the run still counts.
  }
}

function insideButton(button, x, y) {
  return button && x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h;
}

function step(now) {
  const dt = Math.min(0.05, (now - step.last) / 1000 || 0.016);
  step.last = now;

  if (world.state === 'title') {
    updateWorld(world, input, dt);
    if (input.anyPressed || insideButton(buttons.startButton, input.clickX, input.clickY)) {
      playClickSound();
      startRun(world);
    }
  } else if (world.state === 'playing') {
    if (!paused) updateWorld(world, input, dt);
    if (world.state === 'caught' || world.state === 'escaped') saveBest();
  } else if (world.state === 'caught' || world.state === 'escaped') {
    updateWorld(world, input, dt);
    if (input.jumpQueued || insideButton(buttons.restartButton, input.clickX, input.clickY)) {
      playClickSound();
      startRun(world);
    }
  }
  input.endFrame();
  buttons = renderGame(ctx, world) || {};
  if (paused && world.state === 'playing') {
    ctx.fillStyle = 'rgba(40,20,10,0.6)';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', GAME_WIDTH / 2, GAME_HEIGHT / 2);
    ctx.font = '18px sans-serif';
    ctx.fillText('Press P to keep running', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40);
  }
  if (!shotName) requestAnimationFrame(step);
}
step.last = performance.now();

// M mutes, P pauses, R restarts from an end screen, Enter starts from the title.
window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM') {
    toggleMute();
    document.title = isMuted() ? 'Turkey Run (muted)' : 'Turkey Run — Gobble or Bust';
  }
  if (event.code === 'KeyP' && world.state === 'playing') paused = !paused;
  if (event.code === 'KeyR' && (world.state === 'caught' || world.state === 'escaped')) {
    startRun(world);
  }
  if (event.code === 'Enter' && world.state === 'title') {
    startRun(world);
  }
});

if (shotName) {
  // A screenshot scene: one frozen frame, no loop, no sound.
  buttons = renderGame(ctx, world) || {};
} else {
  requestAnimationFrame(step);
}

// Play-test hook: the harness reads state and drives input through this handle.
window.__game = {
  get world() {
    return world;
  },
  start: () => startRun(world),
  pressJump: () => {
    input.jumpQueued = true;
  },
  holdSlide: (on) => {
    input.slideHeld = on;
  },
};
