// Window sizes for the experiments, generated from fixed constants so that no case is chosen by hand after
// seeing a result. Sizes are viewport sizes in CSS pixels; the reference box of the section is the viewport minus
// the bars the page declares as covers.

const cross = (widths, heights) => widths.flatMap(w => heights.map(h => ({w, h})));

/** Development set D: reference states and tuning may use it. */
export const DEVELOPMENT = Object.freeze(cross([360, 768, 1280, 1920], [480, 800, 1080]));

/** Extreme set X: reported separately as extrapolation. */
export const EXTREME = Object.freeze([[2560, 400], [1920, 360], [3440, 1440], [320, 1200], [400, 1400], [600, 360], [320, 480], [1100, 380]].map(([w, h]) => ({w, h})));

/** Element `index` (1-based) of the van der Corput sequence in `base`; two of them make a Halton point. */
export function halton(index, base) {
  let f = 1, r = 0, i = index;
  while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); }
  return r;
}

/**
 * Holdout set H: never inspected while tuning. Halton points (bases 2 and 3) mapped log-uniformly to
 * widths 320..2560 and heights 360..1440.
 */
export function holdout(count = 40, start = 20) {
  const out = [];
  for (let k = 0; k < count; k++) {
    const u = halton(start + k, 2), v = halton(start + k, 3);
    out.push({w: Math.round(320 * Math.pow(2560 / 320, u)), h: Math.round(360 * Math.pow(1440 / 360, v))});
  }
  return out;
}

export const HOLDOUT = Object.freeze(holdout());

/** Small seeded generator (mulberry32). A seed makes a run repeatable; it is never a design profile. */
export function random(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Fisher-Yates shuffle with a seed; returns a new array. */
export function shuffled(list, seed) {
  const out = [...list], next = random(seed);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export const SETS = Object.freeze({D: DEVELOPMENT, H: HOLDOUT, X: EXTREME});
