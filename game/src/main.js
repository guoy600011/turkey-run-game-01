// Turkey Run — the game's entry point: it wires the canvas, input and world
// together and runs the frame loop. When the page is opened with ?shot=<name>,
// it instead freezes one composed moment (see shots.js) for the screenshots
// that present the game.

import { VIEW } from './config.js';
import { createInput } from './input.js';
import { drawWorld } from './render.js';
import { shotScroll, shotWorld } from './shots.js';
import { createWorld, startRun, stepWorld } from './world.js';
import { makeRandom } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

if (shot) {
  // A frozen, reproducible pose; no loop, no input.
  drawWorld(ctx, shotWorld(shot, seed), shotScroll(shot));
} else {
  const input = createInput(canvas);
  let world = createWorld(seed);
  let next = makeRandom(seed * 7919 + 13);
  let scrollX = 0;
  let runSeed = seed;

  const frame = () => {
    if (world.state === 'title' || world.state === 'caught' || world.state === 'escaped') {
      if (input.consumeConfirm()) {
        runSeed = runSeed * 31 + world.frame + 7;
        next = makeRandom(runSeed * 7919 + 13);
        startRun(world, runSeed);
      }
    } else {
      const jump = input.consumeJump();
      stepWorld(world, { jump, duck: input.duckHeld }, next);
      scrollX += world.speed;
    }
    drawWorld(ctx, world, scrollX);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
