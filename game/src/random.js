// A tiny seeded random generator (mulberry32), so a given seed always builds the
// same run — the screenshot states rely on that to be reproducible.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer in [min, max], both ends included. */
export function randInt(next, min, max) {
  return min + Math.floor(next() * (max - min + 1));
}

/** A random pick from a list. */
export function pick(next, list) {
  return list[Math.floor(next() * list.length)];
}
