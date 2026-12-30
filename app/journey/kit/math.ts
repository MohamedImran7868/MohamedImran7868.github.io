// No three.js in here: the pages use some of this before the scene has loaded.
export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Moves towards a value at the same speed on every screen, however many frames it draws. */
export const damp = (from: number, to: number, speed: number, dt: number) => lerp(from, to, 1 - Math.exp(-speed * dt));

/** From 0 at `min` to 1 at `max`, easing in and out. */
export const smoothstep = (value: number, min: number, max: number) => {
  const x = clamp((value - min) / (max - min), 0, 1);
  return x * x * (3 - 2 * x);
};

/** The same "random" numbers every time, from 0 to 1. */
export const steadyRandom = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
