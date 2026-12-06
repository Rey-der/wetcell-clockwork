// Harmonic proportions.
//
// The engine takes its proportions from a finite set of simple integer ratios: the unison and seven ratios
// named after the musical intervals they correspond to in just intonation (octave, fifth, fourth, major and
// minor third, major and minor sixth). The project's name is a homage to Kepler's Harmonices Mundi (1619).
// Whether Book III derives exactly this list has not been verified against the source, so no such attribution
// is made (research/sources/2026-12-06-credits-verification.md). The set is small on purpose: it makes the
// search over proportions finite and it lets the area rule be solved in closed form for each candidate. It is
// a design choice under test, not a claim that these ratios are the ones people prefer.

/** @typedef {{id: string, a: number, b: number, name: string}} Ratio  a >= b >= 1 */

/** @type {readonly Ratio[]} ordered from equal to most unequal */
export const CONSONANCES = Object.freeze([
  {id: '1:1', a: 1, b: 1, name: 'unison'},
  {id: '6:5', a: 6, b: 5, name: 'minor third'},
  {id: '5:4', a: 5, b: 4, name: 'major third'},
  {id: '4:3', a: 4, b: 3, name: 'fourth'},
  {id: '3:2', a: 3, b: 2, name: 'fifth'},
  {id: '8:5', a: 8, b: 5, name: 'minor sixth'},
  {id: '5:3', a: 5, b: 3, name: 'major sixth'},
  {id: '2:1', a: 2, b: 1, name: 'octave'},
].map(r => Object.freeze(r)));

/** @typedef {{id: string, first: number, second: number, spread: number}} Split
 *  first : second are the two parts in order; spread = |ln(first / second)| */

/**
 * Every ratio in both orders (the unison once): the ways to divide a length in two.
 * @param {readonly string[]} [allowed] ratio ids; default: all consonances
 * @returns {Split[]} in a fixed order: by spread, larger first part before smaller
 */
export function splits(allowed) {
  const out = [];
  for (const r of CONSONANCES) {
    if (allowed && !allowed.includes(r.id)) continue;
    const spread = Math.log(r.a / r.b);
    out.push({id: `${r.a}:${r.b}`, first: r.a, second: r.b, spread});
    if (r.a !== r.b) out.push({id: `${r.b}:${r.a}`, first: r.b, second: r.a, spread});
  }
  return out;
}

/** Largest spread of the set: ln 2, the octave. Used to normalise proportion goals. */
export const MAX_SPREAD = Math.log(2);

/**
 * Ratio between neighbouring steps of the type scale for a hierarchy value in 0..1:
 * a geometric path from the minor third (6:5) to the fifth (3:2).
 * @param {number} hierarchy 0..1
 */
export function typeRatio(hierarchy) {
  const t = Math.min(1, Math.max(0, hierarchy));
  return Math.pow(6 / 5, 1 - t) * Math.pow(3 / 2, t);
}

/**
 * Size factor of a step of the modular scale (0 = body text).
 * @param {number} ratio from typeRatio
 * @param {number} step integer or half step
 */
export function scaleStep(ratio, step) {
  return Math.pow(ratio, step);
}
