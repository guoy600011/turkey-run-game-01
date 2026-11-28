// The world of one run: the turkey, the farmer behind it, and the stream of
// obstacles and corn scrolling in from the right. Pure state and stepping —
// world.js never draws; render.js reads what it builds here.
//
// Obstacles, all straight out of a Thanksgiving kitchen nightmare:
//   oven  — a hot stove squatting on the ground: jump it.
//   knife — a carving knife swinging from a branch overhead: duck under it.
//   crate — a stack of feed crates: jump it, like the oven but taller.
// Corn cobs float at two heights; gobble them for points.

import {
  ESCAPE_DISTANCE, FARMER_MAX_GAP, FARMER_MIN_GAP, FARMER_START_GAP, GRAVITY,
  GROUND_Y, JUMP_VELOCITY, LIVES, MAX_SPEED, METRES_PER_PIXEL, SPEED_RAMP,
  START_SPEED, TURKEY_X, VIEW,
} from './config.js';
import { makeRandom, randInt } from './random.js';

export const OBSTACLE_KINDS = {
  oven: { width: 96, height: 84, duckable: false },
  knife: { width: 30, height: 150, duckable: true },
  crate: { width: 78, height: 112, duckable: false },
};

export function createWorld(seed) {
  const next = makeRandom(seed);
  return {
    state: 'title',           // title | playing | caught | escaped
    frame: 0,
    distanceM: 0,
    score: 0,
    cornEaten: 0,
    lives: LIVES,
    speed: START_SPEED,
    turkey: { y: GROUND_Y, vy: 0, ducking: false, runPhase: 0, blink: 0 },
    farmerGap: FARMER_START_GAP,
    farmerPhase: 0,
    obstacles: [],            // { kind, x, passed }
    corns: [],                // { x, y, taken }
    nextSpawnIn: 340,         // px of scroll until the next obstacle
    invincibleUntil: 0,       // frame number; stumbles grant a short grace
    stumbleFlash: 0,
    finalScore: 0,
  };
}

/** Start (or restart) a run from the title or an end screen. */
export function startRun(world, seed) {
  const fresh = createWorld(seed);
  Object.assign(world, fresh, { state: 'playing' });
}

/** The turkey's hitbox, smaller than its drawing so near misses feel fair. */
export function turkeyBox(world) {
  const ducking = world.turkey.ducking;
  const height = ducking ? 52 : 84;
  const top = world.turkey.y - height;
  return { left: TURKEY_X - 34, right: TURKEY_X + 40, top, bottom: world.turkey.y };
}

/** An obstacle's hitbox on screen. */
export function obstacleBox(ob) {
  const spec = OBSTACLE_KINDS[ob.kind];
  if (ob.kind === 'knife') {
    // The knife hangs from above; only its blade, low over the ground, can cut.
    return { left: ob.x, right: ob.x + spec.width, top: GROUND_Y - 96, bottom: GROUND_Y - 30 };
  }
  return { left: ob.x + 6, right: ob.x + spec.width - 6, top: GROUND_Y - spec.height, bottom: GROUND_Y };
}

function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function spawnAhead(world, next) {
  const kinds = ['oven', 'knife', 'crate', 'oven', 'knife'];
  const kind = kinds[Math.floor(next() * kinds.length)];
  world.obstacles.push({ kind, x: VIEW.width + 60, passed: false });
  // Corn often trails an obstacle, at gobbling height or jump height.
  if (next() < 0.75) {
    const high = next() < 0.5;
    const baseX = VIEW.width + 60 + OBSTACLE_KINDS[kind].width + randInt(next, 90, 200);
    for (let i = 0; i < 3; i++) {
      world.corns.push({ x: baseX + i * 54, y: high ? GROUND_Y - 150 : GROUND_Y - 52, taken: false });
    }
  }
  const gap = randInt(next, 430, 760) - Math.floor(world.speed * 14);
  world.nextSpawnIn = Math.max(360, gap);
}

/** Advance the run by one frame. Input: { jump, duck }. */
export function stepWorld(world, input, next) {
  if (world.state !== 'playing') return;
  world.frame++;
  const t = world.turkey;

  // The turkey: jump, duck, run.
  const onGround = t.y >= GROUND_Y;
  t.ducking = input.duck && onGround;
  if (input.jump && onGround && !t.ducking) t.vy = JUMP_VELOCITY;
  t.vy += GRAVITY;
  t.y += t.vy;
  if (t.y >= GROUND_Y) { t.y = GROUND_Y; t.vy = 0; }
  t.runPhase += world.speed * 0.055;
  t.blink = (t.blink + 1) % 190;

  // The world scrolls; distance and score tick up.
  world.speed = Math.min(MAX_SPEED, world.speed + SPEED_RAMP * 16);
  const scroll = world.speed;
  world.distanceM += scroll * METRES_PER_PIXEL;
  world.score += Math.round(scroll * METRES_PER_PIXEL * 10) / 10;

  // The farmer gains when the turkey stumbles, drifts back on a clean run.
  world.farmerPhase += scroll * 0.075;
  world.farmerGap += (FARMER_MAX_GAP - world.farmerGap) * 0.0011;

  // Obstacles and corn scroll in.
  world.nextSpawnIn -= scroll;
  if (world.nextSpawnIn <= 0) spawnAhead(world, next);
  for (const ob of world.obstacles) ob.x -= scroll;
  for (const c of world.corns) c.x -= scroll;
  world.obstacles = world.obstacles.filter((ob) => ob.x > -140);
  world.corns = world.corns.filter((c) => c.x > -60 && !c.taken);

  // Gobbling.
  const box = turkeyBox(world);
  for (const c of world.corns) {
    if (!c.taken && c.x > box.left - 16 && c.x < box.right + 16 && c.y > box.top - 26 && c.y < box.bottom + 10) {
      c.taken = true;
      world.cornEaten++;
      world.score += 25;
    }
  }

  // Stumbles.
  if (world.frame > world.invincibleUntil) {
    for (const ob of world.obstacles) {
      if (!ob.passed && overlaps(box, obstacleBox(ob))) {
        ob.passed = true;
        world.lives--;
        world.stumbleFlash = 14;
        world.invincibleUntil = world.frame + 110;
        world.farmerGap = Math.max(FARMER_MIN_GAP, world.farmerGap - 120);
        if (world.lives <= 0) {
          world.state = 'caught';
          world.finalScore = Math.floor(world.score);
        }
        break;
      }
    }
  }
  if (world.stumbleFlash > 0) world.stumbleFlash--;

  // The farmer's hand is the real game over when he closes in after a stumble.
  if (world.farmerGap <= FARMER_MIN_GAP + 2 && world.lives <= 1) {
    world.state = 'caught';
    world.finalScore = Math.floor(world.score);
  }

  // Freedom.
  if (world.distanceM >= ESCAPE_DISTANCE) {
    world.state = 'escaped';
    world.score += 500;
    world.finalScore = Math.floor(world.score);
  }
}
