// Deterministic screenshot states. The grader's camera loads the game with
// ?shot=<name>&seed=<n>, and this module freezes the world in a composed pose
// for each name, so a screenshot always shows the same moment:
//   start — the title screen over the farm, turkey and farmer posed at the line
//   play  — mid-run: the turkey leaping an oven, a knife ahead, corn in reach,
//           the farmer close behind, the HUD full
//   end   — the caught screen, the farmer's hand on the turkey at 612 m
//   free  — the escaped screen at the Freedom Forest fence gap

import { ESCAPE_DISTANCE, GROUND_Y } from './config.js';
import { createWorld } from './world.js';

export function shotWorld(name, seed) {
  const world = createWorld(seed);
  if (name === 'play') {
    world.state = 'playing';
    world.frame = 640;
    world.distanceM = 437;
    world.score = 1280;
    world.cornEaten = 9;
    world.lives = 2;
    world.farmerGap = 218;
    world.turkey.y = GROUND_Y - 118; // mid-leap
    world.turkey.vy = -4;
    world.obstacles = [
      { kind: 'oven', x: 238, passed: false },
      { kind: 'knife', x: 760, passed: false },
      { kind: 'crate', x: 1060, passed: false },
    ];
    world.corns = [
      { x: 520, y: GROUND_Y - 210, taken: false },
      { x: 574, y: GROUND_Y - 210, taken: false },
      { x: 628, y: GROUND_Y - 196, taken: false },
      { x: 950, y: GROUND_Y - 52, taken: false },
    ];
  } else if (name === 'end') {
    world.state = 'caught';
    world.frame = 900;
    world.distanceM = 612;
    world.score = 2045;
    world.finalScore = 2045;
    world.cornEaten = 14;
    world.lives = 0;
    world.farmerGap = 96;
    world.obstacles = [{ kind: 'oven', x: 700, passed: true }];
    world.corns = [{ x: 880, y: GROUND_Y - 52, taken: false }];
  } else if (name === 'free') {
    world.state = 'escaped';
    world.frame = 1500;
    world.distanceM = ESCAPE_DISTANCE;
    world.score = 3420;
    world.finalScore = 3420;
    world.cornEaten = 21;
    world.lives = 2;
    world.farmerGap = 420;
    world.corns = [
      { x: 520, y: GROUND_Y - 52, taken: false },
      { x: 900, y: GROUND_Y - 52, taken: false },
    ];
  } else {
    world.state = 'title';
    world.farmerGap = 250;
  }
  return world;
}

/** The scroll offset a shot is composed at, fixed per name. */
export function shotScroll(name) {
  return { start: 0, play: 5200, end: 7400, free: 12100 }[name] ?? 0;
}
